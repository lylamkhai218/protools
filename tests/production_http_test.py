"""Exercise local Office HTTP auth, idempotency, and a dropped committed response."""
import hashlib
import http.cookiejar
import http.client
import json
import os
from pathlib import Path
import re
import socket
import sqlite3
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import urllib.error
import urllib.parse
import urllib.request


BASE = os.environ.get('TTVINA_QA_HTTP_BASE', 'http://127.0.0.1:8765').rstrip('/')
parsed_base = urllib.parse.urlparse(BASE)
if parsed_base.scheme != 'http' or parsed_base.hostname not in ('127.0.0.1', 'localhost'):
    raise RuntimeError('HTTP test is restricted to a local loopback PHP server')

repo = Path(__file__).resolve().parents[1]
scratch = (repo / 'scratch').resolve()
fixture = Path(os.environ.get('TTVINA_TEST_SQLITE', '')).resolve(strict=True)
if fixture.parent != scratch or not re.fullmatch(r'production-qa-d005-http-[A-Za-z0-9-]+\.sqlite', fixture.name):
    raise RuntimeError('HTTP test requires a dedicated D005 SQLite fixture directly under project scratch')
session_path = Path(os.environ.get('TTVINA_QA_SESSION_PATH', '')).resolve(strict=True)
if session_path.parent != scratch or not re.fullmatch(r'production-qa-d005-http-session-[A-Za-z0-9-]+', session_path.name):
    raise RuntimeError('HTTP test requires a dedicated PHP session directory directly under project scratch')
marker = os.environ.get('TTVINA_QA_HTTP_MARKER', '')
if len(marker) < 24:
    raise RuntimeError('TTVINA_QA_HTTP_MARKER must be a unique marker from the test runner')

jar = http.cookiejar.CookieJar()
client = urllib.request.build_opener(urllib.request.ProxyHandler({}), urllib.request.HTTPCookieProcessor(jar))
count = 0


def check(ok, message):
    global count
    assert ok, message
    count += 1


def call(action, body=None, csrf=None, key='http-test-request-0001'):
    headers = {'Content-Type': 'application/json', 'Idempotency-Key': key}
    if csrf:
        headers['X-CSRF-Token'] = csrf
    req = urllib.request.Request(
        BASE + '/office/api.php?action=' + action,
        data=None if body is None else json.dumps(body).encode(),
        headers=headers,
    )
    try:
        with client.open(req, timeout=15) as response:
            return response.status, json.load(response)
    except urllib.error.HTTPError as error:
        with error:
            return error.code, json.load(error)


def db_scalar(sql, args=()):
    # Read-only inspection of the disposable fixture proves no duplicate writes.
    with sqlite3.connect(fixture.as_uri() + '?mode=ro', uri=True, timeout=5) as db:
        row = db.execute(sql, args).fetchone()
        return row[0]


def drop_first_response(action, body, csrf, key):
    """Forward one committed POST, consume its server response, then reset client TCP."""
    class DropHandler(BaseHTTPRequestHandler):
        protocol_version = 'HTTP/1.1'

        def do_POST(self):
            size = int(self.headers.get('Content-Length', '0'))
            payload = self.rfile.read(size)
            forward_headers = {'Content-Type': self.headers.get('Content-Type', 'application/json')}
            for name in ('Cookie', 'Idempotency-Key', 'X-CSRF-Token'):
                if self.headers.get(name):
                    forward_headers[name] = self.headers[name]
            forwarded = urllib.request.Request(BASE + self.path, data=payload, headers=forward_headers)
            direct = urllib.request.build_opener(urllib.request.ProxyHandler({}))
            try:
                with direct.open(forwarded, timeout=15) as upstream:
                    self.server.forwarded_status = upstream.status
                    upstream.read()  # Ensure PHP returned after the transaction committed.
            except urllib.error.HTTPError as error:
                self.server.forwarded_status = error.code
                error.read()
            self.server.forwarded = True
            try:
                self.connection.shutdown(socket.SHUT_RDWR)
            except OSError:
                pass
            self.connection.close()

        def log_message(self, _format, *_args):
            return

    proxy = ThreadingHTTPServer(('127.0.0.1', 0), DropHandler)
    proxy.forwarded = False
    proxy.forwarded_status = None
    thread = threading.Thread(target=proxy.serve_forever, daemon=True)
    thread.start()
    headers = {
        'Content-Type': 'application/json',
        'Idempotency-Key': key,
        'X-CSRF-Token': csrf,
    }
    request = urllib.request.Request(
        'http://127.0.0.1:%s/office/api.php?action=%s' % (proxy.server_port, action),
        data=json.dumps(body).encode(),
        headers=headers,
    )
    dropped = False
    drop_client = urllib.request.build_opener(urllib.request.ProxyHandler({}), urllib.request.HTTPCookieProcessor(jar))
    try:
        try:
            with drop_client.open(request, timeout=15) as response:
                response.read()
        except (urllib.error.URLError, http.client.HTTPException, OSError):
            dropped = True
    finally:
        proxy.shutdown()
        proxy.server_close()
        thread.join(timeout=5)
    check(dropped, 'first committed response was lost at the local TCP proxy')
    check(proxy.forwarded and proxy.forwarded_status == 200, 'proxy received successful API response before dropping it')


with client.open(BASE + '/_qa_health', timeout=5) as response:
    health = json.load(response)
expected_fixture = os.path.normcase(os.path.realpath(str(fixture)))
check(
    health.get('ok') is True
    and health.get('marker') == marker
    and health.get('backend') == 'sqlite'
    and os.path.normcase(os.path.realpath(health.get('session_path', ''))) == os.path.normcase(os.path.realpath(str(session_path)))
    and os.path.normcase(os.path.realpath(health.get('sqlite', ''))) == expected_fixture,
    'connected only to the PHP QA process and dedicated SQLite fixture started for this run',
)

check(call('production_workbench')[0] == 401, 'guest API denied')
page = client.open(BASE + '/office/san-xuat', timeout=10).geturl()
check(page.endswith('/office/'), 'guest page redirected')
status, result = call('login', {'email': 'LOCAL-CNC', 'password': 'LocalTestOnly-2026'})
check(status == 200 and not result.get('require_2fa'), 'employee code login')
with client.open(BASE + '/office/san-xuat', timeout=10) as response:
    html = response.read().decode()
csrf_match = re.search(r'name="office-csrf" content="([^"]+)"', html)
check(csrf_match is not None, 'authenticated page publishes CSRF token')
csrf = csrf_match.group(1)
status, state = call('production_workbench')
check(status == 200 and state['role'] == 'CNC', 'scoped workbench')
check(all(int(m['holder_user_id'] or 0) == 2 for m in state['movements']), 'own loans only')
with client.open(BASE + '/office/api.php?action=production_workbench&before=1', timeout=10) as response:
    check(json.load(response)['movements'] == [], 'cursor pagination stays within own scope')
check(call('dashboard_metrics')[0] == 403, 'no Office commercial access')
check(call('production_scan_create', {'tool_code': 'NN-D12-010', 'drawing_code': 'HTTP-D005'}, csrf='')[0] == 403, 'CSRF required')

scan_payload = {'tool_code': 'NN-D12-010', 'drawing_code': 'HTTP-D005-REPLAY'}
scan_key = 'http-d005-scan-create-0001'
drop_first_response('production_scan_create', scan_payload, csrf, scan_key)
status, scan = call('production_scan_create', scan_payload, csrf, scan_key)
check(status == 200 and re.fullmatch(r'[a-f0-9]{64}', scan.get('scan_token', '')) is not None, 'scan retry returns committed token')
check(int(scan['expires_at']) > int(scan['server_now']) and 0 < int(scan['expires_in']) <= 120, 'retry returns consistent bounded scan lifetime')
check(int(db_scalar('SELECT COUNT(*) FROM tt_production_scans WHERE token_hash=?', (hashlib.sha256(scan['scan_token'].encode()).hexdigest(),))) == 1, 'lost-response retry creates one scan row')
check(int(db_scalar("SELECT COUNT(*) FROM tt_production_requests WHERE actor_id=2 AND action='production_scan_create' AND request_key=?", (scan_key,))) == 1, 'lost-response retry creates one idempotency row')

checkout_payload = dict(scan_payload, scan_token=scan['scan_token'])
checkout_key = 'http-d005-self-checkout-0001'
status, checkout = call('production_self_checkout', checkout_payload, csrf, checkout_key)
check(status == 200 and checkout.get('movement_id'), 'self issue')
check(call('production_self_checkout', checkout_payload, csrf, checkout_key)[1] == checkout, 'HTTP checkout replay returns the original result')
check(int(db_scalar('SELECT COUNT(*) FROM tt_tool_movements WHERE id=?', (checkout['movement_id'],))) == 1, 'checkout replay creates one movement')
check(int(db_scalar("SELECT COUNT(*) FROM tt_production_audit WHERE actor_id=2 AND action='production_self_checkout' AND entity_id=?", (checkout['movement_id'],))) == 1, 'checkout replay creates one audit event')
check(int(db_scalar("SELECT COUNT(*) FROM tt_production_requests WHERE actor_id=2 AND action='production_self_checkout' AND request_key=?", (checkout_key,))) == 1, 'checkout replay creates one idempotency row')

conflict_payload = dict(checkout_payload, drawing_code='HTTP-D005-CHANGED')
check(call('production_self_checkout', conflict_payload, csrf, checkout_key)[0] == 409, 'payload mismatch conflict')
check(call('production_tool_checkin', {'movement_id': checkout['movement_id']}, csrf)[0] == 403, 'worker cannot receive')
check(call('activity', {}, csrf)[0] == 200, 'trusted client activity protocol')
check(call('production_staff_list', {}, csrf)[0] == 403, 'worker cannot list staff')
check(call('production_staff_create', {'employee_code': 'HTTP-X1', 'full_name': 'Test', 'workshop_role': 'CNC', 'initial_password': 'StrongPassword-2026!', 'reason': 'Test'}, csrf)[0] == 403, 'worker cannot create staff')
check(call('production_staff_disable', {'user_id': 1, 'reason': 'Test'}, csrf)[0] == 403, 'worker cannot disable staff')
print('PASS %s local HTTP assertions, including a committed response dropped before retry' % count)
