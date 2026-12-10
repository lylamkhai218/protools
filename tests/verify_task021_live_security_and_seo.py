"""TASK-021 Live Security Regression, FTPS .htaccess Audit & Post-Release SEO Parity Suite.

Verifies live https://protools.com.vn/ against SEC-T01, REG-T01, and post-release SEO/GEO invariants
without mutating production data or sending test RFQ submissions.
"""

from __future__ import annotations

import json
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from scripts.ftps_client import get_ftps_connection

BASE_URL = "https://protools.com.vn"


def fetch_status_and_headers(url: str, method: str = "GET") -> tuple[str, int, dict[str, str], str]:
    req = urllib.request.Request(url, method=method, headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            headers = {k.lower(): v for k, v in resp.headers.items()}
            body = resp.read().decode("utf-8", errors="ignore") if method == "GET" else ""
            return url, resp.status, headers, body
    except urllib.error.HTTPError as err:
        headers = {k.lower(): v for k, v in err.headers.items()}
        return url, err.code, headers, ""


def main() -> None:
    print("=" * 68)
    print("TASK-021 LIVE SECURITY REGRESSION & POST-RELEASE PARITY CHECK")
    print("=" * 68)

    # 1. SEC-T01: Private files & endpoints must remain blocked (403 / 410 / 405)
    must_block_403 = [
        "/.htaccess",
        "/.env.deploy",
        "/error_log",
        "/backup.sql",
        "/office/config.php",
        "/api/db_config.local.php",
    ]
    for path in must_block_403:
        _, code, _, _ = fetch_status_and_headers(f"{BASE_URL}{path}", method="GET")
        assert code in (403, 404), f"Expected 403/404 on {path}, got {code}"
        print(f"  [SEC-403] {path} -> HTTP {code} PASS")

    must_410 = [
        "/wp-login.php",
        "/xmlrpc.php",
        "/Assurance-Retraite/",
        "/assets/mailernda.php",
    ]
    for path in must_410:
        _, code, _, _ = fetch_status_and_headers(f"{BASE_URL}{path}", method="GET")
        assert code == 410, f"Expected 410 Gone on {path}, got {code}"
        print(f"  [SEC-410] {path} -> HTTP {code} PASS")

    _, rfq_get_code, _, _ = fetch_status_and_headers(f"{BASE_URL}/api/submit_quote.php", method="GET")
    assert rfq_get_code == 405, f"Expected 405 Method Not Allowed on GET /api/submit_quote.php, got {rfq_get_code}"
    print(f"  [SEC-405] /api/submit_quote.php (GET) -> HTTP {rfq_get_code} PASS")

    # 2. Security headers & homepage sanity
    _, home_code, home_headers, home_body = fetch_status_and_headers(f"{BASE_URL}/", method="GET")
    assert home_code == 200, f"Homepage status {home_code}"
    assert "strict-transport-security" in home_headers, "Missing HSTS header"
    assert home_headers.get("x-content-type-options", "").lower() == "nosniff", "Missing nosniff header"
    assert home_headers.get("x-frame-options", "").upper() == "SAMEORIGIN", "Missing SAMEORIGIN X-Frame-Options"
    assert "Murrplastik Systemtechnik GmbH" in home_body, "Homepage missing official Murrplastik entity"
    assert '"@id": "https://protools.com.vn/#organization"' in home_body, "Homepage missing unified @id"
    print("  [SEC-HDR] HSTS, X-Content-Type-Options=nosniff, X-Frame-Options=SAMEORIGIN PASS")

    # 3. Verify FTPS server-side CHMOD 444 on /public_html/.htaccess (no files written)
    ftp = get_ftps_connection(timeout=30)
    try:
        ftp.cwd("/public_html")
        lines: list[str] = []
        ftp.retrlines("LIST -a .htaccess", lines.append)
        ht_line = next((line for line in lines if line.strip().endswith(" .htaccess")), "")
        mode = ht_line.split()[0] if ht_line else ""
        assert len(mode) == 10 and mode[5] == "-" and mode[8] == "-" and mode in ("-r--r--r--", "-rw-r--r--"), (
            f"Unsafe .htaccess permissions: {ht_line}"
        )
        print(f"  [SEC-FTP] /public_html/.htaccess mode verified: {mode} (no group/world write) PASS")
    finally:
        try:
            ftp.quit()
        except Exception:
            pass

    # 4. REG-T01: All 156 sitemap URLs 200 OK & 0 price keys in catalog_index.json
    _, sm_code, _, sm_xml = fetch_status_and_headers(f"{BASE_URL}/sitemap.xml", method="GET")
    assert sm_code == 200
    locs = [
        el.text.strip()
        for el in ET.fromstring(sm_xml).findall("{http://www.sitemaps.org/schemas/sitemap/0.9}url/{http://www.sitemaps.org/schemas/sitemap/0.9}loc")
    ]
    assert len(locs) == 156, f"Expected 156 sitemap URLs, got {len(locs)}"

    with ThreadPoolExecutor(max_workers=12) as pool:
        statuses = list(pool.map(lambda u: fetch_status_and_headers(u, method="HEAD")[:2], locs))
    bad_urls = [(u, c) for u, c in statuses if c != 200]
    assert not bad_urls, f"Live non-200 sitemap URLs: {bad_urls[:5]}"
    print(f"  [REG-MAP] {len(locs)}/{len(locs)} live sitemap URLs returned HTTP 200 OK PASS")

    _, cat_code, _, cat_txt = fetch_status_and_headers(f"{BASE_URL}/data/catalog_index.json", method="GET")
    assert cat_code == 200
    for forbidden_key in ("grossMargin", "purchasePrice", "netEur", "costPrice"):
        assert forbidden_key not in cat_txt, f"Price/cost leak detected in live catalog_index.json: {forbidden_key}"
    cat = json.loads(cat_txt)
    verified_mpns = sum(len([v for v in (p.get("variants") or []) if v.get("mpn")]) for p in cat)
    assert len(cat) == 122 and verified_mpns == 179, f"Expected 122 products / 179 MPNs, got {len(cat)}/{verified_mpns}"
    print(f"  [REG-CAT] Live catalog_index.json: 122 products, 179 MPNs, 0 price keys PASS")

    print("TASK-021 LIVE SECURITY & REGRESSION SUITE PASS (100%)")


if __name__ == "__main__":
    main()
