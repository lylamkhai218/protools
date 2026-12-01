(function (root) {
  'use strict';

  var outcomes = ['correct', 'wrong_valid', 'wrong_unverified', 'unreadable', 'timeout', 'interrupted'];
  function clean(value, label, maxLength) {
    var text = String(value == null ? '' : value).trim();
    if (!text) throw new Error(label + ' is required');
    if (text.length > maxLength) throw new Error(label + ' is too long');
    return text;
  }
  function nextAttemptNumber(rows, sampleId) {
    return rows.filter(function (row) { return row.sample_id === sampleId; }).length + 1;
  }
  function createRecord(input, rows, now) {
    input = input || {};
    rows = Array.isArray(rows) ? rows : [];
    var sampleId = clean(input.sampleId, 'Sample ID', 80);
    var expectedCode = clean(input.expectedCode, 'Expected code', 50);
    var detectedCode = String(input.detectedCode == null ? '' : input.detectedCode).trim().slice(0, 300);
    var lighting = input.lighting;
    var orientation = input.orientation;
    var outcome = input.outcome;
    var elapsedMs = Number(input.elapsedMs);
    var frameCount = Number(input.frameCount);
    var verifiedBy = clean(input.verifiedBy, 'Verified by', 160);
    var attemptNo = nextAttemptNumber(rows, sampleId);
    rows.forEach(function (row) {
      if (row.sample_id === sampleId && row.ground_truth !== expectedCode) throw new Error('Sample ID cannot be reused with a different expected code');
    });

    if (lighting !== 'normal' && lighting !== 'night') throw new Error('Lighting must be normal or night');
    if (orientation !== 'horizontal' && orientation !== 'vertical') throw new Error('Orientation must be horizontal or vertical');
    if (verifiedBy.split(';').map(function (name) { return name.trim(); }).filter(Boolean).length < 2) throw new Error('Two independent verifiers are required, separated by a semicolon');
    if (outcomes.indexOf(outcome) < 0) throw new Error('Outcome is invalid');
    if (!Number.isInteger(elapsedMs) || elapsedMs < 0 || elapsedMs > 10000) throw new Error('Elapsed time must be between 0 and 10 seconds');
    if (!Number.isInteger(frameCount) || frameCount < 0 || frameCount > 10000) throw new Error('Frame count is invalid');
    if (outcome === 'correct' && detectedCode !== expectedCode) throw new Error('Correct outcome requires an exact match');
    if ((outcome === 'wrong_valid' || outcome === 'wrong_unverified') && (!detectedCode || detectedCode === expectedCode)) throw new Error('Wrong outcome requires a non-matching detected code');
    if (outcome === 'unreadable' && detectedCode) throw new Error('Unreadable outcome cannot include a detected code');
    if (outcome === 'timeout' && elapsedMs !== 10000) throw new Error('Timeout is only valid at 10 seconds');
    if (outcome === 'interrupted' && elapsedMs >= 10000) throw new Error('Interrupted outcome must end before the 10-second cutoff');
    if (outcome === 'correct' && elapsedMs > 10000) throw new Error('Correct outcome must be within the 10-second cutoff');
    return {
      sample_id: sampleId,
      ground_truth: expectedCode,
      device: clean(input.device, 'Device', 160),
      browser: clean(input.browser, 'Browser', 120),
      lighting: lighting,
      orientation: orientation,
      read_identity: detectedCode,
      elapsed_ms: elapsedMs,
      retries: attemptNo - 1,
      outcome: outcome,
      verified_by: verifiedBy,
      frame_count: frameCount,
      ocr_history: JSON.stringify(Array.isArray(input.ocrHistory) ? input.ocrHistory.slice(0, 100) : []),
      recorded_at: (now instanceof Date ? now : new Date()).toISOString()
    };
  }
  function summarize(rows) {
    rows = Array.isArray(rows) ? rows : [];
    var total = rows.length;
    var correctWithin3Seconds = rows.filter(function (row) { return row.outcome === 'correct' && row.elapsed_ms <= 3000; }).length;
    var wrongValidCount = rows.filter(function (row) { return row.outcome === 'wrong_valid'; }).length;
    var timeoutCount = rows.filter(function (row) { return row.outcome === 'timeout'; }).length;
    var interruptedCount = rows.filter(function (row) { return row.outcome === 'interrupted'; }).length;
    var retryCount = rows.filter(function (row) { return row.retries > 0; }).length;
    var uniqueSampleCount = rows.reduce(function (ids, row) { ids[row.sample_id] = true; return ids; }, Object.create(null));
    var uniqueSamples = Object.keys(uniqueSampleCount).length;
    var percent = total ? Math.round(correctWithin3Seconds * 10000 / total) / 100 : 0;
    var complete = total >= 300;
    return {
      total: total,
      uniqueSamples: uniqueSamples,
      correctWithin3Seconds: correctWithin3Seconds,
      correctWithin3SecondsPercent: percent,
      wrongValidCount: wrongValidCount,
      timeoutCount: timeoutCount,
      interruptedCount: interruptedCount,
      retryCount: retryCount,
      complete: complete && uniqueSamples >= 30,
      passed: complete && uniqueSamples >= 30 && percent >= 95 && wrongValidCount === 0
    };
  }
  function csvCell(value) {
    var text = String(value == null ? '' : value).replace(/[\r\n]+/g, ' ');
    if (/^\s*[=+@-]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  }
  function toCsv(rows) {
    var fields = ['sample_id', 'ground_truth', 'device', 'browser', 'lighting', 'orientation', 'read_identity', 'elapsed_ms', 'retries', 'outcome', 'verified_by', 'frame_count', 'recorded_at', 'ocr_history'];
    var lines = [fields.map(csvCell).join(',')];
    (Array.isArray(rows) ? rows : []).forEach(function (row) {
      lines.push(fields.map(function (field) { return csvCell(row[field]); }).join(','));
    });
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  root.TTVinaScanBenchmark = {
    createRecord: createRecord,
    nextAttemptNumber: nextAttemptNumber,
    summarize: summarize,
    toCsv: toCsv
  };
}(window));
