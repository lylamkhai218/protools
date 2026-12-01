<?php
$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (isset($_SERVER['SERVER_PORT']) && (int)$_SERVER['SERVER_PORT'] === 443);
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
session_start();

header("X-Robots-Tag: noindex, nofollow, noarchive, nosnippet");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");

if (empty($_SESSION['ttvina_wms_logged_in']) && empty($_SESSION['tt_user_id'])) {
    http_response_code(403);
    header("Content-Type: text/html; charset=utf-8");
    echo '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>403 Forbidden</title></head><body style="font-family:sans-serif;padding:24px;"><h1>403 Forbidden</h1><p>Phiên làm việc chưa xác thực. Vui lòng đăng nhập tại <a href="/kho/">T&amp;T Vina WMS (/kho/)</a>.</p></body></html>';
    exit;
}

$jsonPath = __DIR__ . '/data/wms_500kg.json';
if (!file_exists($jsonPath)) {
    die("Không tìm thấy file dữ liệu wms_500kg.json");
}

$db = json_decode(file_get_contents($jsonPath), true);
$items = isset($db['items']) ? $db['items'] : [];

// Group items by box_code
$boxes = [];
foreach ($items as $it) {
    $bc = isset($it['box_code']) ? $it['box_code'] : 'NO_BOX';
    if (!isset($boxes[$bc])) {
        $boxes[$bc] = [
            'code' => $bc,
            'name' => isset($it['box_name']) ? $it['box_name'] : $bc,
            'shelf' => isset($it['shelf_code']) ? $it['shelf_code'] : 'KHO',
            'loc' => isset($it['loc_code']) ? $it['loc_code'] : '',
            'items' => []
        ];
    }
    $boxes[$bc]['items'][] = $it;
}

// Order specifically for Kệ 1 & Kệ 2
$sortOrder = [
    // Kệ 1
    'BOX-01', 'BOX-02', 'BOX-03', 'BOX-04',
    'BOX-09', 'BOX-05', 'BOX-07', 'BOX-08',
    'BOX-06', 'BOX-11',
    // Kệ 2
    'BOX-16',
    'BOX-13', 'BOX-12',
    'BOX-10', 'BOX-14',
    // Kệ 5
    'BOX-15',
    // Kệ 3
    'K3-T1', 'K3-T2', 'K3-T3',
    // Kệ 4 & 5 (Ống)
    'KO-K4-T1', 'KO-K4-T2', 'KO-K4-T3', 'KO-K5-T2', 'KO-K5-T3'
];

$orderedBoxes = [];
foreach ($sortOrder as $code) {
    if (isset($boxes[$code])) {
        $orderedBoxes[] = $boxes[$code];
    }
}
// Add any remaining
foreach ($boxes as $code => $b) {
    if (!in_array($code, $sortOrder, true)) {
        $orderedBoxes[] = $b;
    }
}
?>
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>In Tem Dán Hộp & Kệ Kho - Murrplastik T&T Vina</title>
  <link rel="icon" type="image/x-icon" href="/favicon.ico">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800;900&family=JetBrains+Mono:wght@500;700;800&display=swap" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
  <style>
    :root {
      --primary: #0F172A;
      --border: #334155;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
      background: #F1F5F9;
      color: #0F172A;
      padding: 20px;
    }

    .no-print {
      max-width: 1000px;
      margin: 0 auto 20px;
      background: #FFFFFF;
      padding: 16px 24px;
      border-radius: 12px;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }
    .btn-print {
      background: #0284C7;
      color: white;
      border: none;
      padding: 12px 24px;
      font-size: 15px;
      font-weight: 700;
      border-radius: 8px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .btn-print:hover { background: #0369A1; }

    /* Print Grid */
    .labels-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      max-width: 1000px;
      margin: 0 auto;
    }

    /* Single Label Card */
    .label-card {
      background: #FFFFFF;
      border: 3px solid #0F172A;
      border-radius: 10px;
      padding: 14px 16px;
      page-break-inside: avoid;
      break-inside: avoid;
      display: flex;
      flex-direction: column;
      position: relative;
      height: 250px;
      justify-content: space-between;
    }

    .label-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #0F172A;
      padding-bottom: 8px;
    }

    .brand-tag {
      font-size: 11px;
      font-weight: 900;
      letter-spacing: 0.05em;
      color: #0284C7;
      text-transform: uppercase;
    }
    .shelf-badge {
      font-family: 'JetBrains Mono', monospace;
      font-size: 26px;
      font-weight: 900;
      color: #0F172A;
      line-height: 1;
    }
    .box-code-pill {
      background: #0F172A;
      color: #FFFFFF;
      font-family: 'JetBrains Mono', monospace;
      font-size: 15px;
      font-weight: 800;
      padding: 3px 8px;
      border-radius: 4px;
      display: inline-block;
      margin-top: 4px;
    }

    .label-body {
      margin: 8px 0;
      flex: 1;
    }
    .box-title {
      font-size: 16px;
      font-weight: 900;
      line-height: 1.25;
      color: #0F172A;
      margin-bottom: 6px;
    }
    .sku-list {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
      line-height: 1.4;
      color: #334155;
    }

    .label-footer {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      border-top: 1.5px dashed #94A3B8;
      padding-top: 6px;
    }
    .barcode-svg {
      max-height: 40px;
      max-width: 170px;
    }
    .qr-box {
      width: 50px;
      height: 50px;
    }

    /* Print Overrides */
    @media print {
      body {
        background: #FFFFFF;
        padding: 0;
      }
      .no-print { display: none; }
      .labels-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
        max-width: 100%;
      }
      .label-card {
        border: 2.5px solid #000000;
        height: 270px;
      }
    }
  </style>
</head>
<body>

  <div class="no-print">
    <div>
      <h2 style="font-size:18px; font-weight:800; color:#0F172A;">Bộ Tem Dán Hộp Chuẩn Kho T&T Vina</h2>
      <p style="font-size:13px; color:#64748B; margin-top:4px;">Khổ chuẩn 4 tem/trang A4 hoặc in decal 100x75mm. Quét mã QR/Barcode để mở trực tiếp thẻ hàng trên điện thoại.</p>
    </div>
    <div style="display:flex; gap:10px;">
      <a href="/kho/" style="padding:10px 18px; font-size:14px; font-weight:700; text-decoration:none; color:#334155; border:1px solid #CBD5E1; border-radius:8px;">Quay lại WebApp</a>
      <button class="btn-print" onclick="window.print()">IN BỘ TEM (CTRL + P)</button>
    </div>
  </div>

  <div class="labels-grid">
    <?php foreach ($orderedBoxes as $idx => $b): ?>
      <?php
        $totalItems = count($b['items']);
        $totalUnits = array_sum(array_map(function($x){ return floatval($x['qty_invoice']); }, $b['items']));
        $skus = array_unique(array_map(function($x){ return $x['sku']; }, $b['items']));
        $skuSample = array_slice($skus, 0, 5);
        $qrUrl = "https://protools.com.vn/kho/?search=" . urlencode($b['code']);
      ?>
      <div class="label-card">
        <div class="label-header">
          <div>
            <div class="brand-tag">T&T VINA • MURRPLASTIK</div>
            <div class="box-code-pill"><?= htmlspecialchars($b['code']) ?></div>
          </div>
          <div style="text-align:right;">
            <div class="shelf-badge"><?= htmlspecialchars($b['shelf']) ?></div>
            <div style="font-size:11px; font-weight:700; color:#64748B;"><?= htmlspecialchars($b['loc']) ?></div>
          </div>
        </div>

        <div class="label-body">
          <div class="box-title"><?= htmlspecialchars($b['name']) ?></div>
          <div class="sku-list">
            <div><b><?= $totalItems ?> dòng hàng</b> (<?= number_format($totalUnits, 0, ',', '.') ?> cái)</div>
            <div style="margin-top:4px; color:#475569;">
              Mã SKU: <?= htmlspecialchars(implode(', ', $skuSample)) ?><?= count($skus) > 5 ? '...' : '' ?>
            </div>
          </div>
        </div>

        <div class="label-footer">
          <div>
            <svg class="barcode-svg" id="barcode-<?= $idx ?>"></svg>
          </div>
          <div class="qr-box" id="qr-<?= $idx ?>" data-url="<?= htmlspecialchars($qrUrl) ?>"></div>
        </div>
      </div>
    <?php endforeach; ?>
  </div>

  <script>
    document.addEventListener("DOMContentLoaded", function() {
      // Generate Barcodes
      <?php foreach ($orderedBoxes as $idx => $b): ?>
        try {
          JsBarcode("#barcode-<?= $idx ?>", "<?= $b['code'] ?>", {
            format: "CODE128",
            width: 1.5,
            height: 35,
            displayValue: true,
            fontSize: 10,
            font: "JetBrains Mono",
            margin: 0
          });
        } catch(e){}

        try {
          new QRCode(document.getElementById("qr-<?= $idx ?>"), {
            text: "<?= $qrUrl ?>",
            width: 50,
            height: 50,
            correctLevel: QRCode.CorrectLevel.M
          });
        } catch(e){}
      <?php endforeach; ?>
    });
  </script>
</body>
</html>
