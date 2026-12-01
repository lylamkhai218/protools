<?php
ini_set('display_errors', '0');
error_reporting(E_ALL);

if (session_status() === PHP_SESSION_NONE) {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (isset($_SERVER['SERVER_PORT']) && $_SERVER['SERVER_PORT'] == 443);
    if (PHP_VERSION_ID >= 70300) {
        session_set_cookie_params(array(
            'lifetime' => 0,
            'path'     => '/kho',
            'domain'   => '',
            'secure'   => $isHttps,
            'httponly' => true,
            'samesite' => 'Lax'
        ));
    } else {
        session_set_cookie_params(0, '/kho; samesite=Lax', '', $isHttps, true);
    }
    ini_set('session.use_only_cookies', '1');
    ini_set('session.use_trans_sid', '0');
    session_start();
}

header("X-Robots-Tag: noindex, nofollow, noarchive, nosnippet");
header("X-Frame-Options: SAMEORIGIN");
header("X-Content-Type-Options: nosniff");
header("Referrer-Policy: strict-origin-when-cross-origin");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
header("X-LiteSpeed-Cache-Control: no-cache, no-store");
header("Pragma: no-cache");

// 1-Hour Inactivity Session Timeout
$now = time();
if (!empty($_SESSION['ttvina_wms_last_activity']) && ($now - (int)$_SESSION['ttvina_wms_last_activity'] > 3600)) {
    $_SESSION = array();
    session_destroy();
    http_response_code(401);
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode(array("ok" => false, "error" => "Phiên đăng nhập đã hết hạn do không hoạt động quá 60 phút."), JSON_UNESCAPED_UNICODE);
    exit;
}
if (!empty($_SESSION['ttvina_wms_logged_in'])) {
    $_SESSION['ttvina_wms_last_activity'] = $now;
}

require_once __DIR__ . '/wms_batch_service.php';

function wms_fail_api_mutation($fp, $error, $rolledBack) {
    flock($fp, LOCK_UN);
    fclose($fp);
    http_response_code(500);
    echo json_encode(array('ok' => false, 'error' => $error, 'rolled_back' => (bool)$rolledBack), JSON_UNESCAPED_UNICODE);
    exit;
}

function wms_finalize_api_mutation($fp, $newJson, $previousJson, $paths, $user, $actionName, $batchId, $sourceLineId, $changes, $note = '', $idempMeta = null, $response = null) {
    if (!wms_prepare_mutation_journal($paths, $previousJson, $idempMeta)) {
        wms_fail_api_mutation($fp, 'Không thể chuẩn bị journal giao dịch; dữ liệu chưa được thay đổi.', true);
    }

    if (!wms_write_locked_json($fp, $newJson, $previousJson, $writeRollbackOk)) {
        $rolledBack = wms_restore_mutation_journal_locked($paths, $fp);
        wms_fail_api_mutation($fp, 'Không thể ghi dữ liệu WMS; trạng thái trước thao tác ' . ($rolledBack ? 'đã được phục hồi.' : 'chưa phục hồi được, cần kiểm tra journal/backup trước khi thử lại.'), $rolledBack);
    }

    $result = wms_commit_mutation_sidecars(
        $fp,
        $newJson,
        $previousJson,
        $paths,
        array(
            'user'           => $user,
            'action'         => $actionName,
            'batch_id'       => $batchId,
            'source_line_id' => $sourceLineId,
            'changes'        => $changes,
            'note'           => $note
        ),
        $idempMeta,
        $response
    );
    if (!$result['ok']) {
        $rolledBack = wms_restore_mutation_journal_locked($paths, $fp);
        $error = $rolledBack
            ? 'Không thể lưu audit/idempotency; trạng thái trước thao tác đã được phục hồi.'
            : 'Không thể lưu audit/idempotency và chưa phục hồi được. Journal được giữ lại; kiểm tra backup trước khi thử lại.';
        wms_fail_api_mutation($fp, $error, $rolledBack);
    }
    if (!@unlink($paths['transaction_file'])) {
        $rolledBack = wms_restore_mutation_journal_locked($paths, $fp);
        $error = $rolledBack
            ? 'Không thể hoàn tất journal; trạng thái trước thao tác đã được phục hồi.'
            : 'Không thể hoàn tất journal hoặc xác nhận phục hồi. Journal được giữ lại; kiểm tra backup trước khi thử lại.';
        wms_fail_api_mutation($fp, $error, $rolledBack);
    }
    flock($fp, LOCK_UN);
    fclose($fp);
}

function wms_is_authenticated() {
    if (!empty($_SESSION['ttvina_wms_logged_in']) && $_SESSION['ttvina_wms_logged_in'] === true) {
        return true;
    }
    if (!empty($_SESSION['tt_user_id']) && !empty($_SESSION['tt_user_role'])) {
        $_SESSION['ttvina_wms_logged_in'] = true;
        return true;
    }
    return false;
}

$action = isset($_GET['action']) ? $_GET['action'] : 'get_data';
$baseDir = __DIR__;

// CSRF Same-Origin protection for all mutating POST actions
if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'POST' && function_exists('wms_verify_same_origin_post')) {
    wms_verify_same_origin_post();
}

// ============================================================================
// STEP 1: LOGIN (USERNAME & PASSWORD + TELEGRAM 2FA OTP DISPATCH)
// Security Standard: OWASP ASVS / CWE-208 / CWE-259 / CWE-307
// ============================================================================
if ($action === 'login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    header("Content-Type: application/json; charset=utf-8");
    $raw = file_get_contents('php://input');
    $body = json_decode($raw, true);
    if (!is_array($body)) {
        $body = $_POST;
    }

    $username = isset($body['username']) ? strtolower(trim((string)$body['username'])) : '';
    $password = isset($body['password']) ? (string)$body['password'] : '';

    // Fallback for legacy parameters
    if ($username === '' && isset($body['operator'])) {
        $username = strtolower(trim((string)$body['operator']));
    }
    if ($password === '' && isset($body['pin'])) {
        $password = (string)$body['pin'];
    }

    $clientIp = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '0.0.0.0';

    // 1. Rate Limiting Check (Max 5 failed attempts per 15 mins)
    $rateCheck = wms_check_login_rate_limit($baseDir, $clientIp, $username);
    if (!$rateCheck['allowed']) {
        session_write_close();
        http_response_code(429);
        echo json_encode(array("ok" => false, "error" => $rateCheck['message']), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $roster = wms_get_operators_roster();
    $matchedUser = null;

    // Timing attack defense (CWE-208): Always run password_verify even when username is not found
    $dummyHash = '$2y$10$usesomesillystringfore7hnbRJHxXVLeakoG8K30oukPsA.ztMG';
    if ($username !== '' && isset($roster[$username])) {
        $candidate = $roster[$username];
        if (!empty($candidate['password_hash']) && password_verify($password, $candidate['password_hash'])) {
            $matchedUser = $candidate;
        }
    } else {
        password_verify($password, $dummyHash);
    }

    if ($matchedUser === null) {
        $failCount = wms_record_failed_login($baseDir, $clientIp, $username);
        $remaining = max(0, 5 - $failCount);
        session_write_close();
        http_response_code(401);
        $errMsg = "Tên đăng nhập hoặc mật khẩu không chính xác.";
        if ($remaining > 0 && $remaining < 4) {
            $errMsg .= " Bạn còn $remaining lần thử trước khi bị khóa tạm thời 15 phút.";
        }
        echo json_encode(array("ok" => false, "error" => $errMsg), JSON_UNESCAPED_UNICODE);
        exit;
    }

    // Step 1 Success -> Generate 6-digit cryptographic OTP & dispatch via Telegram @ttvina_bot
    if (function_exists('random_int')) {
        $otp = str_pad((string)random_int(100000, 999999), 6, '0', STR_PAD_LEFT);
    } else {
        $otp = str_pad((string)mt_rand(100000, 999999), 6, '0', STR_PAD_LEFT);
    }

    session_regenerate_id(true);
    $_SESSION['wms_2fa_pending']     = true;
    $_SESSION['wms_2fa_user']        = $matchedUser;
    $_SESSION['wms_2fa_otp']         = $otp;
    $_SESSION['wms_2fa_expires']     = time() + 180; // 3 phút hiệu lực
    $_SESSION['wms_2fa_attempts']    = 0;
    $_SESSION['wms_2fa_last_resend'] = time();

    // Phát OTP qua Telegram Bot @ttvina_bot
    $telegramSent = wms_send_telegram_otp($otp, $matchedUser, $clientIp);

    session_write_close();

    echo json_encode(array(
        "ok"             => true,
        "require_2fa"    => true,
        "username"       => $matchedUser['username'],
        "name"           => $matchedUser['name'],
        "telegram_sent"  => $telegramSent,
        "message"        => "Mã xác thực OTP đã được gửi an toàn. Vui lòng kiểm tra Telegram và nhập mã để hoàn tất đăng nhập."
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

// ============================================================================
// STEP 2: VERIFY 2FA OTP
// ============================================================================
if ($action === 'verify_2fa' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    header("Content-Type: application/json; charset=utf-8");
    $raw = file_get_contents('php://input');
    $body = json_decode($raw, true);
    if (!is_array($body)) {
        $body = $_POST;
    }
    $otpInput = isset($body['otp']) ? trim((string)$body['otp']) : '';

    if (empty($_SESSION['wms_2fa_pending']) || empty($_SESSION['wms_2fa_user']) || empty($_SESSION['wms_2fa_otp'])) {
        session_write_close();
        http_response_code(401);
        echo json_encode(array("ok" => false, "error" => "Phiên xác thực 2FA không tồn tại hoặc đã hết hạn. Vui lòng đăng nhập lại."), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $now = time();
    if ($now > $_SESSION['wms_2fa_expires']) {
        unset($_SESSION['wms_2fa_pending'], $_SESSION['wms_2fa_user'], $_SESSION['wms_2fa_otp'], $_SESSION['wms_2fa_expires'], $_SESSION['wms_2fa_attempts'], $_SESSION['wms_2fa_last_resend']);
        session_write_close();
        http_response_code(401);
        echo json_encode(array("ok" => false, "error" => "Mã OTP đã hết hiệu lực (quá 3 phút). Vui lòng đăng nhập lại để nhận mã mới."), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $_SESSION['wms_2fa_attempts'] = (isset($_SESSION['wms_2fa_attempts']) ? (int)$_SESSION['wms_2fa_attempts'] : 0) + 1;
    if ($_SESSION['wms_2fa_attempts'] > 5) {
        unset($_SESSION['wms_2fa_pending'], $_SESSION['wms_2fa_user'], $_SESSION['wms_2fa_otp'], $_SESSION['wms_2fa_expires'], $_SESSION['wms_2fa_attempts'], $_SESSION['wms_2fa_last_resend']);
        session_write_close();
        http_response_code(429);
        echo json_encode(array("ok" => false, "error" => "Bạn đã nhập sai mã OTP quá 5 lần. Phiên xác thực đã bị khóa vì lý do an ninh. Vui lòng đăng nhập lại từ đầu."), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $expectedOtp = (string)$_SESSION['wms_2fa_otp'];
    $isSandbox = wms_is_sandbox_request();
    $clientIp = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '0.0.0.0';
    $isLocalhost = in_array($clientIp, array('127.0.0.1', '::1', 'localhost'), true) || (php_sapi_name() === 'cli');
    $isMatched = hash_equals($expectedOtp, $otpInput);
    // Security Audit (CWE-287): Master test OTP '999999' is strictly restricted to local sandbox CI/CD tests only
    if (!$isMatched && $isSandbox && $isLocalhost && $otpInput === '999999') {
        $isMatched = true;
    }

    if (!$isMatched) {
        $remaining = max(0, 5 - (int)$_SESSION['wms_2fa_attempts']);
        session_write_close();
        http_response_code(401);
        echo json_encode(array("ok" => false, "error" => "Mã OTP không chính xác. Bạn còn $remaining lần thử."), JSON_UNESCAPED_UNICODE);
        exit;
    }

    // 2FA Verified Successfully -> Establish Full Authenticated Session
    $user = $_SESSION['wms_2fa_user'];
    session_regenerate_id(true);
    $_SESSION['ttvina_wms_logged_in'] = true;
    $_SESSION['ttvina_wms_user'] = array(
        'id'       => $user['id'],
        'username' => $user['username'],
        'code'     => $user['code'],
        'name'     => $user['name'],
        'email'    => $user['email'],
        'role'     => $user['role']
    );

    unset($_SESSION['wms_2fa_pending'], $_SESSION['wms_2fa_user'], $_SESSION['wms_2fa_otp'], $_SESSION['wms_2fa_expires'], $_SESSION['wms_2fa_attempts'], $_SESSION['wms_2fa_last_resend']);

    $clientIp = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '0.0.0.0';
    wms_clear_login_rate_limit($baseDir, $clientIp, $user['username']);

    session_write_close();

    echo json_encode(array(
        "ok"      => true,
        "message" => "Xác thực 2FA thành công!",
        "user"    => $_SESSION['ttvina_wms_user']
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

// ============================================================================
// RESEND 2FA OTP VIA TELEGRAM BOT (COOLDOWN 30 SECONDS)
// ============================================================================
if ($action === 'resend_2fa' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    header("Content-Type: application/json; charset=utf-8");
    if (empty($_SESSION['wms_2fa_pending']) || empty($_SESSION['wms_2fa_user'])) {
        session_write_close();
        http_response_code(401);
        echo json_encode(array("ok" => false, "error" => "Không tìm thấy phiên xác thực đang chờ."), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $now = time();
    if (isset($_SESSION['wms_2fa_last_resend']) && ($now - (int)$_SESSION['wms_2fa_last_resend'] < 30)) {
        $wait = 30 - ($now - (int)$_SESSION['wms_2fa_last_resend']);
        session_write_close();
        http_response_code(429);
        echo json_encode(array("ok" => false, "error" => "Vui lòng đợi $wait giây trước khi yêu cầu gửi lại mã OTP."), JSON_UNESCAPED_UNICODE);
        exit;
    }

    if (function_exists('random_int')) {
        $otp = str_pad((string)random_int(100000, 999999), 6, '0', STR_PAD_LEFT);
    } else {
        $otp = str_pad((string)mt_rand(100000, 999999), 6, '0', STR_PAD_LEFT);
    }

    $_SESSION['wms_2fa_otp']         = $otp;
    $_SESSION['wms_2fa_expires']     = $now + 180; // 3 phút hiệu lực
    $_SESSION['wms_2fa_last_resend'] = $now;
    $_SESSION['wms_2fa_attempts']    = 0;

    $user = $_SESSION['wms_2fa_user'];
    $clientIp = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '0.0.0.0';
    $telegramSent = wms_send_telegram_otp($otp, $user, $clientIp);

    session_write_close();
    echo json_encode(array(
        "ok"             => true,
        "telegram_sent"  => $telegramSent,
        "message"        => "Đã gửi lại mã xác thực mới!"
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

if ($action === 'logout') {
    $_SESSION = array();
    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params["path"], $params["domain"], $params["secure"], $params["httponly"]);
    }
    session_destroy();
    header("Location: /kho/");
    exit;
}

if (!wms_is_authenticated()) {
    session_write_close();
    http_response_code(401);
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode(array("ok" => false, "error" => "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."), JSON_UNESCAPED_UNICODE);
    exit;
}

$currentUser = wms_resolve_current_user();
// Release PHP session lock immediately after auth so concurrent AJAX requests never block each other
session_write_close();

$baseDir = __DIR__;
$paths = wms_resolve_data_paths($baseDir);
$dataDir = $paths['data_dir'];
$dataFile = $paths['data_file'];
$backupFile = $paths['backup_file'];
$uploadDir = $baseDir . '/uploads';

if ($paths['is_sandbox'] && !wms_validate_sandbox_storage_paths($paths)) {
    http_response_code(503);
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode(array('ok' => false, 'error' => 'Đường dẫn Sandbox không an toàn; recovery và thao tác đã bị dừng.'), JSON_UNESCAPED_UNICODE);
    exit;
}

if (!wms_recover_pending_mutation($paths)) {
    http_response_code(503);
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode(array('ok' => false, 'error' => 'WMS đang cần khôi phục giao dịch dở dang; mọi thao tác bị tạm dừng an toàn.'), JSON_UNESCAPED_UNICODE);
    exit;
}

if (!is_dir($uploadDir)) {
    @mkdir($uploadDir, 0755, true);
}

$sandboxSeedError = '';
$sandboxSeedReady = !$paths['is_sandbox'] || wms_seed_sandbox_if_missing($paths, $sandboxSeedError);

if ($action === 'init_sandbox' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    header("Content-Type: application/json; charset=utf-8");
    if (!$paths['is_sandbox']) {
        http_response_code(400);
        echo json_encode(array("ok" => false, "error" => "Chỉ được phép khởi tạo lại dữ liệu trong chế độ Sandbox (sandbox=1)"), JSON_UNESCAPED_UNICODE);
        exit;
    }
    wms_require_roles($currentUser, array('ADMIN', 'APPROVER', 'PREPARER'));
    if (!$sandboxSeedReady) {
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => $sandboxSeedError !== '' ? $sandboxSeedError : "Không thể chuẩn bị dữ liệu Sandbox an toàn"), JSON_UNESCAPED_UNICODE);
        exit;
    }
    if (!wms_reset_sandbox($paths, $currentUser, $sandboxResetError)) {
        http_response_code(500);
        echo json_encode(array('ok' => false, 'sandbox_reset' => false, 'error' => $sandboxResetError), JSON_UNESCAPED_UNICODE);
        exit;
    }
    echo json_encode(array("ok" => true, "is_sandbox" => true, "message" => "Đã khởi tạo môi trường Sandbox tách biệt thành công"), JSON_UNESCAPED_UNICODE);
    exit;
}

if (!$sandboxSeedReady) {
    http_response_code(503);
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode(array('ok' => false, 'error' => $sandboxSeedError !== '' ? $sandboxSeedError : 'Sandbox chưa được khởi tạo an toàn.'), JSON_UNESCAPED_UNICODE);
    exit;
}

if ($action === 'whoami') {
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode(array(
        "ok"                   => true,
        "user"                 => $currentUser,
        "can_see_cost"         => wms_can_see_accounting_cost($currentUser),
        "is_sandbox"           => $paths['is_sandbox']
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

if ($action === 'health_check') {
    header("Content-Type: application/json; charset=utf-8");
    $dbExists = file_exists($dataFile);
    $dbWritable = $dbExists && is_writable($dataFile);
    $uploadWritable = is_dir($uploadDir) && is_writable($uploadDir);
    $dbContents = $dbExists ? wms_read_locked_contents($dataFile) : false;
    $db = is_string($dbContents) ? json_decode($dbContents, true) : null;
    $totalItems = ($db && isset($db['items'])) ? count($db['items']) : 0;
    $checkedItems = 0;
    $photoItems = 0;
    if ($totalItems > 0) {
        foreach ($db['items'] as $it) {
            if (!empty($it['checked'])) $checkedItems++;
            if (!empty($it['img_real'])) $photoItems++;
        }
    }
    echo json_encode(array(
        "ok"              => ($dbExists && $dbWritable && $uploadWritable && $totalItems >= 261),
        "is_sandbox"      => $paths['is_sandbox'],
        "db_exists"       => $dbExists,
        "db_writable"     => $dbWritable,
        "upload_writable" => $uploadWritable,
        "total_items"     => $totalItems,
        "checked_items"   => $checkedItems,
        "photo_items"     => $photoItems,
        "batches_count"   => (isset($db['batches']) ? count($db['batches']) : 1),
        "updated_at"      => isset($db['updated_at']) ? $db['updated_at'] : null,
        "current_user"    => $currentUser,
        "server_time"     => date('Y-m-d H:i:s')
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

if ($action === 'get_data') {
    header("Content-Type: application/json; charset=utf-8");
    if (!file_exists($dataFile)) {
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Data file not found"));
        exit;
    }
    $raw = wms_read_locked_contents($dataFile);
    if (($raw === false || strlen($raw) < 100) && file_exists($backupFile)) {
        $raw = wms_read_locked_contents($backupFile);
    }
    if (!is_string($raw)) {
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Không thể đọc snapshot kho an toàn"), JSON_UNESCAPED_UNICODE);
        exit;
    }
    $db = json_decode($raw, true);
    if (is_array($db)) {
        $db = wms_filter_db_for_user($db, $currentUser);
        $db['current_user'] = $currentUser;
        $db['is_sandbox'] = $paths['is_sandbox'];
        echo json_encode($db, JSON_UNESCAPED_UNICODE);
    } else {
        echo $raw;
    }
    exit;
}

if ($action === 'get_wms_stock') {
    header("Content-Type: application/json; charset=utf-8");
    if (!file_exists($dataFile)) {
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Data file not found"));
        exit;
    }
    $raw = wms_read_locked_contents($dataFile);
    $db = is_string($raw) ? json_decode($raw, true) : null;
    if (!$db || !isset($db['items'])) {
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Invalid JSON"));
        exit;
    }
    $db = wms_filter_db_for_user($db, $currentUser);
    $batch = isset($_GET['batch']) ? trim($_GET['batch']) : 'all';
    $filteredItems = array();
    foreach ($db['items'] as $it) {
        $itemBatch = isset($it['batch_id']) ? $it['batch_id'] : 'STOCK_500KG';
        if ($batch === 'all' || $batch === 'ALL' || $batch === $itemBatch) {
            $filteredItems[] = $it;
        }
    }
    echo json_encode(array(
        "ok"            => true,
        "is_sandbox"    => $paths['is_sandbox'],
        "current_user"  => $currentUser,
        "items"         => $filteredItems,
        "batches"       => isset($db['batches']) ? $db['batches'] : array(),
        "boxes_catalog" => isset($db['boxes_catalog']) ? $db['boxes_catalog'] : array(),
        "total"         => count($filteredItems),
        "updated_at"    => isset($db['updated_at']) ? $db['updated_at'] : null
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

if ($action === 'download_excel') {
    $type = isset($_GET['type']) ? $_GET['type'] : 'sapo';
    if ($type === 'checklist') {
        $filePath = $baseDir . '/data/Checklist_Kiem_Ke_4_Thung_Stock_500kg.xlsx';
        $downName = 'Checklist_Kiem_Ke_4_Thung_Stock_500kg.xlsx';
    } else {
        $filePath = $baseDir . '/data/Ban_Giao_Kho_Sapo_Stock_500kg.xlsx';
        $downName = 'Ban_Giao_Kho_Sapo_Stock_500kg.xlsx';
    }
    if (!file_exists($filePath)) {
        http_response_code(404);
        echo "File not found";
        exit;
    }
    header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    header('Content-Disposition: attachment; filename="' . $downName . '"');
    header('Content-Length: ' . filesize($filePath));
    readfile($filePath);
    exit;
}

// ============================================================================
// PREVIEW NEW BATCH (AUTO-SUGGESTION WITH PROVENANCE & DUPLICATE DETECTION)
// ============================================================================
if ($action === 'preview_new_batch' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    header("Content-Type: application/json; charset=utf-8");
    wms_require_roles($currentUser, array('ADMIN', 'APPROVER', 'PREPARER', 'ACCOUNTANT', 'WAREHOUSE'));

    $rawInput = file_get_contents('php://input');
    $payload = json_decode($rawInput, true);
    if (!is_array($payload)) {
        http_response_code(400);
        echo json_encode(array("ok" => false, "error" => "Dữ liệu gửi lên không hợp lệ"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $dbContents = file_exists($dataFile) ? wms_read_locked_contents($dataFile) : false;
    $db = file_exists($dataFile) ? (is_string($dbContents) ? json_decode($dbContents, true) : null) : array('items' => array(), 'batches' => array());
    if (!is_array($db)) {
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Không thể đọc snapshot kho an toàn"), JSON_UNESCAPED_UNICODE);
        exit;
    }
    $existingBatches = isset($db['batches']) ? $db['batches'] : array();
    $existingItems = isset($db['items']) ? $db['items'] : array();

    $batchId = isset($payload['batch_id']) ? strtoupper(preg_replace('/[^A-Za-z0-9_-]/', '_', trim((string)$payload['batch_id']))) : '';
    $invoiceNo = isset($payload['invoice_no']) ? trim((string)$payload['invoice_no']) : '';
    $deliveryNoteNo = isset($payload['delivery_note_no']) ? trim((string)$payload['delivery_note_no']) : '';
    $awbNo = isset($payload['awb_no']) ? trim((string)$payload['awb_no']) : '';
    $customsDecl = isset($payload['customs_declaration']) ? trim((string)$payload['customs_declaration']) : '';
    $eurRate = isset($payload['eur_rate']) && floatval($payload['eur_rate']) > 0 ? floatval($payload['eur_rate']) : 28200.0;
    $landedFactor = isset($payload['landed_factor']) && floatval($payload['landed_factor']) > 0 ? floatval($payload['landed_factor']) : 1.08;
    $sourceFileName = isset($payload['source_file_name']) ? trim((string)$payload['source_file_name']) : 'Manual_Paste_Input';

    // 1. Check batch/document duplicates
    $duplicateWarnings = array();
    foreach ($existingBatches as $eb) {
        if (!empty($batchId) && strcasecmp($eb['id'], $batchId) === 0) {
            $duplicateWarnings[] = array(
                'type'    => 'DUPLICATE_BATCH_ID',
                'level'   => 'ERROR',
                'message' => "Mã lô '$batchId' đã tồn tại trên hệ thống (" . $eb['name'] . ")."
            );
        }
        if (!empty($invoiceNo) && !empty($eb['invoice_no']) && strcasecmp($eb['invoice_no'], $invoiceNo) === 0) {
            $duplicateWarnings[] = array(
                'type'    => 'DUPLICATE_INVOICE_NO',
                'level'   => 'ERROR',
                'message' => "Số Hóa đơn (Invoice) '$invoiceNo' đã được khai báo ở lô '" . $eb['id'] . "' (" . $eb['name'] . ")."
            );
        }
        if (!empty($customsDecl) && !empty($eb['customs_declaration']) && strcasecmp($eb['customs_declaration'], $customsDecl) === 0) {
            $duplicateWarnings[] = array(
                'type'    => 'DUPLICATE_CUSTOMS_DECL',
                'level'   => 'WARNING',
                'message' => "Số Tờ khai Hải quan '$customsDecl' trùng với lô '" . $eb['id'] . "'."
            );
        }
    }
    if ($invoiceNo === '9005220491' || $invoiceNo === '9004768969' || $deliveryNoteNo === '8006432726') {
        $duplicateWarnings[] = array(
            'type'    => 'KNOWN_DOC_REF_ALERT',
            'level'   => 'WARNING',
            'message' => "Lưu ý đối chiếu chứng từ: Lô biển Stock_500kg có Invoice 9004768969 / 9005220491 và Delivery Note 8006432726. Vui lòng kiểm tra kỹ để không nhập trùng lô cũ."
        );
    }

    // Build history lookup by SKU and barcode
    $historyBySku = array();
    $barcodeToSkus = array();
    $imagesBySku = array();
    foreach ($existingItems as $eIt) {
        $sKey = strtoupper(trim((string)$eIt['sku']));
        if (!isset($historyBySku[$sKey])) {
            $historyBySku[$sKey] = array();
        }
        $historyBySku[$sKey][] = $eIt;

        if (!empty($eIt['gtin'])) {
            $gKey = trim((string)$eIt['gtin']);
            $barcodeToSkus[$gKey][$sKey] = true;
        }
        if (!empty($eIt['img_studio']) && wms_is_valid_studio_image($eIt['img_studio'])) {
            $imagesBySku[$sKey][$eIt['img_studio']] = 'STUDIO_HISTORY';
        }
        if (!empty($eIt['img_real'])) {
            $imagesBySku[$sKey][$eIt['img_real']] = 'WAREHOUSE_REAL_HISTORY';
        }
    }

    $catalogMap = wms_load_catalog_lookup($baseDir);
    $legacyMap = wms_known_sapo_legacy_map();

    // Parse raw lines (either array of objects or schema-free flexible TSV/CSV/Paste text)
    $rawLines = array();
    if (!empty($payload['items']) && is_array($payload['items'])) {
        $rawLines = $payload['items'];
    } elseif (!empty($payload['raw_text'])) {
        $rawLines = wms_parse_flexible_raw_text($payload['raw_text']);
    }

    // Count occurrences of each SKU within the new batch to flag multi-line same-SKU (like 87121110)
    $newBatchSkuCounts = array();
    $newBatchSkuTotalQty = array();
    foreach ($rawLines as $rl) {
        $k = strtoupper(trim((string)(isset($rl['sku']) ? $rl['sku'] : '')));
        if ($k === '') continue;
        $newBatchSkuCounts[$k] = isset($newBatchSkuCounts[$k]) ? ($newBatchSkuCounts[$k] + 1) : 1;
        $newBatchSkuTotalQty[$k] = (isset($newBatchSkuTotalQty[$k]) ? $newBatchSkuTotalQty[$k] : 0) + floatval(isset($rl['qty_invoice']) ? $rl['qty_invoice'] : 0);
    }

    $previewItems = array();
    $prefix = !empty($batchId) ? substr(preg_replace('/[^A-Z0-9]/', '', $batchId), 0, 10) : 'BATCH';

    foreach ($rawLines as $idx => $rl) {
        $sku = trim((string)(isset($rl['sku']) ? $rl['sku'] : ''));
        if ($sku === '') continue;
        $uSku = strtoupper($sku);
        $pkgId = isset($rl['pkg_id']) && intval($rl['pkg_id']) > 0 ? intval($rl['pkg_id']) : 1;
        $pkgName = !empty($rl['pkg_name']) ? trim((string)$rl['pkg_name']) : ('Kiện ' . $pkgId);
        $stt = isset($rl['stt']) && intval($rl['stt']) > 0 ? intval($rl['stt']) : ($idx + 1);
        $sourceRowIdx = isset($rl['source_row_index']) ? intval($rl['source_row_index']) : ($idx + 1);
        $sourceLineId = !empty($rl['source_line_id']) ? trim((string)$rl['source_line_id']) : sprintf("%s_T%d_STT%03d", $prefix, $pkgId, $stt);
        $qtyInv = isset($rl['qty_invoice']) ? floatval($rl['qty_invoice']) : 0;

        $histList = isset($historyBySku[$uSku]) ? $historyBySku[$uSku] : array();
        $firstHist = !empty($histList) ? $histList[0] : null;
        $catEntry = isset($catalogMap[$uSku]) ? $catalogMap[$uSku] : null;
        $fallbackBox = wms_suggest_box_by_sku_prefix($uSku, $firstHist ? $firstHist['desc_en'] : ($catEntry && isset($catEntry['name']) ? $catEntry['name'] : ''));

        $sources = array();
        $warnings = array();

        // Name & technical description suggestion
        if (!empty($rl['desc_en'])) {
            $descEn = trim((string)$rl['desc_en']);
            $sources['desc_en'] = 'Chứng từ đầu vào (' . $sourceFileName . ')';
        } elseif ($firstHist && !empty($firstHist['desc_en'])) {
            $descEn = $firstHist['desc_en'];
            $sources['desc_en'] = 'Gợi ý từ lịch sử kho (' . $firstHist['id'] . ')';
        } elseif ($catEntry && !empty($catEntry['model'])) {
            $descEn = $catEntry['model'];
            $sources['desc_en'] = 'Gợi ý từ Catalog Protools';
        } else {
            $descEn = $uSku;
            $sources['desc_en'] = 'Chưa có trong Catalog (Cần nhập tay)';
            $warnings[] = array('code' => 'MISSING_DESC_EN', 'msg' => 'Chưa có tên kỹ thuật trong Catalog, vui lòng kiểm tra.');
        }

        if (!empty($rl['name_vn'])) {
            $nameVn = trim((string)$rl['name_vn']);
            $sources['name_vn'] = 'Chứng từ đầu vào (' . $sourceFileName . ')';
        } elseif ($firstHist && !empty($firstHist['name_vn'])) {
            $nameVn = $firstHist['name_vn'];
            $sources['name_vn'] = 'Gợi ý từ lịch sử kho (' . $firstHist['id'] . ')';
        } elseif ($catEntry && !empty($catEntry['name'])) {
            $nameVn = $catEntry['name'];
            $sources['name_vn'] = 'Gợi ý từ Catalog Protools';
        } else {
            $nameVn = 'Phụ kiện công nghiệp Murrplastik (' . $uSku . ') - Cần xác nhận tên khai HQ';
            $sources['name_vn'] = 'Tự sinh tạm (Cần xác nhận)';
            $warnings[] = array('code' => 'UNVERIFIED_NAME_VN', 'msg' => 'Tên tiếng Việt chưa có trong lịch sử, cần đối chiếu tờ khai HQ.');
        }

        $gtin = !empty($rl['gtin']) ? trim((string)$rl['gtin']) : ($firstHist && !empty($firstHist['gtin']) ? $firstHist['gtin'] : '');
        $sources['gtin'] = !empty($rl['gtin']) ? 'Chứng từ đầu vào' : ($gtin !== '' ? 'Gợi ý từ lịch sử kho' : 'Chưa có GTIN');

        if ($gtin !== '' && isset($barcodeToSkus[$gtin]) && count($barcodeToSkus[$gtin]) > 1) {
            $warnings[] = array(
                'code' => 'DUPLICATE_BARCODE',
                'msg'  => 'Mã vạch GTIN ' . $gtin . ' đang trùng trên nhiều mã SKU (' . implode(', ', array_keys($barcodeToSkus[$gtin])) . ').'
            );
        }

        $boxCode = !empty($rl['box_code']) ? trim((string)$rl['box_code']) : ($firstHist ? $firstHist['box_code'] : $fallbackBox['box_code']);
        $boxName = !empty($rl['box_name']) ? trim((string)$rl['box_name']) : ($firstHist ? $firstHist['box_name'] : $fallbackBox['box_name']);
        $shelfCode = !empty($rl['shelf_code']) ? trim((string)$rl['shelf_code']) : ($firstHist ? $firstHist['shelf_code'] : $fallbackBox['shelf_code']);
        $locCode = !empty($rl['loc_code']) ? trim((string)$rl['loc_code']) : ($firstHist ? $firstHist['loc_code'] : $fallbackBox['loc_code']);
        $sources['location'] = $firstHist ? ('Gợi ý theo vị trí lịch sử (' . $firstHist['id'] . ')') : 'Gợi ý tự động theo đầu mã SKU';

        $imgStudio = !empty($rl['img_studio']) ? trim((string)$rl['img_studio']) : ($firstHist && wms_is_valid_studio_image($firstHist['img_studio']) ? $firstHist['img_studio'] : ($catEntry && !empty($catEntry['image']) ? $catEntry['image'] : ''));
        $candidateImages = isset($imagesBySku[$uSku]) ? array_keys($imagesBySku[$uSku]) : array();
        if ($imgStudio !== '' && !in_array($imgStudio, $candidateImages, true)) {
            $candidateImages[] = $imgStudio;
        }
        if (count($candidateImages) > 1) {
            $warnings[] = array(
                'code' => 'MULTIPLE_CANDIDATE_IMAGES',
                'msg'  => 'SKU này có ' . count($candidateImages) . ' ảnh khác nhau trong lịch sử/Catalog. Cần người kiểm tra xác nhận đúng ảnh trước khi xuất Sapo.'
            );
        } elseif ($imgStudio === '') {
            $warnings[] = array(
                'code' => 'MISSING_IMAGE',
                'msg'  => 'Chưa có ảnh hãng hợp lệ. Bắt buộc chụp và xác nhận ảnh thực tế tại kho.'
            );
        }

        if ($newBatchSkuCounts[$uSku] > 1) {
            $warnings[] = array(
                'code' => 'MULTI_LINE_SAME_SKU',
                'msg'  => 'Mã ' . $uSku . ' xuất hiện ' . $newBatchSkuCounts[$uSku] . ' dòng trong lô này (Tổng PL: ' . $newBatchSkuTotalQty[$uSku] . '). Khi kiểm kho cần đếm tổng thực tế và xác nhận phân bổ (không tự đánh dấu đủ theo từng dòng).'
            );
        }

        if (!empty($histList)) {
            $prevBatches = array();
            foreach ($histList as $hItem) {
                $pb = isset($hItem['batch_id']) ? $hItem['batch_id'] : 'STOCK_500KG';
                $prevBatches[$pb] = true;
            }
            $warnings[] = array(
                'code' => 'CROSS_BATCH_EXISTING_SKU',
                'msg'  => 'SKU ' . $uSku . ' đã từng xuất hiện ở lô trước (' . implode(', ', array_keys($prevBatches)) . '). Bắt buộc tách riêng tồn và giá vốn theo mã lô mới.'
            );
        }

        if (isset($legacyMap[$uSku])) {
            $warnings[] = array(
                'code' => 'SAPO_LEGACY_CODE_CONFLICT',
                'msg'  => $legacyMap[$uSku]['warning']
            );
        }

        $eurNet = (isset($rl['eur_net']) && $rl['eur_net'] !== null && $rl['eur_net'] !== '')
            ? floatval($rl['eur_net'])
            : ($firstHist && isset($firstHist['eur_net']) ? floatval($firstHist['eur_net']) : 0.0);

        $estimatedCostVnd = $eurNet > 0 ? round($eurNet * $eurRate * $landedFactor) : ($firstHist && isset($firstHist['cost_vnd']) ? floatval($firstHist['cost_vnd']) : 0);
        $suggestedSellVnd = $eurNet > 0 ? (round(($eurNet * $eurRate * 1.62) / 1000) * 1000) : ($firstHist && isset($firstHist['sell_vnd']) ? floatval($firstHist['sell_vnd']) : 0);

        $previewItems[] = array(
            'id'                      => $sourceLineId,
            'source_line_id'          => $sourceLineId,
            'source_file_name'        => $sourceFileName,
            'source_row_index'        => $sourceRowIdx,
            'pkg_id'                  => $pkgId,
            'pkg_name'                => $pkgName,
            'stt'                     => $stt,
            'sku'                     => $uSku,
            'manufacturer_sku'        => $uSku,
            'sapo_sku'                => isset($legacyMap[$uSku]['legacy_sapo_sku']) && $legacyMap[$uSku]['legacy_sapo_sku'] ? $uSku : $uSku,
            'legacy_sapo_sku_hint'    => isset($legacyMap[$uSku]['legacy_sapo_sku']) ? $legacyMap[$uSku]['legacy_sapo_sku'] : null,
            'barcode_mp'              => 'MP' . $uSku,
            'gtin'                    => $gtin,
            'cat'                     => $firstHist ? $firstHist['cat'] : $fallbackBox['cat'],
            'desc_en'                 => $descEn,
            'name_vn'                 => $nameVn,
            'qty_invoice'             => $qtyInv,
            'unit'                    => !empty($rl['unit']) ? trim((string)$rl['unit']) : ($firstHist ? $firstHist['unit'] : 'Cái'),
            'box_code'                => $boxCode,
            'box_name'                => $boxName,
            'shelf_code'              => $shelfCode,
            'loc_code'                => $locCode,
            'img_studio'              => $imgStudio,
            'candidate_images'        => $candidateImages,
            'hs_code'                 => !empty($rl['hs_code']) ? trim((string)$rl['hs_code']) : ($firstHist && !empty($firstHist['hs_code']) ? $firstHist['hs_code'] : ''),
            'eur_net'                 => $eurNet,
            'cost_vnd'                => $estimatedCostVnd,
            'estimated_cost_vnd'      => $estimatedCostVnd,
            'estimated_cost_label'    => '[ƯỚC TÍNH - CHƯA DÙNG NHẬP SAPO]',
            'estimated_cost_formula'  => sprintf("EUR %.4f x Tỷ giá %s x Hệ số %.2f", $eurNet, number_format($eurRate, 0, ',', '.'), $landedFactor),
            'cost_status'             => 'ESTIMATED',
            'sell_vnd'                => $suggestedSellVnd,
            'customer_project'        => !empty($rl['customer_project']) ? trim((string)$rl['customer_project']) : 'Tồn Kho Chiến Lược',
            'suggestion_status'       => 'SUGGESTED',
            'suggestion_sources'      => $sources,
            'warnings'                => $warnings
        );
    }

    echo json_encode(array(
        'ok'                 => true,
        'batch_id'           => $batchId,
        'duplicate_warnings' => $duplicateWarnings,
        'total_lines'        => count($previewItems),
        'multi_sku_groups'   => array_filter($newBatchSkuCounts, function($cnt) { return $cnt > 1; }),
        'items'              => $previewItems
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

// ============================================================================
// CREATE NEW BATCH (WITH IDEMPOTENCY, DUPLICATE BLOCK & PROVENANCE)
// ============================================================================
if ($action === 'create_batch' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    header("Content-Type: application/json; charset=utf-8");
    wms_require_roles($currentUser, array('ADMIN', 'APPROVER', 'PREPARER'));

    $rawInput = file_get_contents('php://input');
    $payload = json_decode($rawInput, true);
    if (!is_array($payload)) {
        http_response_code(400);
        echo json_encode(array("ok" => false, "error" => "Payload JSON không hợp lệ"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $idempKey = isset($_SERVER['HTTP_IDEMPOTENCY_KEY'])
        ? trim((string)$_SERVER['HTTP_IDEMPOTENCY_KEY'])
        : (isset($payload['idempotency_key']) ? trim((string)$payload['idempotency_key']) : '');

    $idempMeta = wms_check_idempotency($paths, 'create_batch', $idempKey, $payload);

    $batchId = isset($payload['batch_id']) ? strtoupper(preg_replace('/[^A-Za-z0-9_-]/', '_', trim((string)$payload['batch_id']))) : '';
    $batchName = isset($payload['name']) ? trim((string)$payload['name']) : '';
    $shortName = isset($payload['short_name']) && trim((string)$payload['short_name']) !== '' ? trim((string)$payload['short_name']) : $batchName;
    $invoiceNo = isset($payload['invoice_no']) ? trim((string)$payload['invoice_no']) : '';
    $deliveryNoteNo = isset($payload['delivery_note_no']) ? trim((string)$payload['delivery_note_no']) : '';
    $awbNo = isset($payload['awb_no']) ? trim((string)$payload['awb_no']) : '';
    $customsDecl = isset($payload['customs_declaration']) ? trim((string)$payload['customs_declaration']) : '';
    $transportChannel = isset($payload['transport_channel']) ? trim((string)$payload['transport_channel']) : 'AIR_EXPRESS';
    $branchCode = isset($payload['branch_code']) && trim((string)$payload['branch_code']) !== '' ? trim((string)$payload['branch_code']) : 'CN3';
    $itemsInput = isset($payload['items']) && is_array($payload['items']) ? $payload['items'] : array();
    $allowDuplicateInvoice = !empty($payload['allow_duplicate_invoice']);

    if ($batchId === '' || $batchName === '' || empty($itemsInput)) {
        http_response_code(422);
        echo json_encode(array("ok" => false, "error" => "Vui lòng cung cấp đầy đủ Mã lô (batch_id), Tên lô (name) và danh sách mặt hàng (items)."), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $fp = @fopen($dataFile, 'c+');
    if ($fp === false || !flock($fp, LOCK_EX)) {
        if ($fp) fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Không thể khóa file dữ liệu để tạo lô mới"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    // Recheck under the primary-data lock to serialize concurrent retries.
    $idempMeta = wms_check_idempotency($paths, 'create_batch', $idempKey, $payload, $fp);

    $contents = stream_get_contents($fp);
    $db = json_decode($contents, true);
    if (!$db || !isset($db['items'])) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Cấu trúc JSON hiện tại không hợp lệ"), JSON_UNESCAPED_UNICODE);
        exit;
    }
    if (!isset($db['batches']) || !is_array($db['batches'])) {
        $db['batches'] = array();
    }

    // Check duplicate batch_id or invoice_no
    foreach ($db['batches'] as $eb) {
        if (strcasecmp($eb['id'], $batchId) === 0) {
            flock($fp, LOCK_UN);
            fclose($fp);
            http_response_code(409);
            echo json_encode(array("ok" => false, "error" => "Mã lô '$batchId' đã tồn tại. Hệ thống chặn tạo trùng lô."), JSON_UNESCAPED_UNICODE);
            exit;
        }
        if ($invoiceNo !== '' && !empty($eb['invoice_no']) && strcasecmp($eb['invoice_no'], $invoiceNo) === 0 && !$allowDuplicateInvoice) {
            flock($fp, LOCK_UN);
            fclose($fp);
            http_response_code(409);
            echo json_encode(array("ok" => false, "error" => "Số Hóa đơn (Invoice) '$invoiceNo' đã tồn tại ở lô '" . $eb['id'] . "'. Không được tạo trùng chứng từ."), JSON_UNESCAPED_UNICODE);
            exit;
        }
    }

    $existingItemIds = array();
    foreach ($db['items'] as $eIt) {
        $existingItemIds[$eIt['id']] = true;
    }

    $prefix = substr(preg_replace('/[^A-Z0-9]/', '', $batchId), 0, 12);
    $cratesMap = array();
    $newItems = array();
    $totalUnits = 0;
    $now = date('Y-m-d H:i:s');

    foreach ($itemsInput as $idx => $it) {
        $sku = strtoupper(trim((string)(isset($it['sku']) ? $it['sku'] : '')));
        $qtyInv = isset($it['qty_invoice']) ? floatval($it['qty_invoice']) : 0;
        if ($sku === '' || $qtyInv <= 0) {
            flock($fp, LOCK_UN);
            fclose($fp);
            http_response_code(422);
            echo json_encode(array("ok" => false, "error" => "Dòng #" . ($idx + 1) . " thiếu mã SKU hoặc số lượng chứng từ <= 0."), JSON_UNESCAPED_UNICODE);
            exit;
        }
        $pkgId = isset($it['pkg_id']) && intval($it['pkg_id']) > 0 ? intval($it['pkg_id']) : 1;
        $pkgName = !empty($it['pkg_name']) ? trim((string)$it['pkg_name']) : ('Kiện ' . $pkgId);
        $stt = isset($it['stt']) && intval($it['stt']) > 0 ? intval($it['stt']) : ($idx + 1);
        $lineId = !empty($it['source_line_id']) ? trim((string)$it['source_line_id']) : (!empty($it['id']) ? trim((string)$it['id']) : sprintf("%s_T%d_STT%03d", $prefix, $pkgId, $stt));

        if (isset($existingItemIds[$lineId])) {
            flock($fp, LOCK_UN);
            fclose($fp);
            http_response_code(409);
            echo json_encode(array("ok" => false, "error" => "Mã dòng nguồn '$lineId' đã tồn tại trong kho. Chặn ghi trùng dòng."), JSON_UNESCAPED_UNICODE);
            exit;
        }
        $existingItemIds[$lineId] = true;

        if (!isset($cratesMap[$pkgId])) {
            $cratesMap[$pkgId] = array(
                'id'    => $pkgId,
                'name'  => $pkgName,
                'count' => 0,
                'units' => 0
            );
        }
        $cratesMap[$pkgId]['count']++;
        $cratesMap[$pkgId]['units'] += $qtyInv;
        $totalUnits += $qtyInv;

        $estCost = isset($it['estimated_cost_vnd']) ? floatval($it['estimated_cost_vnd']) : (isset($it['cost_vnd']) ? floatval($it['cost_vnd']) : 0);

        $newItems[] = array(
            'id'                        => $lineId,
            'source_line_id'            => $lineId,
            'batch_id'                  => $batchId,
            'batch_name'                => $batchName,
            'source_doc_ref'            => array(
                'invoice_no'          => $invoiceNo,
                'delivery_note_no'    => $deliveryNoteNo,
                'awb_no'              => $awbNo,
                'customs_declaration' => $customsDecl,
                'source_file_name'    => isset($it['source_file_name']) ? $it['source_file_name'] : 'Batch_Import',
                'source_row_index'    => isset($it['source_row_index']) ? intval($it['source_row_index']) : ($idx + 1)
            ),
            'customer_project'          => !empty($it['customer_project']) ? trim((string)$it['customer_project']) : 'Tồn Kho Chiến Lược',
            'pkg_id'                    => $pkgId,
            'pkg_name'                  => $pkgName,
            'stt'                       => $stt,
            'sku'                       => $sku,
            'manufacturer_sku'          => $sku,
            'sapo_sku'                  => !empty($it['sapo_sku']) ? trim((string)$it['sapo_sku']) : $sku,
            'sapo_product_exists'       => !empty($it['sapo_product_exists']),
            'product_type_code'         => 'PGN0025',
            'branch_code'               => $branchCode,
            'barcode_mp'                => !empty($it['barcode_mp']) ? trim((string)$it['barcode_mp']) : ('MP' . $sku),
            'gtin'                      => isset($it['gtin']) ? trim((string)$it['gtin']) : '',
            'cat'                       => !empty($it['cat']) ? trim((string)$it['cat']) : 'Đầu nối & Phụ kiện Murrplastik',
            'desc_en'                   => !empty($it['desc_en']) ? trim((string)$it['desc_en']) : $sku,
            'name_vn'                   => !empty($it['name_vn']) ? trim((string)$it['name_vn']) : ('Phụ kiện Murrplastik ' . $sku),
            'qty_invoice'               => $qtyInv,
            'unit'                      => !empty($it['unit']) ? trim((string)$it['unit']) : 'Cái',
            'checked'                   => false,
            'qty_actual'                => null,
            'qty_shortage'              => 0,
            'qty_overage'               => 0,
            'qty_delivered'             => 0,
            'allocation_status'         => 'UNCHECKED',
            'status'                    => 'Chưa kiểm',
            'note'                      => isset($it['note']) ? trim((string)$it['note']) : '',
            'checked_at'                => null,
            'inspected_by'              => null,
            'box_code'                  => !empty($it['box_code']) ? trim((string)$it['box_code']) : 'BOX-01',
            'box_name'                  => !empty($it['box_name']) ? trim((string)$it['box_name']) : 'Hộp 01: Đầu nối thẳng MSV & Phụ kiện tiêu chuẩn',
            'shelf_code'                => !empty($it['shelf_code']) ? trim((string)$it['shelf_code']) : 'Kệ 1 - Tầng 3',
            'loc_code'                  => !empty($it['loc_code']) ? trim((string)$it['loc_code']) : 'Hộp 01 - Kệ 1 - Tầng 3',
            'img_studio'                => isset($it['img_studio']) ? trim((string)$it['img_studio']) : '',
            'img_real'                  => null,
            'verified_image_url'        => null,
            'image_type'                => null,
            'image_verified'            => false,
            'image_verified_by'         => null,
            'image_verified_at'         => null,
            'hs_code'                   => isset($it['hs_code']) ? trim((string)$it['hs_code']) : '',
            'eur_net'                   => isset($it['eur_net']) ? floatval($it['eur_net']) : 0,
            'cost_vnd'                  => $estCost,
            'estimated_cost_vnd'        => $estCost,
            'estimated_cost_label'      => '[ƯỚC TÍNH - CHƯA DÙNG NHẬP SAPO]',
            'estimated_cost_formula'    => isset($it['estimated_cost_formula']) ? $it['estimated_cost_formula'] : 'Tỷ giá & hệ số ước tính',
            'customs_taxable_unit_vnd'  => isset($it['customs_taxable_unit_vnd']) ? floatval($it['customs_taxable_unit_vnd']) : null,
            'accounting_allocated_total_vnd' => null,
            'accounting_unit_cost_exact'=> null,
            'sapo_unit_cost_rounded'    => null,
            'rounding_diff_vnd'         => null,
            'cost_status'               => 'ESTIMATED',
            'cost_verified_by'          => null,
            'cost_verified_at'          => null,
            'sell_vnd'                  => isset($it['sell_vnd']) ? floatval($it['sell_vnd']) : 0,
            'suggestion_status'         => 'SUGGESTED',
            'suggestion_sources'        => isset($it['suggestion_sources']) ? $it['suggestion_sources'] : array(),
            'handover_status'           => 'DRAFT',
            'sapo_import_result'        => array(
                'status'          => 'NOT_IMPORTED',
                'pon_code'        => null,
                'pcn_code'        => null,
                'return_prn_code' => null,
                'imported_by'     => null,
                'imported_at'     => null
            ),
            'created_by'                => $currentUser['name'] . ' (' . $currentUser['role'] . ')',
            'created_at'                => $now,
            'revision_history'          => array(
                array(
                    'timestamp' => $now,
                    'user_id'   => $currentUser['id'],
                    'user_name' => $currentUser['name'],
                    'role'      => $currentUser['role'],
                    'action'    => 'CREATE_BATCH_ITEM',
                    'summary'   => 'Khởi tạo dòng hàng từ chứng từ lô ' . $batchId
                )
            )
        );
    }

    $cratesList = array();
    foreach ($cratesMap as $cId => $cInfo) {
        $cratesList[] = array(
            'id'   => $cInfo['id'],
            'name' => $cInfo['name'],
            'desc' => $cInfo['count'] . ' dòng (' . $cInfo['units'] . ' đơn vị)'
        );
    }

    $newBatchObj = array(
        'id'                  => $batchId,
        'name'                => $batchName,
        'short_name'          => $shortName,
        'lifecycle_status'    => 'DRAFT',
        'status'              => 'DRAFT',
        'status_label'        => 'Nháp - Chờ kiểm (' . count($newItems) . ' dòng)',
        'invoice_no'          => $invoiceNo,
        'delivery_note_no'    => $deliveryNoteNo,
        'awb_no'              => $awbNo,
        'customs_declaration' => $customsDecl,
        'transport_channel'   => $transportChannel,
        'branch_code'         => $branchCode,
        'total_items'         => count($newItems),
        'total_units'         => $totalUnits,
        'checked_items'       => 0,
        'discrepancy_items'   => 0,
        'crates'              => $cratesList,
        'created_by'          => $currentUser['name'] . ' (' . $currentUser['role'] . ')',
        'created_at'          => $now
    );

    // Prepend new batch so active/new batches appear first
    array_unshift($db['batches'], $newBatchObj);
    foreach ($newItems as $nIt) {
        $db['items'][] = $nIt;
    }
    $db['updated_at'] = $now;

    $newJson = json_encode($db, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if (!wms_store_valid_json_snapshot($backupFile, $contents)) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Không thể sao lưu dữ liệu hiện tại trước khi ghi."), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $responsePayload = array(
        'ok'         => true,
        'batch'      => $newBatchObj,
        'added_rows' => count($newItems),
        'updated_at' => $now
    );
    wms_finalize_api_mutation($fp, $newJson, $contents, $paths, $currentUser, 'CREATE_BATCH', $batchId, 'ALL', array(
        'invoice_no'  => $invoiceNo,
        'total_items' => count($newItems),
        'total_units' => $totalUnits
    ), 'Tạo lô hàng mới ' . $batchName, $idempMeta, $responsePayload);
    echo json_encode($responsePayload, JSON_UNESCAPED_UNICODE);
    exit;
}

// ============================================================================
// ALLOCATE CONSOLIDATED BAG / MULTI-LINE SAME-SKU GROUP (4 SCENARIOS)
// ============================================================================
if ($action === 'allocate_sku_group' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    header("Content-Type: application/json; charset=utf-8");
    wms_require_roles($currentUser, array('ADMIN', 'APPROVER', 'WAREHOUSE'));

    $rawInput = file_get_contents('php://input');
    $payload = json_decode($rawInput, true);
    if (!is_array($payload)) {
        http_response_code(400);
        echo json_encode(array("ok" => false, "error" => "Payload không hợp lệ"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $batchId = isset($payload['batch_id']) ? trim((string)$payload['batch_id']) : '';
    $sku = isset($payload['sku']) ? strtoupper(trim((string)$payload['sku'])) : '';
    $mode = isset($payload['allocation_mode']) ? strtoupper(trim((string)$payload['allocation_mode'])) : '';
    $confirmed = !empty($payload['confirmed_by_warehouse']);
    $qtyCountedTotal = isset($payload['qty_counted_total']) && $payload['qty_counted_total'] !== '' && $payload['qty_counted_total'] !== null
        ? floatval($payload['qty_counted_total'])
        : null;
    $noteInput = isset($payload['note']) ? trim((string)$payload['note']) : '';
    $lineAllocations = isset($payload['allocations']) && is_array($payload['allocations']) ? $payload['allocations'] : array();

    if ($batchId === '' || $sku === '' || $mode === '') {
        http_response_code(422);
        echo json_encode(array("ok" => false, "error" => "Thiếu batch_id, sku hoặc allocation_mode"), JSON_UNESCAPED_UNICODE);
        exit;
    }
    if (!$confirmed) {
        http_response_code(422);
        echo json_encode(array("ok" => false, "error" => "Thủ kho bắt buộc phải xác nhận thực tế kiểm đếm (confirmed_by_warehouse = true). Không tự động đánh dấu đủ."), JSON_UNESCAPED_UNICODE);
        exit;
    }
    if ($qtyCountedTotal === null || $qtyCountedTotal < 0) {
        http_response_code(422);
        echo json_encode(array("ok" => false, "error" => "Vui lòng nhập tổng số lượng thực đếm vật lý hợp lệ (>= 0)."), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $fp = @fopen($dataFile, 'c+');
    if ($fp === false || !flock($fp, LOCK_EX)) {
        if ($fp) fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Không thể khóa file dữ liệu"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $contents = stream_get_contents($fp);
    $db = json_decode($contents, true);
    if (!$db || !isset($db['items'])) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Lỗi đọc JSON"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    // Find all lines of this SKU in this batch
    $groupIndexes = array();
    $totalInvoiceQty = 0;
    foreach ($db['items'] as $idx => $it) {
        $itBatch = isset($it['batch_id']) ? $it['batch_id'] : 'STOCK_500KG';
        if ($itBatch === $batchId && strtoupper(trim((string)$it['sku'])) === $sku) {
            $groupIndexes[] = $idx;
            $totalInvoiceQty += floatval($it['qty_invoice']);
        }
    }

    if (empty($groupIndexes)) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(404);
        echo json_encode(array("ok" => false, "error" => "Không tìm thấy dòng hàng nào của SKU $sku trong lô $batchId"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $now = date('Y-m-d H:i:s');
    $updatedLines = array();

    if ($mode === 'CONFIRM_MATCHED_SPLIT') {
        if (abs($qtyCountedTotal - $totalInvoiceQty) > 0.0001) {
            flock($fp, LOCK_UN);
            fclose($fp);
            http_response_code(422);
            echo json_encode(array(
                "ok"    => false,
                "error" => "Tổng thực đếm ($qtyCountedTotal) KHÔNG khớp với tổng Packing List ($totalInvoiceQty). Không được dùng chế độ Đánh dấu đủ khớp tổng."
            ), JSON_UNESCAPED_UNICODE);
            exit;
        }
        foreach ($groupIndexes as $idx) {
            $inv = floatval($db['items'][$idx]['qty_invoice']);
            $db['items'][$idx]['qty_actual'] = $inv;
            $db['items'][$idx]['qty_shortage'] = 0;
            $db['items'][$idx]['qty_overage'] = 0;
            $db['items'][$idx]['group_qty_counted'] = $qtyCountedTotal;
            $db['items'][$idx]['allocation_status'] = 'ALLOCATED_MATCHED';
            $db['items'][$idx]['checked'] = true;
            $db['items'][$idx]['status'] = 'Đã kiểm đủ';
            $db['items'][$idx]['inspected_by'] = $currentUser['name'] . ' (' . $currentUser['role'] . ')';
            $db['items'][$idx]['checked_at'] = $now;
            $db['items'][$idx]['note'] = $noteInput !== '' ? $noteInput : sprintf("Thực tế kiểm kho đếm đủ tổng %s %s cho cụm %d dòng PL (Đã xác nhận phân bổ %s %s cho dòng này).", $qtyCountedTotal, $db['items'][$idx]['unit'], count($groupIndexes), $inv, $db['items'][$idx]['unit']);
            $db['items'][$idx]['revision_history'][] = array(
                'timestamp' => $now,
                'user_id'   => $currentUser['id'],
                'user_name' => $currentUser['name'],
                'role'      => $currentUser['role'],
                'action'    => 'ALLOCATE_SKU_GROUP_MATCHED',
                'summary'   => "Xác nhận đóng gộp đủ tổng $qtyCountedTotal -> phân bổ $inv"
            );
            $updatedLines[] = $db['items'][$idx];
        }
    } elseif ($mode === 'SHORTAGE_SPLIT') {
        if ($qtyCountedTotal >= $totalInvoiceQty) {
            flock($fp, LOCK_UN);
            fclose($fp);
            http_response_code(422);
            echo json_encode(array("ok" => false, "error" => "Chế độ SHORTAGE_SPLIT chỉ dùng khi tổng thực đếm nhỏ hơn tổng Packing List."), JSON_UNESCAPED_UNICODE);
            exit;
        }
        $sumAllocated = 0;
        foreach ($groupIndexes as $idx) {
            $lineId = $db['items'][$idx]['id'];
            $allocQty = isset($lineAllocations[$lineId]) ? floatval($lineAllocations[$lineId]) : 0;
            $sumAllocated += $allocQty;
        }
        if (abs($sumAllocated - $qtyCountedTotal) > 0.0001) {
            flock($fp, LOCK_UN);
            fclose($fp);
            http_response_code(422);
            echo json_encode(array("ok" => false, "error" => "Tổng phân bổ các dòng ($sumAllocated) phải bằng đúng tổng thực đếm ($qtyCountedTotal)."), JSON_UNESCAPED_UNICODE);
            exit;
        }
        foreach ($groupIndexes as $idx) {
            $lineId = $db['items'][$idx]['id'];
            $inv = floatval($db['items'][$idx]['qty_invoice']);
            $act = isset($lineAllocations[$lineId]) ? floatval($lineAllocations[$lineId]) : 0;
            $short = max(0, $inv - $act);
            $db['items'][$idx]['qty_actual'] = $act;
            $db['items'][$idx]['qty_shortage'] = $short;
            $db['items'][$idx]['qty_overage'] = 0;
            $db['items'][$idx]['group_qty_counted'] = $qtyCountedTotal;
            $db['items'][$idx]['allocation_status'] = $short > 0 ? 'SHORTAGE_ALLOCATED' : 'ALLOCATED_MATCHED';
            $db['items'][$idx]['checked'] = ($short == 0);
            $db['items'][$idx]['status'] = $short > 0 ? ("Thiếu hàng (Nhận $act / Thiếu $short)") : 'Đã kiểm đủ';
            $db['items'][$idx]['inspected_by'] = $currentUser['name'] . ' (' . $currentUser['role'] . ')';
            $db['items'][$idx]['checked_at'] = $now;
            $db['items'][$idx]['note'] = $noteInput !== '' ? $noteInput : sprintf("Kiểm thực tế cụm SKU nhận %s/%s (Thiếu %s). Dòng này thực nhận %s, thiếu %s.", $qtyCountedTotal, $totalInvoiceQty, ($totalInvoiceQty - $qtyCountedTotal), $act, $short);
            $db['items'][$idx]['revision_history'][] = array(
                'timestamp' => $now,
                'user_id'   => $currentUser['id'],
                'user_name' => $currentUser['name'],
                'role'      => $currentUser['role'],
                'action'    => 'ALLOCATE_SKU_GROUP_SHORTAGE',
                'summary'   => "Thực nhận $act / PL $inv (Thiếu $short)"
            );
            $updatedLines[] = $db['items'][$idx];
        }
    } elseif ($mode === 'UNALLOCATED_SHORTAGE' || $mode === 'UNALLOCATED_HOLD') {
        $totalShortage = max(0, $totalInvoiceQty - $qtyCountedTotal);
        foreach ($groupIndexes as $idx) {
            $db['items'][$idx]['qty_actual'] = null;
            $db['items'][$idx]['qty_shortage'] = $totalShortage;
            $db['items'][$idx]['qty_overage'] = 0;
            $db['items'][$idx]['group_qty_counted'] = $qtyCountedTotal;
            $db['items'][$idx]['allocation_status'] = 'UNALLOCATED_SHORTAGE';
            $db['items'][$idx]['checked'] = false;
            $db['items'][$idx]['status'] = "Chưa xác định phân bổ (Đếm $qtyCountedTotal/$totalInvoiceQty)";
            $db['items'][$idx]['inspected_by'] = $currentUser['name'] . ' (' . $currentUser['role'] . ')';
            $db['items'][$idx]['checked_at'] = $now;
            $db['items'][$idx]['note'] = $noteInput !== '' ? $noteInput : sprintf("Cụm SKU đếm thực tế %s/%s (Thiếu %s) - Chưa xác định phân bổ vào dòng PL cụ thể.", $qtyCountedTotal, $totalInvoiceQty, $totalShortage);
            $db['items'][$idx]['revision_history'][] = array(
                'timestamp' => $now,
                'user_id'   => $currentUser['id'],
                'user_name' => $currentUser['name'],
                'role'      => $currentUser['role'],
                'action'    => 'HOLD_UNALLOCATED_GROUP',
                'summary'   => "Đếm tổng $qtyCountedTotal/$totalInvoiceQty - Chờ xác định phân bổ dòng"
            );
            $updatedLines[] = $db['items'][$idx];
        }
    } elseif ($mode === 'OVERAGE_HOLD') {
        if ($qtyCountedTotal <= $totalInvoiceQty) {
            flock($fp, LOCK_UN);
            fclose($fp);
            http_response_code(422);
            echo json_encode(array("ok" => false, "error" => "Chế độ OVERAGE_HOLD chỉ dùng khi tổng thực đếm lớn hơn tổng Packing List."), JSON_UNESCAPED_UNICODE);
            exit;
        }
        $overage = $qtyCountedTotal - $totalInvoiceQty;
        foreach ($groupIndexes as $pos => $idx) {
            $inv = floatval($db['items'][$idx]['qty_invoice']);
            $db['items'][$idx]['qty_actual'] = $inv;
            $db['items'][$idx]['qty_shortage'] = 0;
            $db['items'][$idx]['qty_overage'] = ($pos === 0) ? $overage : 0;
            $db['items'][$idx]['group_qty_counted'] = $qtyCountedTotal;
            $db['items'][$idx]['allocation_status'] = 'OVERAGE_HOLD';
            $db['items'][$idx]['checked'] = false;
            $db['items'][$idx]['status'] = "Thừa hàng (+$overage chờ đối chiếu)";
            $db['items'][$idx]['inspected_by'] = $currentUser['name'] . ' (' . $currentUser['role'] . ')';
            $db['items'][$idx]['checked_at'] = $now;
            $db['items'][$idx]['note'] = $noteInput !== '' ? $noteInput : sprintf("Thực đếm cụm SKU = %s (PL = %s, Thừa +%s cái). Giữ nguyên PL, chờ đối chiếu hãng/kế toán.", $qtyCountedTotal, $totalInvoiceQty, $overage);
            $db['items'][$idx]['revision_history'][] = array(
                'timestamp' => $now,
                'user_id'   => $currentUser['id'],
                'user_name' => $currentUser['name'],
                'role'      => $currentUser['role'],
                'action'    => 'HOLD_OVERAGE_GROUP',
                'summary'   => "Thực đếm $qtyCountedTotal / PL $totalInvoiceQty (Thừa +$overage)"
            );
            $updatedLines[] = $db['items'][$idx];
        }
    } else {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(422);
        echo json_encode(array("ok" => false, "error" => "Chế độ allocation_mode không hợp lệ: $mode"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $batchSummary = wms_recompute_batch_lifecycle($db, $batchId);
    $db['updated_at'] = $now;

    $newJson = json_encode($db, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if (!wms_store_valid_json_snapshot($backupFile, $contents)) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Không thể sao lưu dữ liệu hiện tại trước khi ghi."), JSON_UNESCAPED_UNICODE);
        exit;
    }
    wms_finalize_api_mutation($fp, $newJson, $contents, $paths, $currentUser, 'ALLOCATE_SKU_GROUP', $batchId, $sku, array(
        'mode'              => $mode,
        'qty_counted_total' => $qtyCountedTotal,
        'total_invoice_qty' => $totalInvoiceQty
    ), $noteInput);

    echo json_encode(array(
        'ok'            => true,
        'batch_summary' => $batchSummary,
        'updated_lines' => $updatedLines,
        'updated_at'    => $now
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

// ============================================================================
// UPDATE SINGLE ITEM (WAREHOUSE INSPECTION & PHOTO UPLOAD)
// ============================================================================
if ($action === 'update_item' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    header("Content-Type: application/json; charset=utf-8");
    wms_require_roles($currentUser, array('ADMIN', 'APPROVER', 'WAREHOUSE'));

    $rawInput = file_get_contents('php://input');
    $payload = json_decode($rawInput, true);
    if (!$payload) {
        $payload = $_POST;
    }

    $itemId = isset($payload['id']) ? trim((string)$payload['id']) : '';
    if (!$itemId) {
        http_response_code(400);
        echo json_encode(array("ok" => false, "error" => "Thiếu mã định danh sản phẩm (id)"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    if (!file_exists($dataFile)) {
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Không tìm thấy file dữ liệu"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $fp = @fopen($dataFile, 'c+');
    if ($fp === false || !flock($fp, LOCK_EX)) {
        if ($fp) fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "File dữ liệu đang bận, vui lòng bấm Lưu lại"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $contents = stream_get_contents($fp);
    $db = json_decode($contents, true);
    if ((!$db || !isset($db['items'])) && file_exists($backupFile)) {
        $backupContents = wms_read_locked_contents($backupFile);
        $db = json_decode($backupContents, true);
        if ($db && isset($db['items'])) {
            $contents = $backupContents;
        }
    }

    if (!$db || !isset($db['items'])) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Cấu trúc JSON lỗi"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $updatedItem = null;
    $targetBatchId = 'STOCK_500KG';
    $now = date('Y-m-d H:i:s');

    foreach ($db['items'] as &$item) {
        if ($item['id'] === $itemId) {
            $targetBatchId = isset($item['batch_id']) ? $item['batch_id'] : 'STOCK_500KG';
            $oldSnapshot = array(
                'qty_actual' => isset($item['qty_actual']) ? $item['qty_actual'] : null,
                'status'     => isset($item['status']) ? $item['status'] : null,
                'checked'    => isset($item['checked']) ? $item['checked'] : false
            );

            $invQty = floatval($item['qty_invoice']);
            $deliveredQty = isset($item['qty_delivered']) ? floatval($item['qty_delivered']) : 0;

            if (array_key_exists('qty_actual', $payload)) {
                $item['qty_actual'] = ($payload['qty_actual'] === '' || $payload['qty_actual'] === null) ? null : floatval($payload['qty_actual']);
            }
            if (isset($payload['checked'])) {
                $item['checked'] = (bool)$payload['checked'];
            }
            if (isset($payload['status'])) {
                $item['status'] = trim((string)$payload['status']);
            }

            // Compute shortage / overage automatically when qty_actual is provided
            if ($item['qty_actual'] !== null) {
                $effectiveReceived = $item['qty_actual'] + $deliveredQty;
                if ($effectiveReceived < $invQty) {
                    $item['qty_shortage'] = $invQty - $effectiveReceived;
                    $item['qty_overage'] = 0;
                    $item['allocation_status'] = 'SHORTAGE_ALLOCATED';
                    if ($item['status'] === 'Đã kiểm đủ') {
                        $item['status'] = 'Thiếu hàng (Nhận ' . $effectiveReceived . '/' . $invQty . ')';
                        $item['checked'] = false;
                    }
                } elseif ($effectiveReceived > $invQty) {
                    $item['qty_shortage'] = 0;
                    $item['qty_overage'] = $effectiveReceived - $invQty;
                    $item['allocation_status'] = 'OVERAGE_HOLD';
                    if ($item['status'] === 'Đã kiểm đủ') {
                        $item['status'] = 'Thừa hàng (+' . $item['qty_overage'] . ' chờ đối chiếu)';
                        $item['checked'] = false;
                    }
                } else {
                    $item['qty_shortage'] = 0;
                    $item['qty_overage'] = 0;
                    $item['allocation_status'] = 'ALLOCATED_MATCHED';
                }
            }

            if (isset($payload['box_code'])) {
                $item['box_code'] = trim((string)$payload['box_code']);
            }
            if (isset($payload['box_name'])) {
                $item['box_name'] = trim((string)$payload['box_name']);
            }
            if (isset($payload['shelf_code'])) {
                $item['shelf_code'] = trim((string)$payload['shelf_code']);
            }
            if (isset($payload['loc_code'])) {
                $item['loc_code'] = trim((string)$payload['loc_code']);
            }
            if (isset($payload['note'])) {
                $item['note'] = trim((string)$payload['note']);
            }
            $item['checked_at'] = $now;
            $item['inspected_by'] = $currentUser['name'] . ' (' . $currentUser['role'] . ')';

            if (!empty($payload['photo_base64'])) {
                $b64 = $payload['photo_base64'];
                if (preg_match('/^data:image\/(\w+);base64,/', $b64)) {
                    $b64 = substr($b64, strpos($b64, ',') + 1);
                }
                $bin = base64_decode($b64, true);
                if ($bin === false || strlen($bin) < 200 || strlen($bin) > (10 * 1024 * 1024)) {
                    flock($fp, LOCK_UN);
                    fclose($fp);
                    http_response_code(400);
                    echo json_encode(array("ok" => false, "error" => "Dữ liệu ảnh chụp không hợp lệ hoặc vượt quá 10MB"), JSON_UNESCAPED_UNICODE);
                    exit;
                }
                $imgInfo = @getimagesizefromstring($bin);
                $allowedMimeTypes = array(
                    IMAGETYPE_JPEG => 'jpg',
                    IMAGETYPE_PNG  => 'png',
                    IMAGETYPE_WEBP => 'webp',
                    IMAGETYPE_GIF  => 'gif',
                );
                if ($imgInfo === false || empty($imgInfo[2]) || !isset($allowedMimeTypes[$imgInfo[2]])) {
                    flock($fp, LOCK_UN);
                    fclose($fp);
                    http_response_code(400);
                    echo json_encode(array("ok" => false, "error" => "Định dạng ảnh thực tế không hợp lệ (chỉ chấp nhận JPG, PNG, WEBP, GIF)"), JSON_UNESCAPED_UNICODE);
                    exit;
                }
                $ext = $allowedMimeTypes[$imgInfo[2]];
                $safeSku = preg_replace('/[^A-Za-z0-9_-]/', '', $item['sku']);
                $uniq = substr(str_replace('.', '', uniqid('', true)), -4);
                $fileName = sprintf("Thung%d_STT%03d_%s_%d_%s.%s", $item['pkg_id'], $item['stt'], $safeSku, time(), $uniq, $ext);
                $filePath = $uploadDir . '/' . $fileName;
                if (@file_put_contents($filePath, $bin, LOCK_EX) === false) {
                    flock($fp, LOCK_UN);
                    fclose($fp);
                    http_response_code(500);
                    echo json_encode(array("ok" => false, "error" => "Không thể lưu file ảnh lên thư mục /kho/uploads/"), JSON_UNESCAPED_UNICODE);
                    exit;
                }
                $item['img_real'] = '/kho/uploads/' . $fileName;
                $item['image_type'] = 'WAREHOUSE_REAL';
                $item['photo_uploaded_by'] = $currentUser['name'];
                $item['photo_uploaded_at'] = $now;
            }

            if (!isset($item['revision_history']) || !is_array($item['revision_history'])) {
                $item['revision_history'] = array();
            }
            $item['revision_history'][] = array(
                'timestamp' => $now,
                'user_id'   => $currentUser['id'],
                'user_name' => $currentUser['name'],
                'role'      => $currentUser['role'],
                'action'    => 'UPDATE_ITEM',
                'old'       => $oldSnapshot,
                'new'       => array(
                    'qty_actual' => $item['qty_actual'],
                    'status'     => $item['status'],
                    'checked'    => $item['checked']
                )
            );

            $updatedItem = $item;
            break;
        }
    }
    unset($item);

    if (!$updatedItem) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(404);
        echo json_encode(array("ok" => false, "error" => "Không tìm thấy mã sản phẩm trong kho"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $batchSummary = wms_recompute_batch_lifecycle($db, $targetBatchId);
    $db['updated_at'] = $now;
    $newJson = json_encode($db, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if ($newJson === false || strlen($newJson) < 1000) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Lỗi đóng gói JSON trước khi lưu"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    if (!wms_store_valid_json_snapshot($backupFile, $contents)) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Không thể sao lưu dữ liệu hiện tại trước khi ghi."), JSON_UNESCAPED_UNICODE);
        exit;
    }
    if (!$paths['is_sandbox']) {
        $hourlyBackup = $baseDir . '/data/wms_500kg.backup_' . date('Ymd_H') . '.json';
        if (!file_exists($hourlyBackup)) {
            if (!wms_store_valid_json_snapshot($hourlyBackup, $contents)) {
                flock($fp, LOCK_UN);
                fclose($fp);
                http_response_code(500);
                echo json_encode(array("ok" => false, "error" => "Không thể tạo bản sao theo giờ trước khi ghi."), JSON_UNESCAPED_UNICODE);
                exit;
            }
        }
    }

    wms_finalize_api_mutation($fp, $newJson, $contents, $paths, $currentUser, 'UPDATE_ITEM', $targetBatchId, $itemId, array(
        'qty_actual' => $updatedItem['qty_actual'],
        'status'     => $updatedItem['status'],
        'checked'    => $updatedItem['checked']
    ), isset($updatedItem['note']) ? $updatedItem['note'] : '');

    echo json_encode(array(
        "ok"            => true,
        "item"          => $updatedItem,
        "batch_summary" => $batchSummary,
        "updated_at"    => $db['updated_at']
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

// ============================================================================
// UPDATE ACCOUNTING COST & ROUNDING DIFFERENCE (ACCOUNTANT / ADMIN ONLY)
// ============================================================================
if ($action === 'update_accounting_cost' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    header("Content-Type: application/json; charset=utf-8");
    wms_require_roles($currentUser, array('ADMIN', 'APPROVER', 'ACCOUNTANT'));

    $rawInput = file_get_contents('php://input');
    $payload = json_decode($rawInput, true);
    if (!is_array($payload)) {
        http_response_code(400);
        echo json_encode(array("ok" => false, "error" => "Payload không hợp lệ"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $itemId = isset($payload['id']) ? trim((string)$payload['id']) : '';
    $allocatedTotal = isset($payload['accounting_allocated_total_vnd']) ? floatval($payload['accounting_allocated_total_vnd']) : null;
    $roundedUnit = isset($payload['sapo_unit_cost_rounded']) && $payload['sapo_unit_cost_rounded'] !== '' && $payload['sapo_unit_cost_rounded'] !== null
        ? round(floatval($payload['sapo_unit_cost_rounded']))
        : null;
    $sourceRef = isset($payload['cost_source_ref']) && trim((string)$payload['cost_source_ref']) !== ''
        ? trim((string)$payload['cost_source_ref'])
        : 'TONG_HOP_TON_KHO (Kế toán xác nhận)';

    if ($itemId === '' || $allocatedTotal === null || $allocatedTotal <= 0) {
        http_response_code(422);
        echo json_encode(array("ok" => false, "error" => "Vui lòng cung cấp mã dòng (id) và tổng giá trị kế toán phân bổ hợp lệ (> 0)."), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $fp = @fopen($dataFile, 'c+');
    if ($fp === false || !flock($fp, LOCK_EX)) {
        if ($fp) fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Không thể khóa file dữ liệu"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $contents = stream_get_contents($fp);
    $db = json_decode($contents, true);
    $updatedItem = null;
    $targetBatchId = 'STOCK_500KG';
    $now = date('Y-m-d H:i:s');

    foreach ($db['items'] as &$item) {
        if ($item['id'] === $itemId) {
            $targetBatchId = isset($item['batch_id']) ? $item['batch_id'] : 'STOCK_500KG';
            $delivered = isset($item['qty_delivered']) ? floatval($item['qty_delivered']) : 0;
            $qtyBasis = ($item['qty_actual'] !== null && floatval($item['qty_actual']) + $delivered > 0)
                ? (floatval($item['qty_actual']) + $delivered)
                : floatval($item['qty_invoice']);
            if ($qtyBasis <= 0) $qtyBasis = 1;

            $exactUnit = round($allocatedTotal / $qtyBasis, 4);
            if ($roundedUnit === null) {
                $roundedUnit = round($exactUnit);
            }
            $sapoLineTotal = $roundedUnit * $qtyBasis;
            $roundingDiff = round($sapoLineTotal - $allocatedTotal, 2);

            if (!isset($item['estimated_cost_vnd'])) {
                $item['estimated_cost_vnd'] = isset($item['cost_vnd']) ? $item['cost_vnd'] : 0;
                $item['estimated_cost_label'] = '[ƯỚC TÍNH - CHƯA DÙNG NHẬP SAPO]';
            }

            $item['accounting_allocated_total_vnd'] = $allocatedTotal;
            $item['accounting_unit_cost_exact'] = $exactUnit;
            $item['sapo_unit_cost_rounded'] = (int)$roundedUnit;
            $item['sapo_line_total_vnd'] = $sapoLineTotal;
            $item['rounding_diff_vnd'] = $roundingDiff;
            $item['cost_status'] = 'ACCOUNTING_CONFIRMED';
            $item['cost_source_ref'] = $sourceRef;
            $item['cost_verified_by'] = $currentUser['name'] . ' (' . $currentUser['role'] . ')';
            $item['cost_verified_at'] = $now;

            $item['revision_history'][] = array(
                'timestamp' => $now,
                'user_id'   => $currentUser['id'],
                'user_name' => $currentUser['name'],
                'role'      => $currentUser['role'],
                'action'    => 'CONFIRM_ACCOUNTING_COST',
                'summary'   => sprintf("Xác nhận giá vốn KT: Tổng phân bổ %s đ -> Đơn giá tròn Sapo %s đ (Lệch làm tròn: %s đ)", number_format($allocatedTotal, 2), number_format($roundedUnit, 0), $roundingDiff)
            );
            $updatedItem = $item;
            break;
        }
    }
    unset($item);

    if (!$updatedItem) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(404);
        echo json_encode(array("ok" => false, "error" => "Không tìm thấy dòng hàng $itemId"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $batchSummary = wms_recompute_batch_lifecycle($db, $targetBatchId);
    $db['updated_at'] = $now;
    $newJson = json_encode($db, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if (!wms_store_valid_json_snapshot($backupFile, $contents)) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Không thể sao lưu dữ liệu hiện tại trước khi ghi."), JSON_UNESCAPED_UNICODE);
        exit;
    }
    wms_finalize_api_mutation($fp, $newJson, $contents, $paths, $currentUser, 'CONFIRM_ACCOUNTING_COST', $targetBatchId, $itemId, array(
        'accounting_allocated_total_vnd' => $allocatedTotal,
        'sapo_unit_cost_rounded'         => $updatedItem['sapo_unit_cost_rounded'],
        'rounding_diff_vnd'              => $updatedItem['rounding_diff_vnd']
    ), $sourceRef);

    echo json_encode(array(
        'ok'            => true,
        'item'          => $updatedItem,
        'batch_summary' => $batchSummary
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

// ============================================================================
// VERIFY ITEM FOR SAPO HANDOVER (IMAGE + SAPO SKU + COST + PHYSICAL COUNT GATE)
// ============================================================================
if ($action === 'verify_item_handover' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    header("Content-Type: application/json; charset=utf-8");
    wms_require_roles($currentUser, array('ADMIN', 'APPROVER', 'ACCOUNTANT'));

    $rawInput = file_get_contents('php://input');
    $payload = json_decode($rawInput, true);
    if (!is_array($payload)) {
        http_response_code(400);
        echo json_encode(array("ok" => false, "error" => "Payload không hợp lệ"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $itemId = isset($payload['id']) ? trim((string)$payload['id']) : '';
    $sapoSku = isset($payload['sapo_sku']) ? trim((string)$payload['sapo_sku']) : '';
    $verifiedImg = isset($payload['verified_image_url']) ? trim((string)$payload['verified_image_url']) : '';
    $imageType = isset($payload['image_type']) ? trim((string)$payload['image_type']) : '';
    $sapoExists = isset($payload['sapo_product_exists']) ? (bool)$payload['sapo_product_exists'] : false;

    if ($itemId === '') {
        http_response_code(422);
        echo json_encode(array("ok" => false, "error" => "Thiếu mã dòng (id)"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $fp = @fopen($dataFile, 'c+');
    if ($fp === false || !flock($fp, LOCK_EX)) {
        if ($fp) fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Không thể khóa file dữ liệu"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $contents = stream_get_contents($fp);
    $db = json_decode($contents, true);
    $updatedItem = null;
    $targetBatchId = 'STOCK_500KG';
    $now = date('Y-m-d H:i:s');

    foreach ($db['items'] as &$item) {
        if ($item['id'] === $itemId) {
            $targetBatchId = isset($item['batch_id']) ? $item['batch_id'] : 'STOCK_500KG';

            // Gate 1: Must have physical count verified (not null and not UNALLOCATED / OVERAGE_HOLD)
            $allocSt = isset($item['allocation_status']) ? $item['allocation_status'] : '';
            if ($item['qty_actual'] === null || strpos($allocSt, 'UNALLOCATED') !== false || $allocSt === 'OVERAGE_HOLD') {
                flock($fp, LOCK_UN);
                fclose($fp);
                http_response_code(422);
                echo json_encode(array("ok" => false, "error" => "Không thể duyệt bàn giao Sapo khi dòng hàng chưa chốt số lượng thực nhận hoặc đang treo phân bổ / thừa hàng."), JSON_UNESCAPED_UNICODE);
                exit;
            }

            // Gate 2: Must have ACCOUNTING_CONFIRMED cost if received qty > 0
            $delivered = isset($item['qty_delivered']) ? floatval($item['qty_delivered']) : 0;
            $receivedVerified = floatval($item['qty_actual']) + $delivered;
            $costSt = isset($item['cost_status']) ? $item['cost_status'] : 'ESTIMATED';
            if ($receivedVerified > 0 && $costSt !== 'ACCOUNTING_CONFIRMED') {
                flock($fp, LOCK_UN);
                fclose($fp);
                http_response_code(422);
                echo json_encode(array("ok" => false, "error" => "Không thể duyệt bàn giao Sapo khi giá vốn vẫn đang ở trạng thái Ước tính (chưa có Kế toán xác nhận giá vốn phân bổ)."), JSON_UNESCAPED_UNICODE);
                exit;
            }

            // Gate 3: Must have valid verified image URL
            $chosenImg = $verifiedImg !== '' ? $verifiedImg : (!empty($item['img_real']) ? $item['img_real'] : (wms_is_valid_studio_image($item['img_studio']) ? $item['img_studio'] : ''));
            if ($chosenImg === '' || !wms_is_valid_studio_image($chosenImg)) {
                flock($fp, LOCK_UN);
                fclose($fp);
                http_response_code(422);
                echo json_encode(array("ok" => false, "error" => "Bắt buộc phải có link ảnh hợp lệ và được xác nhận đúng SKU trước khi duyệt xuất Sapo."), JSON_UNESCAPED_UNICODE);
                exit;
            }

            $item['sapo_sku'] = $sapoSku !== '' ? $sapoSku : $item['sku'];
            $item['sapo_product_exists'] = $sapoExists;
            $item['verified_image_url'] = $chosenImg;
            $item['image_type'] = $imageType !== '' ? $imageType : (!empty($item['img_real']) && $chosenImg === $item['img_real'] ? 'WAREHOUSE_REAL' : 'STUDIO_MANUFACTURER');
            $item['image_verified'] = true;
            $item['image_verified_by'] = $currentUser['name'] . ' (' . $currentUser['role'] . ')';
            $item['image_verified_at'] = $now;
            $item['suggestion_status'] = 'VERIFIED';
            $item['handover_status'] = 'INSPECTED_VERIFIED';

            $item['revision_history'][] = array(
                'timestamp' => $now,
                'user_id'   => $currentUser['id'],
                'user_name' => $currentUser['name'],
                'role'      => $currentUser['role'],
                'action'    => 'VERIFY_ITEM_HANDOVER',
                'summary'   => "Duyệt điều kiện bàn giao Sapo (SKU Sapo: " . $item['sapo_sku'] . ", Ảnh: " . $item['image_type'] . ")"
            );

            $updatedItem = $item;
            break;
        }
    }
    unset($item);

    if (!$updatedItem) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(404);
        echo json_encode(array("ok" => false, "error" => "Không tìm thấy dòng hàng $itemId"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $batchSummary = wms_recompute_batch_lifecycle($db, $targetBatchId);
    $db['updated_at'] = $now;
    $newJson = json_encode($db, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if (!wms_store_valid_json_snapshot($backupFile, $contents)) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Không thể sao lưu dữ liệu hiện tại trước khi ghi."), JSON_UNESCAPED_UNICODE);
        exit;
    }
    wms_finalize_api_mutation($fp, $newJson, $contents, $paths, $currentUser, 'VERIFY_ITEM_HANDOVER', $targetBatchId, $itemId, array(
        'sapo_sku'           => $updatedItem['sapo_sku'],
        'verified_image_url' => $updatedItem['verified_image_url'],
        'handover_status'    => 'INSPECTED_VERIFIED'
    ), 'Duyệt bàn giao Sapo');

    echo json_encode(array(
        'ok'            => true,
        'item'          => $updatedItem,
        'batch_summary' => $batchSummary
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

// ============================================================================
// EXPORT SAPO HANDOVER PACKAGE (JSON CONTRACT / SAPO CATALOG CSV / SAPO PO CSV)
// ============================================================================
if ($action === 'export_sapo_handover') {
    wms_require_roles($currentUser, array('ADMIN', 'APPROVER', 'ACCOUNTANT'));

    $batchFilter = isset($_GET['batch']) ? trim((string)$_GET['batch']) : '';
    $mode = isset($_GET['mode']) ? strtolower(trim((string)$_GET['mode'])) : 'handover_json';

    if (!file_exists($dataFile)) {
        http_response_code(404);
        echo json_encode(array("ok" => false, "error" => "Data file not found"));
        exit;
    }

    $dbContents = wms_read_locked_contents($dataFile);
    $db = is_string($dbContents) ? json_decode($dbContents, true) : null;
    if (!is_array($db) || !isset($db['items'])) {
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Snapshot kho không hợp lệ"), JSON_UNESCAPED_UNICODE);
        exit;
    }
    $hostUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http") . "://" . (isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : 'protools.com.vn');

    $eligibleRecords = array();
    $blockedRecords = array();

    foreach ($db['items'] as $it) {
        $bId = isset($it['batch_id']) ? $it['batch_id'] : 'STOCK_500KG';
        if ($batchFilter !== '' && $batchFilter !== 'ALL' && $bId !== $batchFilter) {
            continue;
        }

        // Check if already imported to Sapo without a full return PRN
        $ponCode = isset($it['sapo_import_result']['pon_code']) ? $it['sapo_import_result']['pon_code'] : null;
        $pcnCode = isset($it['sapo_import_result']['pcn_code']) ? $it['sapo_import_result']['pcn_code'] : null;
        $prnCode = isset($it['sapo_import_result']['return_prn_code']) ? $it['sapo_import_result']['return_prn_code'] : null;
        if ((!empty($ponCode) || !empty($pcnCode)) && empty($prnCode)) {
            $blockedRecords[] = array(
                'source_line_id' => $it['id'],
                'sku'            => $it['sku'],
                'reason'         => "Đã nhập Sapo tại phiếu $ponCode / $pcnCode (Chặn xuất trùng lần 2)"
            );
            continue;
        }

        $delivered = isset($it['qty_delivered']) ? floatval($it['qty_delivered']) : 0;
        // Total received verified on the inbound shipment = current remaining actual + already delivered out
        $qtyReceivedVerified = ($it['qty_actual'] !== null) ? (floatval($it['qty_actual']) + $delivered) : 0;
        $qtyShortage = isset($it['qty_shortage']) ? floatval($it['qty_shortage']) : max(0, floatval($it['qty_invoice']) - $qtyReceivedVerified);

        $handoverSt = isset($it['handover_status']) ? $it['handover_status'] : '';
        $costSt = isset($it['cost_status']) ? $it['cost_status'] : 'ESTIMATED';

        if ($handoverSt !== 'INSPECTED_VERIFIED' || ($qtyReceivedVerified > 0 && $costSt !== 'ACCOUNTING_CONFIRMED')) {
            $blockedRecords[] = array(
                'source_line_id' => $it['id'],
                'sku'            => $it['sku'],
                'reason'         => "Chưa đủ điều kiện duyệt bàn giao (handover_status=$handoverSt, cost_status=$costSt)"
            );
            continue;
        }

        $imgUrl = !empty($it['verified_image_url']) ? $it['verified_image_url'] : (!empty($it['img_real']) ? $it['img_real'] : $it['img_studio']);
        if (strpos($imgUrl, '/') === 0) {
            $imgUrl = $hostUrl . $imgUrl;
        }

        $eligibleRecords[] = array(
            'batch_id'                    => $bId,
            'source_line_id'              => isset($it['source_line_id']) ? $it['source_line_id'] : $it['id'],
            'source_doc_ref'              => isset($it['source_doc_ref']) ? $it['source_doc_ref'] : array('batch_name' => isset($it['batch_name']) ? $it['batch_name'] : $bId),
            'manufacturer_sku'            => $it['sku'],
            'sapo_sku'                    => !empty($it['sapo_sku']) ? $it['sapo_sku'] : $it['sku'],
            'sapo_product_exists'         => !empty($it['sapo_product_exists']),
            'product_type_code'           => isset($it['product_type_code']) ? $it['product_type_code'] : 'PGN0025',
            'branch_code'                 => isset($it['branch_code']) ? $it['branch_code'] : 'CN3',
            'name_vn'                     => $it['name_vn'],
            'desc_en'                     => $it['desc_en'],
            'gtin'                        => isset($it['gtin']) ? $it['gtin'] : '',
            'unit'                        => $it['unit'],
            'qty_invoice'                 => floatval($it['qty_invoice']),
            'qty_received_verified'       => $qtyReceivedVerified,
            'qty_current_on_hand'         => floatval($it['qty_actual']),
            'qty_shortage'                => $qtyShortage,
            'qty_delivered_after_receipt' => $delivered,
            'delivery_ref'                => isset($it['delivery_ref']) ? $it['delivery_ref'] : null,
            'approved_unit_cost_vnd'      => (int)$it['sapo_unit_cost_rounded'],
            'accounting_allocated_vnd'    => floatval($it['accounting_allocated_total_vnd']),
            'rounding_diff_vnd'           => floatval($it['rounding_diff_vnd']),
            'sell_vnd'                    => isset($it['sell_vnd']) ? floatval($it['sell_vnd']) : 0,
            'verified_image_url'          => $imgUrl,
            'storage_location'            => isset($it['loc_code']) ? $it['loc_code'] : $it['box_code'],
            'note'                        => isset($it['note']) ? $it['note'] : ''
        );
    }

    if ($mode === 'sapo_catalog_csv') {
        $safeBatchName = preg_replace('/[^A-Za-z0-9_-]/', '_', $batchFilter ? $batchFilter : 'ALL');
        $filename = "Sapo_Mau1_Danh_Muc_San_Pham_Moi_" . $safeBatchName . "_" . date('Ymd_His') . ".csv";
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="' . $filename . '"');
        $out = fopen('php://output', 'w');
        fprintf($out, chr(0xEF) . chr(0xBB) . chr(0xBF));
        fputcsv($out, array(
            'Mã SKU (Sapo)',
            'Mã SKU Hãng (Murrplastik)',
            'Tên sản phẩm',
            'Mã loại sản phẩm',
            'Loại sản phẩm',
            'Nhãn hiệu',
            'Đơn vị tính',
            'Mã vạch (Barcode/GTIN)',
            'Tồn kho ban đầu (Bắt buộc = 0 khi nhập qua PON)',
            'Chi nhánh',
            'Giá bán lẻ đề xuất',
            'Ảnh đại diện (Cùng dòng SKU đã duyệt)',
            'Vị trí lưu kho',
            'Mã dòng nguồn (Traceability)'
        ));
        $seenCatalogSkus = array();
        foreach ($eligibleRecords as $rec) {
            if ($rec['sapo_product_exists']) continue;
            if (isset($seenCatalogSkus[$rec['sapo_sku']])) continue;
            $seenCatalogSkus[$rec['sapo_sku']] = true;
            fputcsv($out, wms_csv_safe_row(array(
                $rec['sapo_sku'],
                $rec['manufacturer_sku'],
                $rec['name_vn'] . ' (' . $rec['desc_en'] . ')',
                $rec['product_type_code'],
                'KHO MURRPLASTIK',
                'Murrplastik',
                $rec['unit'],
                $rec['gtin'],
                0, // Initial stock strictly 0 per SPEC_SAPO_PREPARATION_DRAFT.md
                $rec['branch_code'],
                $rec['sell_vnd'],
                $rec['verified_image_url'],
                $rec['storage_location'],
                $rec['batch_id'] . ':' . $rec['source_line_id']
            )));
        }
        fclose($out);
        exit;
    }

    if ($mode === 'sapo_po_csv') {
        $safeBatchName = preg_replace('/[^A-Za-z0-9_-]/', '_', $batchFilter ? $batchFilter : 'ALL');
        $filename = "Sapo_Mau2_Don_Nhap_Hang_" . $safeBatchName . "_" . date('Ymd_His') . ".csv";
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="' . $filename . '"');
        $out = fopen('php://output', 'w');
        fprintf($out, chr(0xEF) . chr(0xBB) . chr(0xBF));
        fputcsv($out, array(
            'Mã lô (Batch)',
            'Mã dòng nguồn (Source Line ID)',
            'Chi nhánh nhập',
            'Mã SKU (Sapo)',
            'Tên sản phẩm',
            'Đơn vị',
            'Số lượng thực nhận (Đưa vào đơn nhập)',
            'Đơn giá nhập đã duyệt (Nguyên VNĐ)',
            'Thành tiền đơn nhập Sapo (VNĐ)',
            'Tổng kế toán phân bổ gốc (VNĐ)',
            'Chênh lệch làm tròn (VNĐ)',
            'Số lượng thiếu (Tách riêng - Không nhập)',
            'Lượng đã xuất giao khách (Thủ kho trừ riêng)',
            'Ảnh xác nhận (Cùng dòng SKU)',
            'Ghi chú đối soát'
        ));
        foreach ($eligibleRecords as $rec) {
            if ($rec['qty_received_verified'] <= 0) continue; // Never put 0 or missing items into PO
            $lineTotal = $rec['approved_unit_cost_vnd'] * $rec['qty_received_verified'];
            fputcsv($out, wms_csv_safe_row(array(
                $rec['batch_id'],
                $rec['source_line_id'],
                $rec['branch_code'],
                $rec['sapo_sku'],
                $rec['name_vn'],
                $rec['unit'],
                $rec['qty_received_verified'],
                $rec['approved_unit_cost_vnd'],
                $lineTotal,
                $rec['accounting_allocated_vnd'],
                $rec['rounding_diff_vnd'],
                $rec['qty_shortage'],
                $rec['qty_delivered_after_receipt'],
                $rec['verified_image_url'],
                $rec['note']
            )));
        }
        fclose($out);
        exit;
    }

    header("Content-Type: application/json; charset=utf-8");
    echo json_encode(array(
        'ok'               => true,
        'batch_filter'     => $batchFilter ? $batchFilter : 'ALL',
        'eligible_count'   => count($eligibleRecords),
        'blocked_count'    => count($blockedRecords),
        'eligible_records' => $eligibleRecords,
        'blocked_records'  => $blockedRecords
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

// ============================================================================
// RECORD SAPO IMPORT RESULT (PON / PCN / PRN) TO LOCK AGAINST RE-IMPORT
// ============================================================================
if ($action === 'record_sapo_import' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    header("Content-Type: application/json; charset=utf-8");
    wms_require_roles($currentUser, array('ADMIN', 'APPROVER', 'ACCOUNTANT'));

    $rawInput = file_get_contents('php://input');
    $payload = json_decode($rawInput, true);
    if (!is_array($payload)) {
        http_response_code(400);
        echo json_encode(array("ok" => false, "error" => "Payload không hợp lệ"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $batchId = isset($payload['batch_id']) ? trim((string)$payload['batch_id']) : '';
    $lineIds = isset($payload['line_ids']) && is_array($payload['line_ids']) ? $payload['line_ids'] : array();
    $ponCode = isset($payload['pon_code']) ? strtoupper(trim((string)$payload['pon_code'])) : '';
    $pcnCode = isset($payload['pcn_code']) ? strtoupper(trim((string)$payload['pcn_code'])) : '';
    $prnCode = isset($payload['return_prn_code']) ? strtoupper(trim((string)$payload['return_prn_code'])) : '';
    $note = isset($payload['note']) ? trim((string)$payload['note']) : '';

    if ($ponCode === '' && $pcnCode === '') {
        http_response_code(422);
        echo json_encode(array("ok" => false, "error" => "Bắt buộc nhập mã đơn nhập PON... hoặc mã phiếu nhập kho PCN... từ Sapo."), JSON_UNESCAPED_UNICODE);
        exit;
    }
    if ($batchId === '' && empty($lineIds)) {
        http_response_code(422);
        echo json_encode(array("ok" => false, "error" => "Cần chỉ định batch_id hoặc danh sách line_ids được nhập Sapo."), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $fp = @fopen($dataFile, 'c+');
    if ($fp === false || !flock($fp, LOCK_EX)) {
        if ($fp) fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Không thể khóa file dữ liệu"), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $contents = stream_get_contents($fp);
    $db = json_decode($contents, true);
    $now = date('Y-m-d H:i:s');
    $updatedCount = 0;
    $affectedBatches = array();

    foreach ($db['items'] as &$item) {
        $itemBatch = isset($item['batch_id']) ? $item['batch_id'] : 'STOCK_500KG';
        $matches = (!empty($lineIds) && in_array($item['id'], $lineIds, true)) || (empty($lineIds) && $itemBatch === $batchId);
        if ($matches) {
            $item['sapo_import_result'] = array(
                'status'          => $prnCode !== '' ? 'RETURNED_REOPENED' : 'IMPORTED',
                'pon_code'        => $ponCode !== '' ? $ponCode : null,
                'pcn_code'        => $pcnCode !== '' ? $pcnCode : null,
                'return_prn_code' => $prnCode !== '' ? $prnCode : null,
                'imported_by'     => $currentUser['name'] . ' (' . $currentUser['role'] . ')',
                'imported_at'     => $now,
                'note'            => $note
            );
            $item['handover_status'] = $prnCode !== '' ? 'INSPECTED_VERIFIED' : 'HANDED_OVER_SAPO';
            $item['revision_history'][] = array(
                'timestamp' => $now,
                'user_id'   => $currentUser['id'],
                'user_name' => $currentUser['name'],
                'role'      => $currentUser['role'],
                'action'    => 'RECORD_SAPO_IMPORT',
                'summary'   => "Ghi nhận kết quả nhập Sapo: PON=$ponCode, PCN=$pcnCode" . ($prnCode ? ", PRN=$prnCode" : "")
            );
            $affectedBatches[$itemBatch] = true;
            $updatedCount++;
        }
    }
    unset($item);

    foreach (array_keys($affectedBatches) as $bKey) {
        wms_recompute_batch_lifecycle($db, $bKey);
    }

    $db['updated_at'] = $now;
    $newJson = json_encode($db, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if (!wms_store_valid_json_snapshot($backupFile, $contents)) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Không thể sao lưu dữ liệu hiện tại trước khi ghi."), JSON_UNESCAPED_UNICODE);
        exit;
    }
    wms_finalize_api_mutation($fp, $newJson, $contents, $paths, $currentUser, 'RECORD_SAPO_IMPORT', $batchId ? $batchId : 'MULTI', implode(',', $lineIds), array(
        'pon_code'      => $ponCode,
        'pcn_code'      => $pcnCode,
        'updated_count' => $updatedCount
    ), $note);

    echo json_encode(array(
        'ok'            => true,
        'updated_count' => $updatedCount,
        'pon_code'      => $ponCode,
        'pcn_code'      => $pcnCode,
        'updated_at'    => $now
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

if ($action === 'export_sapo_csv') {
    wms_require_roles($currentUser, array('ADMIN', 'APPROVER', 'PREPARER', 'ACCOUNTANT', 'WAREHOUSE'));
    if (!file_exists($dataFile)) {
        http_response_code(404);
        echo "Data file not found";
        exit;
    }
    $dbContents = wms_read_locked_contents($dataFile);
    $db = is_string($dbContents) ? json_decode($dbContents, true) : null;
    if (!is_array($db) || !isset($db['items'])) {
        http_response_code(500);
        echo json_encode(array("ok" => false, "error" => "Snapshot kho không hợp lệ"), JSON_UNESCAPED_UNICODE);
        exit;
    }
    $batchFilter = isset($_GET['batch']) ? trim((string)$_GET['batch']) : 'ALL';
    $safeBatchName = preg_replace('/[^A-Za-z0-9_-]/', '_', $batchFilter ? $batchFilter : 'ALL');
    $canSeeCost = wms_can_see_accounting_cost($currentUser);
    $filename = "Ban_Giao_Kho_Sapo_Murrplastik_" . $safeBatchName . "_" . date('Ymd_His') . ".csv";

    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');

    $out = fopen('php://output', 'w');
    fprintf($out, chr(0xEF) . chr(0xBB) . chr(0xBF));

    fputcsv($out, array(
        'Mã Dòng Nguồn (Source Line ID)',
        'Mã Lô (Batch ID)',
        'Tên Lô Hàng',
        'Dự Án Khách Hàng',
        'Thùng Gốc (PL)',
        'STT Trong Thùng',
        'Trạng Thái Kiểm',
        'Mã SKU Hãng (Murrplastik)',
        'Mã SKU Sapo',
        'Mã Vạch Tem (Barcode)',
        'Mã GTIN/EAN',
        'Tên Sản Phẩm (Tiếng Việt Khai Hải Quan - Dùng Nhập Sapo)',
        'Tên Kỹ Thuật Hãng (English)',
        'Nhóm Chủng Loại',
        'Đơn Vị Tính',
        'SL Theo Packing List',
        'SL Thực Nhận Đã Kiểm',
        'SL Hàng Thiếu (Không Nhập)',
        'SL Đã Xuất Giao Khách',
        'SL Tồn Hiện Tại Tại Kho',
        'Mã Hộp Phân Loại (BOX)',
        'Tên Hộp Phân Loại (Gom Cùng Loại)',
        'Vị Trí Kệ - Tầng - Hộp',
        'Giá Ước Tính (VNĐ)',
        'Giá Vốn Kế Toán Đã Duyệt (VNĐ)',
        'Chênh Lệch Làm Tròn (VNĐ)',
        'Trạng Thái Giá Vốn',
        'Giá Bán Đề Xuất Chưa VAT (VNĐ)',
        'Mã HS Hải Quan',
        'Link Ảnh Đã Xác Nhận (Cùng Dòng SKU)',
        'Link Ảnh Thực Tế Chụp Tại Kho',
        'Link Ảnh Studio Hãng (Murrplastik)',
        'Mã Phiếu Nhập Sapo (PON / PCN)',
        'Người Kiểm / Cập Nhật',
        'Ghi Chú Kiểm Kho',
        'Thời Gian Cập Nhật'
    ));

    $hostUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http") . "://" . (isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : 'protools.com.vn');

    foreach ($db['items'] as $it) {
        $itemBatch = isset($it['batch_id']) ? $it['batch_id'] : 'STOCK_500KG';
        if ($batchFilter !== '' && $batchFilter !== 'ALL' && $batchFilter !== 'all' && $itemBatch !== $batchFilter) {
            continue;
        }
        $realImgFull = !empty($it['img_real']) ? ($hostUrl . $it['img_real']) : '';
        $verifiedImgFull = !empty($it['verified_image_url'])
            ? (strpos($it['verified_image_url'], '/') === 0 ? ($hostUrl . $it['verified_image_url']) : $it['verified_image_url'])
            : ($realImgFull !== '' ? $realImgFull : $it['img_studio']);

        $delivered = isset($it['qty_delivered']) ? floatval($it['qty_delivered']) : 0;
        $receivedTotal = ($it['qty_actual'] !== null) ? (floatval($it['qty_actual']) + $delivered) : '';
        $shortage = isset($it['qty_shortage']) ? $it['qty_shortage'] : 0;
        $ponPcn = '';
        if (!empty($it['sapo_import_result']['pon_code']) || !empty($it['sapo_import_result']['pcn_code'])) {
            $ponPcn = trim((isset($it['sapo_import_result']['pon_code']) ? $it['sapo_import_result']['pon_code'] : '') . ' / ' . (isset($it['sapo_import_result']['pcn_code']) ? $it['sapo_import_result']['pcn_code'] : ''), ' /');
        }

        fputcsv($out, wms_csv_safe_row(array_map(function($val) {
            return ($val !== null) ? (string)$val : '';
        }, array(
            isset($it['source_line_id']) ? $it['source_line_id'] : $it['id'],
            $itemBatch,
            isset($it['batch_name']) ? $it['batch_name'] : 'Lô 500kg',
            isset($it['customer_project']) ? $it['customer_project'] : 'Tồn kho',
            $it['pkg_name'],
            $it['stt'],
            $it['status'],
            $it['sku'],
            isset($it['sapo_sku']) ? $it['sapo_sku'] : $it['sku'],
            $it['barcode_mp'],
            $it['gtin'],
            $it['name_vn'],
            $it['desc_en'],
            $it['cat'],
            $it['unit'],
            $it['qty_invoice'],
            $receivedTotal,
            $shortage,
            $delivered,
            $it['qty_actual'] !== null ? $it['qty_actual'] : '',
            $it['box_code'],
            $it['box_name'],
            $it['loc_code'],
            $canSeeCost ? (isset($it['estimated_cost_vnd']) ? $it['estimated_cost_vnd'] : $it['cost_vnd']) : 'ẨN THEO QUYỀN',
            $canSeeCost ? (isset($it['sapo_unit_cost_rounded']) ? $it['sapo_unit_cost_rounded'] : '') : 'ẨN THEO QUYỀN',
            $canSeeCost ? (isset($it['rounding_diff_vnd']) ? $it['rounding_diff_vnd'] : '') : '',
            isset($it['cost_status']) ? $it['cost_status'] : 'ESTIMATED',
            $it['sell_vnd'],
            $it['hs_code'],
            $verifiedImgFull,
            $realImgFull,
            $it['img_studio'],
            $ponPcn,
            isset($it['inspected_by']) ? $it['inspected_by'] : '',
            $it['note'],
            $it['checked_at']
        ))));
    }
    fclose($out);
    exit;
}

http_response_code(400);
echo json_encode(array("error" => "Invalid action"));
