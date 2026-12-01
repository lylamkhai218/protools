<?php
/**
 * T&T VINA WMS - MULTI-BATCH LIFECYCLE, ACCOUNTING RECONCILIATION & SAPO HANDOVER SERVICE
 * Compatible with PHP 5.6+ and PHP 8.x
 * Spec Reference: specs/002-wms-batch-sapo-handover/
 */

// Load server-only secrets outside git if deployed on host
if (file_exists(__DIR__ . '/wms_secrets.local.php')) {
    require_once __DIR__ . '/wms_secrets.local.php';
}

// Telegram 2FA Configuration (@ttvina_bot)
if (!defined('TELEGRAM_BOT_TOKEN')) {
    define('TELEGRAM_BOT_TOKEN', getenv('TELEGRAM_BOT_TOKEN') !== false ? getenv('TELEGRAM_BOT_TOKEN') : '');
}
if (!defined('TELEGRAM_CHAT_ID')) {
    define('TELEGRAM_CHAT_ID', getenv('TELEGRAM_CHAT_ID') !== false ? getenv('TELEGRAM_CHAT_ID') : '');
}

/**
 * Danh sách tài khoản vận hành nội bộ (password hash nạp từ wms_secrets.local.php hoặc env)
 */
function wms_get_operators_roster() {
    $bcryptPass = defined('TTVINA_WMS_BCRYPT_PASS')
        ? TTVINA_WMS_BCRYPT_PASS
        : (getenv('TTVINA_WMS_BCRYPT_PASS') !== false ? getenv('TTVINA_WMS_BCRYPT_PASS') : '');

    $khaiAccount = array(
        'id'            => 'USR-ADMIN-KHAILL',
        'username'      => 'khaill',
        'code'          => 'khaill',
        'name'          => 'Anh Khải (Toàn quyền)',
        'email'         => 'khai.murrplastik@t2tvina.com',
        'role'          => 'ADMIN',
        'password_hash' => $bcryptPass
    );
    $diepAccount = array(
        'id'            => 'USR-WH-DIEPDN',
        'username'      => 'diepdn',
        'code'          => 'diepdn',
        'name'          => 'Chị Điệp (Thủ kho)',
        'email'         => 'diep.kho@t2tvina.com',
        'role'          => 'WAREHOUSE',
        'password_hash' => $bcryptPass
    );
    return array(
        'khaill'    => $khaiAccount,
        'diepdn'    => $diepAccount,
        'admin'     => $khaiAccount,
        'diep'      => $diepAccount,
        'warehouse' => $diepAccount
    );
}

/**
 * Phát mã OTP 2FA 6 số bảo mật qua Telegram Bot @ttvina_bot
 */
function wms_send_telegram_otp($otp, $user, $ip = '') {
    $token = defined('TELEGRAM_BOT_TOKEN') ? TELEGRAM_BOT_TOKEN : '';
    $chat_id = defined('TELEGRAM_CHAT_ID') ? TELEGRAM_CHAT_ID : '';
    if ($token === '' || $chat_id === '') {
        return false;
    }

    if (empty($ip)) {
        $ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '0.0.0.0';
    }

    $userName = isset($user['name']) ? $user['name'] : 'Thủ kho';
    $userUname = isset($user['username']) ? $user['username'] : (isset($user['code']) ? $user['code'] : 'user');
    $userRole = isset($user['role']) ? $user['role'] : 'WAREHOUSE';

    $tag = "[TTVINA WMS AN NINH]";
    $title = "MÃ XÁC THỰC ĐĂNG NHẬP 2FA";
    $msg = "<b>$tag</b> - <i>$title</i>\n"
         . "----------------------------------------\n"
         . "• <b>Hệ thống:</b> <code>KHO & ĐỐI SOÁT PROTOOLS</code>\n"
         . "• <b>Tài khoản:</b> <code>" . htmlspecialchars($userUname, ENT_QUOTES, 'UTF-8') . "</code> (" . htmlspecialchars($userName, ENT_QUOTES, 'UTF-8') . ")\n"
         . "• <b>Vai trò:</b> <b>" . htmlspecialchars($userRole, ENT_QUOTES, 'UTF-8') . "</b>\n"
         . "• <b>Mã OTP (3 phút):</b> <code>" . htmlspecialchars($otp, ENT_QUOTES, 'UTF-8') . "</code>\n"
         . "• <b>Địa chỉ IP:</b> <code>" . htmlspecialchars($ip, ENT_QUOTES, 'UTF-8') . "</code>\n"
         . "----------------------------------------\n"
         . "⏰ <i>Thời gian: " . date('d/m/Y H:i:s') . "</i>\n"
         . "🔒 <i>Vui lòng không chia sẻ mã này cho bất kỳ ai.</i>\n"
         . "🌐 <a href=\"https://protools.com.vn/kho/\">Cổng Kho TTVina WMS</a>";

    $url = "https://api.telegram.org/bot" . $token . "/sendMessage";
    $params = array(
        'chat_id'                  => $chat_id,
        'text'                     => $msg,
        'parse_mode'               => 'HTML',
        'disable_web_page_preview' => true
    );

    if (function_exists('curl_init')) {
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($params));
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
        curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 2);
        curl_setopt($ch, CURLOPT_TIMEOUT, 6);
        $res = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode !== 200 || $res === false) {
            $fallbackParams = array(
                'chat_id'                  => $chat_id,
                'text'                     => strip_tags($msg),
                'disable_web_page_preview' => true
            );
            $ch2 = curl_init();
            curl_setopt($ch2, CURLOPT_URL, $url);
            curl_setopt($ch2, CURLOPT_POST, true);
            curl_setopt($ch2, CURLOPT_POSTFIELDS, http_build_query($fallbackParams));
            curl_setopt($ch2, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch2, CURLOPT_TIMEOUT, 6);
            $res2 = curl_exec($ch2);
            curl_close($ch2);
            return ($res2 !== false);
        }
        return ($res !== false);
    }
    return false;
}

/**
 * Phòng thủ Brute-force / Tấn công dò mật khẩu (OWASP / CWE-307)
 */
function wms_check_login_rate_limit($baseDir, $ip, $username) {
    $dir = $baseDir . '/data/ratelimit';
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    $cleanUname = preg_replace('/[^a-z0-9_-]/', '', strtolower(trim((string)$username)));
    $ipHash = md5($ip . '_' . $cleanUname);
    $file = $dir . '/login_' . $ipHash . '.json';

    if (file_exists($file)) {
        $raw = @file_get_contents($file);
        $data = $raw ? json_decode($raw, true) : null;
        if (is_array($data)) {
            $now = time();
            if (isset($data['locked_until']) && $now < $data['locked_until']) {
                $waitSec = $data['locked_until'] - $now;
                $waitMin = ceil($waitSec / 60);
                return array(
                    'allowed' => false,
                    'message' => "Bạn đã nhập sai thông tin đăng nhập quá 5 lần. Vui lòng thử lại sau $waitMin phút."
                );
            }
            if (isset($data['first_attempt']) && ($now - $data['first_attempt'] > 900)) {
                @unlink($file);
            }
        }
    }
    return array('allowed' => true);
}

function wms_record_failed_login($baseDir, $ip, $username) {
    $dir = $baseDir . '/data/ratelimit';
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    $cleanUname = preg_replace('/[^a-z0-9_-]/', '', strtolower(trim((string)$username)));
    $ipHash = md5($ip . '_' . $cleanUname);
    $file = $dir . '/login_' . $ipHash . '.json';
    $now = time();
    $data = array(
        'count'         => 1,
        'first_attempt' => $now,
        'locked_until'  => 0
    );
    if (file_exists($file)) {
        $raw = @file_get_contents($file);
        $old = $raw ? json_decode($raw, true) : null;
        if (is_array($old) && isset($old['first_attempt']) && ($now - $old['first_attempt'] <= 900)) {
            $data['count'] = (isset($old['count']) ? (int)$old['count'] : 0) + 1;
            $data['first_attempt'] = $old['first_attempt'];
        }
    }
    if ($data['count'] >= 5) {
        $data['locked_until'] = $now + 900; // Khóa 15 phút
    }
    @file_put_contents($file, json_encode($data));
    return $data['count'];
}

function wms_clear_login_rate_limit($baseDir, $ip, $username) {
    $dir = $baseDir . '/data/ratelimit';
    $cleanUname = preg_replace('/[^a-z0-9_-]/', '', strtolower(trim((string)$username)));
    $ipHash = md5($ip . '_' . $cleanUname);
    $file = $dir . '/login_' . $ipHash . '.json';
    if (file_exists($file)) {
        @unlink($file);
    }
}

function wms_resolve_current_user() {
    if (!empty($_SESSION['ttvina_wms_user']) && is_array($_SESSION['ttvina_wms_user'])) {
        return $_SESSION['ttvina_wms_user'];
    }
    if (!empty($_SESSION['tt_user_id']) && !empty($_SESSION['tt_user_role'])) {
        return array(
            'id'       => 'OFFICE-' . (int)$_SESSION['tt_user_id'],
            'username' => isset($_SESSION['tt_user_email']) ? $_SESSION['tt_user_email'] : 'office_user',
            'code'     => isset($_SESSION['tt_user_email']) ? $_SESSION['tt_user_email'] : 'office_user',
            'name'     => isset($_SESSION['tt_user_name']) ? $_SESSION['tt_user_name'] : 'Nhân sự Office',
            'email'    => isset($_SESSION['tt_user_email']) ? $_SESSION['tt_user_email'] : '',
            'role'     => strtoupper((string)$_SESSION['tt_user_role'])
        );
    }
    if (PHP_SAPI === 'cli') {
        return array(
            'id'            => 'USR-ADMIN-KHAILL',
            'username'      => 'khaill',
            'code'          => 'khaill',
            'name'          => 'Lý Lâm Khải (CLI)',
            'email'         => 'khai.murrplastik@t2tvina.com',
            'role'          => 'ADMIN',
            'authenticated' => true
        );
    }
    return array(
        'id'            => 'GUEST',
        'username'      => 'guest',
        'code'          => 'guest',
        'name'          => 'Khách chưa đăng nhập',
        'email'         => '',
        'role'          => 'GUEST',
        'authenticated' => false
    );
}

function wms_can_see_accounting_cost($user) {
    $role = isset($user['role']) ? strtoupper((string)$user['role']) : '';
    return in_array($role, array('ADMIN', 'APPROVER', 'ACCOUNTANT'), true);
}

function wms_require_roles($user, $allowedRoles) {
    $role = isset($user['role']) ? strtoupper((string)$user['role']) : '';
    if (!in_array($role, $allowedRoles, true)) {
        http_response_code(403);
        echo json_encode(array(
            'ok' => false,
            'error' => 'Tài khoản ' . (isset($user['name']) ? $user['name'] : $role) . ' (' . $role . ') không có quyền thực hiện thao tác này. Yêu cầu quyền: ' . implode(', ', $allowedRoles)
        ), JSON_UNESCAPED_UNICODE);
        exit;
    }
}

function wms_is_sandbox_request() {
    if (getenv('TTVINA_WMS_SANDBOX') === '1') {
        return true;
    }
    if (isset($_GET['sandbox']) && (string)$_GET['sandbox'] === '1') {
        return true;
    }
    if (!empty($_SERVER['HTTP_X_WMS_SANDBOX']) && (string)$_SERVER['HTTP_X_WMS_SANDBOX'] === '1') {
        return true;
    }
    return false;
}

function wms_resolve_data_paths($baseDir) {
    $dataDir = $baseDir . '/data';
    $isSandbox = wms_is_sandbox_request();
    if ($isSandbox) {
        return array(
            'is_sandbox'     => true,
            'data_dir'       => $dataDir,
            'data_file'      => $dataDir . '/wms_sandbox.json',
            'backup_file'    => $dataDir . '/wms_sandbox.backup.json',
            'audit_file'     => $dataDir . '/wms_sandbox_audit.jsonl',
            'idemp_file'     => $dataDir . '/wms_sandbox_idempotency.json',
            'transaction_file' => $dataDir . '/wms_sandbox_transaction.json',
            'prod_seed_file' => $dataDir . '/wms_500kg.json'
        );
    }
    return array(
        'is_sandbox'     => false,
        'data_dir'       => $dataDir,
        'data_file'      => $dataDir . '/wms_500kg.json',
        'backup_file'    => $dataDir . '/wms_500kg.backup.json',
        'audit_file'     => $dataDir . '/wms_audit_log.jsonl',
        'idemp_file'     => $dataDir . '/wms_idempotency.json',
        'transaction_file' => $dataDir . '/wms_transaction.json',
        'prod_seed_file' => $dataDir . '/wms_500kg.json'
    );
}

function wms_test_storage_operations_allowed($testOperations) {
    if ($testOperations === null) {
        return true;
    }
    if (PHP_SAPI !== 'cli' || !defined('TTVINA_WMS_TESTING') || TTVINA_WMS_TESTING !== true || !is_array($testOperations)) {
        return false;
    }
    foreach (array('write', 'flush', 'rename') as $operation) {
        if (isset($testOperations[$operation]) && !is_callable($testOperations[$operation])) {
            return false;
        }
    }
    return true;
}

function wms_atomic_store_valid_json_snapshot($path, $contents, $replaceExisting = true, $testOperations = null) {
    if (!is_string($path) || $path === '' || !is_string($contents) || $contents === '' ||
        !is_array(json_decode($contents, true)) || is_link($path) || !wms_test_storage_operations_allowed($testOperations)) {
        return false;
    }
    $directory = dirname($path);
    if (!is_dir($directory) || is_link($directory)) {
        return false;
    }
    $targetExists = file_exists($path);
    if (($targetExists && (!$replaceExisting || !is_file($path))) || (!$targetExists && is_link($path))) {
        return false;
    }

    $tempPath = false;
    $tempFp = false;
    for ($attempt = 0; $attempt < 5; $attempt++) {
        $candidate = $path . '.tmp-' . getmypid() . '-' . str_replace('.', '', uniqid('', true));
        $candidateFp = @fopen($candidate, 'x+b');
        if ($candidateFp !== false) {
            $tempPath = $candidate;
            $tempFp = $candidateFp;
            break;
        }
    }
    $writeOk = false;
    if ($tempFp !== false) {
        if ($testOperations === null) {
            $writeOk = wms_write_json_stream_fully($tempFp, $contents);
        } else {
            $writeOk = isset($testOperations['write'])
                ? call_user_func($testOperations['write'], $tempFp, $contents)
                : wms_write_json_stream_contents($tempFp, $contents);
            if ($writeOk) {
                $writeOk = isset($testOperations['flush'])
                    ? call_user_func($testOperations['flush'], $tempFp)
                    : @fflush($tempFp);
            }
        }
    }
    if ($tempFp === false || !$writeOk) {
        if ($tempFp !== false) fclose($tempFp);
        if ($tempPath !== false && file_exists($tempPath)) @unlink($tempPath);
        return false;
    }
    if (!@fclose($tempFp)) {
        @unlink($tempPath);
        return false;
    }

    $renamed = $testOperations !== null && isset($testOperations['rename'])
        ? call_user_func($testOperations['rename'], $tempPath, $path)
        : @rename($tempPath, $path);
    if (!$renamed) {
        // Never move the current snapshot aside: if this filesystem cannot atomically replace it, fail closed.
        @unlink($tempPath);
        return false;
    }

    $stored = wms_read_locked_contents($path);
    return is_string($stored) && hash('sha256', $stored) === hash('sha256', $contents);
}

function wms_store_valid_json_snapshot($path, $contents, $testOperations = null) {
    return wms_atomic_store_valid_json_snapshot($path, $contents, true, $testOperations);
}

function wms_read_locked_contents($path) {
    if (!is_string($path) || $path === '') {
        return false;
    }
    $fp = @fopen($path, 'rb');
    if ($fp === false) {
        return false;
    }
    if (!@flock($fp, LOCK_SH)) {
        fclose($fp);
        return false;
    }
    $contents = stream_get_contents($fp);
    $unlocked = @flock($fp, LOCK_UN);
    fclose($fp);
    return is_string($contents) && $unlocked ? $contents : false;
}

function wms_is_valid_wms_seed_snapshot($contents) {
    if (!is_string($contents) || $contents === '') {
        return false;
    }
    $snapshot = json_decode($contents, true);
    return is_array($snapshot) && isset($snapshot['batches']) && is_array($snapshot['batches']) &&
        isset($snapshot['items']) && is_array($snapshot['items']);
}

function wms_validate_sandbox_storage_paths($paths) {
    if (!is_array($paths) || empty($paths['is_sandbox']) || !isset($paths['data_dir'])) {
        return false;
    }
    $expected = array(
        'data_file'        => 'wms_sandbox.json',
        'backup_file'      => 'wms_sandbox.backup.json',
        'audit_file'       => 'wms_sandbox_audit.jsonl',
        'idemp_file'       => 'wms_sandbox_idempotency.json',
        'transaction_file' => 'wms_sandbox_transaction.json',
        'prod_seed_file'   => 'wms_500kg.json'
    );
    $mustBeRegularFiles = array('data_file', 'backup_file', 'transaction_file', 'prod_seed_file');
    if (!is_dir($paths['data_dir']) || is_link($paths['data_dir'])) {
        return false;
    }
    $realDirectory = realpath($paths['data_dir']);
    if ($realDirectory === false) {
        return false;
    }
    $normalizedDirectory = strtolower(str_replace('\\', '/', $realDirectory));
    foreach ($expected as $key => $filename) {
        if (!isset($paths[$key]) || basename($paths[$key]) !== $filename || is_link($paths[$key])) {
            return false;
        }
        $parent = realpath(dirname($paths[$key]));
        if ($parent === false || strtolower(str_replace('\\', '/', $parent)) !== $normalizedDirectory) {
            return false;
        }
        if (in_array($key, $mustBeRegularFiles, true) && file_exists($paths[$key]) && !is_file($paths[$key])) {
            return false;
        }
    }
    return true;
}

function wms_seed_sandbox_if_missing($paths, &$error = null, $testOperations = null) {
    $error = '';
    if (!wms_test_storage_operations_allowed($testOperations) || !wms_validate_sandbox_storage_paths($paths)) {
        $error = 'Đường dẫn Sandbox không hợp lệ hoặc có liên kết tệp không an toàn.';
        return false;
    }
    $lockPath = $paths['data_dir'] . '/.wms_sandbox_seed.lock';
    if (is_link($lockPath)) {
        $error = 'Không thể khóa tiến trình khởi tạo Sandbox an toàn.';
        return false;
    }
    $lockFp = @fopen($lockPath, 'c+');
    if ($lockFp === false || !@flock($lockFp, LOCK_EX)) {
        if ($lockFp !== false) fclose($lockFp);
        $error = 'Không thể khóa tiến trình khởi tạo Sandbox an toàn.';
        return false;
    }

    $ok = false;
    $primaryExists = file_exists($paths['data_file']);
    $backupExists = file_exists($paths['backup_file']);
    if ($primaryExists && $backupExists) {
        $primary = wms_read_locked_contents($paths['data_file']);
        $backup = wms_read_locked_contents($paths['backup_file']);
        $ok = wms_is_valid_wms_seed_snapshot($primary) && wms_is_valid_wms_seed_snapshot($backup);
    } elseif ($primaryExists) {
        $primary = wms_read_locked_contents($paths['data_file']);
        if (wms_is_valid_wms_seed_snapshot($primary)) {
            $ok = wms_atomic_store_valid_json_snapshot($paths['backup_file'], $primary, false, $testOperations);
        }
    } elseif ($backupExists) {
        $backup = wms_read_locked_contents($paths['backup_file']);
        if (wms_is_valid_wms_seed_snapshot($backup)) {
            $ok = wms_atomic_store_valid_json_snapshot($paths['data_file'], $backup, false, $testOperations);
        }
    } else {
        $seed = wms_read_locked_contents($paths['prod_seed_file']);
        if (!wms_is_valid_wms_seed_snapshot($seed)) {
            $error = 'Không tìm thấy seed Sandbox hợp lệ.';
        } elseif (wms_atomic_store_valid_json_snapshot($paths['backup_file'], $seed, false, $testOperations)) {
            $ok = wms_atomic_store_valid_json_snapshot($paths['data_file'], $seed, false, $testOperations);
            if (!$ok && file_exists($paths['backup_file'])) {
                @unlink($paths['backup_file']);
            }
        }
    }

    flock($lockFp, LOCK_UN);
    fclose($lockFp);
    if (!$ok && $error === '') {
        $error = 'Không thể tạo đầy đủ snapshot Sandbox; dữ liệu chưa được mở để thao tác.';
    }
    return $ok;
}

function wms_reset_sandbox($paths, $user, &$error = null, $testOperations = null) {
    $error = '';
    if (!wms_test_storage_operations_allowed($testOperations) || !wms_validate_sandbox_storage_paths($paths)) {
        $error = 'Reset chỉ được chạy trên các đường dẫn Sandbox hợp lệ.';
        return false;
    }
    $seedContents = wms_read_locked_contents($paths['prod_seed_file']);
    if (!wms_is_valid_wms_seed_snapshot($seedContents)) {
        $error = 'Seed Sandbox không hợp lệ; không có dữ liệu nào được thay đổi.';
        return false;
    }

    $fp = @fopen($paths['data_file'], 'c+');
    if ($fp === false || !@flock($fp, LOCK_EX)) {
        if ($fp !== false) fclose($fp);
        $error = 'Không thể khóa snapshot Sandbox để reset.';
        return false;
    }
    @rewind($fp);
    $previousContents = stream_get_contents($fp);
    if (!is_string($previousContents) || !is_array(json_decode($previousContents, true)) ||
        file_exists($paths['transaction_file'])) {
        flock($fp, LOCK_UN);
        fclose($fp);
        $error = 'Snapshot Sandbox hiện tại hoặc journal không hợp lệ; reset bị dừng an toàn.';
        return false;
    }
    if (!wms_store_valid_json_snapshot($paths['backup_file'], $previousContents, $testOperations)) {
        flock($fp, LOCK_UN);
        fclose($fp);
        $error = 'Không thể lưu snapshot trước reset vào backup; dữ liệu chưa được thay đổi.';
        return false;
    }

    $resetMeta = array('key' => 'sandbox_reset:' . date('YmdHis'), 'hash' => hash('sha256', $seedContents));
    if (!wms_prepare_mutation_journal($paths, $previousContents, $resetMeta)) {
        flock($fp, LOCK_UN);
        fclose($fp);
        $error = 'Không thể tạo journal reset; snapshot chính chưa được thay đổi.';
        return false;
    }

    if (!wms_write_locked_json($fp, $seedContents, $previousContents, $writeRollbackOk)) {
        $rolledBack = wms_restore_mutation_journal_locked($paths, $fp);
        flock($fp, LOCK_UN);
        fclose($fp);
        $error = $rolledBack ? 'Không thể ghi snapshot seed; trạng thái trước reset đã được phục hồi.' : 'Không thể ghi seed hoặc phục hồi; journal được giữ lại để kiểm tra.';
        return false;
    }
    if (!wms_force_replace_file($paths['idemp_file'], '{}')) {
        $rolledBack = wms_restore_mutation_journal_locked($paths, $fp);
        flock($fp, LOCK_UN);
        fclose($fp);
        $error = $rolledBack ? 'Không thể reset idempotency; trạng thái trước reset đã được phục hồi.' : 'Không thể reset idempotency hoặc phục hồi; journal được giữ lại để kiểm tra.';
        return false;
    }
    $audit = wms_append_audit_log($paths, $user, 'INIT_SANDBOX', 'ALL', 'ALL', array('reset' => true), 'Khởi tạo môi trường kiểm thử Sandbox tách biệt');
    if (empty($audit['ok'])) {
        $rolledBack = wms_restore_mutation_journal_locked($paths, $fp);
        flock($fp, LOCK_UN);
        fclose($fp);
        $error = $rolledBack ? 'Không thể ghi audit; trạng thái trước reset đã được phục hồi.' : 'Không thể ghi audit hoặc phục hồi; journal được giữ lại để kiểm tra.';
        return false;
    }
    if (!@unlink($paths['transaction_file'])) {
        $rolledBack = wms_restore_mutation_journal_locked($paths, $fp);
        flock($fp, LOCK_UN);
        fclose($fp);
        $error = $rolledBack ? 'Không thể hoàn tất journal; trạng thái trước reset đã được phục hồi.' : 'Không thể hoàn tất journal hoặc phục hồi; journal được giữ lại để kiểm tra.';
        return false;
    }
    flock($fp, LOCK_UN);
    fclose($fp);
    return true;
}

function wms_force_replace_locked_stream($fp, $contents) {
    if (!is_resource($fp) || !is_string($contents) || !@ftruncate($fp, 0) || !@rewind($fp)) {
        return false;
    }
    return wms_write_json_stream_fully($fp, $contents);
}

function wms_force_replace_file($path, $contents) {
    $fp = @fopen($path, 'c+');
    if ($fp === false || !@flock($fp, LOCK_EX)) {
        if ($fp !== false) fclose($fp);
        return false;
    }
    $replaced = wms_force_replace_locked_stream($fp, $contents);
    flock($fp, LOCK_UN);
    fclose($fp);
    return $replaced;
}

function wms_write_transaction_journal($path, $journal) {
    $encoded = json_encode($journal, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if (!is_string($encoded) || file_exists($path)) {
        return false;
    }
    $tempPath = $path . '.tmp-' . getmypid() . '-' . uniqid();
    $written = @file_put_contents($tempPath, $encoded, LOCK_EX);
    if ($written === false || $written !== strlen($encoded)) {
        @unlink($tempPath);
        return false;
    }
    if (!@rename($tempPath, $path)) {
        @unlink($tempPath);
        return false;
    }
    return true;
}

function wms_prepare_mutation_journal($paths, $previousContents, $idempMeta = null) {
    if (!is_string($previousContents) || !is_array(json_decode($previousContents, true)) || file_exists($paths['transaction_file'])) {
        return false;
    }
    $backupContents = @file_get_contents($paths['backup_file']);
    if (!is_string($backupContents) || hash('sha256', $backupContents) !== hash('sha256', $previousContents)) {
        return false;
    }

    $auditExisted = file_exists($paths['audit_file']);
    $auditFp = @fopen($paths['audit_file'], 'c+');
    if ($auditFp === false || !@flock($auditFp, LOCK_EX)) {
        if ($auditFp !== false) fclose($auditFp);
        if (!$auditExisted && file_exists($paths['audit_file'])) @unlink($paths['audit_file']);
        return false;
    }
    $auditPositioned = @fseek($auditFp, 0, SEEK_END) === 0;
    $auditPreviousLength = $auditPositioned ? ftell($auditFp) : false;
    flock($auditFp, LOCK_UN);
    fclose($auditFp);
    if ($auditPreviousLength === false) {
        if (!$auditExisted && file_exists($paths['audit_file'])) @unlink($paths['audit_file']);
        return false;
    }

    $idempTracked = is_array($idempMeta) && !empty($idempMeta['key']);
    $idempExisted = false;
    $idempPreviousContents = '';
    if ($idempTracked) {
        $idempExisted = file_exists($paths['idemp_file']);
        $idempFp = @fopen($paths['idemp_file'], 'c+');
        if ($idempFp === false || !@flock($idempFp, LOCK_EX)) {
            if ($idempFp !== false) fclose($idempFp);
            if (!$idempExisted && file_exists($paths['idemp_file'])) @unlink($paths['idemp_file']);
            if (!$auditExisted && file_exists($paths['audit_file'])) @unlink($paths['audit_file']);
            return false;
        }
        @rewind($idempFp);
        $idempPreviousContents = stream_get_contents($idempFp);
        flock($idempFp, LOCK_UN);
        fclose($idempFp);
        if ($idempPreviousContents === false ||
            ($idempPreviousContents !== '' && !is_array(json_decode($idempPreviousContents, true)))) {
            if (!$idempExisted && file_exists($paths['idemp_file'])) @unlink($paths['idemp_file']);
            if (!$auditExisted && file_exists($paths['audit_file'])) @unlink($paths['audit_file']);
            return false;
        }
    }

    $journal = array(
        'version'                 => 1,
        'data_file'               => $paths['data_file'],
        'backup_file'             => $paths['backup_file'],
        'backup_sha256'           => hash('sha256', $previousContents),
        'audit_file'              => $paths['audit_file'],
        'audit_existed'           => $auditExisted,
        'audit_previous_length'   => (int)$auditPreviousLength,
        'idemp_file'              => $paths['idemp_file'],
        'idemp_tracked'           => $idempTracked,
        'idemp_existed'           => $idempExisted,
        'idemp_previous_contents' => $idempPreviousContents
    );
    $written = wms_write_transaction_journal($paths['transaction_file'], $journal);
    if (!$written) {
        if ($idempTracked && !$idempExisted && file_exists($paths['idemp_file'])) @unlink($paths['idemp_file']);
        if (!$auditExisted && file_exists($paths['audit_file'])) @unlink($paths['audit_file']);
    }
    return $written;
}

function wms_validate_mutation_journal($journal, $paths) {
    if (!is_array($journal) || !is_array($paths) ||
        !array_key_exists('version', $journal) || !is_int($journal['version']) || $journal['version'] !== 1 ||
        !isset($paths['data_file'], $paths['backup_file'], $paths['audit_file'], $paths['idemp_file']) ||
        !array_key_exists('data_file', $journal) || $journal['data_file'] !== $paths['data_file'] ||
        !array_key_exists('backup_file', $journal) || $journal['backup_file'] !== $paths['backup_file'] ||
        !array_key_exists('audit_file', $journal) || $journal['audit_file'] !== $paths['audit_file'] ||
        !array_key_exists('idemp_file', $journal) || $journal['idemp_file'] !== $paths['idemp_file'] ||
        !array_key_exists('backup_sha256', $journal) || !is_string($journal['backup_sha256']) ||
        !preg_match('/^[a-f0-9]{64}$/', $journal['backup_sha256']) ||
        !array_key_exists('audit_existed', $journal) || !is_bool($journal['audit_existed']) ||
        !array_key_exists('audit_previous_length', $journal) || !is_int($journal['audit_previous_length']) || $journal['audit_previous_length'] < 0 ||
        !array_key_exists('idemp_tracked', $journal) || !is_bool($journal['idemp_tracked']) ||
        !array_key_exists('idemp_existed', $journal) || !is_bool($journal['idemp_existed']) ||
        !array_key_exists('idemp_previous_contents', $journal) || !is_string($journal['idemp_previous_contents'])) {
        return false;
    }
    if (!$journal['audit_existed'] && $journal['audit_previous_length'] !== 0) {
        return false;
    }
    if (!$journal['idemp_tracked'] && ($journal['idemp_existed'] || $journal['idemp_previous_contents'] !== '')) {
        return false;
    }
    if ($journal['idemp_tracked'] && !$journal['idemp_existed'] && $journal['idemp_previous_contents'] !== '') {
        return false;
    }
    if ($journal['idemp_tracked'] && $journal['idemp_existed'] && $journal['idemp_previous_contents'] !== '' &&
        !is_array(json_decode($journal['idemp_previous_contents'], true))) {
        return false;
    }
    return true;
}

function wms_restore_mutation_journal_locked($paths, $dataFp) {
    if (!file_exists($paths['transaction_file'])) {
        return true;
    }
    $journalRaw = @file_get_contents($paths['transaction_file']);
    $journal = json_decode($journalRaw, true);
    if (!wms_validate_mutation_journal($journal, $paths)) {
        return false;
    }
    $backupContents = @file_get_contents($paths['backup_file']);
    if (!is_string($backupContents) || !is_array(json_decode($backupContents, true)) ||
        !isset($journal['backup_sha256']) || hash('sha256', $backupContents) !== $journal['backup_sha256']) {
        return false;
    }
    if (!wms_force_replace_locked_stream($dataFp, $backupContents)) {
        return false;
    }

    if (!empty($journal['audit_existed'])) {
        $auditFp = @fopen($paths['audit_file'], 'c+');
        if ($auditFp === false || !@flock($auditFp, LOCK_EX)) {
            if ($auditFp !== false) fclose($auditFp);
            return false;
        }
        $auditLength = @fseek($auditFp, 0, SEEK_END) === 0 ? ftell($auditFp) : false;
        $auditRestored = $auditLength !== false && $auditLength >= (int)$journal['audit_previous_length'] &&
            @ftruncate($auditFp, (int)$journal['audit_previous_length']) && @fflush($auditFp);
        flock($auditFp, LOCK_UN);
        fclose($auditFp);
        if (!$auditRestored) return false;
    } elseif (file_exists($paths['audit_file']) && !@unlink($paths['audit_file'])) {
        return false;
    }

    if (!empty($journal['idemp_tracked'])) {
        if (!empty($journal['idemp_existed'])) {
            if (!is_string($journal['idemp_previous_contents']) ||
                !wms_force_replace_file($paths['idemp_file'], $journal['idemp_previous_contents'])) {
                return false;
            }
        } elseif (file_exists($paths['idemp_file']) && !@unlink($paths['idemp_file'])) {
            return false;
        }
    }
    return @unlink($paths['transaction_file']) || !file_exists($paths['transaction_file']);
}

function wms_recover_pending_mutation($paths) {
    if (!file_exists($paths['transaction_file'])) {
        return true;
    }
    $fp = @fopen($paths['data_file'], 'c+');
    if ($fp === false || !@flock($fp, LOCK_EX)) {
        if ($fp !== false) fclose($fp);
        return false;
    }
    $restored = wms_restore_mutation_journal_locked($paths, $fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    return $restored;
}

function wms_write_json_stream_contents($fp, $contents) {
    if (!is_resource($fp) || !is_string($contents)) {
        return false;
    }
    $length = strlen($contents);
    $offset = 0;
    while ($offset < $length) {
        $written = @fwrite($fp, substr($contents, $offset));
        if ($written === false || $written === 0) {
            return false;
        }
        $offset += $written;
    }
    return true;
}

function wms_write_json_stream_fully($fp, $contents) {
    return wms_write_json_stream_contents($fp, $contents) && @fflush($fp);
}

function wms_write_locked_json($fp, $newContents, $previousContents, &$rollbackOk = null) {
    $rollbackOk = true;
    if (!is_resource($fp) || !is_string($newContents) || !is_string($previousContents) ||
        !is_array(json_decode($newContents, true)) || !is_array(json_decode($previousContents, true))) {
        return false;
    }

    $rollbackOk = false;
    if (!@ftruncate($fp, 0)) {
        return false;
    }
    if (@rewind($fp) && wms_write_json_stream_fully($fp, $newContents)) {
        $rollbackOk = true;
        return true;
    }

    // Preserve the last valid state if the new snapshot cannot be written fully.
    if (@ftruncate($fp, 0) && @rewind($fp)) {
        $rollbackOk = wms_write_json_stream_fully($fp, $previousContents);
    }
    return false;
}

function wms_append_audit_log($paths, $user, $actionName, $batchId, $sourceLineId, $changes, $note = '') {
    $entry = array(
        'timestamp'      => date('Y-m-d H:i:s'),
        'user_id'        => isset($user['id']) ? $user['id'] : 'UNKNOWN',
        'user_name'      => isset($user['name']) ? $user['name'] : 'Unknown',
        'role'           => isset($user['role']) ? $user['role'] : 'UNKNOWN',
        'action'         => $actionName,
        'batch_id'       => $batchId,
        'source_line_id' => $sourceLineId,
        'changes'        => $changes,
        'note'           => $note
    );
    $encodedEntry = json_encode($entry, JSON_UNESCAPED_UNICODE);
    if (!is_string($encodedEntry)) {
        return array('ok' => false, 'rollback_ok' => true);
    }
    $line = $encodedEntry . "\n";
    $fp = @fopen($paths['audit_file'], 'c+');
    if ($fp === false || !@flock($fp, LOCK_EX)) {
        if ($fp !== false) fclose($fp);
        return array('ok' => false, 'rollback_ok' => true);
    }
    if (@fseek($fp, 0, SEEK_END) !== 0) {
        flock($fp, LOCK_UN);
        fclose($fp);
        return array('ok' => false, 'rollback_ok' => true);
    }
    $previousLength = ftell($fp);
    if ($previousLength === false || !wms_write_json_stream_fully($fp, $line)) {
        $auditRestored = true;
        if ($previousLength !== false) {
            $auditRestored = @ftruncate($fp, $previousLength) && @fflush($fp);
        }
        flock($fp, LOCK_UN);
        fclose($fp);
        return array('ok' => false, 'rollback_ok' => $auditRestored);
    }
    flock($fp, LOCK_UN);
    fclose($fp);
    return array('ok' => true, 'entry' => $entry, 'path' => $paths['audit_file'], 'previous_length' => $previousLength);
}

function wms_rollback_audit_append($appendResult) {
    if (!is_array($appendResult) || empty($appendResult['ok']) || !isset($appendResult['path']) || !isset($appendResult['previous_length'])) {
        return false;
    }
    $fp = @fopen($appendResult['path'], 'c+');
    if ($fp === false || !@flock($fp, LOCK_EX)) {
        if ($fp !== false) fclose($fp);
        return false;
    }
    $restored = @ftruncate($fp, (int)$appendResult['previous_length']) && @fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    return $restored;
}

function wms_commit_mutation_sidecars($fp, $newContents, $previousContents, $paths, $auditMeta, $idempMeta = null, $response = null) {
    $auditResult = wms_append_audit_log(
        $paths,
        $auditMeta['user'],
        $auditMeta['action'],
        $auditMeta['batch_id'],
        $auditMeta['source_line_id'],
        $auditMeta['changes'],
        isset($auditMeta['note']) ? $auditMeta['note'] : ''
    );
    if (empty($auditResult['ok'])) {
        $dataRestored = wms_write_locked_json($fp, $previousContents, $newContents, $dataRollbackOk);
        return array('ok' => false, 'rollback_ok' => (!empty($auditResult['rollback_ok']) && $dataRollbackOk));
    }
    if (!wms_save_idempotency($paths, $idempMeta, $response, $idempotencyRollbackOk)) {
        $auditRestored = wms_rollback_audit_append($auditResult);
        $dataRestored = wms_write_locked_json($fp, $previousContents, $newContents, $dataRollbackOk);
        return array('ok' => false, 'rollback_ok' => ($auditRestored && $dataRollbackOk && $idempotencyRollbackOk));
    }
    return array('ok' => true, 'rollback_ok' => true);
}

function wms_abort_idempotency_check($lockedDataFp, $statusCode, $message) {
    if (is_resource($lockedDataFp)) {
        @flock($lockedDataFp, LOCK_UN);
        @fclose($lockedDataFp);
    }
    http_response_code($statusCode);
    echo json_encode(array('ok' => false, 'error' => $message), JSON_UNESCAPED_UNICODE);
    exit;
}

function wms_check_idempotency($paths, $actionName, $idempKey, $payload, $lockedDataFp = null) {
    if (empty($idempKey)) {
        return null;
    }
    $file = $paths['idemp_file'];
    $store = array();
    if (file_exists($file)) {
        // Writers replace this JSON while holding LOCK_EX; do not parse a truncated intermediate value.
        $raw = wms_read_locked_contents($file);
        if (!is_string($raw)) {
            clearstatcache(false, $file);
            if (!is_resource($lockedDataFp) && !file_exists($file)) {
                // A concurrent recovery may remove a sidecar that did not exist before its journaled mutation.
                $raw = '';
            } else {
                wms_abort_idempotency_check($lockedDataFp, 500, 'Không thể đọc dữ liệu chống ghi lặp; yêu cầu bị dừng an toàn.');
            }
        }
        $parsed = json_decode($raw, true);
        if ($raw !== '' && !is_array($parsed)) {
            wms_abort_idempotency_check($lockedDataFp, 500, 'Tệp chống ghi lặp không hợp lệ; yêu cầu bị dừng an toàn.');
        }
        if (is_array($parsed)) $store = $parsed;
    }
    $compositeKey = $actionName . ':' . $idempKey;
    $payloadHash = hash('sha256', json_encode($payload));
    if (isset($store[$compositeKey])) {
        $existing = $store[$compositeKey];
        if (!is_array($existing) || !isset($existing['payload_hash']) || !isset($existing['response']) || !is_array($existing['response'])) {
            wms_abort_idempotency_check($lockedDataFp, 500, 'Bản ghi chống ghi lặp không đầy đủ; yêu cầu bị dừng an toàn.');
        }
        if ($existing['payload_hash'] !== $payloadHash) {
            wms_abort_idempotency_check($lockedDataFp, 409, 'Xung đột Idempotency-Key: Cùng mã yêu cầu nhưng nội dung dữ liệu gửi lên khác với lần trước.');
        }
        $resp = $existing['response'];
        $resp['replayed'] = true;
        if (is_resource($lockedDataFp)) {
            @flock($lockedDataFp, LOCK_UN);
            @fclose($lockedDataFp);
        }
        echo json_encode($resp, JSON_UNESCAPED_UNICODE);
        exit;
    }
    return array('key' => $compositeKey, 'hash' => $payloadHash);
}

function wms_save_idempotency($paths, $idempMeta, $response, &$rollbackOk = null) {
    $rollbackOk = true;
    if (!$idempMeta || empty($idempMeta['key'])) {
        return true;
    }
    $file = $paths['idemp_file'];
    $fp = @fopen($file, 'c+');
    if ($fp === false || !@flock($fp, LOCK_EX)) {
        if ($fp !== false) fclose($fp);
        return false;
    }
    @rewind($fp);
    $previousContents = stream_get_contents($fp);
    if ($previousContents === false) {
        flock($fp, LOCK_UN);
        fclose($fp);
        return false;
    }
    $store = array();
    if ($previousContents !== '') {
        $parsed = json_decode($previousContents, true);
        if (!is_array($parsed)) {
            flock($fp, LOCK_UN);
            fclose($fp);
            return false;
        }
        $store = $parsed;
    }
    $store[$idempMeta['key']] = array(
        'payload_hash' => $idempMeta['hash'],
        'saved_at'     => date('Y-m-d H:i:s'),
        'response'     => $response
    );
    $newContents = json_encode($store, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    $restoreContents = $previousContents !== '' ? $previousContents : '{}';
    $saved = is_string($newContents) && wms_write_locked_json($fp, $newContents, $restoreContents, $rollbackOk);
    flock($fp, LOCK_UN);
    fclose($fp);
    return $saved;
}

function wms_known_sapo_legacy_map() {
    // Known Sapo legacy code conflicts from Doi_chieu_hai_lo_20261110.md
    return array(
        '83691502' => array(
            'legacy_sapo_sku' => 'PVN11009',
            'warning'         => 'SKU 83691502 từng có mã PVN11009 trên Sapo (đơn nháp PON10775 / phiếu hoàn PRN00291, tồn = 0) và xuất hiện ở cả 2 lô. Cần xác nhận rõ mã SKU dùng để nhập Sapo và tách giá vốn theo đúng lô.'
        ),
        '83182062' => array(
            'legacy_sapo_sku' => 'PVN11010',
            'warning'         => 'SKU 83182062 từng có phiếu thử PON10776/PCN10742 (PVN11010) đã hoàn trả và đã tạo mã đúng 83182062 tại PON10811/PCN10777. Chú ý tách riêng lượng xuất FSTV (3m) khỏi lượng thực nhận của lô (25m).'
        ),
        '83691267' => array(
            'legacy_sapo_sku' => null,
            'warning'         => 'SKU 83691267 (PR/SV-UNI P70) xuất hiện ở nhiều lô; không lấy đơn giá bình quân gộp của 11 cái làm giá riêng cho từng lô khi chưa phân bổ.'
        )
    );
}

function wms_suggest_box_by_sku_prefix($sku, $descEn = '') {
    $uSku = strtoupper(trim((string)$sku));
    $uDesc = strtoupper(trim((string)$descEn));
    if (strpos($uSku, 'C040') === 0 || strpos($uSku, 'C042') === 0 || strpos($uSku, 'C050') === 0 || strpos($uSku, 'C056') === 0) {
        return array(
            'box_code'   => 'K3-XICH',
            'box_name'   => 'Kệ 3: Thùng Carton Xích Dẫn Cáp Nguyên Hãng',
            'shelf_code' => 'Kệ 3 - Tầng 1',
            'loc_code'   => 'Kệ 3 - Khu Xích Dẫn Cáp',
            'cat'        => 'Xích dẫn cáp (Cable Drag Chains)'
        );
    }
    if (strpos($uSku, '8318') === 0 || strpos($uDesc, 'EWX') !== false || strpos($uDesc, 'EW-PA') !== false) {
        return array(
            'box_code'   => 'BOX-05',
            'box_name'   => 'Hộp 05: Ống luồn cáp & Tấm luồn cáp KDP/ZR',
            'shelf_code' => 'Kệ 1 - Tầng 2',
            'loc_code'   => 'Hộp 05 - Kệ 1 - Tầng 2',
            'cat'        => 'Ống luồn bảo vệ cáp (Conduit)'
        );
    }
    if (strpos($uSku, '8712') === 0 || strpos($uDesc, 'KDL') !== false || strpos($uDesc, 'KDT') !== false) {
        return array(
            'box_code'   => 'BOX-06',
            'box_name'   => 'Hộp 06: Khung định tuyến luồn cáp KDL/E, KDL/D, KDL/H',
            'shelf_code' => 'Kệ 1 - Tầng 1',
            'loc_code'   => 'Hộp 06 - Kệ 1 - Tầng 1',
            'cat'        => 'Tấm / Khung & Đệm luồn cáp (KDP/KDL)'
        );
    }
    if (strpos($uSku, '86') === 0 || strpos($uDesc, 'ACS') !== false || strpos($uDesc, 'KS ') !== false) {
        return array(
            'box_code'   => 'BOX-09',
            'box_name'   => 'Hộp 09: Nhãn đánh dấu dây cáp & Thiết bị ACS',
            'shelf_code' => 'Kệ 2 - Tầng 1',
            'loc_code'   => 'Hộp 09 - Kệ 2 - Tầng 1',
            'cat'        => 'Nhãn đánh dấu cáp (ACS Labeling)'
        );
    }
    return array(
        'box_code'   => 'BOX-01',
        'box_name'   => 'Hộp 01: Đầu nối thẳng MSV & Phụ kiện tiêu chuẩn',
        'shelf_code' => 'Kệ 1 - Tầng 3',
        'loc_code'   => 'Hộp 01 - Kệ 1 - Tầng 3',
        'cat'        => 'Đầu nối & Phụ kiện Murrplastik'
    );
}

function wms_load_catalog_lookup($baseDir) {
    static $catalogMap = null;
    if ($catalogMap !== null) {
        return $catalogMap;
    }
    $catalogMap = array();
    $catFile = dirname($baseDir) . '/data/catalog_index_full.json';
    if (!file_exists($catFile)) {
        $catFile = dirname($baseDir) . '/data/catalog_index.json';
    }
    if (file_exists($catFile)) {
        $raw = @file_get_contents($catFile);
        $parsed = json_decode($raw, true);
        if (is_array($parsed)) {
            $list = isset($parsed['products']) ? $parsed['products'] : $parsed;
            if (is_array($list)) {
                foreach ($list as $prod) {
                    if (!empty($prod['sku'])) {
                        $catalogMap[strtoupper(trim($prod['sku']))] = $prod;
                    }
                    if (!empty($prod['variants']) && is_array($prod['variants'])) {
                        foreach ($prod['variants'] as $v) {
                            if (!empty($v['sku'])) {
                                $catalogMap[strtoupper(trim($v['sku']))] = array_merge($prod, $v);
                            }
                        }
                    }
                }
            }
        }
    }
    return $catalogMap;
}

function wms_is_valid_studio_image($url) {
    if (empty($url)) return false;
    if (strpos($url, 'product-no-image') !== false || strpos($url, 'api.murrplastik.com/storage/no-imgs') !== false) {
        return false;
    }
    return true;
}

function wms_recompute_batch_lifecycle(&$db, $batchId) {
    if (empty($db['batches']) || !is_array($db['batches'])) {
        return null;
    }
    $batchItems = array();
    foreach ($db['items'] as $it) {
        $bId = isset($it['batch_id']) ? $it['batch_id'] : 'STOCK_500KG';
        if ($bId === $batchId) {
            $batchItems[] = $it;
        }
    }
    $total = count($batchItems);
    $checked = 0;
    $discrepancies = 0;
    $verifiedForSapo = 0;
    $importedToSapo = 0;
    $totalUnits = 0;

    foreach ($batchItems as $it) {
        $totalUnits += isset($it['qty_invoice']) ? floatval($it['qty_invoice']) : 0;
        if (!empty($it['checked'])) {
            $checked++;
        }
        $allocStatus = isset($it['allocation_status']) ? $it['allocation_status'] : '';
        $shortage = isset($it['qty_shortage']) ? floatval($it['qty_shortage']) : 0;
        $overage = isset($it['qty_overage']) ? floatval($it['qty_overage']) : 0;
        $statusTxt = isset($it['status']) ? $it['status'] : '';

        if ($shortage > 0 || $overage > 0 || strpos($allocStatus, 'SHORTAGE') !== false || strpos($allocStatus, 'OVERAGE') !== false || strpos($allocStatus, 'UNALLOCATED') !== false || $statusTxt === 'Chưa thấy hàng') {
            $discrepancies++;
        }
        if (isset($it['handover_status']) && $it['handover_status'] === 'INSPECTED_VERIFIED') {
            $verifiedForSapo++;
        }
        if (!empty($it['sapo_import_result']['pon_code']) || !empty($it['sapo_import_result']['pcn_code'])) {
            $importedToSapo++;
        }
    }

    $updatedBatch = null;
    foreach ($db['batches'] as &$b) {
        if ($b['id'] === $batchId) {
            $b['total_items'] = $total;
            $b['total_units'] = $totalUnits;
            $b['checked_items'] = $checked;
            $b['discrepancy_items'] = $discrepancies;
            $b['verified_handover_items'] = $verifiedForSapo;
            $b['sapo_imported_items'] = $importedToSapo;

            if ($total > 0 && $importedToSapo === $total) {
                $b['lifecycle_status'] = 'HANDED_OVER_SAPO';
                $b['status'] = 'COMPLETED';
                $b['status_label'] = "Đã bàn giao Sapo ($importedToSapo/$total dòng)";
            } elseif ($total > 0 && $verifiedForSapo === $total && $discrepancies === 0) {
                $b['lifecycle_status'] = 'INSPECTED_VERIFIED';
                $b['status'] = 'COMPLETED';
                $b['status_label'] = "Đã kiểm & đối chiếu ($checked/$total dòng)";
            } elseif ($discrepancies > 0) {
                $b['lifecycle_status'] = 'PENDING_DISCREPANCY';
                $b['status'] = 'PENDING_DISCREPANCY';
                $b['status_label'] = "Chờ xử lý chênh lệch ($discrepancies dòng)";
            } elseif ($checked > 0) {
                if ($checked === $total) {
                    // Physical count completion is not accounting/image approval.
                    // Keep the batch in inspection until verify_item_handover passes
                    // every Sapo handover gate for every line.
                    $b['lifecycle_status'] = 'IN_INSPECTION';
                    $b['status'] = 'IN_PROGRESS';
                    $b['status_label'] = "Đã kiểm đủ $checked/$total dòng - chờ xác minh bàn giao";
                } else {
                    $b['lifecycle_status'] = 'IN_INSPECTION';
                    $b['status'] = 'IN_PROGRESS';
                    $b['status_label'] = "Đang kiểm ($checked/$total dòng)";
                }
            } else {
                if (!isset($b['lifecycle_status'])) {
                    $b['lifecycle_status'] = 'DRAFT';
                }
                $b['status'] = 'DRAFT';
                $b['status_label'] = "Nháp - Chờ kiểm ($total dòng)";
            }
            $updatedBatch = $b;
            break;
        }
    }
    unset($b);
    return $updatedBatch;
}

function wms_filter_db_for_user($db, $user) {
    if (wms_can_see_accounting_cost($user)) {
        return $db;
    }
    if (!empty($db['items']) && is_array($db['items'])) {
        foreach ($db['items'] as &$it) {
            unset($it['customs_taxable_unit_vnd']);
            unset($it['accounting_allocated_total_vnd']);
            unset($it['accounting_unit_cost_exact']);
            unset($it['sapo_unit_cost_rounded']);
            unset($it['rounding_diff_vnd']);
        }
        unset($it);
    }
    return $db;
}

function wms_parse_flexible_raw_text($rawText) {
    $rawLines = array();
    $textRows = preg_split('/\r\n|\r|\n/', trim((string)$rawText));
    if (empty($textRows)) return $rawLines;

    $headerMap = null;
    $rowIdx = 0;

    foreach ($textRows as $lineStr) {
        $lineStr = trim($lineStr);
        if ($lineStr === '') continue;

        $cols = (strpos($lineStr, "\t") !== false)
            ? explode("\t", $lineStr)
            : ((strpos($lineStr, ';') !== false && strpos($lineStr, ',') === false) ? explode(';', $lineStr) : str_getcsv($lineStr));
        $cols = array_map('trim', $cols);
        if (empty($cols) || (count($cols) === 1 && $cols[0] === '')) continue;

        // Detect header row on first non-empty row
        if ($rowIdx === 0 && $headerMap === null) {
            $joinedLower = mb_strtolower($lineStr, 'UTF-8');
            if (
                strpos($joinedLower, 'sku') !== false ||
                strpos($joinedLower, 'mã hàng') !== false ||
                strpos($joinedLower, 'mã sp') !== false ||
                strpos($joinedLower, 'article') !== false ||
                strpos($joinedLower, 'qty_invoice') !== false ||
                strpos($joinedLower, 'số lượng') !== false ||
                strpos($joinedLower, 'kiện') !== false ||
                strpos($joinedLower, 'pkg_id') !== false
            ) {
                $headerMap = array();
                foreach ($cols as $cIdx => $colName) {
                    $cn = mb_strtolower($colName, 'UTF-8');
                    if (strpos($cn, 'pkg') !== false || strpos($cn, 'kiện') !== false || strpos($cn, 'thùng') !== false) {
                        $headerMap['pkg_id'] = $cIdx;
                    } elseif ($cn === 'stt' || strpos($cn, 'no.') !== false || strpos($cn, 'pos') !== false) {
                        $headerMap['stt'] = $cIdx;
                    } elseif (strpos($cn, 'sku') !== false || strpos($cn, 'mã') !== false || strpos($cn, 'article') !== false || strpos($cn, 'part') !== false) {
                        if (!isset($headerMap['sku'])) $headerMap['sku'] = $cIdx;
                    } elseif (strpos($cn, 'qty') !== false || strpos($cn, 'sl') !== false || strpos($cn, 'số lượng') !== false || strpos($cn, 'menge') !== false) {
                        if (!isset($headerMap['qty_invoice'])) $headerMap['qty_invoice'] = $cIdx;
                    } elseif (strpos($cn, 'unit') !== false || strpos($cn, 'đvt') !== false || strpos($cn, 'đơn vị') !== false) {
                        $headerMap['unit'] = $cIdx;
                    } elseif (strpos($cn, 'eur') !== false || strpos($cn, 'giá') !== false || strpos($cn, 'price') !== false) {
                        $headerMap['eur_net'] = $cIdx;
                    } elseif (strpos($cn, 'project') !== false || strpos($cn, 'dự án') !== false || strpos($cn, 'khách') !== false || strpos($cn, 'ghi chú') !== false || strpos($cn, 'note') !== false) {
                        $headerMap['customer_project'] = $cIdx;
                    } elseif (strpos($cn, 'tên') !== false || strpos($cn, 'mô tả') !== false || strpos($cn, 'desc') !== false || strpos($cn, 'model') !== false) {
                        if (!isset($headerMap['desc_en'])) {
                            $headerMap['desc_en'] = $cIdx;
                        } else {
                            $headerMap['name_vn'] = $cIdx;
                        }
                    }
                }
                continue;
            }
        }

        $rowIdx++;

        if (is_array($headerMap) && isset($headerMap['sku'])) {
            $skuVal = isset($cols[$headerMap['sku']]) ? $cols[$headerMap['sku']] : '';
            if ($skuVal === '') continue;
            $pkgRaw = isset($headerMap['pkg_id'], $cols[$headerMap['pkg_id']]) ? $cols[$headerMap['pkg_id']] : '1';
            $sttRaw = isset($headerMap['stt'], $cols[$headerMap['stt']]) ? $cols[$headerMap['stt']] : (string)$rowIdx;
            $qtyRaw = isset($headerMap['qty_invoice'], $cols[$headerMap['qty_invoice']]) ? $cols[$headerMap['qty_invoice']] : '1';
            $unitRaw = isset($headerMap['unit'], $cols[$headerMap['unit']]) && $cols[$headerMap['unit']] !== '' ? $cols[$headerMap['unit']] : 'Cái';
            $eurRaw = isset($headerMap['eur_net'], $cols[$headerMap['eur_net']]) && $cols[$headerMap['eur_net']] !== '' ? floatval(str_replace(',', '.', $cols[$headerMap['eur_net']])) : null;
            $projRaw = isset($headerMap['customer_project'], $cols[$headerMap['customer_project']]) ? $cols[$headerMap['customer_project']] : '';
            $descRaw = isset($headerMap['desc_en'], $cols[$headerMap['desc_en']]) ? $cols[$headerMap['desc_en']] : '';
            $nameRaw = isset($headerMap['name_vn'], $cols[$headerMap['name_vn']]) ? $cols[$headerMap['name_vn']] : '';

            $rawLines[] = array(
                'pkg_id'           => intval(preg_replace('/\D/', '', $pkgRaw)) > 0 ? intval(preg_replace('/\D/', '', $pkgRaw)) : 1,
                'pkg_name'         => is_numeric($pkgRaw) ? ('Kiện ' . intval($pkgRaw)) : ($pkgRaw !== '' ? $pkgRaw : 'Kiện 1'),
                'stt'              => intval($sttRaw) > 0 ? intval($sttRaw) : $rowIdx,
                'sku'              => $skuVal,
                'qty_invoice'      => floatval(str_replace(',', '.', $qtyRaw)),
                'unit'             => $unitRaw,
                'eur_net'          => $eurRaw,
                'desc_en'          => $descRaw,
                'name_vn'          => $nameRaw,
                'customer_project' => $projRaw,
                'source_row_index' => $rowIdx
            );
            continue;
        }

        // Schema-free column detection when no header row is provided
        $colCount = count($cols);
        if ($colCount === 1) {
            // Single column: SKU only -> default qty = 1
            $rawLines[] = array(
                'pkg_id'           => 1,
                'pkg_name'         => 'Kiện 1',
                'stt'              => $rowIdx,
                'sku'              => $cols[0],
                'qty_invoice'      => 1,
                'unit'             => 'Cái',
                'source_row_index' => $rowIdx
            );
        } elseif ($colCount === 2) {
            // 2 columns: SKU | Qty (or Qty | SKU if col[1] is 6+ chars and col[0] is small number)
            $c0IsSku = (strlen($cols[0]) >= 5 || !is_numeric(str_replace(',', '.', $cols[0])));
            $c1IsSku = (strlen($cols[1]) >= 6 && !is_numeric(str_replace(',', '.', $cols[0])));
            if (!$c0IsSku && strlen($cols[1]) >= 6) {
                $skuVal = $cols[1];
                $qtyVal = floatval(str_replace(',', '.', $cols[0]));
            } else {
                $skuVal = $cols[0];
                $qtyVal = floatval(str_replace(',', '.', $cols[1]));
            }
            $rawLines[] = array(
                'pkg_id'           => 1,
                'pkg_name'         => 'Kiện 1',
                'stt'              => $rowIdx,
                'sku'              => $skuVal,
                'qty_invoice'      => $qtyVal > 0 ? $qtyVal : 1,
                'unit'             => 'Cái',
                'source_row_index' => $rowIdx
            );
        } elseif ($colCount === 3) {
            // Either STT | SKU | Qty OR SKU | Qty | Unit
            if (is_numeric($cols[0]) && strlen($cols[0]) <= 4 && strlen($cols[1]) >= 5 && is_numeric(str_replace(',', '.', $cols[2]))) {
                $rawLines[] = array(
                    'pkg_id'           => 1,
                    'pkg_name'         => 'Kiện 1',
                    'stt'              => intval($cols[0]) > 0 ? intval($cols[0]) : $rowIdx,
                    'sku'              => $cols[1],
                    'qty_invoice'      => floatval(str_replace(',', '.', $cols[2])),
                    'unit'             => 'Cái',
                    'source_row_index' => $rowIdx
                );
            } else {
                $rawLines[] = array(
                    'pkg_id'           => 1,
                    'pkg_name'         => 'Kiện 1',
                    'stt'              => $rowIdx,
                    'sku'              => $cols[0],
                    'qty_invoice'      => floatval(str_replace(',', '.', $cols[1])),
                    'unit'             => $cols[2] !== '' ? $cols[2] : 'Cái',
                    'source_row_index' => $rowIdx
                );
            }
        } else {
            // 4+ columns: Check standard Kiện | STT | SKU | SL | ĐVT | EUR | Dự án vs SKU | SL | ĐVT | EUR | Dự án
            $c0SmallInt = (is_numeric($cols[0]) && strlen($cols[0]) <= 3) || stripos($cols[0], 'kiện') !== false || stripos($cols[0], 'thùng') !== false;
            $c1SmallInt = is_numeric($cols[1]) && strlen($cols[1]) <= 4;
            if ($c0SmallInt && $c1SmallInt && strlen($cols[2]) >= 4) {
                $pkgNum = intval(preg_replace('/\D/', '', $cols[0]));
                $rawLines[] = array(
                    'pkg_id'           => $pkgNum > 0 ? $pkgNum : 1,
                    'pkg_name'         => is_numeric($cols[0]) ? ('Kiện ' . intval($cols[0])) : $cols[0],
                    'stt'              => intval($cols[1]) > 0 ? intval($cols[1]) : $rowIdx,
                    'sku'              => $cols[2],
                    'qty_invoice'      => floatval(str_replace(',', '.', $cols[3])),
                    'unit'             => isset($cols[4]) && $cols[4] !== '' ? $cols[4] : 'Cái',
                    'eur_net'          => isset($cols[5]) && $cols[5] !== '' ? floatval(str_replace(',', '.', $cols[5])) : null,
                    'customer_project' => isset($cols[6]) ? $cols[6] : '',
                    'source_row_index' => $rowIdx
                );
            } else {
                $rawLines[] = array(
                    'pkg_id'           => 1,
                    'pkg_name'         => 'Kiện 1',
                    'stt'              => $rowIdx,
                    'sku'              => $cols[0],
                    'qty_invoice'      => floatval(str_replace(',', '.', $cols[1])),
                    'unit'             => isset($cols[2]) && $cols[2] !== '' ? $cols[2] : 'Cái',
                    'eur_net'          => isset($cols[3]) && $cols[3] !== '' ? floatval(str_replace(',', '.', $cols[3])) : null,
                    'customer_project' => isset($cols[4]) ? $cols[4] : '',
                    'source_row_index' => $rowIdx
                );
            }
        }
    }
    return $rawLines;
}

/**
 * Neutralize CSV / Excel formula injection on untrusted cell values (OWASP CSV Injection).
 */
function wms_csv_safe_cell($val) {
    if ($val === null || is_bool($val) || is_int($val) || is_float($val)) {
        return $val;
    }
    $str = (string)$val;
    if ($str === '') {
        return '';
    }
    if (preg_match('/^[\t\r\n ]*[=+\-@]/', $str) || in_array($str[0], array('=', '+', '-', '@', "\t", "\r"), true)) {
        return "'" . $str;
    }
    return $str;
}

function wms_csv_safe_row($row) {
    if (!is_array($row)) {
        return array();
    }
    $out = array();
    foreach ($row as $k => $v) {
        $out[$k] = wms_csv_safe_cell($v);
    }
    return $out;
}

/**
 * Enforce Same-Origin Origin/Referer validation on browser HTTP POST requests (CSRF defense).
 */
function wms_verify_same_origin_post() {
    if (PHP_SAPI === 'cli') {
        return true;
    }
    if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
        return true;
    }
    $httpHost = isset($_SERVER['HTTP_HOST']) ? strtolower(preg_replace('/:\d+$/', '', trim((string)$_SERVER['HTTP_HOST']))) : '';
    if ($httpHost === '') {
        return false;
    }
    $origin = isset($_SERVER['HTTP_ORIGIN']) ? trim((string)$_SERVER['HTTP_ORIGIN']) : '';
    if ($origin !== '') {
        $originHost = strtolower((string)parse_url($origin, PHP_URL_HOST));
        if ($originHost === '' || $originHost !== $httpHost) {
            http_response_code(403);
            header('Content-Type: application/json; charset=utf-8');
            echo json_encode(array('ok' => false, 'error' => 'Yêu cầu POST không hợp lệ (Origin mismatch).'), JSON_UNESCAPED_UNICODE);
            exit;
        }
        return true;
    }
    $referer = isset($_SERVER['HTTP_REFERER']) ? trim((string)$_SERVER['HTTP_REFERER']) : '';
    if ($referer !== '') {
        $refHost = strtolower((string)parse_url($referer, PHP_URL_HOST));
        if ($refHost === '' || $refHost !== $httpHost) {
            http_response_code(403);
            header('Content-Type: application/json; charset=utf-8');
            echo json_encode(array('ok' => false, 'error' => 'Yêu cầu POST không hợp lệ (Referer mismatch).'), JSON_UNESCAPED_UNICODE);
            exit;
        }
        return true;
    }
    http_response_code(403);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(array('ok' => false, 'error' => 'Thiếu Origin/Referer hợp lệ cho yêu cầu POST.'), JSON_UNESCAPED_UNICODE);
    exit;
}
