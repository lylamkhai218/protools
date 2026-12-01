(function () {
  'use strict';

  var expected = document.getElementById('expected-code');
  var openButton = document.getElementById('open-scanner');
  var deviceStatus = document.getElementById('device-status');
  var secureBadge = document.getElementById('secure-badge');
  var result = document.getElementById('scan-result');
  var video = document.getElementById('scan-video');
  var waiting = document.getElementById('camera-waiting');
  var scanStatus = document.getElementById('scan-status');
  var confirmPanel = document.getElementById('scan-confirm');
  var confirmCode = document.getElementById('confirm-code');
  var suggestionButton = document.getElementById('confirm-suggestion');
  var supported = false;
  var benchmarkCore = window.TTVinaScanBenchmark;
  var benchmarkRows = [];
  var benchmarkDraft = null;
  var benchmarkStartedAt = null;
  var benchmarkElapsedMs = 0;
  var benchmarkFrameCount = 0;
  var benchmarkCandidate = '';
  var benchmarkCorrectElapsedMs = null;
  var benchmarkCandidateHistory = [];
  var benchmarkTimeout = null;

  function benchmarkConfig() {
    return {
      sampleId: document.getElementById('benchmark-sample-id').value,
      expectedCode: expected.value,
      device: document.getElementById('benchmark-device').value,
      browser: document.getElementById('benchmark-browser').value,
      lighting: document.getElementById('benchmark-lighting').value,
      orientation: document.getElementById('benchmark-orientation').value,
      verifiedBy: document.getElementById('benchmark-verified-by').value
    };
  }

  function updateBenchmarkSummary() {
    var summary = benchmarkCore.summarize(benchmarkRows);
    var percent = summary.correctWithin3SecondsPercent.toFixed(2).replace(/\.00$/, '');
    var verdict = summary.passed ? 'ĐẠT theo mẫu đã ghi' : (summary.complete ? 'CHƯA ĐẠT tiêu chí' : 'CHƯA ĐỦ MẪU');
    document.getElementById('benchmark-summary').textContent = verdict + ' · ' + summary.total + '/300 lượt · ' + summary.uniqueSamples + '/30 hộp · đúng trong 3 giây: ' + percent + '% · sai mã hợp lệ: ' + summary.wrongValidCount + ' · timeout: ' + summary.timeoutCount + ' · gián đoạn: ' + summary.interruptedCount + ' · lượt thử lại: ' + summary.retryCount + '.';
    document.getElementById('benchmark-export').disabled = benchmarkRows.length === 0;
    var body = document.getElementById('benchmark-rows');
    body.textContent = '';
    if (!benchmarkRows.length) {
      var emptyRow = document.createElement('tr');
      var emptyCell = document.createElement('td');
      emptyCell.colSpan = 8; emptyCell.textContent = 'Chưa ghi nhận kết quả.';
      emptyRow.appendChild(emptyCell); body.appendChild(emptyRow); return;
    }
    benchmarkRows.slice(-20).reverse().forEach(function (row, offset) {
      var values = [benchmarkRows.length - offset, row.sample_id, row.ground_truth, row.read_identity || '—', (row.elapsed_ms / 1000).toFixed(2) + ' giây', row.retries, row.outcome, row.lighting === 'night' ? 'Ca đêm' : 'Bình thường'];
      var tr = document.createElement('tr');
      values.forEach(function (value) { var td = document.createElement('td'); td.textContent = String(value); tr.appendChild(td); });
      body.appendChild(tr);
    });
  }

  function recordBenchmark(outcome, selectedHistoryIndex) {
    if (!benchmarkDraft || benchmarkStartedAt === null) return;
    window.clearTimeout(benchmarkTimeout);
    var selectedHistory = Number.isInteger(Number(selectedHistoryIndex)) ? benchmarkCandidateHistory[Number(selectedHistoryIndex)] : null;
    var isWrongOutcome = outcome === 'wrong_valid' || outcome === 'wrong_unverified';
    var detectedCode = outcome === 'unreadable' ? '' : (isWrongOutcome && selectedHistory ? selectedHistory.code : (outcome === 'correct' ? benchmarkDraft.expectedCode.trim() : benchmarkCandidate));
    var elapsed = outcome === 'timeout' ? 10000 : (outcome === 'correct' && benchmarkCorrectElapsedMs !== null ? benchmarkCorrectElapsedMs : (isWrongOutcome && selectedHistory ? selectedHistory.elapsedMs : Math.min(9999, Math.max(0, Math.round(performance.now() - benchmarkStartedAt)))));
    try {
      var row = benchmarkCore.createRecord({
        ...benchmarkDraft,
        detectedCode: detectedCode,
        outcome: outcome,
        elapsedMs: elapsed,
        frameCount: benchmarkFrameCount,
        ocrHistory: benchmarkCandidateHistory
      }, benchmarkRows, new Date());
      benchmarkRows.push(row);
      benchmarkStartedAt = null;
      benchmarkCorrectElapsedMs = null;
      document.getElementById('benchmark-outcome-actions').hidden = true;
      window.dispatchEvent(new CustomEvent('production-benchmark-reset'));
      updateBenchmarkSummary();
    } catch (error) {
      document.getElementById('benchmark-summary').textContent = 'Không ghi được lượt đo: ' + error.message;
    }
  }

  function updateBenchmarkOutcomeButtons() {
    var actions = document.getElementById('benchmark-outcome-actions');
    var buttons = actions.querySelectorAll('[data-benchmark-outcome]');
    var mismatches = benchmarkCandidateHistory.filter(function (item) { return item.code !== benchmarkDraft.expectedCode.trim(); });
    var select = document.getElementById('benchmark-candidate-code');
    var label = document.getElementById('benchmark-candidate-label');
    select.textContent = '';
    mismatches.forEach(function (item) {
      var option = document.createElement('option');
      option.value = String(benchmarkCandidateHistory.indexOf(item));
      option.textContent = (item.elapsedMs / 1000).toFixed(2) + ' giây · ' + item.code;
      select.appendChild(option);
    });
    label.hidden = mismatches.length === 0;
    buttons.forEach(function (button) {
      var outcome = button.getAttribute('data-benchmark-outcome');
      button.disabled = outcome === 'correct' ? benchmarkCorrectElapsedMs === null : (outcome === 'unreadable' ? (benchmarkFrameCount === 0 || benchmarkCandidateHistory.length > 0) : mismatches.length === 0);
    });
  }

  function setDeviceState(message, state) {
    deviceStatus.textContent = message;
    deviceStatus.className = 'device-status' + (state === 'error' ? ' is-error' : '');
    secureBadge.className = 'state-badge ' + (state === 'ready' ? 'state-ready' : (state === 'error' ? 'state-error' : 'state-pending'));
    secureBadge.textContent = state === 'ready' ? 'Camera sẵn sàng' : (state === 'error' ? 'Cần kiểm tra' : 'Đang kiểm tra thiết bị');
  }

  function preflight() {
    var secure = window.isSecureContext === true;
    var cameraApi = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    var ocr = !!window.Tesseract;
    supported = secure && cameraApi && ocr;
    openButton.disabled = false;

    if (!secure) {
      setDeviceState('Trang này chưa chạy trong ngữ cảnh HTTPS an toàn. Hãy mở địa chỉ HTTPS của TTVina Office trên iPhone.', 'error');
    } else if (!cameraApi) {
      setDeviceState('Trình duyệt chưa cung cấp quyền truy cập camera. Hãy mở bằng Safari mới nhất và tải lại trang.', 'error');
    } else if (!ocr) {
      setDeviceState('Bộ đọc OCR chưa tải xong. Kiểm tra kết nối rồi tải lại trang.', 'error');
    } else {
      setDeviceState('Thiết bị đáp ứng yêu cầu. Bấm quét để mở camera.', 'ready');
    }
  }

  function showResult(success, scannedCode) {
    result.hidden = false;
    result.className = 'scan-result' + (success ? '' : ' is-failure');
    document.getElementById('result-icon').textContent = success ? '' : '!';
    document.getElementById('result-title').textContent = success ? 'Đã ghi nhận mã trong phiên thử' : 'Mã đọc được chưa khớp';
    document.getElementById('result-code').textContent = scannedCode || '';
    document.getElementById('result-detail').textContent = success
      ? 'Anh đã xác nhận mã. Trang thử chỉ giữ kết quả trên màn hình, không ghi kho.'
      : 'Kiểm tra lại tem và mã mẫu. Trang không tự sửa chữ hoặc số để tránh nhận nhầm.';
    if (!success) {
      result.style.borderColor = 'var(--warn-border)';
      result.style.background = 'var(--warn-bg)';
    } else {
      result.style.borderColor = '';
      result.style.background = '';
    }
  }

  expected.addEventListener('input', function () {
    result.hidden = true;
    confirmPanel.hidden = true;
  });

  function presentCandidate(raw) {
      var suggested = raw.replace(/@/g, 'Ø').replace(/([xX])[0O](?=\d)/g, '$1Ø');
      confirmCode.value = raw;
      document.getElementById('confirm-error').textContent = '';
      suggestionButton.hidden = window.lastScanWasBarcode || suggested === raw;
      suggestionButton.textContent = 'Dùng gợi ý Ø: ' + suggested;
      suggestionButton.onclick = function () { confirmCode.value = suggested; suggestionButton.hidden = true; confirmCode.focus(); };
      confirmPanel.hidden = false;
      confirmPanel.scrollIntoView({behavior:'smooth',block:'center'});
      confirmCode.focus({preventScroll:true});
  }
  window.addEventListener('barcode-candidate', function (event) {
    result.hidden = true;
    presentCandidate(event.detail.code);
  });
  openButton.addEventListener('click', function () {
    window.lastScanWasBarcode = false;
    var code = expected.value.trim();
    if (!supported || !window.TTVinaScanner) { preflight(); return; }
    result.hidden = true;
    confirmPanel.hidden = true;
    document.getElementById('scanner-title').textContent = 'Quét tem hộp';
    document.getElementById('scanner-description').textContent = 'Chỉ đưa một hộp vào khung. Đặt tem phẳng, đủ sáng và tránh bóng phản chiếu.';
    document.getElementById('scan-use-current').hidden = false;
    waiting.hidden = false;
    waiting.querySelector('strong').textContent = 'Đang chờ hình camera…';
    scanStatus.textContent = 'Đang yêu cầu quyền camera…';
    window.TTVinaScanner.open(function (tool) {
      presentCandidate(tool.tool_code);
      setDeviceState('Camera và OCR hoạt động trên thiết bị này.', 'ready');
    }, code ? [{ tool_code: code }] : []);
  });

  document.getElementById('benchmark-open').addEventListener('click', function () {
    if (!supported || !window.TTVinaScanner || !benchmarkCore) {
      document.getElementById('benchmark-summary').textContent = 'Camera, OCR hoặc bộ ghi benchmark chưa sẵn sàng. Kiểm tra HTTPS và tải lại trang.';
      preflight(); return;
    }
    var draft = benchmarkConfig();
    try {
      benchmarkCore.createRecord({ ...draft, detectedCode: draft.expectedCode.trim(), outcome: 'correct', elapsedMs: 0, frameCount: 0 }, benchmarkRows, new Date());
    } catch (error) {
      document.getElementById('benchmark-summary').textContent = 'Chưa thể bắt đầu: ' + error.message;
      document.getElementById('benchmark-sample-id').focus(); return;
    }
    benchmarkDraft = draft;
    benchmarkStartedAt = null; benchmarkElapsedMs = 0; benchmarkFrameCount = 0; benchmarkCandidate = '';
    document.getElementById('benchmark-outcome-actions').hidden = true;
    document.getElementById('benchmark-start').hidden = true;
    document.getElementById('scan-use-current').hidden = true;
    document.getElementById('scanner-title').textContent = 'Đo OCR · một lượt tối đa 10 giây';
    document.getElementById('scanner-description').textContent = 'Đưa đúng một tem vào khung. Bấm bắt đầu sau khi tem nằm trọn trong khung và máy đã ổn định.';
    waiting.hidden = false;
    waiting.querySelector('strong').textContent = 'Đang khởi tạo camera và OCR…';
    window.TTVinaScanner.open(function () {}, [], { benchmark: true, expectedCode: draft.expectedCode.trim() });
  });

  document.getElementById('benchmark-start').addEventListener('click', function () {
    if (!benchmarkDraft || benchmarkStartedAt !== null) return;
    benchmarkCandidate = ''; benchmarkFrameCount = 0; benchmarkElapsedMs = 0; benchmarkCorrectElapsedMs = null; benchmarkCandidateHistory = [];
    benchmarkStartedAt = performance.now();
    document.getElementById('benchmark-outcome-actions').hidden = false;
    updateBenchmarkOutcomeButtons();
    benchmarkTimeout = window.setTimeout(function () { recordBenchmark('timeout'); }, 10000);
    window.dispatchEvent(new CustomEvent('production-benchmark-start'));
  });

  window.addEventListener('production-scanner-ready', function (event) {
    if (!benchmarkDraft || !event.detail || !event.detail.benchmark) return;
    document.getElementById('benchmark-start').hidden = false;
    document.getElementById('benchmark-start').focus();
  });
  window.addEventListener('production-benchmark-ocr', function (event) {
    if (!benchmarkDraft || benchmarkStartedAt === null) return;
    var detail = event.detail || {};
    benchmarkCandidate = String(detail.raw || '').trim();
    benchmarkElapsedMs = Number(detail.elapsedMs) || 0;
    benchmarkFrameCount = Number(detail.frameCount) || 0;
    if (benchmarkCandidate && (!benchmarkCandidateHistory.length || benchmarkCandidateHistory[benchmarkCandidateHistory.length - 1].code !== benchmarkCandidate)) {
      benchmarkCandidateHistory.push({ code: benchmarkCandidate, elapsedMs: benchmarkElapsedMs, frameCount: benchmarkFrameCount });
    }
    if (benchmarkCandidate === benchmarkDraft.expectedCode.trim() && benchmarkCorrectElapsedMs === null) {
      benchmarkCorrectElapsedMs = benchmarkElapsedMs;
      window.clearTimeout(benchmarkTimeout);
      scanStatus.textContent = 'Mã chuẩn đã hiển thị sau ' + (benchmarkCorrectElapsedMs / 1000).toFixed(2) + ' giây. Đối chiếu độc lập rồi chọn kết quả.';
    }
    updateBenchmarkOutcomeButtons();
  });
  document.querySelectorAll('[data-benchmark-outcome]').forEach(function (button) {
    button.addEventListener('click', function () {
      if (!button.disabled) recordBenchmark(button.getAttribute('data-benchmark-outcome'), document.getElementById('benchmark-candidate-code').value);
    });
  });
  document.getElementById('scanner-dialog').addEventListener('close', function () {
    if (benchmarkStartedAt !== null) recordBenchmark('interrupted');
    benchmarkDraft = null;
    document.getElementById('benchmark-start').hidden = true;
  });
  document.getElementById('benchmark-export').addEventListener('click', function () {
    if (!benchmarkRows.length) return;
    var blob = new Blob([benchmarkCore.toCsv(benchmarkRows)], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'ocr-field-results-' + new Date().toISOString().slice(0, 10) + '.csv';
    link.hidden = true;
    document.body.appendChild(link); link.click(); link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  });
  updateBenchmarkSummary();

  document.getElementById('scan-again').addEventListener('click', function () { confirmPanel.hidden = true; (window.lastScanWasBarcode ? document.getElementById('open-barcode') : openButton).click(); });
  document.getElementById('confirm-scan').addEventListener('click', function () {
    var code = confirmCode.value.trim();
    if (!code) { document.getElementById('confirm-error').textContent = 'Anh nhập mã trước khi xác nhận.'; confirmCode.focus(); return; }
    confirmPanel.hidden = true;
    showResult(true, code);
    result.scrollIntoView({behavior:'smooth',block:'center'});
  });

  video.addEventListener('playing', function () {
    waiting.hidden = true;
  });
  video.addEventListener('error', function () {
    waiting.hidden = false;
    waiting.querySelector('strong').textContent = 'Không hiển thị được hình camera.';
  });
  window.addEventListener('production-scan-error', function (event) {
    setDeviceState(event.detail || 'Không hoàn tất được bước đọc mã.', 'error');
  });

  document.getElementById('scan-close').addEventListener('click', function () {
    waiting.hidden = false;
    waiting.querySelector('strong').textContent = 'Đang chờ hình camera…';
  });

  preflight();
}());
