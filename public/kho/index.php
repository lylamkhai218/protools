<?php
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
    header("Location: /kho/");
    exit;
}
if (!empty($_SESSION['ttvina_wms_logged_in'])) {
    $_SESSION['ttvina_wms_last_activity'] = $now;
}

require_once __DIR__ . '/wms_batch_service.php';

$isAuthenticated = false;
if (!empty($_SESSION['ttvina_wms_logged_in']) && $_SESSION['ttvina_wms_logged_in'] === true) {
    $isAuthenticated = true;
} elseif (!empty($_SESSION['tt_user_id']) && !empty($_SESSION['tt_user_role'])) {
    $_SESSION['ttvina_wms_logged_in'] = true;
    $isAuthenticated = true;
}
$currentUser = wms_resolve_current_user();
$paths = wms_resolve_data_paths(__DIR__);
$isSandbox = !empty($paths['is_sandbox']);
session_write_close();

$initialJsonRaw = '{"batches":[],"items":[],"boxes_catalog":[]}';
if ($isAuthenticated) {
    $dataFile = $paths['data_file'];
    $sandboxSeedReady = !$isSandbox || wms_seed_sandbox_if_missing($paths, $sandboxSeedError);
    if ($sandboxSeedReady && file_exists($dataFile)) {
        $raw = wms_read_locked_contents($dataFile);
        $loadedData = $raw ? json_decode($raw, true) : null;
        if (is_array($loadedData)) {
            $maskedData = wms_filter_db_for_user($loadedData, $currentUser);
            $encoded = json_encode($maskedData, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            if ($encoded && strlen($encoded) > 20) {
                $initialJsonRaw = $encoded;
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
  <meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex" />
  <meta name="googlebot" content="noindex, nofollow, noarchive, nosnippet, noimageindex" />
  <meta name="description" content="Hệ thống kiểm kho và định vị kệ hàng nội bộ T&T Vina - Lô 500kg Murrplastik." />
  <title>T&T Vina WMS - Kiểm Kho & Định Vị Hàng Hóa Murrplastik (Nội Bộ)</title>
  <link rel="icon" type="image/svg+xml" href="/logos/TTV_LOGO_Color_Master.svg" />
  <link rel="alternate icon" type="image/png" href="/logos/TTV_Favicon_Transparent.png" />
  <link rel="apple-touch-icon" href="/logos/TTV_Favicon_Transparent.png" />
  <link rel="shortcut icon" href="/favicon.ico" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="preconnect" href="https://d2p9c0d23u922b.cloudfront.net" crossorigin />
  <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin />
  <style>
    :root {
      /* T&T Vina Industrial B2B Luxury Minimalist Palette (WCAG AA Contrast) */
      --bg: #f8fafc;
      --surface: #ffffff;
      --surface-subtle: #f1f5f9;
      --surface-2: #e2e8f0;
      --border: #e2e8f0;
      --border-dark: #cbd5e1;
      --text: #0f172a;
      --text-muted: #64748b;
      --brand: #00478d;
      --brand-dark: #003366;
      --brand-bg: #f0f7ff;
      --brand-border: #bae6fd;
      --ok: #059669;
      --ok-bg: #ecfdf5;
      --ok-border: #a7f3d0;
      --warn: #d97706;
      --warn-bg: #fffbeb;
      --warn-border: #fde68a;
      --danger: #dc2626;
      --danger-bg: #fef2f2;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    input, button, select, textarea {
      font-family: inherit;
    }
    html, body {
      width: 100%;
      max-width: 100vw;
      overflow-x: hidden;
      -webkit-text-size-adjust: 100%;
      background: var(--bg);
      color: var(--text);
      line-height: 1.45;
      padding-bottom: 60px;
    }

    /* Login Gate */
    .login-wrap {
      min-height: 92vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .login-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 28px 24px;
      width: 100%;
      max-width: 400px;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.08);
      text-align: center;
    }
    .login-badge {
      display: inline-block;
      background: var(--brand);
      color: #fff;
      font-weight: 800;
      font-size: 12px;
      padding: 4px 10px;
      border-radius: 6px;
      margin-bottom: 12px;
      letter-spacing: 0.5px;
    }
    .login-title {
      font-size: 20px;
      font-weight: 800;
      color: var(--text);
      margin-bottom: 6px;
    }
    .login-sub {
      font-size: 13px;
      color: var(--text-muted);
      margin-bottom: 20px;
    }
    .login-input {
      width: 100%;
      height: 48px;
      padding: 12px 14px;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 15px;
      font-weight: 500;
      color: var(--text);
      background: #ffffff;
      border: 1.5px solid #cbd5e1;
      border-radius: 8px;
      line-height: 1.5;
      letter-spacing: normal;
      text-align: left;
      box-sizing: border-box;
      transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
      -webkit-appearance: none;
      appearance: none;
    }
    .login-input::placeholder {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 15px;
      font-weight: 400;
      color: #94a3b8;
      letter-spacing: normal;
      opacity: 1;
    }
    .login-input:hover:not(:focus) {
      border-color: #94a3b8;
    }
    .login-input:focus {
      outline: none;
      border-color: var(--brand);
      box-shadow: 0 0 0 3.5px rgba(0, 71, 141, 0.15);
      background: #ffffff;
    }
    .login-toggle-btn {
      position: absolute;
      right: 6px;
      top: 50%;
      transform: translateY(-50%);
      width: 36px;
      height: 36px;
      background: none;
      border: none;
      padding: 0;
      cursor: pointer;
      color: var(--text-muted);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      transition: color 0.15s ease, background-color 0.15s ease;
    }
    .login-toggle-btn:hover {
      color: var(--brand);
      background-color: #f1f5f9;
    }
    .pin-input {
      /* Backward compatibility fallback */
      composes: login-input;
    }

    /* Header */
    .topbar {
      background: var(--surface);
      border-bottom: 2px solid var(--border);
      padding: 10px 14px;
      position: sticky;
      top: 0;
      z-index: 100;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
    }
    .brand-title {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      font-weight: 800;
      font-size: 15px;
      color: var(--text);
    }
    .brand-badge {
      background: var(--brand);
      color: #fff;
      padding: 4px 8px;
      border-radius: 5px;
      font-size: 12px;
      font-weight: 800;
    }
    .top-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px 12px;
      border-radius: 7px;
      font-size: 13px;
      font-weight: 700;
      border: 1px solid var(--border);
      cursor: pointer;
      text-decoration: none;
      color: var(--text);
      background: var(--surface-2);
      transition: transform 0.1s, background 0.15s;
    }
    .btn:active { transform: scale(0.98); }
    .btn-primary { background: var(--brand); color: #ffffff; border-color: var(--brand); }
    .btn-primary:hover { background: var(--brand-dark); }
    .btn-success { background: var(--ok); color: #ffffff; border-color: var(--ok); }
    .btn-success:hover { background: #047857; }
    .btn-warn { background: var(--warn-bg); color: var(--warn); border-color: var(--warn-border); }
    .btn-warn:hover { background: #fef3c7; }
    .btn-outline { background: #ffffff; border-color: var(--border-dark); color: var(--text); }
    .btn-outline:hover { background: #f8fafc; border-color: var(--brand); }

    .container {
      width: 100%;
      max-width: 1280px;
      margin: 0 auto;
      padding: 12px;
    }
    .tab-content {
      width: 100%;
      max-width: 100%;
      min-width: 0;
    }

    /* Stats Summary Bar */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
      gap: 8px;
      margin-bottom: 12px;
      min-height: 76px;
    }
    @media (max-width: 480px) {
      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
        min-height: 236px;
      }
      .stats-grid .stat-card:first-child {
        grid-column: 1 / -1;
      }
    }
    .stat-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 12px;
      cursor: pointer;
      transition: 0.15s;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
      min-width: 0;
    }
    .stat-card:hover {
      border-color: var(--brand);
      background: var(--brand-bg);
    }
    .stat-card-summary {
      background: var(--brand-bg);
      border-color: var(--brand-border);
    }
    .stat-card-summary:hover {
      background: #e0f2fe;
    }
    .stat-label { font-size: 11px; color: var(--text-muted); font-weight: 800; text-transform: uppercase; }
    .stat-val { font-size: 20px; font-weight: 900; margin-top: 2px; color: var(--text); }
    .stat-sub { font-size: 12px; color: var(--brand-dark); font-weight: 700; margin-top: 2px; }
    .stat-warn { color: var(--warn); font-weight: 800; }

    /* Navigation Tabs */
    .nav-tabs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      background: #f1f5f9;
      padding: 5px;
      border-radius: 9px;
      border: 1px solid var(--border);
      margin-bottom: 12px;
    }
    .nav-tab {
      padding: 9px 6px;
      text-align: center;
      font-weight: 800;
      font-size: 13px;
      border-radius: 7px;
      cursor: pointer;
      color: var(--text-muted);
      border: none;
      background: transparent;
      line-height: 1.25;
      transition: all 0.15s ease;
    }
    .nav-tab:hover {
      color: var(--text);
      background: rgba(255, 255, 255, 0.6);
    }
    .nav-tab.active {
      background: var(--surface);
      color: var(--brand);
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
      border: 1px solid rgba(0, 71, 141, 0.18);
    }

    /* Onboarding & Visual Hierarchy Aids */
    .step-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--brand);
      color: #ffffff;
      font-size: 11px;
      font-weight: 900;
      padding: 3px 8px;
      border-radius: 4px;
      letter-spacing: 0.5px;
      margin-right: 6px;
      vertical-align: middle;
    }
    .guide-ribbon {
      background: var(--brand-bg);
      border: 1px solid var(--brand-border);
      border-radius: 8px;
      padding: 8px 12px;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 12.5px;
      color: #034479;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
    }
    .guide-steps {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px 14px;
    }
    .guide-step {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
    }
    .guide-step-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      background: var(--brand);
      color: #ffffff;
      border-radius: 50%;
      font-size: 11px;
      font-weight: 800;
    }
    .guide-arrow {
      color: #94a3b8;
      font-weight: 800;
      font-size: 12px;
    }
    .guide-dismiss-btn {
      background: transparent;
      border: none;
      color: #64748b;
      cursor: pointer;
      font-size: 14px;
      padding: 2px 6px;
      border-radius: 4px;
    }
    .guide-dismiss-btn:hover { background: #e0f2fe; color: #0f172a; }

    /* Scanner Grid */
    .scanner-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 14px;
      width: 100%;
    }
    .scanner-grid > * {
      min-width: 0;
      max-width: 100%;
    }
    @media (min-width: 920px) {
      .scanner-grid {
        grid-template-columns: 440px minmax(0, 1fr);
      }
    }
    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
      min-width: 0;
      max-width: 100%;
    }
    .panel-title {
      font-size: 13.5px;
      font-weight: 800;
      text-transform: uppercase;
      color: var(--brand-dark);
      margin-bottom: 10px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    /* Live Camera Viewport & Real-time HUD */
    #scannerViewport {
      position: relative;
      width: 100%;
      height: 260px;
      background: #0f172a;
      border-radius: 10px;
      overflow: hidden;
      margin-bottom: 10px;
      display: none;
      border: 3px solid var(--brand);
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    #scannerViewport.vp-state-idle { border-color: #64748b; }
    #scannerViewport.vp-state-warn { border-color: #d97706; box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.25); }
    #scannerViewport.vp-state-detecting { border-color: #0284c7; box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.3); }
    #scannerViewport.vp-state-wrong { border-color: #dc2626; box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.3); }
    #scannerViewport.vp-state-matched { border-color: #15803d; box-shadow: 0 0 0 4px rgba(21, 128, 61, 0.4); }

    #scannerViewport video, #scannerViewport canvas.drawingBuffer {
      width: 100%;
      height: 100%;
      object-fit: cover;
      position: absolute;
      top: 0;
      left: 0;
    }
    #scannerViewport canvas.drawingBuffer {
      z-index: 8;
      pointer-events: none;
    }
    .scan-hud-top {
      position: absolute;
      top: 8px;
      left: 8px;
      right: 8px;
      z-index: 15;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
      pointer-events: none;
    }
    .scan-hud-badge {
      padding: 5px 10px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 800;
      color: #ffffff;
      background: rgba(15, 23, 42, 0.88);
      border: 1px solid rgba(255,255,255,0.25);
    }
    .scan-hud-badge.badge-idle { background: rgba(30, 41, 59, 0.9); }
    .scan-hud-badge.badge-warn { background: rgba(180, 83, 9, 0.95); border-color: #fde68a; }
    .scan-hud-badge.badge-detecting { background: rgba(3, 105, 161, 0.95); border-color: #7dd3fc; }
    .scan-hud-badge.badge-wrong { background: rgba(185, 28, 28, 0.95); border-color: #fca5a5; }
    .scan-hud-badge.badge-matched { background: rgba(21, 128, 61, 0.96); border-color: #86efac; }

    .scan-hud-bottom {
      position: absolute;
      bottom: 8px;
      left: 8px;
      right: 8px;
      z-index: 15;
      padding: 7px 10px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 700;
      text-align: center;
      color: #ffffff;
      background: rgba(15, 23, 42, 0.9);
      border: 1px solid rgba(255,255,255,0.2);
      pointer-events: none;
      line-height: 1.35;
    }

    .scan-laser {
      position: absolute;
      left: 6%;
      right: 6%;
      top: 50%;
      height: 2px;
      background: #ef4444;
      box-shadow: 0 0 10px #ef4444;
      z-index: 12;
      pointer-events: none;
    }
    .scan-guide-box {
      position: absolute;
      left: 5%;
      right: 5%;
      top: 20%;
      bottom: 20%;
      border: 2.5px dashed rgba(255, 255, 255, 0.8);
      border-radius: 8px;
      z-index: 11;
      pointer-events: none;
      box-shadow: 0 0 0 9999px rgba(15, 23, 42, 0.42);
    }
    .scan-guide-box.box-warn { border-color: #fbbf24; background-color: rgba(245, 158, 11, 0.08); }
    .scan-guide-box.box-detecting { border-color: #38bdf8; border-style: solid; background-color: rgba(56, 189, 248, 0.10); }
    .scan-guide-box.box-wrong { border-color: #f87171; border-style: solid; background-color: rgba(239, 68, 68, 0.14); }
    .scan-guide-box.box-matched { border-color: #4ade80; border-style: solid; border-width: 3.5px; background-color: rgba(34, 197, 94, 0.24); }

    .scan-StatusCard {
      padding: 10px 12px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
      margin-bottom: 10px;
      display: none;
      border: 1.5px solid var(--border);
      background: #f8fafc;
      color: var(--text);
    }
    .scan-StatusCard.card-warn { background: #fffbeb; border-color: #fcd34d; color: #92400e; }
    .scan-StatusCard.card-detecting { background: #f0f9ff; border-color: #7dd3fc; color: #075985; }
    .scan-StatusCard.card-wrong { background: #fef2f2; border-color: #fca5a5; color: #991b1b; }
    .scan-StatusCard.card-matched { background: #f0fdf4; border-color: #86efac; color: #166534; }

    /* Prefix Filter Chips */
    .prefix-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 10px;
    }
    .chip {
      padding: 6px 10px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 800;
      background: #f8fafc;
      border: 1px solid #94a3b8;
      color: var(--text);
      cursor: pointer;
      user-select: none;
    }
    .chip.active {
      background: var(--brand);
      border-color: var(--brand);
      color: #ffffff;
    }

    .search-input-wrap {
      display: flex;
      gap: 8px;
      margin-bottom: 10px;
    }
    .input-lg {
      width: 100%;
      max-width: 100%;
      min-width: 0;
      padding: 10px 12px;
      font-size: 16px; /* Prevents iOS Safari auto-zoom on focus */
      font-weight: 600;
      background: #ffffff;
      border: 1.5px solid #94a3b8;
      color: var(--text);
      border-radius: 8px;
      text-overflow: ellipsis;
    }
    .input-lg:focus {
      outline: none;
      border-color: var(--brand);
      box-shadow: 0 0 0 3px rgba(3, 105, 161, 0.15);
    }
    .quick-matches {
      display: flex;
      flex-direction: column;
      gap: 6px;
      max-height: 310px;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }
    .match-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      padding: 10px 12px;
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 7px;
      cursor: pointer;
      min-width: 0;
    }
    .match-item:hover {
      border-color: var(--brand);
      background: var(--brand-bg);
    }
    .match-stt {
      display: inline-block;
      background: var(--brand);
      color: #ffffff;
      font-weight: 800;
      padding: 3px 8px;
      border-radius: 4px;
      font-size: 12px;
      white-space: nowrap;
    }

    /* Flash Card */
    .flash-header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 12px;
    }
    .stt-giant {
      display: inline-block;
      font-size: 21px;
      font-weight: 900;
      color: #ffffff;
      background: var(--brand);
      padding: 5px 14px;
      border-radius: 8px;
    }
    .status-pill {
      display: inline-block;
      padding: 5px 10px;
      border-radius: 6px;
      font-weight: 800;
      font-size: 12.5px;
      white-space: nowrap;
    }
    .status-ok { background: var(--ok-bg); color: var(--ok); border: 1px solid #86efac; }
    .status-warn { background: var(--warn-bg); color: var(--warn); border: 1px solid #fcd34d; }
    .status-none { background: var(--surface-2); color: var(--text); }

    .images-compare {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 12px;
    }
    .img-box {
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 8px;
      text-align: center;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-width: 0;
    }
    .img-box-title {
      font-size: 11.5px;
      font-weight: 800;
      color: var(--text-muted);
      margin-bottom: 6px;
      text-transform: uppercase;
    }
    .img-preview {
      width: 100%;
      height: 170px;
      object-fit: contain;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      margin-bottom: 6px;
      cursor: zoom-in;
      transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.22s ease, border-color 0.2s ease;
      transform-origin: center center;
    }
    @media (hover: hover) and (min-width: 768px) {
      .img-preview:hover {
        transform: scale(1.08);
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14);
        border-color: var(--brand);
        z-index: 5;
        position: relative;
      }
    }
    .img-placeholder {
      width: 100%;
      height: 170px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #ffffff;
      color: var(--text-muted);
      font-size: 12px;
      font-weight: 600;
      border-radius: 6px;
      margin-bottom: 6px;
      border: 1.5px dashed #94a3b8;
      padding: 8px;
    }
    @media (max-width: 560px) {
      .images-compare { grid-template-columns: 1fr 1fr; gap: 8px; }
      .img-preview, .img-placeholder { height: 132px; }
    }

    .location-banner {
      background: var(--brand-bg);
      border: 2px solid var(--brand);
      border-radius: 8px;
      padding: 11px 12px;
      margin-bottom: 12px;
    }
    .location-banner-title {
      font-size: 12px;
      font-weight: 800;
      color: var(--brand-dark);
      text-transform: uppercase;
      margin-bottom: 6px;
    }
    .location-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 10px;
    }
    @media (max-width: 640px) {
      .location-grid { grid-template-columns: 1fr; gap: 8px; }
    }

    .info-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 12px;
      font-size: 13.5px;
      table-layout: fixed;
    }
    .info-table td {
      padding: 7px 8px;
      border-bottom: 1px solid var(--border);
      word-break: break-word;
    }
    .info-table td:first-child {
      color: var(--text-muted);
      width: 125px;
      font-weight: 700;
    }
    @media (max-width: 480px) {
      .info-table td:first-child { width: 105px; font-size: 12.5px; }
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 12px;
    }
    @media (max-width: 480px) {
      .form-row { grid-template-columns: 1fr; }
    }
    .form-label {
      display: block;
      font-size: 12px;
      color: var(--text-muted);
      font-weight: 800;
      margin-bottom: 4px;
    }

    /* Tab 2: Responsive Filter Bar & Sticky Data Table */
    .filter-bar {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
      margin-bottom: 10px;
      background: var(--surface);
      padding: 10px;
      border-radius: 8px;
      border: 1px solid var(--border);
      width: 100%;
    }
    .filter-bar .filter-search {
      grid-column: 1 / -1;
    }
    @media (min-width: 860px) {
      .filter-bar {
        grid-template-columns: 190px 210px 240px minmax(200px, 1fr);
      }
      .filter-bar .filter-search {
        grid-column: auto;
      }
    }

    .table-toolbar {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      background: #e2e8f0;
      border: 1px solid var(--border);
      border-bottom: none;
      border-radius: 8px 8px 0 0;
      font-size: 12px;
      font-weight: 700;
      color: var(--text);
    }

    .table-wrap {
      position: relative;
      width: 100%;
      max-width: 100%;
      max-height: 70vh;
      overflow-x: auto;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      overscroll-behavior: contain;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 0 0 8px 8px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
    }
    table.data-table {
      width: 100%;
      min-width: 960px;
      border-collapse: separate; /* Required on iOS Safari for sticky thead + sticky column */
      border-spacing: 0;
      font-size: 13px;
    }
    table.data-table thead th {
      position: sticky;
      top: 0;
      z-index: 20;
      background: #f1f5f9;
      color: #0f172a;
      text-align: left;
      padding: 10px 8px;
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      border-bottom: 2px solid #94a3b8;
      white-space: nowrap;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
    }
    table.data-table td {
      padding: 9px 8px;
      border-bottom: 1px solid var(--border);
      vertical-align: middle;
      background: #ffffff;
    }
    /* Sticky first column (Check + STT) for easy horizontal swiping on mobile */
    table.data-table thead th:first-child {
      position: sticky;
      left: 0;
      z-index: 30;
      background: #e2e8f0;
      border-right: 1px solid #cbd5e1;
    }
    table.data-table tbody td:first-child {
      position: sticky;
      left: 0;
      z-index: 10;
      border-right: 1px solid #cbd5e1;
    }
    table.data-table tr.row-missing td { background: #fff7ed; }
    table.data-table tr.row-checked td { background: #f0fdf4; }
    table.data-table tr:hover td { background: #f1f5f9; }

    .thumb-sm {
      width: 48px;
      height: 48px;
      object-fit: contain;
      background: #ffffff;
      border-radius: 4px;
      border: 1px solid var(--border);
      cursor: zoom-in;
      display: block;
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease, border-color 0.2s ease;
      transform-origin: center center;
    }
    @media (hover: hover) and (min-width: 768px) {
      .thumb-sm:hover {
        transform: scale(1.6);
        box-shadow: 0 8px 18px rgba(15, 23, 42, 0.22);
        border-color: var(--brand);
        z-index: 35;
        position: relative;
      }
    }

    /* Tab 3: Responsive 18 Boxes & Finder */
    .boxes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
      gap: 10px;
      width: 100%;
    }
    .box-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 13px;
      cursor: pointer;
      transition: 0.15s;
      min-width: 0;
    }
    .box-card:hover {
      border-color: var(--brand);
      background: var(--brand-bg);
    }
    .finder-card {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 12px;
      margin-bottom: 8px;
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 8px;
      cursor: pointer;
    }
    .finder-card:hover {
      border-color: var(--brand);
      background: var(--brand-bg);
    }

    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.82);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 999;
      padding: 14px;
    }
    .modal-backdrop.show { display: flex; }
    .modal-backdrop :focus-visible,
    .img-preview[data-wms-image-trigger]:focus-visible,
    .thumb-sm[data-wms-image-trigger]:focus-visible {
      outline: 2px solid var(--brand);
      outline-offset: 2px;
    }
    .modal-header .btn-modal-close:focus-visible { outline-color: #ffffff; }
    .modal-dialog {
      background: #ffffff;
      border-radius: 12px;
      max-width: 95vw;
      max-height: 92vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 20px 45px rgba(15, 23, 42, 0.35);
      border: 1px solid var(--border-dark);
      overflow: hidden;
    }
    .modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 14px;
      background: #f8fafc;
      border-bottom: 1px solid var(--border);
    }
    .modal-title {
      font-size: 13.5px;
      font-weight: 800;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .modal-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .btn-modal-action {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 12.5px;
      font-weight: 700;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .btn-modal-action:hover {
      background: var(--brand);
      color: #ffffff;
      border-color: var(--brand);
    }
    .btn-modal-action:active { transform: scale(0.96); }
    .btn-modal-close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 6px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #64748b;
      cursor: pointer;
      font-size: 16px;
      font-weight: 800;
      transition: all 0.15s ease;
    }
    .btn-modal-close:hover {
      background: #fee2e2;
      color: #dc2626;
      border-color: #fca5a5;
    }
    .modal-body {
      padding: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: auto;
      background: #f1f5f9;
    }
    .modal-img {
      max-width: 90vw;
      max-height: 78vh;
      object-fit: contain;
      background: #ffffff;
      border-radius: 6px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06);
    }

    .toast {
      position: fixed;
      bottom: 20px;
      right: 20px;
      left: 20px;
      max-width: 420px;
      margin: 0 auto;
      background: var(--ok);
      color: #ffffff;
      padding: 12px 18px;
      border-radius: 8px;
      font-weight: 800;
      font-size: 14px;
      text-align: center;
      box-shadow: 0 8px 20px rgba(0,0,0,0.2);
      z-index: 1000;
      display: none;
    }
  
    /* Multi-Batch Selector Bar & Omni-Batch Progress Card */
    .batch-selector-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 10px;
      align-items: center;
      background: #ffffff;
      padding: 10px 14px;
      border-radius: 8px;
      border: 1px solid var(--border);
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    }
    .batch-selector-title {
      font-size: 11px;
      font-weight: 800;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-right: 4px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .batch-btn {
      padding: 7px 13px;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: var(--surface);
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      color: var(--text);
      transition: all 0.15s ease;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .batch-btn:hover {
      border-color: var(--brand);
      background: var(--brand-bg);
      color: var(--brand-dark);
    }
    .batch-btn.active {
      background: var(--brand);
      border-color: var(--brand);
      color: #ffffff;
      box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25);
    }
    .batch-btn .batch-count-badge {
      background: rgba(0,0,0,0.08);
      padding: 1px 6px;
      border-radius: 10px;
      font-size: 11px;
      font-weight: 800;
    }
    .batch-btn.active .batch-count-badge {
      background: rgba(255,255,255,0.25);
      color: #ffffff;
    }

    /* Visual Omni-Batch Progress Card (Tiến Độ Kiểm Đếm Toàn Bộ Lô Hàng) */
    .batch-progress-card {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 12px 16px;
      margin-bottom: 12px;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.05);
    }
    .progress-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      flex-wrap: wrap;
      gap: 8px;
    }
    .progress-card-title {
      font-size: 13px;
      font-weight: 800;
      color: var(--text);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .progress-card-sub {
      font-size: 11px;
      color: var(--text-muted);
      margin-top: 2px;
      font-weight: 500;
    }
    .progress-percent-badge {
      font-size: 15px;
      font-weight: 900;
      color: var(--brand);
      background: var(--brand-bg);
      padding: 4px 10px;
      border-radius: 6px;
      border: 1px solid var(--brand-border);
      font-family: 'JetBrains Mono', monospace;
    }
    .progress-percent-badge.completed {
      color: var(--ok);
      background: #f0fdf4;
      border-color: #86efac;
    }
    .progress-track-wrap {
      height: 12px;
      background: #e2e8f0;
      border-radius: 6px;
      overflow: hidden;
      margin-bottom: 10px;
      position: relative;
    }
    .progress-track-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #3b82f6 0%, #2563eb 100%);
      border-radius: 6px;
      transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .progress-track-fill.completed {
      background: linear-gradient(90deg, #22c55e 0%, #16a34a 100%);
    }
    .progress-metrics-row {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      font-size: 12px;
    }
    .metric-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: var(--text-muted);
      font-weight: 600;
    }
    .metric-chip b {
      color: var(--text);
      font-weight: 800;
    }
    .badge-project {
      background: #eff6ff;
      color: #1d4ed8;
      border: 1px solid #bfdbfe;
      font-size: 11px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 4px;
      display: inline-block;
    }

    .otp-input {
      width: 100%;
      padding: 12px 14px;
      font-size: 26px;
      font-weight: 800;
      text-align: center;
      letter-spacing: 8px;
      font-family: 'JetBrains Mono', monospace;
      border: 2px solid var(--brand);
      border-radius: 8px;
      background: #f8fafc;
      color: var(--brand-dark);
      margin-bottom: 12px;
    }
    .otp-input:focus {
      outline: none;
      border-color: #1d4ed8;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.2);
      background: #ffffff;
    }
  </style>
</head>
<body>

<?php if (!$isAuthenticated): ?>
  <main class="login-wrap">
    <div class="login-card">
      <span class="login-badge">T&amp;T VINA INTERNAL WMS</span>
      <h1 class="login-title">CỔNG KHO &amp; ĐỐI SOÁT NỘI BỘ</h1>
      <p class="login-sub" id="loginSubText">
        Hệ thống quản lý kho vận &amp; đối soát nội bộ T&amp;T Vina.
      </p>

      <div id="authContainer">
        <form id="formCredentials" onsubmit="submitCredentialsStep(event)">
          <label for="usernameInput" class="form-label" style="text-align:left; margin-bottom:6px; font-weight:600; font-size:13px; color:#334155; display:block;">Tên đăng nhập:</label>
          <div style="width:100%; margin-bottom:14px;">
            <input
              type="text"
              id="usernameInput"
              class="login-input"
              placeholder="Tên đăng nhập..."
              autocomplete="username"
              autofocus
              required
            />
          </div>
          <label for="passwordInput" class="form-label" style="text-align:left; margin-bottom:6px; font-weight:600; font-size:13px; color:#334155; display:block;">Mật khẩu:</label>
          <div style="position:relative; width:100%; margin-bottom:18px;">
            <input
              type="password"
              id="passwordInput"
              class="login-input"
              placeholder="Nhập mật khẩu..."
              autocomplete="current-password"
              required
              style="padding-right:44px;"
            />
            <button
              type="button"
              id="btnTogglePassword"
              class="login-toggle-btn"
              onclick="togglePasswordVisibility()"
              aria-label="Hiện mật khẩu"
              title="Hiện / ẩn mật khẩu"
            >
              <svg id="eyeIconSvg" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            </button>
          </div>
          <button type="submit" id="btnSubmitLogin" class="btn btn-primary" style="width:100%; height:46px; font-size:15px; font-weight:700; justify-content:center; border-radius:8px; letter-spacing:0.2px;">
            Đăng nhập
          </button>
        </form>
      </div>

      <div id="loginErr" style="color:var(--danger); font-weight:700; font-size:13px; margin-top:12px; display:none;"></div>
    </div>
  </main>
  <script>
    const SVG_EYE = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
    const SVG_EYE_OFF = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>';

    let otpCountdownInterval = null;
    let otpSecondsLeft = 300;
    let resendCooldownInterval = null;
    let lastEnteredUsername = '';

    function escapeHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function togglePasswordVisibility() {
      const input = document.getElementById('passwordInput');
      const btn = document.getElementById('btnTogglePassword');
      if (!input || !btn) return;
      const isPass = input.type === 'password';
      input.type = isPass ? 'text' : 'password';
      btn.setAttribute('aria-label', isPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
      btn.innerHTML = isPass ? SVG_EYE_OFF : SVG_EYE;
    }

    function getApiUrl(action) {
      const qs = window.location.search.includes('sandbox=1') ? '&sandbox=1' : '';
      return '/kho/api.php?action=' + action + qs;
    }

    async function submitCredentialsStep(e) {
      e.preventDefault();
      const usernameInput = document.getElementById('usernameInput');
      const passwordInput = document.getElementById('passwordInput');
      const username = usernameInput ? usernameInput.value.trim() : '';
      const password = passwordInput ? passwordInput.value : '';
      const errEl = document.getElementById('loginErr');
      const btn = document.getElementById('btnSubmitLogin');

      errEl.style.display = 'none';
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Đang đăng nhập...';
      }
      lastEnteredUsername = username;

      try {
        const res = await fetch(getApiUrl('login'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Đăng nhập';
        }

        if (res.ok && data && data.ok) {
          if (data.require_2fa) {
            renderOtpForm(data);
          } else {
            window.location.reload();
          }
        } else {
          errEl.textContent = (data && data.error) || 'Tên đăng nhập hoặc mật khẩu không chính xác.';
          errEl.style.display = 'block';
        }
      } catch (err) {
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Đăng nhập';
        }
        errEl.textContent = 'Lỗi kết nối máy chủ! Vui lòng thử lại.';
        errEl.style.display = 'block';
      }
    }

    function renderOtpForm(data) {
      const authContainer = document.getElementById('authContainer');
      const errEl = document.getElementById('loginErr');
      errEl.style.display = 'none';

      authContainer.innerHTML = `
        <form id="formVerifyOtp" onsubmit="submitOtpStep(event)">
          <div style="display:flex; align-items:center; gap:10px; background:#f0f9ff; border:1px solid #bae6fd; border-radius:8px; padding:12px 14px; margin-bottom:18px; font-size:13px; text-align:left; color:#0369a1; line-height:1.45;">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            <div>Mã xác thực 6 số đã được gửi an toàn qua Telegram. Vui lòng kiểm tra và nhập mã vào ô bên dưới:</div>
          </div>

          <label for="otpInput" class="form-label" style="text-align:left; margin-bottom:6px; font-weight:600; font-size:13px; color:#334155; display:block;">Mã xác thực 6 số:</label>
          <div style="width:100%; margin-bottom:10px;">
            <input
              type="text"
              id="otpInput"
              class="otp-input"
              placeholder="000000"
              maxlength="6"
              pattern="[0-9]{6}"
              inputmode="numeric"
              autocomplete="one-time-code"
              required
              autofocus
            />
          </div>
          <div id="otpTimerWrap" style="font-size:13px; font-weight:600; color:#0369a1; margin-bottom:18px; text-align:center;">
            Mã hết hạn trong: <span id="otpCountdown" style="font-family:'JetBrains Mono', monospace; font-size:15px; font-weight:700; color:#0284c7;">03:00</span>
          </div>

          <button type="submit" id="btnSubmitOtp" class="btn btn-primary" style="width:100%; height:46px; font-size:15px; font-weight:700; justify-content:center; border-radius:8px; letter-spacing:0.2px;">
            Xác thực &amp; Vào hệ thống
          </button>

          <div style="margin-top:16px; padding-top:14px; border-top:1px solid #f1f5f9; text-align:center; font-size:13px; color:#64748b;">
            <span>Bạn chưa nhận được mã?</span>
            <button
              type="button"
              id="btnResendOtp"
              onclick="resendOtpCode()"
              style="background:none; border:none; padding:4px 6px; font-size:13px; font-weight:700; color:#00478d; cursor:pointer; text-decoration:underline; display:inline-block; font-family:inherit; transition:color 0.15s ease;"
            >
              Gửi lại mã
            </button>
          </div>

          <div style="margin-top:10px; text-align:center;">
            <button
              type="button"
              onclick="renderCredentialsForm()"
              style="background:none; border:none; padding:4px 8px; font-size:12.5px; font-weight:500; color:#64748b; cursor:pointer; text-decoration:none; display:inline-flex; align-items:center; gap:4px; font-family:inherit;"
            >
              &larr; Đăng nhập bằng tài khoản khác
            </button>
          </div>
        </form>
      `;

      const otpInput = document.getElementById('otpInput');
      if (otpInput) otpInput.focus();
      startOtpCountdown(180);
    }

    function renderCredentialsForm() {
      if (otpCountdownInterval) clearInterval(otpCountdownInterval);
      if (resendCooldownInterval) clearInterval(resendCooldownInterval);

      const authContainer = document.getElementById('authContainer');
      const errEl = document.getElementById('loginErr');
      errEl.style.display = 'none';

      authContainer.innerHTML = `
        <form id="formCredentials" onsubmit="submitCredentialsStep(event)">
          <label for="usernameInput" class="form-label" style="text-align:left; margin-bottom:6px; font-weight:600; font-size:13px; color:#334155; display:block;">Tên đăng nhập:</label>
          <div style="width:100%; margin-bottom:14px;">
            <input
              type="text"
              id="usernameInput"
              class="login-input"
              placeholder="Tên đăng nhập..."
              autocomplete="username"
              value="\${escapeHtml(lastEnteredUsername)}"
              autofocus
              required
            />
          </div>
          <label for="passwordInput" class="form-label" style="text-align:left; margin-bottom:6px; font-weight:600; font-size:13px; color:#334155; display:block;">Mật khẩu:</label>
          <div style="position:relative; width:100%; margin-bottom:18px;">
            <input
              type="password"
              id="passwordInput"
              class="login-input"
              placeholder="Nhập mật khẩu..."
              autocomplete="current-password"
              required
              style="padding-right:44px;"
            />
            <button
              type="button"
              id="btnTogglePassword"
              class="login-toggle-btn"
              onclick="togglePasswordVisibility()"
              aria-label="Hiện mật khẩu"
              title="Hiện / ẩn mật khẩu"
            >
              <svg id="eyeIconSvg" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            </button>
          </div>
          <button type="submit" id="btnSubmitLogin" class="btn btn-primary" style="width:100%; height:46px; font-size:15px; font-weight:700; justify-content:center; border-radius:8px; letter-spacing:0.2px;">
            Đăng nhập
          </button>
        </form>
      `;

      const pwdInput = document.getElementById('passwordInput');
      if (pwdInput) pwdInput.focus();
    }

    async function submitOtpStep(e) {
      e.preventDefault();
      const otpEl = document.getElementById('otpInput');
      const otp = otpEl ? otpEl.value.trim() : '';
      const errEl = document.getElementById('loginErr');
      const btn = document.getElementById('btnSubmitOtp');
      errEl.style.display = 'none';
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Đang xác thực...';
      }

      try {
        const res = await fetch(getApiUrl('verify_2fa'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ otp })
        });
        const data = await res.json();
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Xác thực & Vào hệ thống';
        }

        if (res.ok && data && data.ok) {
          if (otpCountdownInterval) clearInterval(otpCountdownInterval);
          window.location.reload();
        } else {
          errEl.textContent = (data && data.error) || 'Mã OTP không chính xác hoặc đã hết hạn!';
          errEl.style.display = 'block';
          if (otpEl) otpEl.select();
        }
      } catch (err) {
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Xác thực & Vào hệ thống';
        }
        errEl.textContent = 'Lỗi kết nối máy chủ khi xác thực!';
        errEl.style.display = 'block';
      }
    }

    async function resendOtpCode() {
      const errEl = document.getElementById('loginErr');
      const btnResend = document.getElementById('btnResendOtp');
      errEl.style.display = 'none';
      if (btnResend) {
        btnResend.disabled = true;
        btnResend.textContent = 'Đang gửi...';
        btnResend.style.color = '#94a3b8';
        btnResend.style.textDecoration = 'none';
        btnResend.style.cursor = 'not-allowed';
      }

      try {
        const res = await fetch(getApiUrl('resend_2fa'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        const data = await res.json();
        if (res.ok && data && data.ok) {
          const otpInput = document.getElementById('otpInput');
          if (otpInput) {
            otpInput.value = '';
            otpInput.focus();
          }
          startOtpCountdown(180);
          startResendCooldown(30);
          errEl.style.color = 'var(--ok)';
          errEl.textContent = 'Đã phát mã xác thực mới thành công!';
          errEl.style.display = 'block';
          setTimeout(() => {
            errEl.style.color = 'var(--danger)';
            errEl.style.display = 'none';
          }, 4000);
        } else {
          if (btnResend) {
            btnResend.disabled = false;
            btnResend.textContent = 'Gửi lại mã';
            btnResend.style.color = '#00478d';
            btnResend.style.textDecoration = 'underline';
            btnResend.style.cursor = 'pointer';
          }
          errEl.style.color = 'var(--danger)';
          errEl.textContent = (data && data.error) || 'Không thể gửi lại mã xác thực!';
          errEl.style.display = 'block';
        }
      } catch (err) {
        if (btnResend) {
          btnResend.disabled = false;
          btnResend.textContent = 'Gửi lại mã';
          btnResend.style.color = '#00478d';
          btnResend.style.textDecoration = 'underline';
          btnResend.style.cursor = 'pointer';
        }
        errEl.style.color = 'var(--danger)';
        errEl.textContent = 'Lỗi kết nối máy chủ!';
        errEl.style.display = 'block';
      }
    }

    function startOtpCountdown(seconds) {
      if (otpCountdownInterval) clearInterval(otpCountdownInterval);
      otpSecondsLeft = seconds;
      updateCountdownDisplay();
      otpCountdownInterval = setInterval(() => {
        otpSecondsLeft--;
        if (otpSecondsLeft <= 0) {
          clearInterval(otpCountdownInterval);
          const countdownEl = document.getElementById('otpCountdown');
          if (countdownEl) countdownEl.textContent = 'HẾT HẠN';
          const errEl = document.getElementById('loginErr');
          errEl.style.color = 'var(--danger)';
          errEl.textContent = 'Mã OTP đã hết hiệu lực. Vui lòng bấm "Gửi lại mã" bên dưới.';
          errEl.style.display = 'block';
        } else {
          updateCountdownDisplay();
        }
      }, 1000);
    }

    function updateCountdownDisplay() {
      const min = Math.floor(otpSecondsLeft / 60);
      const sec = otpSecondsLeft % 60;
      const el = document.getElementById('otpCountdown');
      if (el) {
        el.textContent = String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
      }
    }

    function startResendCooldown(seconds) {
      if (resendCooldownInterval) clearInterval(resendCooldownInterval);
      const btnResend = document.getElementById('btnResendOtp');
      let left = seconds;
      if (btnResend) {
        btnResend.disabled = true;
        btnResend.textContent = `Gửi lại sau (${left}s)`;
        btnResend.style.color = '#94a3b8';
        btnResend.style.textDecoration = 'none';
        btnResend.style.cursor = 'not-allowed';
      }
      resendCooldownInterval = setInterval(() => {
        left--;
        if (left <= 0) {
          clearInterval(resendCooldownInterval);
          if (btnResend) {
            btnResend.disabled = false;
            btnResend.textContent = 'Gửi lại mã';
            btnResend.style.color = '#00478d';
            btnResend.style.textDecoration = 'underline';
            btnResend.style.cursor = 'pointer';
          }
        } else {
          if (btnResend) {
            btnResend.textContent = `Gửi lại sau (${left}s)`;
          }
        }
      }, 1000);
    }
  </script>
<?php else: ?>

  <?php if ($isSandbox): ?>
  <div style="background:#7c2d12; color:#fff; padding:6px 14px; font-size:12px; font-weight:800; text-align:center; letter-spacing:0.3px;">
    CHẾ ĐỘ SANDBOX KIỂM THỬ TÁCH BIỆT (wms_sandbox.json) — MỌI THAO TÁC TẠO LÔ / SỬA DỮ LIỆU KHÔNG ẢNH HƯỞNG KHO PRODUCTION
  </div>
  <?php endif; ?>

  <!-- GIAO DIỆN CHÍNH (LIGHT MODE WCAG AA) -->
  <header class="topbar">
    <div class="brand-title">
      <span class="brand-badge">T&T VINA WMS</span>
      <span>Kiểm Kho & Bàn Giao Lô Nhập Khẩu Murrplastik</span>
      <span id="serverSyncBadge" class="status-pill status-ok" style="font-size:11.5px; padding:4px 9px;">SERVER ONLINE</span>
      <span class="status-pill" style="background:#eff6ff; color:#1e40af; border:1px solid #bfdbfe; font-size:11.5px; padding:4px 9px;">
        <?php echo htmlspecialchars($currentUser['name'] . ' [' . $currentUser['role'] . ']', ENT_QUOTES, 'UTF-8'); ?>
      </span>
    </div>
    <div class="top-actions">
      <?php if ($currentUser['role'] === 'ADMIN'): ?>
      <button class="btn btn-primary" onclick="openNewBatchModal()">
        + Thêm Lô Hàng Mới
      </button>
      <?php endif; ?>
      <button class="btn btn-warn" onclick="showMissingThung1()">
        5 Mã Thùng 1 Chưa Thấy
      </button>
      <a class="btn btn-outline" href="/kho/print_labels.php" target="_blank" rel="noopener">
        In Tem Dán Hộp & Kệ
      </a>
      <a class="btn btn-outline" href="/kho/api.php?action=download_excel&type=sapo" target="_blank" rel="noopener">
        Tải Bàn Giao Sapo (.XLSX)
      </a>
      <a class="btn btn-outline" href="/kho/api.php?action=logout" style="color:var(--danger);">
        Đổi Tài Khoản / Khóa
      </a>
    </div>
  </header>

  <main class="container">
    <!-- BATCH SELECTOR (DYNAMIC MULTI-BATCH BAR + HISTORY) -->
    <div class="batch-selector-bar" id="batchSelectorBar"></div>

    <!-- OMNI-BATCH PROGRESS CARD (TIẾN ĐỘ KIỂM ĐẾM TOÀN BỘ LÔ HÀNG) -->
    <div class="batch-progress-card" id="batchProgressCard">
      <div class="progress-card-header">
        <div>
          <div class="progress-card-title">
            <span id="progBatchTitle">TIẾN ĐỘ KIỂM ĐẾM TOÀN BỘ LÔ HÀNG</span>
            <span class="badge" id="progBatchBadge" style="background:#e0f2fe; color:#0369a1; font-size:11px; font-weight:700;">8 SKU</span>
          </div>
          <div class="progress-card-sub" id="progBatchSub">
            Hóa đơn: 9005222042 | Tờ khai: 108741842050 | Quy cách: 2 Kiện (35.50 kg)
          </div>
        </div>
        <div>
          <span class="progress-percent-badge" id="progPercentBadge">0%</span>
        </div>
      </div>
      <div class="progress-track-wrap">
        <div class="progress-track-fill" id="progTrackFill" style="width: 0%;"></div>
      </div>
      <div class="progress-metrics-row" id="progMetricsRow">
        <div class="metric-chip">Đã kiểm đủ: <b id="progMetricChecked">0 / 8 SKU</b></div>
        <div class="metric-chip">Ảnh thực tế: <b id="progMetricPhotos">0 ảnh</b></div>
        <div class="metric-chip">Còn lại: <b id="progMetricRemaining">8 SKU chưa kiểm</b></div>
        <div class="metric-chip">Tổng số lượng: <b id="progMetricUnits">136 đơn vị</b></div>
      </div>
    </div>

    <div class="stats-grid" id="statsGrid"></div>

    <!-- TABS -->
    <nav class="nav-tabs" aria-label="Chế độ làm việc">
      <button class="nav-tab active" id="tabBtnScan" onclick="switchTab('scan')">
        1. QUÉT TEM & CHỤP ẢNH
      </button>
      <button class="nav-tab" id="tabBtnList" onclick="switchTab('list')">
        2. CHECKLIST KIỂM ĐẾM & SAPO
      </button>
      <button class="nav-tab" id="tabBtnBoxes" onclick="switchTab('boxes')">
        3. TRA CỨU HỘP & KỆ KHO
      </button>
    </nav>

    <!-- TAB 1: SCANNER & FLASH CARD -->
    <section id="tabScan" class="tab-content">
      <!-- 3-Step Quick Guide Ribbon for New Operators -->
      <div class="guide-ribbon" id="guideRibbon">
        <div class="guide-steps">
          <div class="guide-step">
            <span class="guide-step-num">1</span>
            <span>Quét tem camera hoặc gõ 3-4 số cuối SKU</span>
          </div>
          <span class="guide-arrow">→</span>
          <div class="guide-step">
            <span class="guide-step-num">2</span>
            <span>So sánh ảnh hãng & đếm SL thực tế</span>
          </div>
          <span class="guide-arrow">→</span>
          <div class="guide-step">
            <span class="guide-step-num">3</span>
            <span>Bấm <b>"BƯỚC 1 CHẠM: CHỤP ẢNH + LƯU KỆ"</b></span>
          </div>
        </div>
        <button class="guide-dismiss-btn" onclick="dismissGuideRibbon()" title="Đóng hướng dẫn" aria-label="Đóng hướng dẫn">✕</button>
      </div>

      <div class="scanner-grid">
        <!-- Left: iOS Dual-Core Scanner (ZBar WASM + Quagga2) & Smart Lookup -->
        <div class="panel">
          <div class="panel-title">
            <div style="display:flex; align-items:center;">
              <span class="step-badge">BƯỚC 1</span>
              <span>Quét Tem (iOS Safari) Hoặc Tra Nhanh</span>
            </div>
            <select id="scanCrateFilter" aria-label="Lọc theo thùng" class="input-lg" style="width:auto; padding:5px 10px; font-size:13px;" onchange="onSearchInput()">
              <option value="all">Tất cả 4 Thùng</option>
              <option value="1">Thùng 1 (157 mã)</option>
              <option value="2">Thùng 2 (68 mã)</option>
              <option value="3">Thùng 3 (7 mã)</option>
              <option value="4">Thùng 4 (29 mã)</option>
            </select>
          </div>

          <!-- Live 1080p Viewport with Real-time Alignment HUD -->
          <div id="scannerViewport" class="vp-state-idle">
            <div class="scan-hud-top">
              <span class="scan-hud-badge badge-idle" id="scanHudBadge">ĐANG SẴN SÀNG QUÉT</span>
              <span class="scan-hud-badge" id="scanHudDistance">Đọc cả tem Ngang & Dọc</span>
            </div>
            <div class="scan-guide-box" id="scanGuideBox"></div>
            <div class="scan-laser" id="scanLaserLine"></div>
            <div class="scan-hud-bottom" id="scanHudBottom">
              Đưa mã vạch (*MP...*) vào khung ngắm (Hỗ trợ cả tem cầm dọc hoặc nghiêng)
            </div>
          </div>

          <div id="camControls" style="display:none; gap:6px; margin-bottom:10px; flex-wrap:wrap;">
            <button class="btn btn-outline" style="flex:1; min-width:125px;" onclick="toggleZoom2x()" id="btnZoom">
              Đang Zoom 1.5x (Bấm đổi 2.2x)
            </button>
            <button class="btn btn-outline" style="flex:1; min-width:105px;" onclick="toggleTorch()" id="btnTorch">
              Bật Đèn Flash
            </button>
            <button class="btn btn-outline" style="padding:8px 10px;" onclick="unlockAudioAndBeep(true)" title="Kiểm tra loa tiếng Tít">
              Thử tiếng Tít
            </button>
          </div>

          <div style="margin-bottom:10px;">
            <button class="btn btn-primary" id="btnToggleCam" onclick="toggleLiveScanner()" style="width:100%; padding:12px 10px; font-size:15px; font-weight:800; border-radius:8px;">
              QUÉT LIVE CAMERA
            </button>
          </div>
          <div id="scanStatusMsg" class="scan-StatusCard"></div>

          <label class="form-label">1. Lọc nhanh theo tiến độ (Bấm để thu gọn danh sách):</label>
          <div class="prefix-chips" id="tab1QuickStatusFilter" style="margin-bottom:12px;">
            <span class="chip active" id="chipTab1All" onclick="setTab1QuickStatus('all', this)">Tất cả (<span id="cntTab1All">261</span>)</span>
            <span class="chip" id="chipTab1Unchecked" onclick="setTab1QuickStatus('unchecked', this)" style="border-color:#f59e0b; color:#b45309; background:#fef3c7;">Chưa kiểm (<span id="cntTab1Unchecked">107</span>)</span>
            <span class="chip" id="chipTab1NoPhoto" onclick="setTab1QuickStatus('no_photo', this)" style="border-color:#3b82f6; color:#1d4ed8; background:#eff6ff;">Chưa có ảnh (<span id="cntTab1NoPhoto">131</span>)</span>
            <span class="chip" id="chipTab1Checked" onclick="setTab1QuickStatus('checked', this)" style="border-color:#10b981; color:#047857; background:#ecfdf5;">Đã kiểm đủ (<span id="cntTab1Checked">154</span>)</span>
          </div>

          <label class="form-label">2. Bấm chọn nhanh Đầu Mã trên tem (83, 86, 87, C040, C042, C050, C056):</label>
          <div class="prefix-chips" id="prefixChips">
            <span class="chip active" onclick="setPrefixFilter('ALL', this)">Tất cả</span>
            <span class="chip" onclick="setPrefixFilter('83', this)">83.. (Ống/Đầu nối/Kẹp)</span>
            <span class="chip" onclick="setPrefixFilter('86', this)">86.. (Nhãn LPC)</span>
            <span class="chip" onclick="setPrefixFilter('87', this)">87.. (KDP/KDL/KDT)</span>
            <span class="chip" onclick="setPrefixFilter('C040', this)">C040.. (RS-40)</span>
            <span class="chip" onclick="setPrefixFilter('C042', this)">C042.. (Xích 420)</span>
            <span class="chip" onclick="setPrefixFilter('C050', this)">C050.. (RS-50)</span>
            <span class="chip" onclick="setPrefixFilter('C056', this)">C056.. (Xích 560)</span>
          </div>

          <label for="scanInput" class="form-label">3. Gõ 3-4 số cuối mã SKU (VD: 8515, 4870) hoặc Ký hiệu (VD: RS 175, SG 560, #40):</label>
          <div class="search-input-wrap">
            <input type="text" id="scanInput" aria-label="Tìm mã SKU hoặc STT" class="input-lg" placeholder="VD: 8515, C56 4870, KSV M25, #40..." oninput="onSearchInput()" />
            <button class="btn btn-outline" onclick="clearSearchInput()" aria-label="Xóa ô tìm kiếm">Xóa</button>
          </div>

          <div class="quick-matches" id="quickMatches"></div>
        </div>

        <!-- Right: Active Item Flash Card -->
        <div class="panel" id="flashCardPanel"></div>
      </div>
    </section>

    <!-- TAB 2: CHECKLIST TABLE -->
    <section id="tabList" class="tab-content" style="display:none;">
      <div class="prefix-chips" id="tab2QuickStatusFilter" style="margin-bottom:10px;">
        <span class="chip chip-tab2 active" id="chipTab2All" onclick="setTab2QuickStatus('all', this)">Tất cả (<span id="cntTab2All">261</span>)</span>
        <span class="chip chip-tab2" id="chipTab2Unchecked" onclick="setTab2QuickStatus('unchecked', this)" style="border-color:#f59e0b; color:#b45309; background:#fef3c7;">Chưa kiểm (<span id="cntTab2Unchecked">107</span>)</span>
        <span class="chip chip-tab2" id="chipTab2NoPhoto" onclick="setTab2QuickStatus('no_photo', this)" style="border-color:#3b82f6; color:#1d4ed8; background:#eff6ff;">Chưa có ảnh (<span id="cntTab2NoPhoto">131</span>)</span>
        <span class="chip chip-tab2" id="chipTab2Checked" onclick="setTab2QuickStatus('checked', this)" style="border-color:#10b981; color:#047857; background:#ecfdf5;">Đã kiểm đủ (<span id="cntTab2Checked">154</span>)</span>
      </div>

      <div class="filter-bar">
        <select id="listCrateFilter" aria-label="Lọc thùng trong bảng" class="input-lg" style="padding:8px 10px; font-size:13.5px;" onchange="resetPageAndRenderTable()">
          <option value="all">Tất cả 4 Thùng (261 dòng)</option>
          <option value="1">Thùng 1 (157 dòng)</option>
          <option value="2">Thùng 2 (68 dòng)</option>
          <option value="3">Thùng 3 (7 dòng)</option>
          <option value="4">Thùng 4 (29 dòng)</option>
        </select>

        <select id="listStatusFilter" aria-label="Lọc trạng thái kiểm" class="input-lg" style="padding:8px 10px; font-size:13.5px;" onchange="resetPageAndRenderTable()">
          <option value="all">Mọi trạng thái</option>
          <option value="missing">Chưa thấy hàng (Thùng 1)</option>
          <option value="unchecked">Chưa kiểm</option>
          <option value="checked">Đã kiểm đủ</option>
          <option value="has_photo">Đã có ảnh chụp thực tế</option>
          <option value="no_photo">Chưa có ảnh thực tế</option>
        </select>

        <select id="listBoxFilter" aria-label="Lọc theo hộp phân loại" class="input-lg" style="padding:8px 10px; font-size:13.5px;" onchange="resetPageAndRenderTable()">
          <option value="all">Tất cả Vị Trí Kệ & Hộp (Kệ 1 đến Kệ 5)</option>
        </select>

        <input type="text" id="listSearch" aria-label="Tìm kiếm trong bảng checklist" class="input-lg filter-search" style="padding:8px 12px; font-size:14px;" placeholder="Tìm SKU, tên tiếng Việt, ký hiệu kỹ thuật, vị trí kệ..." oninput="resetPageAndRenderTable()" />
      </div>

      <div class="table-toolbar">
        <span id="tableCountInfo">Đang hiển thị danh sách</span>
        <div style="display:flex; align-items:center; gap:6px;" id="tablePagination"></div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Check / STT</th>
              <th>Ảnh Hãng</th>
              <th>Ảnh Thực Tế</th>
              <th>Mã SKU / Barcode</th>
              <th>Tên Sản Phẩm (Nhập Sapo) & Kỹ Thuật</th>
              <th>SL PL</th>
              <th>SL Thực</th>
              <th>Hộp Phân Loại & Kệ</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody id="tableBody"></tbody>
        </table>
      </div>
    </section>

    <!-- TAB 3: 18 BOXES & WAREHOUSE LOCATION FINDER -->
    <section id="tabBoxes" class="tab-content" style="display:none;">
      <div class="panel" style="margin-bottom:14px;">
        <div class="panel-title">
          <span>Tra Cứu Nhanh Vị Trí Hàng Trong Kho (Cho Người Lấy Hàng Xuất Bán)</span>
        </div>
        <input type="text" id="finderSearch" aria-label="Tra cứu vị trí hàng trong kho" class="input-lg" placeholder="Nhập mã SKU (VD: 83602466, C56 4870) hoặc tên hàng (VD: đầu nối M40, chốt xích đỏ, đế gá)..." oninput="renderFinder()" />
        <div id="finderResults" style="margin-top:10px;"></div>
      </div>

      <div class="boxes-grid" id="boxesGrid"></div>
    </section>
  </main>

  <!-- Hidden file input for taking real package photo -->
  <input type="file" id="hiddenCameraInput" accept="image/*" capture="environment" style="display:none;" onchange="onRealPhotoSelected(event)" />
  <!-- Hidden file input for iOS 12MP Native Camera Snap-to-Scan -->
  <input type="file" id="hiddenSnapScanInput" accept="image/*" capture="environment" style="display:none;" onchange="onSnapScanSelected(event)" />

  <!-- Zoom Modal with Download and Copy to Clipboard Actions -->
  <div class="modal-backdrop" id="imgModal" role="dialog" aria-modal="true" aria-labelledby="modalImgTitle" tabindex="-1" onclick="closeImgModal(event)">
    <div class="modal-dialog" onclick="event.stopPropagation()">
      <div class="modal-header">
        <span id="modalImgTitle" class="modal-title">Xem ảnh chi tiết</span>
        <div class="modal-actions">
          <button class="btn-modal-action" onclick="copyModalImageToClipboard()" title="Sao chép ảnh vào Clipboard">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
            <span>Copy Ảnh</span>
          </button>
          <button class="btn-modal-action" onclick="downloadModalImage()" title="Tải ảnh về máy">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            <span>Tải Về</span>
          </button>
          <button type="button" class="btn-modal-close" onclick="closeImgModal()" title="Đóng (Esc)" aria-label="Đóng cửa sổ">✕</button>
        </div>
      </div>
      <div class="modal-body">
        <img id="modalImgEl" class="modal-img" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Xem phóng to" />
      </div>
    </div>
  </div>

  <!-- MODAL 1: THÊM LÔ HÀNG MỚI (MULTI-BATCH ONBOARDING WIZARD) -->
  <div class="modal-backdrop" id="modalNewBatch" role="dialog" aria-modal="true" aria-labelledby="modalNewBatchTitle" tabindex="-1" onclick="closeNewBatchModal(event)">
    <div class="modal-dialog" style="max-width:1040px; width:96vw; max-height:92vh; overflow-y:auto; background:#fff; color:var(--text);" onclick="event.stopPropagation()">
      <div class="modal-header" style="background:var(--brand-dark); color:#fff;">
        <span id="modalNewBatchTitle" class="modal-title">+ KHỞI TẠO & ĐỐI CHIẾU LÔ HÀNG NHẬP KHẨU MỚI</span>
        <div class="modal-actions">
          <button class="btn-modal-close" onclick="closeNewBatchModal()" title="Đóng (Esc)" aria-label="Đóng cửa sổ">✕</button>
        </div>
      </div>
      <div class="modal-body" style="display:block; padding:16px; background:#f8fafc; max-height:calc(92vh - 58px); overflow-y:auto;">
        <div style="background:#fff; border:1px solid var(--border); border-radius:8px; padding:12px; margin-bottom:12px;">
          <div style="font-weight:800; font-size:13.5px; color:var(--brand-dark); margin-bottom:8px;">
            BƯỚC 1: THÔNG TIN CHỨNG TỪ LÔ HÀNG (INVOICE / AWB / BILL / TỜ KHAI HẢI QUAN)
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(195px, 1fr)); gap:10px;">
            <div>
              <label class="form-label" for="nbBatchId">Mã Lô Hàng (Batch ID):</label>
              <input type="text" id="nbBatchId" class="input-lg" style="font-size:13px; padding:7px 10px;" placeholder="VD: SEA_STOCK_DEC2026" />
            </div>
            <div>
              <label class="form-label" for="nbName">Tên Hiển Thị Lô Hàng:</label>
              <input type="text" id="nbName" class="input-lg" style="font-size:13px; padding:7px 10px;" placeholder="VD: Lô Biển Tháng 12/2026" />
            </div>
            <div>
              <label class="form-label" for="nbTransport">Phương Thức Vận Chuyển:</label>
              <select id="nbTransport" class="input-lg" style="font-size:13px; padding:7px 10px;">
                <option value="AIR">AIR - Hàng Không Hỏa Tốc</option>
                <option value="SEA">SEA - Đường Biển LCL/FCL</option>
                <option value="LOCAL">LOCAL - Mua Nội Địa / Điều Chuyển</option>
              </select>
            </div>
            <div>
              <label class="form-label" for="nbInvoiceNo">Số Commercial Invoice:</label>
              <input type="text" id="nbInvoiceNo" class="input-lg" style="font-size:13px; padding:7px 10px;" placeholder="VD: 9005228899" />
            </div>
            <div>
              <label class="form-label" for="nbInvoiceDate">Ngày Invoice:</label>
              <input type="date" id="nbInvoiceDate" class="input-lg" style="font-size:13px; padding:7px 10px;" value="<?php echo date('Y-m-d'); ?>" />
            </div>
            <div>
              <label class="form-label" for="nbBillAwb">Số Vận Đơn (AWB / Bill of Lading):</label>
              <input type="text" id="nbBillAwb" class="input-lg" style="font-size:13px; padding:7px 10px;" placeholder="VD: AWB 5864799999" />
            </div>
            <div>
              <label class="form-label" for="nbCustomsDecl">Số Tờ Khai Hải Quan:</label>
              <input type="text" id="nbCustomsDecl" class="input-lg" style="font-size:13px; padding:7px 10px;" placeholder="VD: 108799001120" />
            </div>
            <div>
              <label class="form-label" for="nbCustomerProject">Dự Án / Khách Hàng Đích:</label>
              <input type="text" id="nbCustomerProject" class="input-lg" style="font-size:13px; padding:7px 10px;" placeholder="VD: Tồn kho Stock / VinFast / FSTV" />
            </div>
            <div>
              <label class="form-label" for="nbPackagesCount">Tổng Số Kiện / Thùng:</label>
              <input type="number" id="nbPackagesCount" class="input-lg" style="font-size:13px; padding:7px 10px;" value="1" min="1" />
            </div>
            <div>
              <label class="form-label" for="nbGrossWeight">Tổng Trọng Lượng (kg):</label>
              <input type="number" step="0.01" id="nbGrossWeight" class="input-lg" style="font-size:13px; padding:7px 10px;" value="0" />
            </div>
            <div>
              <label class="form-label" for="nbEurRate">Tỷ Giá EUR Tạm Tính [ƯỚC TÍNH]:</label>
              <input type="number" id="nbEurRate" class="input-lg" style="font-size:13px; padding:7px 10px;" value="31015" />
            </div>
            <div>
              <label class="form-label" for="nbCostFactor">Hệ Số Chi Phí Nhập [ƯỚC TÍNH]:</label>
              <input type="number" step="0.01" id="nbCostFactor" class="input-lg" style="font-size:13px; padding:7px 10px;" value="1.08" />
            </div>
          </div>
        </div>

        <div style="background:#fff; border:1px solid var(--border); border-radius:8px; padding:12px; margin-bottom:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
            <div style="font-weight:800; font-size:13.5px; color:var(--brand-dark);">
              BƯỚC 2: NHẬP DANH SÁCH MẶT HÀNG (CHỌN NHẬP TRỰC TIẾP TRÊN BẢNG HOẶC DÁN NHANH LINH HOẠT)
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-outline" id="btnModeManualRows" style="font-size:12px; padding:5px 10px; border-color:var(--brand); color:var(--brand-dark);" onclick="setNewBatchInputMode('manual')">
                Cách 1: Nhập Trực Tiếp Từng Dòng
              </button>
              <button type="button" class="btn btn-outline" id="btnModePasteText" style="font-size:12px; padding:5px 10px;" onclick="setNewBatchInputMode('paste')">
                Cách 2: Dán Nhanh Từ Excel / Bảng Bất Kỳ
              </button>
              <button type="button" class="btn btn-outline" style="font-size:12px; padding:5px 10px;" onclick="fillSampleNewBatchText()">
                Chèn Dữ Liệu Mẫu
              </button>
            </div>
          </div>

          <!-- CÁCH 1: BẢNG NHẬP TRỰC TIẾP TỪNG DÒNG (INTERACTIVE ROW TABLE EDITOR) -->
          <div id="nbManualRowsPanel">
            <div style="font-size:12px; color:var(--text-muted); margin-bottom:8px;">
              Nhập trực tiếp từng mặt hàng (không phụ thuộc mẫu file cố định). Hệ thống sẽ tự động tra cứu Tên kỹ thuật, Tên tiếng Việt, Ảnh hãng, Mã vạch GTIN và Gợi ý Hộp/Kệ từ lịch sử kho &amp; Catalog ở bước Preview:
            </div>
            <div class="table-wrap" style="max-height:240px; overflow-y:auto; margin-bottom:8px;">
              <table class="data-table" style="font-size:12px;">
                <thead>
                  <tr>
                    <th style="width:70px;">Kiện</th>
                    <th style="width:65px;">STT</th>
                    <th style="width:155px;">Mã SKU (*)</th>
                    <th style="width:95px;">Số Lượng (*)</th>
                    <th style="width:85px;">Đơn Vị</th>
                    <th style="width:95px;">Net EUR</th>
                    <th>Tên Kỹ Thuật / Ghi Chú (Tùy chọn)</th>
                    <th style="width:130px;">Dự Án / Khách</th>
                    <th style="width:55px;">Xóa</th>
                  </tr>
                </thead>
                <tbody id="nbManualRowsBody"></tbody>
              </table>
            </div>
            <button type="button" class="btn btn-outline" style="font-size:12px; padding:6px 12px;" onclick="addManualBatchRow()">
              + Thêm Dòng Mặt Hàng
            </button>
          </div>

          <!-- CÁCH 2: DÁN NHANH LINH HOẠT TỪ BẢNG TÍNH BẤT KỲ (SCHEMA-FREE PASTE) -->
          <div id="nbPasteTextPanel" style="display:none;">
            <div style="font-size:12px; color:var(--text-muted); margin-bottom:6px;">
              Dán linh hoạt từ bất kỳ bảng Excel, Word, Email nào (2 cột <code>SKU | Số lượng</code>, 3 cột <code>SKU | Số lượng | ĐVT</code>, hoặc bảng nhiều cột có tiêu đề bất kỳ — hệ thống tự nhận diện cột SKU và Số lượng):
            </div>
            <textarea id="nbRawText" rows="5" class="input-lg" style="font-family:monospace; font-size:12.5px; width:100%; padding:8px;" placeholder="Có thể dán 2 cột đơn giản:&#10;87121110	1&#10;87121110	4&#10;83691502	10&#10;Hoặc dán nguyên bảng nhiều cột từ Excel / Packing List..."></textarea>
          </div>

          <div style="margin-top:10px; display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" onclick="previewNewBatch()">
              1. PHÂN TÍCH, TỰ GỢI Ý CATALOG &amp; KIỂM TRA TRÙNG LẶP (PREVIEW)
            </button>
            <button type="button" class="btn btn-success" id="btnConfirmCreateBatch" style="display:none;" onclick="confirmCreateNewBatch()">
              2. XÁC NHẬN TẠO LÔ HÀNG MỚI VÀO HỆ THỐNG
            </button>
          </div>
        </div>

        <div id="nbPreviewResult" style="display:none;"></div>
      </div>
    </div>
  </div>

  <!-- MODAL 2: ĐỐI SOÁT KẾ TOÁN & BÀN GIAO SAPO (SAPO HANDOVER & RECONCILIATION) -->
  <div class="modal-backdrop" id="modalSapoHandover" role="dialog" aria-modal="true" aria-labelledby="modalSapoHandoverTitle" tabindex="-1" onclick="closeSapoHandoverModal(event)">
    <div class="modal-dialog" style="max-width:1020px; width:96vw; max-height:92vh; overflow-y:auto; background:#fff; color:var(--text);" onclick="event.stopPropagation()">
      <div class="modal-header" style="background:#047857; color:#fff;">
        <span id="modalSapoHandoverTitle" class="modal-title">ĐỐI SOÁT KẾ TOÁN & BÀN GIAO DỮ LIỆU SANG SAPO</span>
        <div class="modal-actions">
          <button class="btn-modal-close" onclick="closeSapoHandoverModal()" title="Đóng (Esc)" aria-label="Đóng cửa sổ">✕</button>
        </div>
      </div>
      <div class="modal-body" style="display:block; padding:16px; background:#f8fafc; max-height:calc(92vh - 58px); overflow-y:auto;">
        <div id="sapoHandoverSummaryBox"></div>
      </div>
    </div>
  </div>

  <div class="toast" id="toastMsg">Đã lưu thành công!</div>

  <script src="/kho/wms-modal-focus.js"></script>
  <script>
    const WMS_USER = <?php echo json_encode($currentUser, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); ?>;
    const WMS_IS_SANDBOX = <?php echo $isSandbox ? 'true' : 'false'; ?>;

    function apiUrl(actionAndParams) {
      let url = '/kho/api.php?' + actionAndParams;
      if (WMS_IS_SANDBOX && !url.includes('sandbox=1')) {
        url += '&sandbox=1';
      }
      return url;
    }

    window.addEventListener('popstate', function(e) {
      const u = new URLSearchParams(window.location.search);
      const b = u.get('batch') || 'AIR_FSTV_VF_OCT2026';
      if (b !== currentBatch) {
        setBatch(b, false);
      }
    });

    /* Instant Server-Side Data Injection (0ms network wait on initial page load) */
    let WMS_DATA = <?php echo $initialJsonRaw; ?>;

    /* Multi-Batch State & Active Batch Tracking */
    const urlParams = new URLSearchParams(window.location.search);
    let currentBatch = urlParams.get('batch') || 'AIR_FSTV_VF_OCT2026';

    const BATCH_STATUS_LABELS = {
      'DRAFT': { text: 'NHÁP (DRAFT)', bg: '#f1f5f9', color: '#475569' },
      'IN_INSPECTION': { text: 'ĐANG KIỂM ĐẾM', bg: '#e0f2fe', color: '#0369a1' },
      'PENDING_DISCREPANCY': { text: 'CHỜ XỬ LÝ LỆCH', bg: '#fef3c7', color: '#b45309' },
      'INSPECTED_VERIFIED': { text: 'ĐÃ KIỂM XÁC NHẬN', bg: '#ecfdf5', color: '#047857' },
      'HANDED_OVER_SAPO': { text: 'ĐÃ BÀN GIAO SAPO', bg: '#ede9fe', color: '#6d28d9' }
    };

    function getAllBatchesMeta() {
      const batchesMap = {};
      (WMS_DATA.batches || []).forEach(b => {
        const bid = b ? (b.batch_id || b.id) : '';
        if (bid) {
          batchesMap[bid] = Object.assign({}, b, {
            batch_id: bid,
            status: b.lifecycle_status || b.status || 'IN_INSPECTION',
            bill_or_awb: b.bill_or_awb || b.awb_no || b.delivery_note_no || '',
            customs_decl_no: b.customs_decl_no || b.customs_declaration || ''
          });
        }
      });
      (WMS_DATA.items || []).forEach(it => {
        const bid = it.batch_id || 'STOCK_500KG';
        if (!batchesMap[bid]) {
          batchesMap[bid] = {
            batch_id: bid,
            name: bid === 'AIR_FSTV_VF_OCT2026' ? 'Lô Air: FSTV & VinFast (AWB 5864742881)' : (bid === 'STOCK_500KG' ? 'Lô Biển: Stock 500kg (Bill 8006432726)' : bid),
            status: 'IN_INSPECTION',
            invoice_no: '',
            bill_or_awb: '',
            customs_decl_no: '',
            packages_count: 1,
            gross_weight_kg: 0
          };
        }
      });
      return Object.values(batchesMap);
    }

    function getBatchMeta(batchId) {
      return getAllBatchesMeta().find(b => b.batch_id === batchId) || null;
    }

    function getActiveItems() {
      const all = WMS_DATA.items || [];
      if (currentBatch === 'ALL') return all;
      return all.filter(x => (x.batch_id || 'STOCK_500KG') === currentBatch);
    }

    function renderBatchSelectorBar() {
      const bar = document.getElementById('batchSelectorBar');
      if (!bar) return;
      const allItems = WMS_DATA.items || [];
      const batches = getAllBatchesMeta();

      let html = `<div class="batch-selector-title"><span>Lô Hàng Đang Kiểm:</span></div>`;
      batches.forEach(b => {
        const cnt = allItems.filter(x => (x.batch_id || 'STOCK_500KG') === b.batch_id).length;
        const stInfo = BATCH_STATUS_LABELS[b.status] || BATCH_STATUS_LABELS['IN_INSPECTION'];
        const isActive = currentBatch === b.batch_id;
        html += `
          <button type="button" class="batch-btn ${isActive ? 'active' : ''}" onclick="setBatch('${b.batch_id}')">
            <span>${b.name || b.batch_id}</span>
            <span class="batch-count-badge">${cnt} dòng</span>
            <span style="font-size:10px; padding:2px 6px; border-radius:4px; background:${stInfo.bg}; color:${stInfo.color}; font-weight:800;">${stInfo.text}</span>
          </button>
        `;
      });

      html += `
        <button type="button" class="batch-btn ${currentBatch === 'ALL' ? 'active' : ''}" id="btnBatchALL" onclick="setBatch('ALL')">
          <span>Tất Cả Lô Hàng Trong Kho</span>
          <span class="batch-count-badge" id="badgeCountALL">${allItems.length} dòng</span>
        </button>
      `;

      if (batches.length > 2) {
        html += `
          <select aria-label="Tra cứu nhanh lịch sử lô hàng" class="input-lg" style="width:auto; padding:6px 10px; font-size:12.5px; font-weight:700;" onchange="if(this.value) setBatch(this.value)">
            <option value="">-- Chuyển nhanh lô hàng (${batches.length} lô) --</option>
            ${batches.map(b => `<option value="${b.batch_id}" ${currentBatch === b.batch_id ? 'selected' : ''}>[${b.batch_id}] ${b.name} (${b.status || 'IN_INSPECTION'})</option>`).join('')}
            <option value="ALL" ${currentBatch === 'ALL' ? 'selected' : ''}>Tất cả lô hàng (${allItems.length} dòng)</option>
          </select>
        `;
      }
      bar.innerHTML = html;
    }

    function setBatch(batchId, updateUrl = true) {
      currentBatch = batchId;
      if (updateUrl) {
        try {
          const url = new URL(window.location);
          url.searchParams.set('batch', batchId);
          window.history.replaceState({ batch: batchId }, '', url.toString());
        } catch (e) {}
      }

      renderBatchSelectorBar();
      updateCrateFilterOptions();
      renderBatchProgress();
      renderStats();

      const active = getActiveItems();
      const firstUnchecked = active.find(x => !x.checked) || active[0];
      if (firstUnchecked) {
        selectItem(firstUnchecked.id, false);
      }

      onSearchInput();
      if (currentTab === 'list') {
        resetPageAndRenderTable();
      }
    }

    function renderBatchProgress() {
      const active = getActiveItems();
      const total = active.length;
      const checked = active.filter(x => x.checked).length;
      const photos = active.filter(x => x.img_real).length;
      const remaining = total - checked;
      const percent = total > 0 ? Math.round((checked / total) * 100) : 0;
      const totalUnits = active.reduce((acc, it) => acc + (parseFloat(it.qty_invoice) || 0), 0);

      const titleEl = document.getElementById('progBatchTitle');
      const badgeEl = document.getElementById('progBatchBadge');
      const subEl = document.getElementById('progBatchSub');
      const pctBadge = document.getElementById('progPercentBadge');
      const trackFill = document.getElementById('progTrackFill');
      const mChecked = document.getElementById('progMetricChecked');
      const mPhotos = document.getElementById('progMetricPhotos');
      const mRem = document.getElementById('progMetricRemaining');
      const mUnits = document.getElementById('progMetricUnits');

      const bMeta = getBatchMeta(currentBatch);
      if (currentBatch === 'ALL') {
        const allBatches = getAllBatchesMeta();
        if (titleEl) titleEl.textContent = 'TIẾN ĐỘ KIỂM ĐẾM TOÀN BỘ KHO MURRPLASTIK';
        if (badgeEl) { badgeEl.textContent = `Tất Cả ${allBatches.length} Lô`; badgeEl.style.background = '#ede9fe'; badgeEl.style.color = '#6d28d9'; }
        if (subEl) subEl.textContent = `Tổng hợp ${allBatches.length} lô hàng nhập khẩu trong kho`;
      } else if (bMeta) {
        const stInfo = BATCH_STATUS_LABELS[bMeta.status] || BATCH_STATUS_LABELS['IN_INSPECTION'];
        if (titleEl) titleEl.textContent = `TIẾN ĐỘ LÔ: ${(bMeta.name || bMeta.batch_id).toUpperCase()}`;
        if (badgeEl) {
          badgeEl.textContent = `${stInfo.text}${bMeta.bill_or_awb ? ' | ' + bMeta.bill_or_awb : ''}`;
          badgeEl.style.background = stInfo.bg;
          badgeEl.style.color = stInfo.color;
        }
        const sapoPon = (bMeta.sapo_import && bMeta.sapo_import.pon_code) ? ` | Sapo: ${bMeta.sapo_import.pon_code} / ${bMeta.sapo_import.pcn_code || '-'}` : '';
        if (subEl) {
          subEl.textContent = `Mã lô: ${bMeta.batch_id} | Hóa đơn: ${bMeta.invoice_no || '-'} | Tờ khai HQ: ${bMeta.customs_decl_no || '-'} | Quy cách: ${bMeta.packages_count || 1} Kiện (${bMeta.gross_weight_kg || 0} kg)${sapoPon}`;
        }
      }

      if (pctBadge) {
        pctBadge.textContent = percent + '%';
        pctBadge.className = 'progress-percent-badge' + (percent === 100 ? ' completed' : '');
      }
      if (trackFill) {
        trackFill.style.width = percent + '%';
        trackFill.className = 'progress-track-fill' + (percent === 100 ? ' completed' : '');
      }
      if (mChecked) mChecked.textContent = `${checked} / ${total} dòng (${percent}%)`;
      if (mPhotos) mPhotos.textContent = `${photos} ảnh`;
      if (mRem) {
        mRem.textContent = remaining > 0 ? `${remaining} dòng chưa kiểm` : 'Đã kiểm đủ 100%';
        mRem.style.color = remaining > 0 ? 'var(--warn)' : 'var(--ok)';
      }
      if (mUnits) mUnits.textContent = `${totalUnits.toLocaleString('vi-VN')} đơn vị (Mét / Cái)`;
    }

    function updateCrateFilterOptions() {
      const scanSel = document.getElementById('scanCrateFilter');
      const listSel = document.getElementById('listCrateFilter');
      if (!scanSel || !listSel) return;

      const active = getActiveItems();
      const pkgMap = {};
      active.forEach(it => {
        const pid = String(it.pkg_id || 1);
        if (!pkgMap[pid]) {
          pkgMap[pid] = { id: pid, name: it.pkg_name || (`Kiện/Thùng ${pid}`), count: 0 };
        }
        pkgMap[pid].count++;
      });
      const pkgs = Object.values(pkgMap).sort((a, b) => Number(a.id) - Number(b.id));
      const allLabelScan = `<option value="all">Tất cả ${pkgs.length || 1} Kiện/Thùng (${active.length} mã)</option>`;
      const allLabelList = `<option value="all">Tất cả ${pkgs.length || 1} Kiện/Thùng (${active.length} dòng)</option>`;
      const pkgOptsScan = pkgs.map(p => `<option value="${p.id}">Kiện/Thùng ${p.id} (${p.count} mã)</option>`).join('');
      const pkgOptsList = pkgs.map(p => `<option value="${p.id}">Kiện/Thùng ${p.id} (${p.count} dòng)</option>`).join('');
      scanSel.innerHTML = allLabelScan + pkgOptsScan;
      listSel.innerHTML = allLabelList + pkgOptsList;
    }

    let currentItem = null;
    let currentTab = 'scan';
    let cameraRunning = false;
    let zoomLevel = 1.5; // Default 1.5x digital zoom for iPhone 13 optimal focus distance (18-25cm)
    let isTorchOn = false;
    let photoTargetItemId = null;
    let activePrefix = 'ALL';
    let tablePage = 1;
    const TABLE_PAGE_SIZE = 50;
    let tableRenderedOnce = false;
    let boxesRenderedOnce = false;
    let scannerLibsPromise = null;

    function hasValidStudioImg(url) {
      if (!url) return false;
      if (url.includes('product-no-image') || url.includes('api.murrplastik.com/storage/no-imgs')) {
        return false; // Prevents 3rd-party cookie warning & wasted broken placeholder fetch
      }
      return true;
    }

    function updateServerSyncBadge(state, text) {
      const b = document.getElementById('serverSyncBadge');
      if (!b) return;
      b.style.background = '';
      b.style.color = '';
      b.style.border = '';
      if (state === 'ok') {
        b.className = 'status-pill status-ok';
      } else if (state === 'saving') {
        b.className = 'status-pill status-warn';
      } else {
        b.className = 'status-pill';
        b.style.background = '#fee2e2';
        b.style.color = '#b91c1c';
        b.style.border = '1px solid #fca5a5';
      }
      b.textContent = text;
    }

    function initWmsApp() {
      populateBoxFilter();
      renderBatchSelectorBar();
      updateCrateFilterOptions();
      setBatch(currentBatch);
      checkGuideRibbon();
      onSearchInput();
      if (!currentItem && WMS_DATA.items && WMS_DATA.items.length > 0) {
        const activeForInit = getActiveItems();
        const firstMissing = activeForInit.find(x => !x.checked) || activeForInit[0];
        selectItem(firstMissing.id, false);
      }
      const checkedCount = (WMS_DATA.items || []).filter(x => x.checked).length;
      const totalCount = (WMS_DATA.items || []).length;
      updateServerSyncBadge('ok', `SERVER ONLINE (${checkedCount}/${totalCount} ĐÃ LƯU)`);

      // Verify server write health in background without blocking initial render
      setTimeout(async () => {
        try {
          const hcRes = await fetch(apiUrl('action=health_check&t=' + Date.now()), { cache: 'no-store' });
          if (hcRes.status === 401) {
            window.location.reload();
            return;
          }
          if (hcRes.ok) {
            const hc = await hcRes.json();
            if (hc && hc.ok) {
              updateServerSyncBadge('ok', `SERVER ONLINE (${hc.checked_items}/${hc.total_items} ĐÃ LƯU)`);
            } else {
              updateServerSyncBadge('err', 'CẢNH BÁO QUYỀN GHI SERVER!');
            }
          }
        } catch (e) {}
      }, 600);
    }

    /* On-demand loader for ZBar WebAssembly (C++) + Quagga2 so initial page load has 0 KB blocking JS */
    function loadScriptAsync(src) {
      return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.async = true;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });
    }

    function ensureScannerLibrariesLoaded() {
      if (window.zbarWasm && window.Quagga) {
        return Promise.resolve();
      }
      if (!scannerLibsPromise) {
        scannerLibsPromise = Promise.all([
          window.zbarWasm ? Promise.resolve() : loadScriptAsync('https://cdn.jsdelivr.net/npm/@undecaf/zbar-wasm@0.9.15/dist/index.js').catch(() => {}),
          window.Quagga ? Promise.resolve() : loadScriptAsync('https://cdn.jsdelivr.net/npm/@ericblade/quagga2@1.8.4/dist/quagga.min.js').catch(() => {})
        ]);
      }
      return scannerLibsPromise;
    }

    function populateBoxFilter() {
      const sel = document.getElementById('listBoxFilter');
      if (!sel || !WMS_DATA.boxes_catalog) return;
      sel.innerHTML = '<option value="all">Tất cả Vị Trí Kệ & Hộp (Kệ 1 đến Kệ 5)</option>' +
        WMS_DATA.boxes_catalog.map(b => `<option value="${b.code}">${b.name} (${b.shelf})</option>`).join('');
    }

    function renderStats() {
      const active = getActiveItems();
      const total = active.length;
      const checked = active.filter(x => x.checked).length;
      const photos = active.filter(x => x.img_real).length;

      let html = '';
      if (currentBatch === 'ALL') {
        const allItems = WMS_DATA.items || [];
        const batches = getAllBatchesMeta();
        html += `
          <div class="stat-card stat-card-summary" onclick="filterByCrate('all')">
            <div class="stat-label">TỔNG TOÀN BỘ KHO</div>
            <div class="stat-sub">${batches.length} Lô hàng nhập khẩu</div>
            <div class="stat-val">${checked} / ${total} dòng</div>
          </div>
        `;
        batches.forEach(b => {
          const bItems = allItems.filter(x => (x.batch_id || 'STOCK_500KG') === b.batch_id);
          const bChk = bItems.filter(x => x.checked).length;
          const stInfo = BATCH_STATUS_LABELS[b.status] || BATCH_STATUS_LABELS['IN_INSPECTION'];
          html += `
            <div class="stat-card" onclick="setBatch('${b.batch_id}')">
              <div class="stat-label">${(b.name || b.batch_id).toUpperCase()}</div>
              <div class="stat-val">${bChk} / ${bItems.length} dòng</div>
              <div class="stat-sub">${stInfo.text} | ${b.bill_or_awb || b.invoice_no || b.batch_id}</div>
            </div>
          `;
        });
      } else {
        const bMeta = getBatchMeta(currentBatch);
        html += `
          <div class="stat-card stat-card-summary" onclick="filterByCrate('all')">
            <div class="stat-label">TỔNG LÔ: ${(bMeta ? bMeta.batch_id : currentBatch)}</div>
            <div class="stat-sub">Đã có ${photos} ảnh thực tế</div>
            <div class="stat-val">${checked} / ${total} dòng</div>
          </div>
        `;
        const pkgIds = Array.from(new Set(active.map(x => Number(x.pkg_id || 1)))).sort((a, b) => a - b);
        pkgIds.forEach(p => {
          const pItems = active.filter(x => Number(x.pkg_id || 1) === p);
          const pChecked = pItems.filter(x => x.checked).length;
          const pMissing = pItems.filter(x => x.status === 'Chưa thấy hàng' || x.discrepancy_type === 'SHORTAGE' || x.discrepancy_type === 'UNALLOCATED').length;
          html += `
            <div class="stat-card" onclick="filterByCrate('${p}')">
              <div class="stat-label">KIỆN / THÙNG ${p}</div>
              <div class="stat-val">${pChecked} / ${pItems.length} dòng</div>
              <div class="stat-sub ${pMissing > 0 ? 'stat-warn' : ''}">
                ${pMissing > 0 ? `Có ${pMissing} dòng thiếu/chưa thấy` : (pChecked === pItems.length ? 'Hoàn thành 100%' : `Còn ${pItems.length - pChecked} dòng`)}
              </div>
            </div>
          `;
        });
      }
      document.getElementById('statsGrid').innerHTML = html;
      renderBatchProgress();
      updateQuickFilterCounts();
    }

    let activeQuickStatusTab1 = 'all';

    function setTab1QuickStatus(status, el) {
      activeQuickStatusTab1 = status;
      document.querySelectorAll('#tab1QuickStatusFilter .chip').forEach(c => c.classList.remove('active'));
      if (el) el.classList.add('active');
      onSearchInput();
    }

    function setTab2QuickStatus(status, el) {
      document.getElementById('listStatusFilter').value = status;
      document.querySelectorAll('#tab2QuickStatusFilter .chip-tab2').forEach(c => c.classList.remove('active'));
      if (el) el.classList.add('active');
      resetPageAndRenderTable();
    }

    function updateQuickFilterCounts() {
      const items = getActiveItems();
      const total = items.length;
      const checked = items.filter(x => x.checked).length;
      const unchecked = total - checked;
      const photos = items.filter(x => x.img_real).length;
      const noPhoto = total - photos;

      const elAll1 = document.getElementById('cntTab1All');
      if (elAll1) elAll1.textContent = total;
      const elUnchecked1 = document.getElementById('cntTab1Unchecked');
      if (elUnchecked1) elUnchecked1.textContent = unchecked;
      const elNoPhoto1 = document.getElementById('cntTab1NoPhoto');
      if (elNoPhoto1) elNoPhoto1.textContent = noPhoto;
      const elChecked1 = document.getElementById('cntTab1Checked');
      if (elChecked1) elChecked1.textContent = checked;

      const elAll2 = document.getElementById('cntTab2All');
      if (elAll2) elAll2.textContent = total;
      const elUnchecked2 = document.getElementById('cntTab2Unchecked');
      if (elUnchecked2) elUnchecked2.textContent = unchecked;
      const elNoPhoto2 = document.getElementById('cntTab2NoPhoto');
      if (elNoPhoto2) elNoPhoto2.textContent = noPhoto;
      const elChecked2 = document.getElementById('cntTab2Checked');
      if (elChecked2) elChecked2.textContent = checked;
    }

    function switchTab(tab) {
      currentTab = tab;
      document.getElementById('tabScan').style.display = tab === 'scan' ? 'block' : 'none';
      document.getElementById('tabList').style.display = tab === 'list' ? 'block' : 'none';
      document.getElementById('tabBoxes').style.display = tab === 'boxes' ? 'block' : 'none';
      document.getElementById('tabBtnScan').classList.toggle('active', tab === 'scan');
      document.getElementById('tabBtnList').classList.toggle('active', tab === 'list');
      document.getElementById('tabBtnBoxes').classList.toggle('active', tab === 'boxes');

      if (tab === 'list') {
        renderTable();
      } else if (tab === 'boxes') {
        renderBoxesGrid();
      }
    }

    function filterByCrate(crate) {
      document.getElementById('listCrateFilter').value = crate;
      document.getElementById('listStatusFilter').value = 'all';
      tablePage = 1;
      switchTab('list');
    }

    function showMissingThung1() {
      document.getElementById('listCrateFilter').value = '1';
      document.getElementById('listStatusFilter').value = 'missing';
      tablePage = 1;
      switchTab('list');
    }

    function setPrefixFilter(prefix, el) {
      activePrefix = prefix;
      document.querySelectorAll('#prefixChips .chip').forEach(c => c.classList.remove('active'));
      if (el) el.classList.add('active');
      if (document.getElementById('scanInput').value === 'CHUA_THAY') {
        document.getElementById('scanInput').value = '';
      }
      onSearchInput();
    }

    function clearSearchInput() {
      document.getElementById('scanInput').value = '';
      onSearchInput();
      document.getElementById('scanInput').focus();
    }

    function normalizeBarcode(raw) {
      if (!raw) return '';
      let s = String(raw).trim().toUpperCase();
      s = s.replace(/^[\*\s]+|[\*\s]+$/g, '');
      if (s.startsWith('MP')) {
        s = s.substring(2);
      }
      return s.trim();
    }

    function stripZerosKey(str) {
      return (str || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/0+/g, '');
    }

    function searchPoolByBarcode(pool, clean) {
      // Prefer unchecked items first when a SKU appears on multiple lines in the same batch
      const sortedPool = pool.slice().sort((a, b) => (a.checked === b.checked ? 0 : (a.checked ? 1 : -1)));
      let found = sortedPool.find(x => x.sku.toUpperCase() === clean || (x.gtin && x.gtin === clean));
      if (found) return found;
      const m8 = clean.match(/(8[367]\d{6}|C0\d{10,12})/);
      if (m8) {
        const sub = m8[1];
        found = sortedPool.find(x => x.sku.toUpperCase() === sub);
        if (found) return found;
      }
      const cleanNoZero = stripZerosKey(clean);
      if (cleanNoZero.length >= 5) {
        found = sortedPool.find(x => stripZerosKey(x.sku) === cleanNoZero);
      }
      return found || null;
    }

    function findMatchingItemByBarcode(rawCode) {
      const clean = normalizeBarcode(rawCode);
      if (!clean || clean.length < 7) return null; // Ignore 6-char top batch codes like 1029DR / 0701SL
      // 1. Prioritize active batch items first so multi-batch SKUs never jump to an older batch
      const activePool = getActiveItems();
      const foundActive = searchPoolByBarcode(activePool, clean);
      if (foundActive) return foundActive;
      // 2. Fallback to all items if not in active batch
      return searchPoolByBarcode(WMS_DATA.items || [], clean);
    }

    function smartMatchItem(it, rawQuery) {
      const q = normalizeBarcode(rawQuery).toLowerCase();
      if (!q) return true;
      const hay = `${it.sku} ${it.gtin || ''} ${it.desc_en} ${it.name_vn} #${it.stt}`.toLowerCase();
      const tokens = q.split(/\s+/).filter(Boolean);
      const allTokensMatch = tokens.every(tk => {
        if (hay.includes(tk)) return true;
        const expanded = tk.replace(/^c(\d{2})$/, 'c0$1');
        return hay.includes(expanded);
      });
      if (allTokensMatch) return true;

      const qNoZero = stripZerosKey(q);
      const skuNoZero = stripZerosKey(it.sku);
      if (qNoZero.length >= 3 && skuNoZero.includes(qNoZero)) {
        return true;
      }
      return false;
    }

    function onSearchInput() {
      const rawQ = (document.getElementById('scanInput').value || '').trim();
      const crateFilter = document.getElementById('scanCrateFilter').value;
      let pool = getActiveItems();
      if (crateFilter !== 'all') {
        pool = pool.filter(x => String(x.pkg_id) === String(crateFilter));
      }
      if (activePrefix !== 'ALL') {
        pool = pool.filter(x => x.sku.toUpperCase().startsWith(activePrefix));
      }
      if (activeQuickStatusTab1 === 'unchecked') {
        pool = pool.filter(x => !x.checked);
      } else if (activeQuickStatusTab1 === 'no_photo') {
        pool = pool.filter(x => !x.img_real);
      } else if (activeQuickStatusTab1 === 'checked') {
        pool = pool.filter(x => !!x.checked);
      }

      let matches = [];
      if (rawQ === 'CHUA_THAY') {
        matches = pool.filter(x => !x.checked);
      } else if (!rawQ) {
        matches = pool.slice().sort((a, b) => (a.checked === b.checked ? a.stt - b.stt : (a.checked ? 1 : -1))).slice(0, 25);
      } else if (rawQ.startsWith('#')) {
        const sttNum = parseInt(rawQ.substring(1), 10);
        matches = pool.filter(x => x.stt === sttNum);
      } else {
        matches = pool.filter(x => smartMatchItem(x, rawQ));
      }

      const container = document.getElementById('quickMatches');
      if (matches.length === 0) {
        container.innerHTML = `<div style="padding:10px; color:var(--text-muted); font-weight:600;">Không tìm thấy mã phù hợp. Anh kiểm tra lại bộ lọc Thùng, Tiến độ hoặc Đầu mã phía trên.</div>`;
        return;
      }

      const exact = findMatchingItemByBarcode(rawQ);
      if (exact && rawQ.length >= 8) {
        selectItem(exact.id, false);
      } else if (matches.length === 1 && rawQ.length >= 4) {
        selectItem(matches[0].id, false);
      }

      container.innerHTML = matches.slice(0, 25).map(it => `
        <div class="match-item" onclick="selectItem('${it.id}', true)">
          <div style="min-width:0;">
            <span class="match-stt">Thùng ${it.pkg_id} - STT #${it.stt}</span>
            <b style="margin-left:6px; color:var(--brand-dark); font-size:15px;">${it.sku}</b>
            <div style="font-size:13px; color:var(--text); font-weight:600; margin-top:3px; word-break:break-word;">
              ${it.desc_en} - <span style="color:var(--warn);">SL: ${it.qty_invoice} ${it.unit}</span>
            </div>
          </div>
          <div style="text-align:right; flex-shrink:0;">
            <span class="status-pill ${it.checked ? 'status-ok' : (it.status === 'Chưa thấy hàng' ? 'status-warn' : 'status-none')}" style="font-size:11px; padding:3px 7px;">
              ${it.checked ? 'ĐÃ KIỂM' : it.status}
            </span>
            <div style="font-size:11px; color:var(--brand-dark); font-weight:700; margin-top:4px;">${it.box_code} (${it.shelf_code})</div>
          </div>
        </div>
      `).join('');
    }

    /* ============ AUDIO BEEP ("TÍT") FOR iOS SAFARI & ANDROID ============ */
    let wmsAudioCtx = null;
    let wmsBeepAudioEl = null;
    let lastBeepTime = 0;
    let lastBeepSku = '';
    let lastMatchHoldUntil = 0;
    let lastWrongCodeHoldUntil = 0;
    let lastBoxDetectedAt = 0;
    let zbarLoopTimer = null;
    let zbarBusy = false;
    let zbarTickCount = 0;

    function buildBeepWavDataUri() {
      const sampleRate = 44100;
      const durationSec = 0.09;
      const numSamples = Math.floor(sampleRate * durationSec);
      const buffer = new ArrayBuffer(44 + numSamples * 2);
      const view = new DataView(buffer);
      function writeStr(offset, str) {
        for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
      }
      writeStr(0, 'RIFF');
      view.setUint32(4, 36 + numSamples * 2, true);
      writeStr(8, 'WAVE');
      writeStr(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      writeStr(36, 'data');
      view.setUint32(40, numSamples * 2, true);

      const freq = 2850;
      for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        const env = i < 180 ? (i / 180) : (i > numSamples - 350 ? (numSamples - i) / 350 : 1.0);
        const s1 = Math.sin(2 * Math.PI * freq * t);
        const s2 = 0.35 * Math.sin(2 * Math.PI * (freq * 2) * t);
        const val = Math.max(-1, Math.min(1, (s1 + s2) * 0.85 * env));
        view.setInt16(44 + i * 2, val * 32767, true);
      }
      const bytes = new Uint8Array(buffer);
      let binary = '';
      for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
      return 'data:audio/wav;base64,' + btoa(binary);
    }

    function unlockAudioAndBeep(playNow) {
      try {
        if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
          navigator.audioSession.type = 'playback';
        }
      } catch (e) {}

      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          if (!wmsAudioCtx) wmsAudioCtx = new AudioCtx();
          if (wmsAudioCtx.state === 'suspended') wmsAudioCtx.resume();
          if (!playNow) {
            const osc = wmsAudioCtx.createOscillator();
            const g = wmsAudioCtx.createGain();
            g.gain.value = 0.0001;
            osc.connect(g);
            g.connect(wmsAudioCtx.destination);
            osc.start(0);
            osc.stop(wmsAudioCtx.currentTime + 0.01);
          }
        }
      } catch (e) {}

      try {
        if (!wmsBeepAudioEl) {
          wmsBeepAudioEl = new Audio(buildBeepWavDataUri());
          wmsBeepAudioEl.volume = 1.0;
          wmsBeepAudioEl.preload = 'auto';
        }
        if (!playNow) {
          wmsBeepAudioEl.muted = true;
          const p = wmsBeepAudioEl.play();
          if (p && p.then) {
            p.then(() => {
              wmsBeepAudioEl.pause();
              wmsBeepAudioEl.currentTime = 0;
              wmsBeepAudioEl.muted = false;
            }).catch(() => { wmsBeepAudioEl.muted = false; });
          }
        }
      } catch (e) {}

      if (playNow) {
        playScannerBeep();
      }
    }

    function playScannerBeep() {
      try {
        if (navigator.audioSession) navigator.audioSession.type = 'playback';
      } catch (e) {}

      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          if (!wmsAudioCtx) wmsAudioCtx = new AudioCtx();
          if (wmsAudioCtx.state === 'suspended') wmsAudioCtx.resume();
          const now = wmsAudioCtx.currentTime;
          const osc = wmsAudioCtx.createOscillator();
          const gain = wmsAudioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(2850, now);
          gain.gain.setValueAtTime(0.01, now);
          gain.gain.exponentialRampToValueAtTime(0.95, now + 0.008);
          gain.gain.setValueAtTime(0.95, now + 0.072);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          osc.connect(gain);
          gain.connect(wmsAudioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.092);
        }
      } catch (e) {}

      try {
        if (!wmsBeepAudioEl) {
          wmsBeepAudioEl = new Audio(buildBeepWavDataUri());
        }
        wmsBeepAudioEl.muted = false;
        wmsBeepAudioEl.volume = 1.0;
        wmsBeepAudioEl.currentTime = 0;
        const p = wmsBeepAudioEl.play();
        if (p && p.catch) p.catch(() => {});
      } catch (e) {}

      try {
        if (navigator.vibrate) navigator.vibrate(75);
      } catch (e) {}
    }

    /* ============ REAL-TIME CAMERA HUD STATE MANAGER ============ */
    function setScannerHudState(state, badgeText, distanceText, bottomHint, cardMessage) {
      const vp = document.getElementById('scannerViewport');
      const badge = document.getElementById('scanHudBadge');
      const dist = document.getElementById('scanHudDistance');
      const box = document.getElementById('scanGuideBox');
      const laser = document.getElementById('scanLaserLine');
      const bottom = document.getElementById('scanHudBottom');
      const msg = document.getElementById('scanStatusMsg');

      if (!vp || !badge || !box || !bottom || !msg) return;

      vp.className = 'vp-state-' + state;
      badge.className = 'scan-hud-badge badge-' + state;
      badge.textContent = badgeText;
      if (dist && distanceText) dist.textContent = distanceText;

      box.className = 'scan-guide-box' + (state === 'idle' ? '' : ' box-' + state);
      if (laser) {
        if (state === 'matched') {
          laser.style.background = '#22c55e';
          laser.style.boxShadow = '0 0 12px #22c55e';
        } else if (state === 'detecting') {
          laser.style.background = '#38bdf8';
          laser.style.boxShadow = '0 0 12px #38bdf8';
        } else if (state === 'warn') {
          laser.style.background = '#f59e0b';
          laser.style.boxShadow = '0 0 10px #f59e0b';
        } else {
          laser.style.background = '#ef4444';
          laser.style.boxShadow = '0 0 10px #ef4444';
        }
      }

      bottom.textContent = bottomHint;
      if (cardMessage) {
        msg.style.display = 'block';
        msg.className = 'scan-StatusCard' + (state === 'idle' ? '' : ' card-' + state);
        msg.innerHTML = cardMessage;
      }
    }

    function handleQuaggaProcessed(result) {
      const drawingCtx = window.Quagga && Quagga.canvas && Quagga.canvas.ctx ? Quagga.canvas.ctx.overlay : null;
      const drawingCanvas = window.Quagga && Quagga.canvas && Quagga.canvas.dom ? Quagga.canvas.dom.overlay : null;

      if (drawingCtx && drawingCanvas) {
        drawingCtx.clearRect(0, 0, parseInt(drawingCanvas.getAttribute('width'), 10), parseInt(drawingCanvas.getAttribute('height'), 10));
      }

      const now = Date.now();
      if (now < lastMatchHoldUntil || now < lastWrongCodeHoldUntil) {
        return;
      }

      if (!result || !result.box) {
        if (now - lastBoxDetectedAt > 600) {
          setScannerHudState(
            'idle',
            'CHƯA THẤY VẠCH MÃ',
            `Đang Zoom ${zoomLevel}x`,
            'Đưa mã vạch dài (*MP...*) vào khung (hỗ trợ cả tem ngang, dọc, nghiêng)',
            '<b>TRẠNG THÁI KHUNG: ĐANG TÌM MÃ VẠCH</b><br/>Hãy giữ gói hàng cách camera <b>18-25cm</b>. Hệ thống ZBar + Quagga tự động đọc cả tem xoay ngang, dọc hoặc nghiêng.'
          );
        }
        return;
      }

      lastBoxDetectedAt = now;
      const cw = drawingCanvas ? parseInt(drawingCanvas.getAttribute('width'), 10) || 1280 : 1280;
      const pts = result.box;
      const xs = pts.map(p => p[0]);
      const minX = Math.min(...xs), maxX = Math.max(...xs);
      const widthRatio = (maxX - minX) / cw;

      let strokeColor = '#38bdf8';
      if (widthRatio < 0.16) {
        strokeColor = '#f59e0b';
        setScannerHudState(
          'warn',
          'MÃ HƠI NHỎ - ĐƯA GẦN HƠN',
          `Kích thước: ${Math.round(widthRatio * 100)}% khung`,
          'Mã vạch hơi xa - Đưa gói hàng lại gần (~18cm) hoặc bấm nút tăng Zoom',
          '<b>CHƯA KHỚP (HƠI XA):</b> Đưa gói hàng lại gần camera hơn một chút (~18-20cm).'
        );
      } else if (widthRatio > 0.95) {
        strokeColor = '#f59e0b';
        setScannerHudState(
          'warn',
          'ĐỂ QUÁ SÁT - LÙI RA 18CM',
          'Quá gần / Mờ nét',
          'Đang để quá sát làm iPhone mất nét - Lùi điện thoại ra xa khoảng 18-22cm',
          '<b>CHƯA KHỚP (QUÁ GẦN):</b> Lùi điện thoại ra xa tem khoảng 18-22cm để camera lấy nét rõ.'
        );
      } else {
        strokeColor = '#38bdf8';
        setScannerHudState(
          'detecting',
          'ĐÃ KHỚP KHUNG - ĐANG GIẢI MÃ...',
          `Khớp ${Math.round(widthRatio * 100)}% khung`,
          'Khung hình đã khớp! Giữ yên 0.3 giây để đọc mã SKU...',
          '<b>KHUNG HÌNH ĐÃ KHỚP:</b> Đang giải mã vạch SKU...'
        );
      }

      if (drawingCtx && result.box) {
        Quagga.ImageDebug.drawPath(result.box, { x: 0, y: 1 }, drawingCtx, { color: strokeColor, lineWidth: 4 });
      }
    }

    function onBarcodeCandidateRead(rawCode, sourceLabel) {
      if (!rawCode) return false;
      const matchedItem = findMatchingItemByBarcode(rawCode);
      if (!matchedItem) {
        const clean = normalizeBarcode(rawCode);
        if (clean.length >= 4 && clean.length <= 7) {
          lastWrongCodeHoldUntil = Date.now() + 1300;
          setScannerHudState(
            'wrong',
            'TRÚNG MÃ LÔ PHỤ Ở TRÊN',
            `Mã lô: ${clean}`,
            `Đang trúng mã lô phụ (${clean}) -> Dịch xuống mã dài *MP...* ở đáy tem!`,
            `<b>ĐANG TRÚNG MÃ LÔ PHỤ (${clean}):</b> Hãy dịch khung ngắm xuống <b>mã vạch dài (*MP...*) ở sát đáy tem</b>!`
          );
        }
        return false;
      }

      const now = Date.now();
      const shouldBeep = (matchedItem.sku !== lastBeepSku) || (now - lastBeepTime > 1600);
      if (shouldBeep) {
        lastBeepSku = matchedItem.sku;
        lastBeepTime = now;
        playScannerBeep();
      }

      lastMatchHoldUntil = now + 2400;
      setScannerHudState(
        'matched',
        `TÍT! KHỚP MÃ: ${matchedItem.sku}`,
        `Thùng ${matchedItem.pkg_id} - STT #${matchedItem.stt}`,
        `TÍT! Đã đọc: ${matchedItem.sku} - Thùng ${matchedItem.pkg_id} (STT #${matchedItem.stt})`,
        `<b>QUÉT THÀNH CÔNG (${sourceLabel}): Thùng ${matchedItem.pkg_id} - STT #${matchedItem.stt}</b><br/>Mã SKU: <b>${matchedItem.sku}</b> | ${matchedItem.desc_en} (SL: <b>${matchedItem.qty_invoice} ${matchedItem.unit}</b>)<br/>Xếp vào: <b>${matchedItem.box_code} (${matchedItem.loc_code})</b>
         <div style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap;">
           <button class="btn btn-success" style="flex:1; justify-content:center; padding:10px;" onclick="triggerPhotoCapture('${matchedItem.id}')">CHỤP ẢNH GÓI HÀNG + TỰ LƯU ĐỦ</button>
           <button class="btn btn-primary" style="flex:1; justify-content:center; padding:10px;" onclick="saveItemStatus('${matchedItem.id}', true, 'Đã kiểm đủ')">XÁC NHẬN ĐỦ (KHÔNG CHỤP)</button>
         </div>`
      );

      document.getElementById('scanInput').value = matchedItem.sku;
      setPrefixFilter('ALL', document.querySelector('#prefixChips .chip'));
      onSearchInput();
      selectItem(matchedItem.id, false);
      showToast(`TÍT! Thùng ${matchedItem.pkg_id} - STT #${matchedItem.stt} (${matchedItem.sku})`);
      return true;
    }

    /* ============ HIGH-SENSITIVITY ZBAR WASM (C++) MULTI-ANGLE & MACRO SCAN LOOP ============ */
    function enhanceGrayscaleContrast(imgData) {
      const d = imgData.data;
      // Compute luminance histogram inside the central label region (ignoring dark corners)
      let sum = 0, count = 0;
      for (let i = 0; i < d.length; i += 16) {
        const lum = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
        if (lum > 35 && lum < 245) {
          sum += lum;
          count++;
        }
      }
      const mean = count > 0 ? (sum / count) : 140;
      const lowCut = Math.max(20, mean - 65);
      const highCut = Math.min(245, mean + 55);
      const scale = 255 / Math.max(25, highCut - lowCut);

      for (let i = 0; i < d.length; i += 4) {
        const lum = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
        const c = lum <= lowCut ? 0 : (lum >= highCut ? 255 : ((lum - lowCut) * scale) | 0);
        d[i] = d[i + 1] = d[i + 2] = c;
      }
      return imgData;
    }

    async function decodeCanvasWithZBar(canvas, ctx) {
      if (!window.zbarWasm || !window.zbarWasm.scanImageData) return null;
      try {
        const rawImg = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let symbols = await window.zbarWasm.scanImageData(rawImg);
        if (symbols && symbols.length > 0) {
          for (const sym of symbols) {
            const code = sym.decode();
            if (findMatchingItemByBarcode(code)) return code;
          }
          return symbols[0].decode();
        }
        // Try local-contrast enhanced pass for grey labels inside shiny plastic bags
        const enhanced = enhanceGrayscaleContrast(rawImg);
        symbols = await window.zbarWasm.scanImageData(enhanced);
        if (symbols && symbols.length > 0) {
          for (const sym of symbols) {
            const code = sym.decode();
            if (findMatchingItemByBarcode(code)) return code;
          }
          return symbols[0].decode();
        }
      } catch (e) {}
      return null;
    }

    function startZBarLiveLoop() {
      stopZBarLiveLoop();
      const scanCanvas = document.createElement('canvas');
      const scanCtx = scanCanvas.getContext('2d', { willReadFrequently: true });

      zbarLoopTimer = setInterval(async function() {
        if (!cameraRunning || zbarBusy) return;
        const video = document.querySelector('#scannerViewport video');
        if (!video || !video.videoWidth || !video.videoHeight) return;

        zbarBusy = true;
        zbarTickCount++;
        try {
          const vw = video.videoWidth;
          const vh = video.videoHeight;

          // Alternate between normal center crop, tight macro crop (for small labels), and ±14° tilt rotation
          const mode = zbarTickCount % 3;
          const cropRatio = mode === 1 ? 0.48 : (1 / zoomLevel) * 0.85;
          const sw = Math.floor(vw * Math.min(0.9, cropRatio));
          const sh = Math.floor(vh * Math.min(0.8, cropRatio * 0.75));
          const sx = Math.floor((vw - sw) / 2);
          const sy = Math.floor((vh - sh) / 2);

          scanCanvas.width = 960;
          scanCanvas.height = 600;
          scanCtx.save();
          if (mode === 2) {
            // Rotate ±14 degrees to catch diagonal labels held in one hand
            const angle = ((zbarTickCount % 6 === 2) ? 14 : -14) * Math.PI / 180;
            scanCtx.translate(scanCanvas.width / 2, scanCanvas.height / 2);
            scanCtx.rotate(angle);
            scanCtx.drawImage(video, sx, sy, sw, sh, -scanCanvas.width / 2, -scanCanvas.height / 2, scanCanvas.width, scanCanvas.height);
          } else {
            scanCtx.drawImage(video, sx, sy, sw, sh, 0, 0, scanCanvas.width, scanCanvas.height);
          }
          scanCtx.restore();

          const code = await decodeCanvasWithZBar(scanCanvas, scanCtx);
          if (code) {
            lastBoxDetectedAt = Date.now();
            onBarcodeCandidateRead(code, 'ZBAR-WASM');
          }
        } catch (err) {}
        zbarBusy = false;
      }, 160);
    }

    function stopZBarLiveLoop() {
      if (zbarLoopTimer) {
        clearInterval(zbarLoopTimer);
        zbarLoopTimer = null;
      }
      zbarBusy = false;
    }

    /* ============ iOS SAFARI 1080P LIVE BARCODE SCANNER ============ */
    async function toggleLiveScanner() {
      const vp = document.getElementById('scannerViewport');
      const ctrl = document.getElementById('camControls');
      const btn = document.getElementById('btnToggleCam');
      const msg = document.getElementById('scanStatusMsg');

      unlockAudioAndBeep(false);

      if (cameraRunning) {
        stopZBarLiveLoop();
        if (window.Quagga) {
          try { Quagga.offProcessed(handleQuaggaProcessed); } catch (e) {}
          try { Quagga.offDetected(handleQuaggaDetected); } catch (e) {}
          try { Quagga.stop(); } catch (e) {}
        }
        cameraRunning = false;
        vp.style.display = 'none';
        ctrl.style.display = 'none';
        msg.style.display = 'none';
        btn.textContent = 'QUÉT LIVE CAMERA';
        return;
      }

      vp.style.display = 'block';
      ctrl.style.display = 'flex';
      setScannerHudState(
        'idle',
        'ĐANG NẠP BỘ GIẢI MÃ C++ WASM...',
        'Chờ 0.5 giây',
        'Đang mở Camera 1080p & Bộ giải mã siêu nhạy ZBar + Quagga...',
        '<b>ĐANG KHỞI ĐỘNG CAMERA SIÊU NHẠY:</b> Đọc được cả mã vạch nằm ngang, nằm dọc hoặc nghiêng.'
      );

      await ensureScannerLibrariesLoaded();

      Quagga.init({
        inputStream: {
          name: "Live",
          type: "LiveStream",
          target: vp,
          constraints: {
            width: { min: 1280, ideal: 1920 },
            height: { min: 720, ideal: 1080 },
            facingMode: "environment"
          },
          area: { top: "15%", right: "5%", left: "5%", bottom: "15%" }
        },
        locator: {
          patchSize: "medium",
          halfSample: false
        },
        numOfWorkers: navigator.hardwareConcurrency ? Math.min(navigator.hardwareConcurrency, 2) : 2,
        frequency: 10,
        decoder: {
          readers: ["code_39_reader", "code_128_reader", "ean_reader"]
        },
        locate: true
      }, function(err) {
        if (err) {
          vp.style.display = 'none';
          ctrl.style.display = 'none';
          msg.style.display = 'block';
          msg.className = 'scan-StatusCard card-warn';
          msg.innerHTML = 'Không mở được Live Camera. Anh vui lòng kiểm tra quyền Camera trong Cài đặt Safari hoặc gõ tìm mã bên dưới.';
          return;
        }
        Quagga.start();
        cameraRunning = true;
        btn.textContent = 'TẮT LIVE CAMERA';

        // Apply default 1.5x zoom on iPhone 13 so user can hold phone at natural 20-25cm focus distance
        const video = document.querySelector('#scannerViewport video');
        if (video) {
          video.style.transform = `scale(${zoomLevel})`;
        }

        try { Quagga.offProcessed(handleQuaggaProcessed); } catch (e) {}
        try { Quagga.offDetected(handleQuaggaDetected); } catch (e) {}
        Quagga.onProcessed(handleQuaggaProcessed);
        Quagga.onDetected(handleQuaggaDetected);
        startZBarLiveLoop();
      });
    }

    function handleQuaggaDetected(result) {
      if (!result || !result.codeResult || !result.codeResult.code) return;
      onBarcodeCandidateRead(result.codeResult.code, 'QUAGGA-1080P');
    }

    function toggleZoom2x() {
      zoomLevel = zoomLevel === 1.5 ? 2.2 : (zoomLevel === 2.2 ? 1.0 : 1.5);
      const video = document.querySelector('#scannerViewport video');
      if (video) {
        video.style.transform = `scale(${zoomLevel})`;
      }
      document.getElementById('btnZoom').textContent = `Đang Zoom ${zoomLevel}x (Bấm đổi)`;
    }

    async function toggleTorch() {
      try {
        const track = Quagga.CameraAccess.getActiveTrack();
        if (track && track.getCapabilities) {
          const caps = track.getCapabilities();
          if (caps.torch) {
            isTorchOn = !isTorchOn;
            await track.applyConstraints({ advanced: [{ torch: isTorchOn }] });
            document.getElementById('btnTorch').textContent = isTorchOn ? 'Tắt Đèn Flash' : 'Bật Đèn Flash';
            return;
          }
        }
        alert('Trình duyệt iOS Safari không cho phép bật đèn Flash từ trang web. Anh có thể bật đèn pin từ Trung tâm điều khiển (Control Center) của iPhone.');
      } catch (e) {}
    }

    /* ============ iOS NATIVE 12MP CAMERA SNAP-TO-SCAN (ZBAR + QUAGGA MULTI-CROP) ============ */
    let lastSnapObjectUrl = null;

    function triggerNativeSnapScan() {
      unlockAudioAndBeep(false);
      ensureScannerLibrariesLoaded();
      document.getElementById('hiddenSnapScanInput').value = '';
      document.getElementById('hiddenSnapScanInput').click();
    }

    function saveLastSnapToCurrentItem() {
      if (!currentItem || !lastSnapObjectUrl) return;
      watermarkAndUploadPhoto(currentItem, lastSnapObjectUrl);
    }

    function scrollToScannerTop() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const inp = document.getElementById('scanInput');
      if (inp) {
        inp.value = '';
        onSearchInput();
      }
    }

    async function onSnapScanSelected(event) {
      const file = event.target.files[0];
      if (!file) return;
      const msg = document.getElementById('scanStatusMsg');
      msg.style.display = 'block';
      msg.className = 'scan-StatusCard card-detecting';
      msg.innerHTML = '<b>ĐANG ĐỌC MÃ VẠCH SIÊU TỐC (ZBAR WASM):</b> Hỗ trợ cả tem nhỏ trên túi lớn & tem dọc...';

      await ensureScannerLibrariesLoaded();

      if (lastSnapObjectUrl) {
        try { URL.revokeObjectURL(lastSnapObjectUrl); } catch (e) {}
      }
      const objUrl = URL.createObjectURL(file);
      lastSnapObjectUrl = objUrl;

      const img = new Image();
      img.onload = async function() {
        const c = document.createElement('canvas');
        const ctx = c.getContext('2d', { willReadFrequently: true });
        const iw = img.width;
        const ih = img.height;

        // 5 smart crops: [full image, center 60%, bottom-center 55% (like STT 38), rotated +15°, rotated -15°]
        const crops = [
          { sx: 0, sy: 0, sw: iw, sh: ih, rot: 0 },
          { sx: iw * 0.15, sy: ih * 0.2, sw: iw * 0.7, sh: ih * 0.6, rot: 0 },
          { sx: iw * 0.2, sy: ih * 0.45, sw: iw * 0.6, sh: ih * 0.45, rot: 0 },
          { sx: iw * 0.1, sy: ih * 0.15, sw: iw * 0.8, sh: ih * 0.7, rot: 15 },
          { sx: iw * 0.1, sy: ih * 0.15, sw: iw * 0.8, sh: ih * 0.7, rot: -15 }
        ];

        for (const cr of crops) {
          const maxSide = 1600;
          const scale = Math.min(1, maxSide / Math.max(cr.sw, cr.sh));
          c.width = Math.round(cr.sw * scale);
          c.height = Math.round(cr.sh * scale);
          ctx.save();
          if (cr.rot !== 0) {
            ctx.translate(c.width / 2, c.height / 2);
            ctx.rotate((cr.rot * Math.PI) / 180);
            ctx.drawImage(img, cr.sx, cr.sy, cr.sw, cr.sh, -c.width / 2, -c.height / 2, c.width, c.height);
          } else {
            ctx.drawImage(img, cr.sx, cr.sy, cr.sw, cr.sh, 0, 0, c.width, c.height);
          }
          ctx.restore();

          const code = await decodeCanvasWithZBar(c, ctx);
          if (code) {
            const found = findMatchingItemByBarcode(code);
            if (found) {
              onBarcodeCandidateRead(code, 'ẢNH 12MP ZBAR');
              watermarkAndUploadPhoto(found, objUrl);
              return;
            }
          }
        }

        // Fallback to Quagga decodeSingle if ZBar didn't match
        if (window.Quagga) {
          Quagga.decodeSingle({
            src: objUrl,
            numOfWorkers: 0,
            inputStream: { size: 1600 },
            locator: { patchSize: "medium", halfSample: false },
            decoder: { readers: ["code_39_reader", "code_128_reader", "ean_reader"] },
            locate: true
          }, function(result) {
            if (result && result.codeResult && result.codeResult.code) {
              const found = findMatchingItemByBarcode(result.codeResult.code);
              if (found) {
                onBarcodeCandidateRead(result.codeResult.code, 'ẢNH 12MP');
                watermarkAndUploadPhoto(found, objUrl);
                return;
              }
            }
            showSnapFallbackPrompt();
          });
        } else {
          showSnapFallbackPrompt();
        }
      };
      img.src = objUrl;
    }

    function showSnapFallbackPrompt() {
      const msg = document.getElementById('scanStatusMsg');
      msg.className = 'scan-StatusCard card-warn';
      const fallbackBtn = currentItem
        ? `<div style="margin-top:8px;"><button class="btn btn-success" onclick="saveLastSnapToCurrentItem()">LƯU LUÔN ẢNH VỪA CHỤP CHO MÃ ĐANG MỞ: Thùng ${currentItem.pkg_id} - STT #${currentItem.stt} (${currentItem.sku})</button></div>`
        : '';
      msg.innerHTML = `<b>CHƯA ĐỌC ĐƯỢC MÃ VẠCH TRÊN TÚI NILON:</b> Vạch mã bị lóa bóng hoặc quá nhỏ. Anh có thể chọn mã bên dưới rồi bấm lưu luôn bức ảnh vừa chụp:${fallbackBtn}`;
    }

    function selectItem(itemId, shouldScroll = false) {
      const it = (WMS_DATA.items || []).find(x => x.id === itemId);
      if (!it) return;
      currentItem = it;

      const boxOptions = (WMS_DATA.boxes_catalog || []).map(b =>
        `<option value="${b.code}" ${b.code === it.box_code ? 'selected' : ''}>${b.name} [Gợi ý kệ: ${b.shelf}]</option>`
      ).join('');

      const statusClass = it.checked ? 'status-ok' : (it.status === 'Chưa thấy hàng' ? 'status-warn' : 'status-none');
      const defaultQty = (it.qty_actual !== null && Number(it.qty_actual) > 0) ? it.qty_actual : it.qty_invoice;
      const savedTimeHtml = it.checked_at
        ? `<div style="font-size:12px; color:var(--ok); font-weight:800; margin-top:4px;">Đã lưu trên Server lúc: ${it.checked_at} ${it.inspected_by ? `bởi ${it.inspected_by}` : ''}</div>`
        : `<div style="font-size:12px; color:var(--text-muted); font-weight:600; margin-top:4px;">Chưa có lịch sử lưu mới trên Server</div>`;

      const validStudio = hasValidStudioImg(it.img_studio);

      // 1. Check if this SKU has multiple lines in the same batch (Consolidated Bag / Split Packing List)
      const batchId = it.batch_id || 'STOCK_500KG';
      const sameSkuLines = (WMS_DATA.items || []).filter(x => (x.batch_id || 'STOCK_500KG') === batchId && x.sku === it.sku);
      let skuGroupHtml = '';
      if (sameSkuLines.length > 1) {
        const totalInvGroup = sameSkuLines.reduce((s, x) => s + (parseFloat(x.qty_invoice) || 0), 0);
        const totalActGroup = sameSkuLines.reduce((s, x) => s + (parseFloat(x.qty_actual) || 0), 0);
        const linesDetailHtml = sameSkuLines.map(ln => `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:5px 8px; background:${ln.id === it.id ? '#e0f2fe' : '#f8fafc'}; border:1px solid ${ln.id === it.id ? '#7dd3fc' : '#e2e8f0'}; border-radius:5px; font-size:12px; margin-bottom:4px;">
            <div>
              <b>${ln.id} (Thùng ${ln.pkg_id} - STT #${ln.stt})</b>: PL kê <b>${ln.qty_invoice} ${ln.unit}</b>
            </div>
            <div>
              Thực đếm: <b style="color:${ln.checked ? 'var(--ok)' : 'var(--warn)'};">${ln.qty_actual !== null ? ln.qty_actual : 0} ${ln.unit}</b> (${ln.status})
            </div>
          </div>
        `).join('');

        skuGroupHtml = `
          <div style="margin-bottom:12px; padding:12px; background:#fffbeb; border:2px solid #f59e0b; border-radius:8px;">
            <div style="font-weight:800; font-size:13.5px; color:#b45309; margin-bottom:6px;">
              CẢNH BÁO MÃ HÀNG TÁCH NHIỀU DÒNG PACKING LIST (${sameSkuLines.length} DÒNG CÙNG SKU ${it.sku})
            </div>
            <div style="font-size:12px; color:#78350f; margin-bottom:8px;">
              Hãng có thể đóng gộp chung 1 túi/hộp cho cả ${sameSkuLines.length} dòng (Tổng chứng từ: <b>${totalInvGroup} ${it.unit}</b> | Tổng đã ghi nhận: <b>${totalActGroup} ${it.unit}</b>). Thủ kho kiểm đếm tổng thực tế và xác nhận phân bổ:
            </div>
            <div style="margin-bottom:8px;">${linesDetailHtml}</div>
            <div style="display:grid; grid-template-columns:1fr 1.4fr; gap:8px; margin-bottom:8px;">
              <div>
                <label class="form-label" for="grpCountedTotal" style="font-size:11.5px;">Tổng thực đếm cả cụm (${it.unit}):</label>
                <input type="number" step="0.01" id="grpCountedTotal" class="input-lg" style="padding:7px 9px; font-size:13.5px;" value="${totalActGroup > 0 ? totalActGroup : totalInvGroup}" />
              </div>
              <div>
                <label class="form-label" for="grpAllocMode" style="font-size:11.5px;">Chế độ phân bổ dòng:</label>
                <select id="grpAllocMode" class="input-lg" style="padding:7px 9px; font-size:12.5px;">
                  <option value="CONFIRM_MATCHED_SPLIT">Đủ tổng ${totalInvGroup} ${it.unit} -> Tự tách đúng theo dòng PL</option>
                  <option value="SHORTAGE_SPLIT">Thiếu hàng -> Phân bổ tuần tự & ghi nhận thiếu</option>
                  <option value="UNALLOCATED_SHORTAGE">Thiếu hàng -> Chưa xác định dòng thiếu (Treo chờ)</option>
                  <option value="OVERAGE_HOLD">Thừa hàng -> Treo chờ đối chiếu Invoice</option>
                </select>
              </div>
            </div>
            <label style="display:flex; align-items:center; gap:7px; font-size:12px; font-weight:700; color:#78350f; margin-bottom:8px; cursor:pointer;">
              <input type="checkbox" id="grpWarehouseConfirm" style="width:17px; height:17px;" checked />
              <span>Thủ kho xác nhận đã đếm thực tế túi/hộp gộp của mã ${it.sku}</span>
            </label>
            <button type="button" class="btn btn-primary" style="width:100%; padding:9px; font-size:12.5px;" onclick="submitSkuGroupAllocation('${batchId}', '${it.sku}')">
              XÁC NHẬN PHÂN BỔ CHO CẢ ${sameSkuLines.length} DÒNG MÃ ${it.sku}
            </button>
          </div>
        `;
      }

      // 2. Provenance & Warnings Banner
      const warnings = Array.isArray(it.warnings) ? it.warnings : [];
      const srcMap = it.suggestion_sources || {};
      const srcKeys = Object.keys(srcMap);
      let provenanceHtml = '';
      if (warnings.length > 0 || srcKeys.length > 0) {
        const warnBadges = warnings.map(w => `<div style="color:#b91c1c; font-weight:700; font-size:12px; margin-top:3px;">[CẢNH BÁO ${w.code}]: ${w.message}</div>`).join('');
        const srcBadges = srcKeys.length > 0
          ? `<div style="font-size:11.5px; color:#0369a1; margin-top:3px;">Nguồn gợi ý tự động [SUGGESTED]: ${srcKeys.map(k => `${k}: <b>${srcMap[k]}</b>`).join(' | ')}</div>`
          : '';
        const docRefText = (it.source_doc_ref && typeof it.source_doc_ref === 'object')
          ? [it.source_doc_ref.invoice_no, it.source_doc_ref.delivery_note_no || it.source_doc_ref.awb_no, it.source_doc_ref.customs_declaration].filter(Boolean).join(' / ')
          : (it.source_doc_ref || '-');
        provenanceHtml = `
          <div style="margin-bottom:12px; padding:9px 12px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px;">
            <div style="font-size:12px; font-weight:800; color:var(--text);">Dấu Vết Chứng Từ & Nguồn Gợi Ý:</div>
            <div style="font-size:11.5px; color:var(--text-muted);">Mã lô: <b>${batchId}</b> | Dòng chứng từ: <b>${it.source_line_id || it.id}</b> | Tham chiếu: <b>${docRefText || '-'}</b></div>
            ${srcBadges}
            ${warnBadges}
          </div>
        `;
      }

      // 3. Cost visibility for ADMIN (Anh Khải) vs WAREHOUSE (Chị Điệp)
      const canSeeCost = WMS_USER.role === 'ADMIN';
      const estCost = it.estimated_cost_vnd !== undefined ? it.estimated_cost_vnd : (it.cost_vnd || 0);

      document.getElementById('flashCardPanel').innerHTML = `
        <div class="flash-header">
          <div>
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
              <span class="step-badge">BƯỚC 2</span>
              <span class="stt-giant">${it.pkg_name || ("THÙNG " + it.pkg_id)} - STT #${it.stt}</span>${it.customer_project ? `<span class="badge-project" style="font-size:12px; margin-left:8px;">Dự án: ${it.customer_project}</span>` : ""}
            </div>
            ${savedTimeHtml}
          </div>
          <div style="text-align:right;">
            <span class="status-pill ${statusClass}">
              ${it.checked ? 'ĐÃ KIỂM ĐỦ HÀNG' : it.status.toUpperCase()}
            </span>
          </div>
        </div>

        ${skuGroupHtml}
        ${provenanceHtml}

        <div class="location-banner">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; flex-wrap:wrap; gap:6px;">
            <div class="location-banner-title" style="margin-bottom:0;">Vị Trí Xếp Vào Hộp Cùng Loại & Lên Kệ Kho:</div>
            <span style="font-size:12px; font-weight:800; padding:3px 8px; border-radius:4px; ${it.pack_type === 'Thùng to nguyên hãng' ? 'background:#dbeafe; color:#1d4ed8; border:1px solid #93c5fd;' : 'background:#fef3c7; color:#b45309; border:1px solid #fcd34d;'}">
              Quy cách: ${it.pack_type || (it.qty_invoice >= 100 ? 'Thùng to nguyên hãng' : 'Túi lẻ linh kiện')} (${it.qty_invoice} ${it.unit})
            </span>
          </div>
          ${it.box_code === 'BOX-VF-01' ? '<div style="margin-bottom:8px; padding:8px 12px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:6px; font-size:12px; color:#1e40af; font-weight:700;">Kiện 1 nguyên thùng carton hãng (23.5 kg) - Để nguyên 1 hộp nguyên thùng tại Kệ 2 - Tầng 1 chờ giao VinFast.</div>' : ''}
          <div class="location-grid">
            <div>
              <label for="fcBoxSelect" class="form-label">Thùng/Hộp Phân Loại Cùng Nhóm:</label>
              <select id="fcBoxSelect" class="input-lg" style="font-size:14px; padding:9px;" onchange="onBoxChange()">
                ${boxOptions}
              </select>
            </div>
            <div>
              <label for="fcLocCode" class="form-label">Mã Vị Trí Kệ - Tầng - Hộp:</label>
              <input type="text" id="fcLocCode" class="input-lg" style="font-size:14px; padding:9px;" value="${it.loc_code}" />
            </div>
          </div>
        </div>

        ${it.qty_delivered ? `
        <div style="margin-bottom:12px; padding:10px 14px; background:#fef2f2; border:1px solid #fecaca; border-radius:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <b style="color:#b91c1c; font-size:13px;">ĐÃ XUẤT KHO GIAO KHÁCH HÀNG FSTV (${it.qty_delivered} ${it.unit})</b>
            <span class="badge" style="background:#fee2e2; color:#991b1b; font-size:11px;">PXK-20261024-FSTV</span>
          </div>
          <div style="font-size:12px; color:#7f1d1d; margin-top:4px; line-height:1.4;">
            Đã xuất giao cánh tay robot Fanuc M710 theo Biên bản giao hàng v1 ngày 24/10/2026 (PO VOI26A01_MD.QM_261006.1 - Người nhận: Anh Hòa 0342939981).<br/>
            <b>Số lượng nhập chứng từ (Sapo PO):</b> ${it.qty_received_verified || it.qty_invoice} ${it.unit} | <b>Thực xuất:</b> ${it.qty_delivered} ${it.unit} | <b>Tồn hiện tại tại kho:</b> <span style="font-size:13px; color:#15803d; font-weight:800;">${it.qty_actual} ${it.unit}</span>
          </div>
        </div>
        ` : ''}
        <!-- Cụm Nút Thao Tác 1 Chạm (Ghim ngay tầm ngón cái trên iPhone 13) -->
        <div style="display:grid; grid-template-columns: 1fr; gap:8px; margin-bottom:12px;">
          <button class="btn btn-success" id="btnOneTapPhotoSave" style="padding:13px 12px; font-size:14.5px; justify-content:center;" onclick="triggerPhotoCapture('${it.id}')">
            BƯỚC 1 CHẠM: CHỤP ẢNH GÓI HÀNG + TỰ LƯU ĐỦ HÀNG (${it.qty_invoice} ${it.unit})
          </button>
          <div style="display:grid; grid-template-columns: 2fr 1fr; gap:8px;">
            <button class="btn btn-primary" id="btnQuickConfirmSave" style="padding:11px 10px; font-size:13.5px; justify-content:center;" onclick="saveItemStatus('${it.id}', true, 'Đã kiểm đủ')">
              XÁC NHẬN ĐỦ HÀNG (KHÔNG CHỤP)
            </button>
            <button class="btn btn-outline" style="padding:11px 8px; font-size:12.5px; justify-content:center;" onclick="scrollToScannerTop()">
              ↑ Tìm Mã Tiếp
            </button>
          </div>
        </div>
        <div id="fcSaveFeedback" class="scan-StatusCard" style="display:none; margin-bottom:12px;"></div>

        <div class="images-compare">
          <div class="img-box">
            <div class="img-box-title">1. Ảnh Hãng (Murrplastik)</div>
            ${validStudio
              ? `<img src="${it.img_studio}" width="240" height="170" decoding="async" class="img-preview" role="button" tabindex="0" data-wms-image-trigger aria-label="Phóng to ảnh hãng" onclick="zoomImage('${it.img_studio}', 'Ảnh Hãng: ${it.sku}')" alt="Ảnh hãng ${it.sku}" />`
              : `<div class="img-placeholder">Mã này hãng không có ảnh 3D<br/>(${it.desc_en})</div>`
            }
            <a href="${it.shop_url}" target="_blank" rel="noopener" style="font-size:11.5px; color:var(--brand-dark); font-weight:700; text-decoration:none;">
              Xem trên Murrplastik Shop
            </a>
          </div>

          <div class="img-box">
            <div class="img-box-title">2. Ảnh Thực Tế Tại Kho</div>
            <div id="realPhotoContainer">
              ${it.img_real
                ? `<img src="${it.img_real}?v=${encodeURIComponent(it.checked_at || '')}" width="240" height="170" decoding="async" class="img-preview" role="button" tabindex="0" data-wms-image-trigger aria-label="Phóng to ảnh thực tế" onclick="zoomImage('${it.img_real}', 'Ảnh Thực Tế: Thùng ${it.pkg_id} #${it.stt} - ${it.sku}')" alt="Ảnh thực tế ${it.sku}" />`
                : `<div class="img-placeholder">Chưa chụp ảnh thực tế</div>`
              }
            </div>
            <span id="realPhotoStatusText" style="font-size:11.5px; color:${it.img_real ? 'var(--ok)' : 'var(--text-muted)'}; font-weight:700;">
              ${it.img_real ? 'Đã lưu ảnh trên Server' : 'Bấm nút xanh phía trên để chụp'}
            </span>
          </div>
        </div>

        <table class="info-table">
          <tr>
            <td>Mã SKU / Tem:</td>
            <td><b style="font-size:16.5px; color:var(--brand-dark);">${it.sku}</b> &nbsp;|&nbsp; Tem: <code>*${it.barcode_mp}*</code></td>
          </tr>
          <tr>
            <td>Tên kỹ thuật hãng:</td>
            <td><b style="font-size:14.5px;">${it.desc_en}</b></td>
          </tr>
          <tr>
            <td>Tên Tiếng Việt (Sapo / Hải quan):</td>
            <td style="color:var(--warn); font-weight:700;">${it.name_vn}</td>
          </tr>
          <tr>
            <td>Nhóm chủng loại:</td>
            <td>${it.cat} &nbsp;|&nbsp; HS Code: <code>${it.hs_code || '-'}</code></td>
          </tr>
          <tr>
            <td>Giá tạm tính / Giá bán:</td>
            <td>
              ${canSeeCost ? `Giá tạm tính [ƯỚC TÍNH]: <b>${Number(estCost || 0).toLocaleString('vi-VN')} đ</b> &nbsp;|&nbsp; ` : ''}
              Giá bán đề xuất: <b>${Number(it.sell_vnd || 0).toLocaleString('vi-VN')} đ</b>/${it.unit}
            </td>
          </tr>
        </table>

        <div class="form-row">
          <div>
            <label for="fcInvoiceQty" class="form-label">Số lượng theo Packing List (${it.unit}):</label>
            <input type="text" id="fcInvoiceQty" class="input-lg" value="${it.qty_invoice} ${it.unit}" disabled style="background:#f1f5f9;" />
          </div>
          <div>
            <label for="fcActualQty" class="form-label">Số lượng thực tế kiểm đếm (${it.unit}):</label>
            <input type="number" id="fcActualQty" class="input-lg" value="${defaultQty}" />
          </div>
        </div>

        <div style="margin-bottom:14px;">
          <label for="fcNote" class="form-label">Ghi chú kiểm kho / vị trí thực tế:</label>
          <input type="text" id="fcNote" class="input-lg" style="font-size:14px;" value="${it.note || ''}" placeholder="Ghi chú thêm nếu hàng thiếu, rách bao bì, hoặc để ở vị trí đặc biệt..." />
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:10px;">
          <button class="btn btn-success" style="flex:2; padding:13px; font-size:14px; justify-content:center;" onclick="saveItemStatus('${it.id}', true, 'Đã kiểm đủ')">
            LƯU CẬP NHẬT SỐ LƯỢNG / GHI CHÚ LÊN SERVER
          </button>
          <button class="btn btn-warn" style="flex:1; padding:13px; font-size:13.5px; justify-content:center;" onclick="saveItemStatus('${it.id}', false, 'Chưa thấy hàng')">
            BÁO CHƯA THẤY HÀNG
          </button>
        </div>
      `;

      if (shouldScroll && window.innerWidth < 920) {
        setTimeout(() => {
          const panel = document.getElementById('flashCardPanel');
          if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    }

    function onBoxChange() {
      const selCode = document.getElementById('fcBoxSelect').value;
      const boxObj = (WMS_DATA.boxes_catalog || []).find(b => b.code === selCode);
      if (boxObj && currentItem) {
        document.getElementById('fcLocCode').value = `${boxObj.shelf}-${selCode}`;
      }
    }

    async function saveItemStatus(itemId, isChecked, statusLabel, photoBase64 = null) {
      const it = (WMS_DATA.items || []).find(x => x.id === itemId);
      if (!it) return;

      const isCurrentCard = currentItem && currentItem.id === itemId;
      const boxSel = isCurrentCard ? document.getElementById('fcBoxSelect') : null;
      const boxCode = boxSel ? boxSel.value : it.box_code;
      const boxObj = (WMS_DATA.boxes_catalog || []).find(b => b.code === boxCode);
      const boxName = boxObj ? boxObj.name : it.box_name;
      const shelfCode = boxObj ? boxObj.shelf : it.shelf_code;
      const locCodeEl = isCurrentCard ? document.getElementById('fcLocCode') : null;
      const locCode = locCodeEl ? locCodeEl.value : it.loc_code;
      const qtyEl = isCurrentCard ? document.getElementById('fcActualQty') : null;
      let qtyActual = qtyEl ? parseFloat(qtyEl.value) : (isChecked ? it.qty_invoice : 0);
      if (isChecked && (isNaN(qtyActual) || qtyActual <= 0)) {
        qtyActual = it.qty_invoice;
      }
      const noteEl = isCurrentCard ? document.getElementById('fcNote') : null;
      const note = noteEl ? noteEl.value : it.note;

      const payload = {
        id: itemId,
        batch_id: it.batch_id || 'STOCK_500KG',
        checked: isChecked,
        qty_actual: isChecked ? qtyActual : 0,
        status: statusLabel,
        box_code: boxCode,
        box_name: boxName,
        shelf_code: shelfCode,
        loc_code: locCode,
        note: note
      };
      if (photoBase64) {
        payload.photo_base64 = photoBase64;
      }

      updateServerSyncBadge('saving', photoBase64 ? 'ĐANG ĐỒNG BỘ ẢNH LÊN SERVER...' : 'ĐANG LƯU LÊN SERVER...');
      const fb = document.getElementById('fcSaveFeedback');
      if (fb) {
        fb.style.display = 'block';
        fb.className = 'scan-StatusCard card-detecting';
        fb.innerHTML = photoBase64
          ? '<b>ẢNH ĐÃ HIỂN THỊ TỨC THÌ - ĐANG ĐỒNG BỘ LÊN SERVER (0.4s)...</b>'
          : '<b>ĐANG GHI DỮ LIỆU LÊN SERVER...</b>';
      }

      try {
        const res = await fetch(apiUrl('action=update_item'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          cache: 'no-store',
          body: JSON.stringify(payload)
        });

        if (res.status === 401) {
          updateServerSyncBadge('err', 'HẾT PHIÊN ĐĂNG NHẬP - CẦN NHẬP LẠI PIN!');
          alert('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để lưu dữ liệu!');
          window.location.reload();
          return;
        }

        const data = await res.json();
        if (res.ok && data && data.ok === true && data.item) {
          const idx = WMS_DATA.items.findIndex(x => x.id === itemId && (x.batch_id || 'STOCK_500KG') === (data.item.batch_id || 'STOCK_500KG'));
          if (idx >= 0) WMS_DATA.items[idx] = data.item;

          const checkedCount = (WMS_DATA.items || []).filter(x => x.checked).length;
          updateServerSyncBadge('ok', `ĐÃ LƯU SERVER LÚC ${(data.updated_at || '').split(' ')[1] || ''} (${checkedCount}/${(WMS_DATA.items || []).length})`);
          showToast(`ĐÃ LƯU SERVER: Thùng ${data.item.pkg_id} - STT #${data.item.stt} (${data.item.sku})`);

          renderStats();
          selectItem(itemId, false);
          onSearchInput();
          if (currentTab === 'list') renderTable();
          if (currentTab === 'boxes') renderBoxesGrid();

          const fbAfter = document.getElementById('fcSaveFeedback');
          if (fbAfter) {
            fbAfter.style.display = 'block';
            fbAfter.className = 'scan-StatusCard card-matched';
            fbAfter.innerHTML = `<b>ĐÃ GHI NHẬN THÀNH CÔNG TRÊN SERVER LÚC ${data.item.checked_at}:</b><br/>Thùng ${data.item.pkg_id} - STT #${data.item.stt} (${data.item.sku}) - Trạng thái: <b>${data.item.status}</b> | Vị trí: <b>${data.item.loc_code}</b>`;
          }
        } else {
          const errMsg = (data && data.error) ? data.error : 'Máy chủ trả về lỗi không xác định';
          updateServerSyncBadge('err', 'LỖI LƯU SERVER - CHƯA LƯU ĐƯỢC!');
          if (fb) {
            fb.style.display = 'block';
            fb.className = 'scan-StatusCard card-wrong';
            fb.innerHTML = `<b>CẢNH BÁO: CHƯA LƯU ĐƯỢC LÊN SERVER!</b> (${errMsg}). Anh vui lòng bấm Lưu lại!`;
          }
          alert('CẢNH BÁO: Chưa lưu được lên Server (' + errMsg + '). Anh vui lòng bấm Lưu lại!');
        }
      } catch (err) {
        updateServerSyncBadge('err', 'LỖI MẠNG - CHƯA LƯU LÊN SERVER!');
        if (fb) {
          fb.style.display = 'block';
          fb.className = 'scan-StatusCard card-wrong';
          fb.innerHTML = `<b>LỖI MẤT KẾT NỐI MẠNG (4G/Wi-Fi):</b> Dữ liệu CHƯA lưu được lên Server. Anh kiểm tra mạng và bấm nút Lưu lại!`;
        }
        alert('LỖI KẾT NỐI MẠNG: Dữ liệu chưa được lưu lên Server. Anh kiểm tra lại Wi-Fi/4G rồi bấm Lưu lại nhé!');
      }
    }

    /* ============ 5X FASTER PHOTO WATERMARK & INSTANT PREVIEW (< 50ms) ============ */
    function triggerPhotoCapture(itemId) {
      photoTargetItemId = itemId;
      document.getElementById('hiddenCameraInput').value = '';
      document.getElementById('hiddenCameraInput').click();
    }

    function watermarkAndUploadPhoto(it, imageSourceUrl) {
      const img = new Image();
      img.onload = function() {
        // Constrain longest side to 960px (produces crisp ~95KB JPEG that uploads in 0.25s!)
        const maxSide = 960;
        let w = img.width;
        let h = img.height;
        if (w > maxSide || h > maxSide) {
          if (w >= h) {
            h = Math.round((h * maxSide) / w);
            w = maxSide;
          } else {
            w = Math.round((w * maxSide) / h);
            h = maxSide;
          }
        }
        const bannerH = 56;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h + bannerH;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, w, h);

        const isCurrentCard = currentItem && currentItem.id === it.id;
        const boxSel = isCurrentCard ? document.getElementById('fcBoxSelect') : null;
        const boxCode = boxSel ? boxSel.value : it.box_code;
        const locEl = isCurrentCard ? document.getElementById('fcLocCode') : null;
        const locCode = locEl ? locEl.value : it.loc_code;

        ctx.fillStyle = '#0369a1';
        ctx.fillRect(0, h, w, bannerH);
        ctx.fillStyle = '#ffffff';
        const fontMain = Math.max(14, Math.min(19, Math.round(w * 0.024)));
        const fontSub = Math.max(12, Math.min(15, Math.round(w * 0.019)));
        ctx.font = `bold ${fontMain}px Segoe UI, Arial, sans-serif`;
        ctx.fillText(`THÙNG ${it.pkg_id} - STT #${it.stt} | SKU: ${it.sku} | SL: ${it.qty_invoice} ${it.unit} | ${boxCode} (${locCode})`, 10, h + 24);
        ctx.font = `${fontSub}px Segoe UI, Arial, sans-serif`;
        ctx.fillStyle = '#e0f2fe';
        ctx.fillText(`${it.desc_en} - ${it.name_vn.substring(0, 62)}`, 10, h + 46);

        const watermarkedUrl = canvas.toDataURL('image/jpeg', 0.76);

        // INSTANT OPTIMISTIC PREVIEW (< 50ms) before network upload even finishes!
        if (isCurrentCard) {
          const previewBox = document.getElementById('realPhotoContainer');
          const statusTxt = document.getElementById('realPhotoStatusText');
          if (previewBox) {
            previewBox.innerHTML = `<img src="${watermarkedUrl}" width="240" height="170" class="img-preview" role="button" tabindex="0" data-wms-image-trigger aria-label="Phóng to ảnh thực tế" onclick="zoomImage('${watermarkedUrl}')" alt="Ảnh thực tế ${it.sku}" />`;
          }
          if (statusTxt) {
            statusTxt.style.color = 'var(--warn)';
            statusTxt.textContent = 'Đang đồng bộ ảnh lên Server (~0.4s)...';
          }
        }

        saveItemStatus(it.id, true, 'Đã kiểm đủ', watermarkedUrl);
      };
      img.src = imageSourceUrl;
    }

    function onRealPhotoSelected(event) {
      const file = event.target.files[0];
      if (!file || !photoTargetItemId) return;
      const it = (WMS_DATA.items || []).find(x => x.id === photoTargetItemId);
      if (!it) return;

      // Instant 0ms ObjectURL instead of slow FileReader base64 conversion
      const objUrl = URL.createObjectURL(file);
      watermarkAndUploadPhoto(it, objUrl);
    }

    /* ============ TAB 2: PAGINATED STICKY DATA TABLE ============ */
    function resetPageAndRenderTable() {
      tablePage = 1;
      const statusF = document.getElementById('listStatusFilter').value;
      const statusMap = { 'all': 'chipTab2All', 'unchecked': 'chipTab2Unchecked', 'no_photo': 'chipTab2NoPhoto', 'checked': 'chipTab2Checked' };
      document.querySelectorAll('#tab2QuickStatusFilter .chip-tab2').forEach(c => {
        c.classList.toggle('active', c.id === statusMap[statusF]);
      });
      renderTable();
    }

    function setTablePage(p) {
      tablePage = p;
      renderTable();
      const wrap = document.querySelector('.table-wrap');
      if (wrap) wrap.scrollTop = 0;
    }

    function renderTable() {
      const crateF = document.getElementById('listCrateFilter').value;
      const statusF = document.getElementById('listStatusFilter').value;
      const boxF = document.getElementById('listBoxFilter').value;
      const q = (document.getElementById('listSearch').value || '').trim();

      let list = getActiveItems();
      if (crateF !== 'all') list = list.filter(x => String(x.pkg_id) === String(crateF));
      if (statusF === 'missing') list = list.filter(x => x.status === 'Chưa thấy hàng');
      if (statusF === 'unchecked') list = list.filter(x => !x.checked);
      if (statusF === 'checked') list = list.filter(x => x.checked);
      if (statusF === 'has_photo') list = list.filter(x => !!x.img_real);
      if (statusF === 'no_photo') list = list.filter(x => !x.img_real);
      if (boxF !== 'all') list = list.filter(x => x.box_code === boxF);

      if (q) {
        list = list.filter(x => smartMatchItem(x, q) || x.loc_code.toLowerCase().includes(q.toLowerCase()) || x.box_name.toLowerCase().includes(q.toLowerCase()));
      }

      const totalFiltered = list.length;
      const totalPages = Math.max(1, Math.ceil(totalFiltered / TABLE_PAGE_SIZE));
      if (tablePage > totalPages) tablePage = totalPages;
      const startIdx = (tablePage - 1) * TABLE_PAGE_SIZE;
      const pageItems = list.slice(startIdx, startIdx + TABLE_PAGE_SIZE);

      document.getElementById('tableCountInfo').textContent =
        `Hiển thị ${pageItems.length ? (startIdx + 1) : 0}-${startIdx + pageItems.length} / ${totalFiltered} mã (Vuốt ngang bảng để xem hết cột)`;

      let pagHtml = '';
      if (totalPages > 1) {
        pagHtml += `<button class="btn btn-outline" style="padding:4px 9px; font-size:12px;" ${tablePage <= 1 ? 'disabled' : ''} onclick="setTablePage(${tablePage - 1})">‹ Trước</button>`;
        pagHtml += `<span style="padding:0 6px;">Trang ${tablePage}/${totalPages}</span>`;
        pagHtml += `<button class="btn btn-outline" style="padding:4px 9px; font-size:12px;" ${tablePage >= totalPages ? 'disabled' : ''} onclick="setTablePage(${tablePage + 1})">Tiếp ›</button>`;
      }
      document.getElementById('tablePagination').innerHTML = pagHtml;

      const tbody = document.getElementById('tableBody');
      tbody.innerHTML = pageItems.map(it => {
        const validStudio = hasValidStudioImg(it.img_studio);
        return `
        <tr class="${it.status === 'Chưa thấy hàng' ? 'row-missing' : (it.checked ? 'row-checked' : '')}">
          <td style="white-space:nowrap;">
            <div style="display:flex; align-items:center; gap:8px;">
              <input type="checkbox" aria-label="Đánh dấu đủ hàng ${it.sku}" style="width:20px; height:20px; cursor:pointer;" ${it.checked ? 'checked' : ''}
                onchange="quickToggleRow('${it.id}', this.checked)" />
              <div>
                <span class="match-stt">${it.pkg_name ? it.pkg_name.split(" ")[0] : ("T" + it.pkg_id)} - #${it.stt}</span>
                <div style="font-size:11px; margin-top:2px; color:${it.checked ? 'var(--ok)' : 'var(--warn)'}; font-weight:800;">
                  ${it.status}
                </div>
              </div>
            </div>
          </td>
          <td>
            ${validStudio
              ? `<img src="${it.img_studio}" width="48" height="48" class="thumb-sm" role="button" tabindex="0" data-wms-image-trigger aria-label="Phóng to ảnh hãng" onclick="zoomImage('${it.img_studio}')" loading="lazy" decoding="async" alt="${it.sku}" />`
              : `<span style="font-size:11px; color:var(--text-muted);">-</span>`
            }
          </td>
          <td>
            ${it.img_real
              ? `<img src="${it.img_real}" width="48" height="48" class="thumb-sm" role="button" tabindex="0" data-wms-image-trigger aria-label="Phóng to ảnh thực tế" onclick="zoomImage('${it.img_real}')" loading="lazy" decoding="async" alt="Thực tế ${it.sku}" />`
              : `<button class="btn btn-outline" style="padding:5px 8px; font-size:11px; white-space:nowrap;" onclick="triggerPhotoCapture('${it.id}')">+ Chụp ảnh</button>`
            }
          </td>
          <td style="white-space:nowrap;">
            <b style="color:var(--brand-dark); font-size:14px;">${it.sku}</b>
            <div style="font-size:11px; color:var(--text-muted);">*${it.barcode_mp}*</div>
          </td>
          <td style="min-width:240px; max-width:340px;">
            <div style="font-weight:800; color:var(--text);">${it.desc_en}</div>
            <div style="font-size:12px; color:var(--warn); font-weight:600; margin-top:2px;">${it.name_vn}</div>${it.customer_project ? `<div style="margin-top:3px;"><span class="badge-project">${it.customer_project}</span></div>` : ""}
            ${it.note ? `<div style="font-size:11px; color:var(--danger); font-weight:700; margin-top:2px;">Ghi chú: ${it.note}</div>` : ''}
          </td>
          <td style="font-weight:800; white-space:nowrap;">${it.qty_invoice} ${it.unit}</td>
          <td style="font-weight:800; white-space:nowrap;">
            ${it.qty_delivered ? `
              <div style="color:var(--text); font-weight:800;">Tồn kho: ${it.qty_actual} ${it.unit}</div>
              <div style="font-size:11px; color:#b91c1c; font-weight:700;">(Đã xuất: ${it.qty_delivered} ${it.unit})</div>
            ` : (it.qty_actual !== null ? `<span style="color:var(--ok);">${it.qty_actual} ${it.unit}</span>` : '-')}
          </td>
          <td style="white-space:nowrap;">
            <b style="color:var(--brand-dark); font-size:13px;">${it.loc_code || (it.box_code + " - " + it.shelf_code)}</b>
            <div style="font-size:11px; color:var(--text-muted);">${it.box_name}</div>
          </td>
          <td style="white-space:nowrap;">
            <button class="btn btn-primary" style="padding:6px 10px; font-size:12px;" onclick="openInScanner('${it.id}')">
              Mở Thẻ
            </button>
          </td>
        </tr>
      `}).join('');
    }

    function quickToggleRow(itemId, checked) {
      const it = (WMS_DATA.items || []).find(x => x.id === itemId);
      if (!it) return;
      saveItemStatus(itemId, checked, checked ? 'Đã kiểm đủ' : 'Chưa kiểm');
    }

    function openInScanner(itemId) {
      switchTab('scan');
      selectItem(itemId, true);
    }

    /* ============ TAB 3: 12 BOXES & WAREHOUSE LOCATION FINDER ============ */
    function renderBoxesGrid() {
      const boxes = WMS_DATA.boxes_catalog || [];
      const items = WMS_DATA.items || [];

      function renderCard(b) {
        const bItems = items.filter(x => x.box_code === b.code);
        const bChecked = bItems.filter(x => x.checked).length;
        const isXich = b.code.startsWith('XICH') || b.code.startsWith('K3');
        const isOng = b.code.startsWith('KO');
        const badgeColor = isXich ? 'background:#1e40af;' : (isOng ? 'background:#0369a1;' : 'background:var(--brand);');
        const skuSample = bItems.map(x => x.sku);
        const skuText = skuSample.slice(0, 5).join(', ') + (skuSample.length > 5 ? '...' : '');
        return `
          <div class="box-card" onclick="openBoxInList('${b.code}')">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:6px;">
              <span class="match-stt" style="font-size:13px; ${badgeColor}">${b.code}</span>
              <span style="font-size:12px; font-weight:800; color:var(--brand-dark);">Vị trí: ${b.shelf}</span>
            </div>
            <div style="font-weight:800; font-size:14px; color:var(--text); margin-bottom:4px;">${b.name}</div>
            <div style="font-size:11px; font-family:'JetBrains Mono', monospace; color:var(--text-muted); margin-bottom:6px; word-break:break-all;">
              Mã: ${skuText}
            </div>
            <div style="font-size:12px; color:var(--text-muted);">
              Tổng số mã: <b>${bItems.length} dòng hàng</b> &nbsp;|&nbsp; Đã kiểm: <b style="color:var(--ok);">${bChecked}/${bItems.length}</b>
            </div>
          </div>
        `;
      }

      const grpHop = boxes.filter(b => b.code.startsWith('BOX'));
      const grpXich = boxes.filter(b => b.code.startsWith('K3') || b.code.startsWith('XICH'));
      const grpOng = boxes.filter(b => b.code.startsWith('KO'));

      let html = '';
      if (grpHop.length) {
        html += `<div style="grid-column: 1/-1; font-weight:800; font-size:15px; color:var(--brand-dark); margin-top:6px; padding-bottom:6px; border-bottom:2px solid var(--border);">1. HỘP PHÂN LOẠI LINH KIỆN GOM (${grpHop.length} HỘP - KỆ 1, KỆ 2 & KỆ 5 TẦNG 1)</div>`;
        html += grpHop.map(renderCard).join('');
      }
      if (grpXich.length) {
        html += `<div style="grid-column: 1/-1; font-weight:800; font-size:15px; color:#1e40af; margin-top:20px; padding-bottom:6px; border-bottom:2px solid #bfdbfe;">2. KỆ 3: 13 THÙNG CARTON NGUYÊN MÃ ĐẦU C (MÁ XÍCH & THANH GIẰNG NGUYÊN HÃNG)</div>`;
        html += grpXich.map(renderCard).join('');
      }
      if (grpOng.length) {
        html += `<div style="grid-column: 1/-1; font-weight:800; font-size:15px; color:#0369a1; margin-top:20px; padding-bottom:6px; border-bottom:2px solid #bae6fd;">3. KHU ỐNG LUỒN DÂY CUỘN (5 KHU VỰC - KỆ 4 & KỆ 5)</div>`;
        html += grpOng.map(renderCard).join('');
      }

      document.getElementById('boxesGrid').innerHTML = html;
    }

    function openBoxInList(boxCode) {
      document.getElementById('listCrateFilter').value = 'all';
      document.getElementById('listStatusFilter').value = 'all';
      document.getElementById('listBoxFilter').value = boxCode;
      tablePage = 1;
      switchTab('list');
    }

    function renderFinder() {
      const q = (document.getElementById('finderSearch').value || '').trim();
      const resDiv = document.getElementById('finderResults');
      if (!q) {
        resDiv.innerHTML = '';
        return;
      }
      const matches = (WMS_DATA.items || []).filter(x =>
        smartMatchItem(x, q) || x.box_name.toLowerCase().includes(q.toLowerCase())
      ).slice(0, 12);

      resDiv.innerHTML = matches.map(it => {
        const validStudio = hasValidStudioImg(it.img_studio);
        return `
        <div class="finder-card" onclick="openInScanner('${it.id}')">
          <div style="display:flex; gap:10px; align-items:center; min-width:0; flex:1 1 240px;">
            ${validStudio ? `<img src="${it.img_studio}" width="48" height="48" class="thumb-sm" loading="lazy" alt="${it.sku}" />` : ''}
            <div style="min-width:0;">
              <div style="word-break:break-word;"><b style="color:var(--brand-dark); font-size:15px;">SKU: ${it.sku}</b> - <b>${it.desc_en}</b></div>
              <div style="font-size:13px; color:var(--warn); font-weight:600; word-break:break-word;">${it.name_vn}</div>
              <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">
                Nguồn: Thùng ${it.pkg_id} (STT #${it.stt}) | Tồn kho: <b>${it.qty_invoice} ${it.unit}</b>
              </div>
            </div>
          </div>
          <div style="flex:1 1 180px; text-align:right;">
            <div style="background:var(--ok); color:#ffffff; padding:6px 10px; border-radius:6px; font-weight:800; font-size:13.5px; display:inline-block;">
              ${it.loc_code || (it.box_code + " - " + it.shelf_code)}
            </div>
            <div style="font-size:11.5px; color:var(--text-muted); margin-top:4px; font-weight:600;">${it.box_name}</div>
          </div>
        </div>
      `}).join('');
    }

    let currentModalImgUrl = '';
    let currentModalImgTitle = '';

    function zoomImage(url, title = 'Xem ảnh phóng to') {
      if (!url) return;
      currentModalImgUrl = url;
      currentModalImgTitle = title;
      const imgEl = document.getElementById('modalImgEl');
      imgEl.src = url;
      const titleEl = document.getElementById('modalImgTitle');
      if (titleEl) titleEl.textContent = title;
      TTVinaWmsModalFocus.open('imgModal', '.btn-modal-close');
    }

    function closeImgModal(e) {
      if (e && e.target && e.target.closest && e.target.closest('.modal-dialog') && !e.target.closest('.btn-modal-close')) {
        return;
      }
      TTVinaWmsModalFocus.close('imgModal');
    }

    async function downloadModalImage() {
      if (!currentModalImgUrl) return;
      try {
        const res = await fetch(currentModalImgUrl);
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const safeTitle = (currentModalImgTitle || 'Murrplastik').replace(/[^a-zA-Z0-9_-]/g, '_');
        a.download = `${safeTitle}.jpg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        showToast('Đang tải ảnh về máy...');
      } catch (err) {
        window.open(currentModalImgUrl, '_blank');
      }
    }

    async function copyModalImageToClipboard() {
      if (!currentModalImgUrl) return;
      showToast('Đang xử lý copy ảnh...');
      try {
        const res = await fetch(currentModalImgUrl);
        const blob = await res.blob();
        const img = new Image();
        img.crossOrigin = 'anonymous';
        const objUrl = URL.createObjectURL(blob);
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            URL.revokeObjectURL(objUrl);
            canvas.toBlob(async (pngBlob) => {
              if (!pngBlob) {
                fallbackCopyUrl();
                return;
              }
              try {
                if (navigator.clipboard && window.ClipboardItem) {
                  await navigator.clipboard.write([
                    new ClipboardItem({ 'image/png': pngBlob })
                  ]);
                  showToast('Đã copy ảnh vào Clipboard!');
                } else {
                  fallbackCopyUrl();
                }
              } catch (clipErr) {
                fallbackCopyUrl();
              }
            }, 'image/png');
          } catch (canvasErr) {
            fallbackCopyUrl();
          }
        };
        img.onerror = () => fallbackCopyUrl();
        img.src = objUrl;
      } catch (e) {
        fallbackCopyUrl();
      }

      function fallbackCopyUrl() {
        const fullUrl = currentModalImgUrl.startsWith('http') ? currentModalImgUrl : (window.location.origin + currentModalImgUrl);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(fullUrl).then(() => {
            showToast('Đã copy đường dẫn ảnh vào Clipboard!');
          }).catch(() => {
            showToast('Không thể truy cập Clipboard!');
          });
        } else {
          showToast('Đã mở ảnh trong tab mới!');
          window.open(fullUrl, '_blank');
        }
      }
    }

    function dismissGuideRibbon() {
      const el = document.getElementById('guideRibbon');
      if (el) el.style.display = 'none';
      try { localStorage.setItem('ttvina_wms_hide_guide', '1'); } catch(e) {}
    }

    function checkGuideRibbon() {
      try {
        if (localStorage.getItem('ttvina_wms_hide_guide') === '1') {
          const el = document.getElementById('guideRibbon');
          if (el) el.style.display = 'none';
        }
      } catch(e) {}
    }

    /* ============ CONSOLIDATED SKU GROUP ALLOCATION, ACCOUNTING COST & SAPO HANDOVER ============ */
    async function submitSkuGroupAllocation(batchId, sku) {
      const cntEl = document.getElementById('grpCountedTotal');
      const modeEl = document.getElementById('grpAllocMode');
      const confEl = document.getElementById('grpWarehouseConfirm');
      const qtyCountedTotal = cntEl ? parseFloat(cntEl.value) : 0;
      const mode = modeEl ? modeEl.value : 'CONFIRM_MATCHED_SPLIT';
      const confirmedByWarehouse = confEl ? !!confEl.checked : false;

      if (!confirmedByWarehouse) {
        alert('Thủ kho bắt buộc tích xác nhận đã đếm thực tế túi/hộp gộp trước khi phân bổ!');
        return;
      }

      // Build sequential default allocations for SHORTAGE_SPLIT if needed
      const allocations = {};
      if (mode === 'SHORTAGE_SPLIT') {
        let rem = qtyCountedTotal;
        const lines = (WMS_DATA.items || []).filter(x => (x.batch_id || 'STOCK_500KG') === batchId && x.sku === sku);
        lines.forEach(ln => {
          const inv = parseFloat(ln.qty_invoice) || 0;
          const alloc = Math.min(inv, Math.max(0, rem));
          allocations[ln.id] = alloc;
          rem = Math.max(0, rem - alloc);
        });
      }

      try {
        const res = await fetch(apiUrl('action=allocate_sku_group'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            batch_id: batchId,
            sku: sku,
            allocation_mode: mode,
            allocations: allocations,
            qty_counted_total: qtyCountedTotal,
            confirmed_by_warehouse: confirmedByWarehouse,
            note: `Phân bổ cụm mã gộp ${sku} (Thực đếm: ${qtyCountedTotal})`
          })
        });
        const data = await res.json();
        if (res.ok && data && data.ok) {
          const updatedList = data.updated_lines || data.updated_items || [];
          updatedList.forEach(up => {
            const idx = WMS_DATA.items.findIndex(x => x.id === up.id);
            if (idx >= 0) WMS_DATA.items[idx] = up;
          });
          showToast(`Đã phân bổ cụm mã ${sku} (${updatedList.length} dòng)!`);
          renderStats();
          if (currentItem) selectItem(currentItem.id, false);
          onSearchInput();
          if (currentTab === 'list') renderTable();
        } else {
          alert('Lỗi phân bổ cụm mã: ' + ((data && data.error) || 'Không xác định'));
        }
      } catch (err) {
        alert('Lỗi mạng khi gửi phân bổ cụm mã!');
      }
    }

    async function submitAccountingCost(itemId) {
      const it = (WMS_DATA.items || []).find(x => x.id === itemId);
      if (!it) return;
      const accEl = document.getElementById('fcAccTotalVnd');
      const custEl = document.getElementById('fcCustomsUnitVnd');
      const totalVnd = accEl ? parseFloat(accEl.value) : 0;
      const customsVnd = custEl ? parseFloat(custEl.value) : 0;
      try {
        const res = await fetch(apiUrl('action=update_accounting_cost'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: itemId,
            accounting_allocated_total_vnd: totalVnd,
            customs_taxable_unit_vnd: customsVnd
          })
        });
        const data = await res.json();
        if (res.ok && data && data.ok && data.item) {
          const idx = WMS_DATA.items.findIndex(x => x.id === itemId);
          if (idx >= 0) WMS_DATA.items[idx] = data.item;
          showToast(`Đã duyệt giá vốn kế toán cho dòng ${itemId}!`);
          selectItem(itemId, false);
        } else {
          alert('Không thể duyệt giá vốn KT: ' + ((data && data.error) || 'Kiểm tra quyền ACCOUNTANT/ADMIN'));
        }
      } catch (err) {
        alert('Lỗi kết nối máy chủ khi duyệt giá vốn kế toán!');
      }
    }

    async function submitVerifyItemHandover(itemId) {
      const it = (WMS_DATA.items || []).find(x => x.id === itemId);
      if (!it) return;
      const skuEl = document.getElementById('fcSapoSku');
      const imgEl = document.getElementById('fcVerifiedImgUrl');
      const sapoSku = skuEl ? skuEl.value.trim() : it.sku;
      const verifiedImg = imgEl ? imgEl.value.trim() : '';
      try {
        const res = await fetch(apiUrl('action=verify_item_handover'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: itemId,
            sapo_sku: sapoSku,
            verified_image_url: verifiedImg
          })
        });
        const data = await res.json();
        if (res.ok && data && data.ok && data.item) {
          const idx = WMS_DATA.items.findIndex(x => x.id === itemId);
          if (idx >= 0) WMS_DATA.items[idx] = data.item;
          showToast(`Đã xác nhận mã Sapo (${sapoSku}) & link ảnh trên cùng dòng!`);
          selectItem(itemId, false);
        } else {
          alert('Lỗi xác nhận ảnh & SKU: ' + ((data && data.error) || 'Không xác định'));
        }
      } catch (err) {
        alert('Lỗi kết nối máy chủ!');
      }
    }

    /* ============ MODAL 1: NEW BATCH ONBOARDING WIZARD (SCHEMA-FREE MANUAL & PASTE + EDITABLE PREVIEW) ============ */
    let lastPreviewPayload = null;
    let currentNewBatchInputMode = 'manual';

    function openNewBatchModal() {
      TTVinaWmsModalFocus.open('modalNewBatch', '#nbBatchId');
      const tbody = document.getElementById('nbManualRowsBody');
      if (tbody && tbody.children.length === 0) {
        addManualBatchRow({ pkg_id: 1, stt: 1, sku: '', qty_invoice: 1, unit: 'Cái', eur_net: '', desc_en: '', customer_project: '' });
        addManualBatchRow({ pkg_id: 1, stt: 2, sku: '', qty_invoice: 1, unit: 'Cái', eur_net: '', desc_en: '', customer_project: '' });
      }
    }

    function closeNewBatchModal(e) {
      if (e && e.target && e.target.closest && e.target.closest('.modal-dialog') && !e.target.closest('.btn-modal-close')) {
        return;
      }
      TTVinaWmsModalFocus.close('modalNewBatch');
    }

    function setNewBatchInputMode(mode) {
      currentNewBatchInputMode = mode === 'paste' ? 'paste' : 'manual';
      const manualPanel = document.getElementById('nbManualRowsPanel');
      const pastePanel = document.getElementById('nbPasteTextPanel');
      const btnManual = document.getElementById('btnModeManualRows');
      const btnPaste = document.getElementById('btnModePasteText');
      if (currentNewBatchInputMode === 'manual') {
        if (manualPanel) manualPanel.style.display = 'block';
        if (pastePanel) pastePanel.style.display = 'none';
        if (btnManual) { btnManual.style.borderColor = 'var(--brand)'; btnManual.style.color = 'var(--brand-dark)'; }
        if (btnPaste) { btnPaste.style.borderColor = ''; btnPaste.style.color = ''; }
      } else {
        if (manualPanel) manualPanel.style.display = 'none';
        if (pastePanel) pastePanel.style.display = 'block';
        if (btnPaste) { btnPaste.style.borderColor = 'var(--brand)'; btnPaste.style.color = 'var(--brand-dark)'; }
        if (btnManual) { btnManual.style.borderColor = ''; btnManual.style.color = ''; }
      }
    }

    function addManualBatchRow(initial = null) {
      const tbody = document.getElementById('nbManualRowsBody');
      if (!tbody) return;
      const nextStt = tbody.children.length + 1;
      const defProj = (document.getElementById('nbCustomerProject') && document.getElementById('nbCustomerProject').value.trim()) || '';
      const rowData = Object.assign({
        pkg_id: 1,
        stt: nextStt,
        sku: '',
        qty_invoice: 1,
        unit: 'Cái',
        eur_net: '',
        desc_en: '',
        customer_project: defProj
      }, initial || {});

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><input type="number" class="input-lg nb-row-pkg" style="padding:5px 6px; font-size:12px;" value="${rowData.pkg_id}" min="1" /></td>
        <td><input type="number" class="input-lg nb-row-stt" style="padding:5px 6px; font-size:12px;" value="${rowData.stt}" min="1" /></td>
        <td><input type="text" class="input-lg nb-row-sku" style="padding:5px 7px; font-size:12.5px; font-weight:700;" value="${rowData.sku}" placeholder="VD: 87121110" /></td>
        <td><input type="number" step="0.01" class="input-lg nb-row-qty" style="padding:5px 6px; font-size:12.5px; font-weight:700;" value="${rowData.qty_invoice}" min="0.01" /></td>
        <td><input type="text" class="input-lg nb-row-unit" style="padding:5px 6px; font-size:12px;" value="${rowData.unit}" /></td>
        <td><input type="number" step="0.01" class="input-lg nb-row-eur" style="padding:5px 6px; font-size:12px;" value="${rowData.eur_net}" placeholder="Tùy chọn" /></td>
        <td><input type="text" class="input-lg nb-row-desc" style="padding:5px 7px; font-size:12px;" value="${rowData.desc_en}" placeholder="Tự tra từ Catalog nếu để trống" /></td>
        <td><input type="text" class="input-lg nb-row-proj" style="padding:5px 6px; font-size:12px;" value="${rowData.customer_project}" placeholder="Stock / Dự án" /></td>
        <td style="text-align:center;"><button type="button" class="btn btn-outline" style="padding:4px 8px; color:var(--danger);" onclick="this.closest('tr').remove()">✕</button></td>
      `;
      tbody.appendChild(tr);
    }

    function collectManualBatchRows() {
      const tbody = document.getElementById('nbManualRowsBody');
      if (!tbody) return [];
      const rows = [];
      Array.from(tbody.querySelectorAll('tr')).forEach((tr, idx) => {
        const sku = (tr.querySelector('.nb-row-sku')?.value || '').trim();
        if (!sku) return;
        const eurStr = (tr.querySelector('.nb-row-eur')?.value || '').trim();
        rows.push({
          pkg_id: parseInt(tr.querySelector('.nb-row-pkg')?.value, 10) || 1,
          stt: parseInt(tr.querySelector('.nb-row-stt')?.value, 10) || (idx + 1),
          sku: sku,
          qty_invoice: parseFloat(tr.querySelector('.nb-row-qty')?.value) || 1,
          unit: (tr.querySelector('.nb-row-unit')?.value || 'Cái').trim() || 'Cái',
          eur_net: eurStr !== '' ? parseFloat(eurStr) : null,
          desc_en: (tr.querySelector('.nb-row-desc')?.value || '').trim(),
          customer_project: (tr.querySelector('.nb-row-proj')?.value || '').trim()
        });
      });
      return rows;
    }

    function fillSampleNewBatchText() {
      document.getElementById('nbBatchId').value = 'SEA_STOCK_DEC2026';
      document.getElementById('nbName').value = 'Lô Biển: Stock Tháng 12/2026';
      document.getElementById('nbInvoiceNo').value = '9005229901';
      document.getElementById('nbBillAwb').value = 'Bill 8006499901';
      document.getElementById('nbCustomsDecl').value = '108799001120';

      const tbody = document.getElementById('nbManualRowsBody');
      if (tbody) {
        tbody.innerHTML = '';
        addManualBatchRow({ pkg_id: 1, stt: 1, sku: '87121110', qty_invoice: 1, unit: 'Cái', eur_net: 5.90, desc_en: 'KDL/E+ 24/4, sw', customer_project: 'Tồn kho Stock' });
        addManualBatchRow({ pkg_id: 1, stt: 2, sku: '87121110', qty_invoice: 4, unit: 'Cái', eur_net: 5.90, desc_en: 'KDL/E+ 24/4, sw', customer_project: 'Tồn kho Stock' });
        addManualBatchRow({ pkg_id: 1, stt: 3, sku: '83691502', qty_invoice: 10, unit: 'Cái', eur_net: 3.55, desc_en: 'Fittings M25', customer_project: 'Tồn kho Stock' });
      }
      document.getElementById('nbRawText').value = [
        'pkg_id\tstt\tsku\tqty_invoice\tunit\tnet_eur\tdesc_en',
        '1\t1\t87121110\t1\tCái\t5.90\tKDL/E+ 24/4, sw',
        '1\t2\t87121110\t4\tCái\t5.90\tKDL/E+ 24/4, sw',
        '1\t3\t83691502\t10\tCái\t3.55\tFittings M25'
      ].join('\n');
    }

    function collectNewBatchHeader() {
      return {
        batch_id: (document.getElementById('nbBatchId').value || '').trim().toUpperCase(),
        name: (document.getElementById('nbName').value || '').trim(),
        transport_channel: document.getElementById('nbTransport').value,
        invoice_no: (document.getElementById('nbInvoiceNo').value || '').trim(),
        invoice_date: document.getElementById('nbInvoiceDate').value,
        awb_no: (document.getElementById('nbBillAwb').value || '').trim(),
        delivery_note_no: (document.getElementById('nbBillAwb').value || '').trim(),
        customs_declaration: (document.getElementById('nbCustomsDecl').value || '').trim(),
        customer_project: (document.getElementById('nbCustomerProject').value || '').trim() || 'Tồn kho Stock',
        packages_count: parseInt(document.getElementById('nbPackagesCount').value, 10) || 1,
        gross_weight_kg: parseFloat(document.getElementById('nbGrossWeight').value) || 0,
        eur_rate: parseFloat(document.getElementById('nbEurRate').value) || 31015,
        landed_factor: parseFloat(document.getElementById('nbCostFactor').value) || 1.08
      };
    }

    async function previewNewBatch() {
      const header = collectNewBatchHeader();
      const manualItems = collectManualBatchRows();
      const rawText = (document.getElementById('nbRawText').value || '').trim();
      const resBox = document.getElementById('nbPreviewResult');
      const btnCreate = document.getElementById('btnConfirmCreateBatch');
      resBox.style.display = 'block';
      resBox.innerHTML = `<div style="padding:12px; background:#fff; border:1px solid var(--border); border-radius:8px; font-weight:700;">Đang phân tích dữ liệu, đối chiếu Catalog &amp; kiểm tra trùng lặp...</div>`;

      const reqBody = Object.assign({}, header);
      if (currentNewBatchInputMode === 'manual' && manualItems.length > 0) {
        reqBody.items = manualItems;
        reqBody.source_file_name = 'Manual_Table_Input';
      } else if (rawText !== '') {
        reqBody.raw_text = rawText;
        reqBody.source_file_name = 'Flexible_Paste_Input';
      } else if (manualItems.length > 0) {
        reqBody.items = manualItems;
        reqBody.source_file_name = 'Manual_Table_Input';
      } else {
        btnCreate.style.display = 'none';
        resBox.innerHTML = `<div style="padding:12px; background:#fef2f2; border:1px solid #fca5a5; color:#b91c1c; border-radius:8px; font-weight:700;">Vui lòng nhập ít nhất 1 dòng mặt hàng trên bảng hoặc dán dữ liệu trước khi bấm Preview!</div>`;
        return;
      }

      try {
        const res = await fetch(apiUrl('action=preview_new_batch'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(reqBody)
        });
        const data = await res.json();
        if (!res.ok || !data || !data.ok) {
          btnCreate.style.display = 'none';
          resBox.innerHTML = `<div style="padding:12px; background:#fef2f2; border:1px solid #fca5a5; color:#b91c1c; border-radius:8px; font-weight:700;">Lỗi phân tích: ${(data && data.error) || 'Không hợp lệ'}</div>`;
          return;
        }

        const dupWarnings = data.duplicate_warnings || [];
        const dupErrors = dupWarnings.filter(w => w.level === 'ERROR');
        const hasDupErr = dupErrors.length > 0;
        btnCreate.style.display = hasDupErr ? 'none' : 'inline-flex';

        lastPreviewPayload = Object.assign({}, header, {
          duplicate_warnings: dupWarnings,
          items: data.items || []
        });

        renderEditablePreviewTable();
      } catch (err) {
        resBox.innerHTML = `<div style="padding:12px; background:#fef2f2; color:#b91c1c; border-radius:8px;">Lỗi kết nối máy chủ khi Preview lô mới!</div>`;
      }
    }

    function renderEditablePreviewTable() {
      if (!lastPreviewPayload) return;
      const resBox = document.getElementById('nbPreviewResult');
      const dupWarnings = lastPreviewPayload.duplicate_warnings || [];
      const dupErrors = dupWarnings.filter(w => w.level === 'ERROR');
      const hasDupErr = dupErrors.length > 0;

      let dupHtml = '';
      if (hasDupErr) {
        dupHtml = `<div style="padding:10px 12px; background:#fef2f2; border:2px solid #dc2626; color:#991b1b; border-radius:8px; margin-bottom:10px; font-weight:700;">
          CHẶN TẠO TRÙNG LÔ HÀNG / CHỨNG TỪ:<br/>
          ${dupErrors.map(e => `- [${e.type}] ${e.message}`).join('<br/>')}
        </div>`;
      } else if (dupWarnings.length > 0) {
        dupHtml = `<div style="padding:10px 12px; background:#fffbeb; border:1px solid #f59e0b; color:#92400e; border-radius:8px; margin-bottom:10px; font-weight:700;">
          CẢNH BÁO ĐỐI CHIẾU CHỨNG TỪ:<br/>
          ${dupWarnings.map(w => `- [${w.type}] ${w.message}`).join('<br/>')}
        </div>`;
      }

      const items = lastPreviewPayload.items || [];
      const rowsHtml = items.map((it, idx) => {
        const warns = (it.warnings || []).map(w => `<div style="color:#b91c1c; font-weight:700; font-size:11px;">[${w.code}] ${w.msg || w.message}</div>`).join('');
        const srcs = Object.entries(it.suggestion_sources || {}).map(([k, v]) => `${k}: ${v}`).join(' | ');
        return `
          <tr data-pv-idx="${idx}">
            <td>
              <div style="display:flex; gap:4px; margin-bottom:4px;">
                <input type="number" class="input-lg pv-pkg" style="width:52px; padding:4px 5px; font-size:11.5px;" value="${it.pkg_id || 1}" min="1" title="Kiện/Thùng" />
                <input type="number" class="input-lg pv-stt" style="width:52px; padding:4px 5px; font-size:11.5px;" value="${it.stt || (idx + 1)}" min="1" title="STT" />
              </div>
              <span style="font-size:10.5px; color:var(--text-muted);">${it.id || ''}</span>
            </td>
            <td>
              <input type="text" class="input-lg pv-sku" style="width:125px; padding:4px 6px; font-size:12px; font-weight:800;" value="${it.sku || ''}" />
              <div style="font-size:10.5px; color:#0369a1; margin-top:2px;">Tem: *MP${it.sku || ''}*</div>
            </td>
            <td>
              <input type="text" class="input-lg pv-desc-en" style="width:100%; min-width:160px; padding:4px 6px; font-size:12px; font-weight:700; margin-bottom:4px;" value="${(it.desc_en || '').replace(/"/g, '&quot;')}" placeholder="Tên kỹ thuật (EN)" />
              <input type="text" class="input-lg pv-name-vn" style="width:100%; min-width:160px; padding:4px 6px; font-size:11.5px; color:var(--warn);" value="${(it.name_vn || '').replace(/"/g, '&quot;')}" placeholder="Tên tiếng Việt" />
            </td>
            <td>
              <div style="display:flex; gap:4px;">
                <input type="number" step="0.01" class="input-lg pv-qty" style="width:72px; padding:4px 6px; font-size:12.5px; font-weight:800;" value="${it.qty_invoice || 1}" min="0.01" />
                <input type="text" class="input-lg pv-unit" style="width:56px; padding:4px 5px; font-size:11.5px;" value="${it.unit || 'Cái'}" />
              </div>
            </td>
            <td>
              <input type="text" class="input-lg pv-box" style="width:90px; padding:4px 6px; font-size:11.5px; font-weight:700; margin-bottom:4px;" value="${it.box_code || 'BOX-01'}" title="Mã Hộp" />
              <input type="text" class="input-lg pv-loc" style="width:130px; padding:4px 6px; font-size:11px;" value="${it.loc_code || ''}" title="Vị trí Kệ" />
            </td>
            <td>
              <input type="text" class="input-lg pv-proj" style="width:115px; padding:4px 6px; font-size:11.5px;" value="${(it.customer_project || '').replace(/"/g, '&quot;')}" />
            </td>
            <td>
              <span style="font-size:10.5px; color:#0369a1;">${srcs || 'Nhập trực tiếp'}</span>
              ${warns}
            </td>
            <td style="text-align:center;">
              <button type="button" class="btn btn-outline" style="padding:4px 7px; color:var(--danger); font-size:11px;" onclick="removePreviewRow(${idx})">✕</button>
            </td>
          </tr>
        `;
      }).join('');

      resBox.innerHTML = `
        ${dupHtml}
        <div style="background:#fff; border:1px solid var(--border); border-radius:8px; padding:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
            <div style="font-weight:800; font-size:13.5px; color:var(--brand-dark);">
              BẢNG PREVIEW LÔ ${lastPreviewPayload.batch_id || '(Chưa đặt mã)'}: ${items.length} DÒNG (CÓ THỂ SỬA TRỰC TIẾP TỪNG Ô TRƯỚC KHI LƯU)
            </div>
            <button type="button" class="btn btn-outline" style="font-size:11.5px; padding:4px 10px;" onclick="addBlankPreviewRow()">
              + Thêm 1 Dòng Trực Tiếp Vào Bảng Preview
            </button>
          </div>
          <div class="table-wrap" style="max-height:320px; overflow-y:auto;">
            <table class="data-table" style="font-size:12px;">
              <thead>
                <tr>
                  <th>Kiện / STT</th>
                  <th>Mã SKU</th>
                  <th>Tên Kỹ Thuật (EN) &amp; Tiếng Việt (Sửa trực tiếp)</th>
                  <th>SL &amp; ĐVT</th>
                  <th>Hộp &amp; Vị Trí Kệ</th>
                  <th>Dự Án / Khách</th>
                  <th>Nguồn Gợi Ý &amp; Cảnh Báo</th>
                  <th>Xóa</th>
                </tr>
              </thead>
              <tbody id="nbPreviewTableBody">${rowsHtml}</tbody>
            </table>
          </div>
        </div>
      `;
    }

    function syncEditablePreviewItems() {
      if (!lastPreviewPayload || !Array.isArray(lastPreviewPayload.items)) return;
      const tbody = document.getElementById('nbPreviewTableBody');
      if (!tbody) return;
      const prefix = ((lastPreviewPayload.batch_id || 'BATCH').replace(/[^A-Z0-9]/g, '').slice(0, 10)) || 'BATCH';
      const updated = [];
      Array.from(tbody.querySelectorAll('tr')).forEach((tr, i) => {
        const origIdx = parseInt(tr.getAttribute('data-pv-idx'), 10);
        const base = (!isNaN(origIdx) && lastPreviewPayload.items[origIdx]) ? Object.assign({}, lastPreviewPayload.items[origIdx]) : {};
        const pkgId = parseInt(tr.querySelector('.pv-pkg')?.value, 10) || 1;
        const stt = parseInt(tr.querySelector('.pv-stt')?.value, 10) || (i + 1);
        const sku = (tr.querySelector('.pv-sku')?.value || '').trim().toUpperCase();
        if (!sku) return;
        const lineId = `${prefix}_T${pkgId}_STT${String(stt).padStart(3, '0')}`;
        base.id = lineId;
        base.source_line_id = lineId;
        base.pkg_id = pkgId;
        base.pkg_name = `Kiện ${pkgId}`;
        base.stt = stt;
        base.sku = sku;
        base.manufacturer_sku = sku;
        base.sapo_sku = base.sapo_sku || sku;
        base.barcode_mp = `MP${sku}`;
        base.desc_en = (tr.querySelector('.pv-desc-en')?.value || sku).trim();
        base.name_vn = (tr.querySelector('.pv-name-vn')?.value || (`Phụ kiện Murrplastik ${sku}`)).trim();
        base.qty_invoice = parseFloat(tr.querySelector('.pv-qty')?.value) || 1;
        base.unit = (tr.querySelector('.pv-unit')?.value || 'Cái').trim() || 'Cái';
        base.box_code = (tr.querySelector('.pv-box')?.value || 'BOX-01').trim();
        base.loc_code = (tr.querySelector('.pv-loc')?.value || 'Hộp 01 - Kệ 1 - Tầng 3').trim();
        base.customer_project = (tr.querySelector('.pv-proj')?.value || 'Tồn Kho Chiến Lược').trim();
        updated.push(base);
      });
      lastPreviewPayload.items = updated;
    }

    function removePreviewRow(idx) {
      if (!lastPreviewPayload || !Array.isArray(lastPreviewPayload.items)) return;
      syncEditablePreviewItems();
      lastPreviewPayload.items.splice(idx, 1);
      renderEditablePreviewTable();
    }

    function addBlankPreviewRow() {
      if (!lastPreviewPayload) return;
      syncEditablePreviewItems();
      const nextStt = (lastPreviewPayload.items.length || 0) + 1;
      lastPreviewPayload.items.push({
        pkg_id: 1,
        stt: nextStt,
        sku: '',
        desc_en: '',
        name_vn: '',
        qty_invoice: 1,
        unit: 'Cái',
        box_code: 'BOX-01',
        loc_code: 'Hộp 01 - Kệ 1 - Tầng 3',
        customer_project: lastPreviewPayload.customer_project || 'Tồn kho Stock',
        suggestion_sources: { manual: 'Thêm trực tiếp trên bảng Preview' },
        warnings: []
      });
      renderEditablePreviewTable();
    }

    async function confirmCreateNewBatch() {
      if (!lastPreviewPayload) {
        alert('Vui lòng chạy Bước 1 (Preview) trước khi xác nhận tạo lô!');
        return;
      }
      const latestHeader = collectNewBatchHeader();
      Object.assign(lastPreviewPayload, latestHeader);
      syncEditablePreviewItems();

      if (!lastPreviewPayload.batch_id || !lastPreviewPayload.name) {
        alert('Vui lòng nhập Mã Lô Hàng (Batch ID) và Tên Hiển Thị Lô Hàng ở Bước 1!');
        return;
      }
      if (!lastPreviewPayload.items || lastPreviewPayload.items.length === 0) {
        alert('Danh sách mặt hàng đang trống. Vui lòng giữ ít nhất 1 dòng mặt hàng có mã SKU hợp lệ!');
        return;
      }

      const idemKey = 'IDEM_' + (lastPreviewPayload.batch_id || 'BATCH') + '_' + (lastPreviewPayload.invoice_no || Date.now());
      try {
        const res = await fetch(apiUrl('action=create_batch'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': idemKey
          },
          body: JSON.stringify(Object.assign({}, lastPreviewPayload, { idempotency_key: idemKey }))
        });
        const data = await res.json();
        if (res.ok && data && data.ok) {
          const bId = data.batch.id || data.batch.batch_id;
          showToast(`Đã khởi tạo lô hàng mới ${bId} (${data.added_rows} dòng)!`);
          window.location.href = window.location.pathname + '?batch=' + encodeURIComponent(bId) + (WMS_IS_SANDBOX ? '&sandbox=1' : '');
        } else {
          alert('Không thể tạo lô hàng: ' + ((data && data.error) || 'Kiểm tra cảnh báo trùng lặp'));
        }
      } catch (err) {
        alert('Lỗi kết nối máy chủ khi tạo lô hàng!');
      }
    }

    /* ============ MODAL 2: SAPO HANDOVER & POST-IMPORT TRACKING ============ */
    async function openSapoHandoverModal() {
      if (currentBatch === 'ALL') {
        alert('Vui lòng chọn 1 lô hàng cụ thể trên thanh Lô Hàng trước khi mở Đối Soát & Bàn Giao Sapo!');
        return;
      }
      const box = document.getElementById('sapoHandoverSummaryBox');
      TTVinaWmsModalFocus.open('modalSapoHandover', '.btn-modal-close');
      box.innerHTML = `<div style="padding:14px; background:#fff; border-radius:8px; font-weight:700;">Đang tải dữ liệu đối soát bàn giao Sapo cho lô ${currentBatch}...</div>`;

      try {
        const res = await fetch(apiUrl(`action=export_sapo_handover&mode=handover_json&batch=${encodeURIComponent(currentBatch)}`), { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok || !data || !data.ok) {
          box.innerHTML = `<div style="padding:14px; background:#fef2f2; color:#b91c1c; border-radius:8px; font-weight:700;">Lỗi tải đối soát Sapo: ${(data && data.error) || 'Không hợp lệ'}</div>`;
          return;
        }
        const bMeta = getBatchMeta(currentBatch) || {};
        const blocked = data.blocked_records || [];
        const eligible = data.eligible_records || [];

        const blockersHtml = blocked.length > 0
          ? `<div style="padding:10px 12px; background:#fffbeb; border:1px solid #f59e0b; color:#92400e; border-radius:8px; margin-bottom:12px; font-size:12px;">
              <b>CÁC DÒNG ĐANG BỊ CHẶN XUẤT ĐƠN NHẬP SAPO (PO) DO CHƯA ĐỦ ĐIỀU KIỆN (${blocked.length} dòng):</b><br/>
              ${blocked.slice(0, 12).map(b => `- Dòng <b>${b.source_line_id}</b> (SKU ${b.sku}): ${b.reason}`).join('<br/>')}
              ${blocked.length > 12 ? `<br/>... và ${blocked.length - 12} dòng khác.` : ''}
            </div>`
          : `<div style="padding:10px 12px; background:#ecfdf5; border:1px solid #10b981; color:#065f46; border-radius:8px; margin-bottom:12px; font-size:12.5px; font-weight:700;">
              Tất cả các dòng thực nhận > 0 đã đủ điều kiện xuất Đơn Nhập Hàng Sapo (PO)!
            </div>`;

        const catalogUrl = apiUrl(`action=export_sapo_handover&mode=sapo_catalog_csv&batch=${encodeURIComponent(currentBatch)}`);
        const poUrl = apiUrl(`action=export_sapo_handover&mode=sapo_po_csv&batch=${encodeURIComponent(currentBatch)}`);
        const jsonUrl = apiUrl(`action=export_sapo_handover&mode=handover_json&batch=${encodeURIComponent(currentBatch)}`);

        box.innerHTML = `
          <div style="background:#fff; border:1px solid var(--border); border-radius:8px; padding:14px; margin-bottom:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
              <div>
                <div style="font-weight:800; font-size:15px; color:var(--brand-dark);">LÔ HÀNG: ${bMeta.name || currentBatch} (${currentBatch})</div>
                <div style="font-size:12px; color:var(--text-muted);">Hóa đơn: ${bMeta.invoice_no || '-'} | Tờ khai HQ: ${bMeta.customs_decl_no || '-'} | Vận đơn: ${bMeta.bill_or_awb || '-'}</div>
              </div>
              <span class="badge" style="background:#e0f2fe; color:#0369a1; font-size:12px; padding:4px 10px; border-radius:5px; font-weight:800;">
                Trạng thái lô: ${bMeta.status || 'IN_INSPECTION'}
              </span>
            </div>

            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:8px; margin-bottom:12px;">
              <div style="padding:8px 10px; background:#f8fafc; border:1px solid var(--border); border-radius:6px;">
                <div style="font-size:11px; color:var(--text-muted);">Đủ điều kiện xuất Sapo</div>
                <div style="font-size:16px; font-weight:800; color:#047857;">${eligible.length} dòng</div>
              </div>
              <div style="padding:8px 10px; background:#f8fafc; border:1px solid var(--border); border-radius:6px;">
                <div style="font-size:11px; color:var(--text-muted);">Đang bị chặn (Chờ duyệt/Đã nhập)</div>
                <div style="font-size:16px; font-weight:800; color:var(--warn);">${blocked.length} dòng</div>
              </div>
            </div>

            ${blockersHtml}

            <div style="display:flex; flex-wrap:wrap; gap:10px; margin-top:10px;">
              <a class="btn btn-primary" href="${catalogUrl}" target="_blank" rel="noopener">
                1. Tải Mẫu 1 Sapo: Danh Mục Sản Phẩm (Tồn đầu = 0, PGN0025, CN3)
              </a>
              <a class="btn btn-success" href="${poUrl}" target="_blank" rel="noopener">
                2. Tải Mẫu 2 Sapo: Đơn Nhập Hàng (Chỉ dòng thực nhận > 0 & Đã duyệt giá KT)
              </a>
              <a class="btn btn-outline" href="${jsonUrl}" target="_blank" rel="noopener">
                3. Xem Hợp Đồng JSON (sapo_handover_contract)
              </a>
            </div>
          </div>

          <div style="background:#fff; border:1px solid var(--border); border-radius:8px; padding:14px;">
            <div style="font-weight:800; font-size:13.5px; color:var(--brand-dark); margin-bottom:8px;">
              GHI NHẬN MÃ ĐƠN NHẬP SAPO (PON / PCN / PRN) & KHÓA CHỐNG NHẬP TRÙNG LÔ
            </div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; margin-bottom:10px;">
              <div>
                <label class="form-label" for="shPonCode">Mã Đơn Nhập Hàng (PON):</label>
                <input type="text" id="shPonCode" class="input-lg" style="font-size:13px; padding:7px 10px;" placeholder="VD: PON10812" />
              </div>
              <div>
                <label class="form-label" for="shPcnCode">Mã Phiếu Nhập Kho (PCN):</label>
                <input type="text" id="shPcnCode" class="input-lg" style="font-size:13px; padding:7px 10px;" placeholder="VD: PCN10778" />
              </div>
              <div>
                <label class="form-label" for="shPrnCode">Mã Phiếu Hoàn Trả (PRN - nếu có):</label>
                <input type="text" id="shPrnCode" class="input-lg" style="font-size:13px; padding:7px 10px;" placeholder="VD: PRN00020" />
              </div>
              <div>
                <label class="form-label" for="shNote">Ghi chú bàn giao Sapo:</label>
                <input type="text" id="shNote" class="input-lg" style="font-size:13px; padding:7px 10px;" placeholder="Ghi chú người nhập & đối chiếu..." />
              </div>
            </div>
            <button type="button" class="btn btn-primary" onclick="submitRecordSapoImport('${currentBatch}')">
              LƯU MÃ PON/PCN & CHUYỂN TRẠNG THÁI ĐÃ BÀN GIAO SAPO (HANDED_OVER_SAPO)
            </button>
          </div>
        `;
      } catch (err) {
        box.innerHTML = `<div style="padding:14px; background:#fef2f2; color:#b91c1c; border-radius:8px;">Lỗi kết nối máy chủ khi tải dữ liệu bàn giao Sapo!</div>`;
      }
    }

    function closeSapoHandoverModal(e) {
      if (e && e.target && e.target.closest && e.target.closest('.modal-dialog') && !e.target.closest('.btn-modal-close')) {
        return;
      }
      TTVinaWmsModalFocus.close('modalSapoHandover');
    }

    async function submitRecordSapoImport(batchId) {
      const pon = (document.getElementById('shPonCode').value || '').trim();
      const pcn = (document.getElementById('shPcnCode').value || '').trim();
      const prn = (document.getElementById('shPrnCode').value || '').trim();
      const note = (document.getElementById('shNote').value || '').trim();
      if (!pon && !pcn) {
        alert('Vui lòng nhập ít nhất mã PON hoặc mã PCN của Sapo!');
        return;
      }
      try {
        const res = await fetch(apiUrl('action=record_sapo_import'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            batch_id: batchId,
            pon_code: pon,
            pcn_code: pcn,
            return_prn_code: prn,
            note: note
          })
        });
        const data = await res.json();
        if (res.ok && data && data.ok && data.batch) {
          const bIdx = (WMS_DATA.batches || []).findIndex(b => b.batch_id === batchId);
          if (bIdx >= 0) WMS_DATA.batches[bIdx] = data.batch;
          showToast(`Đã ghi nhận ${pon} / ${pcn} và khóa trạng thái HANDED_OVER_SAPO!`);
          renderBatchSelectorBar();
          renderStats();
          openSapoHandoverModal();
        } else {
          alert('Không thể lưu mã PON/PCN: ' + ((data && data.error) || 'Kiểm tra quyền hạn'));
        }
      } catch (err) {
        alert('Lỗi kết nối máy chủ!');
      }
    }

    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const modals = Array.from(document.querySelectorAll('.modal-backdrop.show'));
      const modal = modals[modals.length - 1];
      if (!modal) return;
      e.preventDefault();
      if (modal.id === 'imgModal') closeImgModal();
      else if (modal.id === 'modalNewBatch') closeNewBatchModal();
      else if (modal.id === 'modalSapoHandover') closeSapoHandoverModal();
    });

    function showToast(msg) {
      const t = document.getElementById('toastMsg');
      t.textContent = msg;
      t.style.display = 'block';
      setTimeout(() => { t.style.display = 'none'; }, 3000);
    }

    initWmsApp();
  </script>
<?php endif; ?>
</body>
</html>
