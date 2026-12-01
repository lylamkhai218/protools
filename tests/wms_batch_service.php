<?php
/**
 * Focused local regression tests for the ignored WMS batch service source.
 * Uses synthetic records and a disposable workspace fixture only.
 */
if (!defined('TTVINA_WMS_TESTING')) define('TTVINA_WMS_TESTING', true);
require_once __DIR__ . '/../public/kho/wms_batch_service.php';

$assertions = 0;
function check_wms_batch($condition, $message) {
    global $assertions;
    $assertions++;
    if (!$condition) {
        fwrite(STDERR, "FAIL: $message\n");
        exit(1);
    }
}

class WmsPartialFailureStream {
    public $context;
    public static $contents = '';
    public static $writeCalls = 0;
    public static $failDuringWrite = false;
    private $position = 0;

    public function stream_open($path, $mode, $options, &$openedPath) {
        $this->position = 0;
        return true;
    }

    public function stream_write($data) {
        self::$writeCalls++;
        if (self::$failDuringWrite && self::$writeCalls >= 2 && self::$writeCalls <= 3) {
            if (self::$writeCalls === 3) self::$failDuringWrite = false;
            return false;
        }
        $length = self::$writeCalls === 1 ? min(4, strlen($data)) : strlen($data);
        $chunk = substr($data, 0, $length);
        self::$contents = substr(self::$contents, 0, $this->position) . $chunk . substr(self::$contents, $this->position + $length);
        $this->position += $length;
        return $length;
    }

    public function stream_truncate($size) {
        self::$contents = substr(self::$contents, 0, $size);
        $this->position = min($this->position, $size);
        return true;
    }

    public function stream_seek($offset, $whence = SEEK_SET) {
        if ($whence === SEEK_SET) $this->position = $offset;
        elseif ($whence === SEEK_CUR) $this->position += $offset;
        elseif ($whence === SEEK_END) $this->position = strlen(self::$contents) + $offset;
        else return false;
        return $this->position >= 0;
    }

    public function stream_tell() { return $this->position; }
    public function stream_eof() { return $this->position >= strlen(self::$contents); }
    public function stream_flush() { return true; }
    public function stream_stat() { return array('size' => strlen(self::$contents)); }
}

$previousGet = $_GET;
$previousSandboxHeader = isset($_SERVER['HTTP_X_WMS_SANDBOX']) ? $_SERVER['HTTP_X_WMS_SANDBOX'] : null;
$previousSandboxEnv = getenv('TTVINA_WMS_SANDBOX');

$_GET = array('sandbox' => '1');
unset($_SERVER['HTTP_X_WMS_SANDBOX']);
putenv('TTVINA_WMS_SANDBOX');

$baseDir = dirname(__DIR__) . '/scratch/wms-batch-test-' . bin2hex(random_bytes(6));
$dataDir = $baseDir . '/data';
$seedFaultBase = $baseDir . '/seed-fault-fixture';
$seedFaultDataDir = $seedFaultBase . '/data';
mkdir($dataDir, 0777, true);

try {
    $paths = wms_resolve_data_paths($baseDir);
    check_wms_batch($paths['is_sandbox'] === true, 'sandbox query selects isolated mode');
    check_wms_batch($paths['data_file'] === $dataDir . '/wms_sandbox.json', 'sandbox writes resolve to wms_sandbox.json');
    check_wms_batch($paths['prod_seed_file'] === $dataDir . '/wms_500kg.json', 'production data is exposed only as the read-only seed path');

    $lockedReadFile = $dataDir . '/locked-read.json';
    $lockedReadContents = '{"items":[{"id":"LOCK-READ-FIXTURE"}]}';
    file_put_contents($lockedReadFile, $lockedReadContents);
    check_wms_batch(wms_read_locked_contents($lockedReadFile) === $lockedReadContents, 'shared-lock snapshot reader returns the complete file contents');
    check_wms_batch(wms_read_locked_contents($dataDir . '/missing-read.json') === false, 'shared-lock snapshot reader fails closed when the file is missing');

    $source = array(
        'items' => array(array(
            'id' => 'LINE-1',
            'estimated_cost_vnd' => 120000,
            'customs_taxable_unit_vnd' => 110000,
            'accounting_allocated_total_vnd' => 100000,
            'accounting_unit_cost_exact' => 50000,
            'sapo_unit_cost_rounded' => 50000,
            'rounding_diff_vnd' => 0
        ))
    );
    $warehouseView = wms_filter_db_for_user($source, array('role' => 'WAREHOUSE'));
    check_wms_batch(isset($warehouseView['items'][0]['estimated_cost_vnd']), 'warehouse retains the estimate');
    foreach (array('customs_taxable_unit_vnd', 'accounting_allocated_total_vnd', 'accounting_unit_cost_exact', 'sapo_unit_cost_rounded', 'rounding_diff_vnd') as $costField) {
        check_wms_batch(!array_key_exists($costField, $warehouseView['items'][0]), 'warehouse response hides ' . $costField);
    }
    $accountantView = wms_filter_db_for_user($source, array('role' => 'ACCOUNTANT'));
    check_wms_batch(isset($accountantView['items'][0]['customs_taxable_unit_vnd']), 'accountant retains customs taxable value');
    check_wms_batch(isset($accountantView['items'][0]['accounting_allocated_total_vnd']), 'accountant retains approved cost data');

    $db = array(
        'batches' => array(array('id' => 'BATCH-1', 'lifecycle_status' => 'IN_INSPECTION')),
        'items' => array(array(
            'id' => 'LINE-1',
            'batch_id' => 'BATCH-1',
            'checked' => true,
            'qty_invoice' => 2,
            'qty_actual' => 2,
            'qty_shortage' => 0,
            'qty_overage' => 0,
            'cost_status' => 'ESTIMATED',
            'handover_status' => 'PENDING_ACCOUNTING'
        ))
    );
    $batch = wms_recompute_batch_lifecycle($db, 'BATCH-1');
    check_wms_batch($batch['lifecycle_status'] === 'IN_INSPECTION', 'checked rows remain in inspection until handover verification');
    check_wms_batch($batch['status'] === 'IN_PROGRESS', 'checked rows are not marked completed before handover verification');

    $db['items'][0]['qty_shortage'] = 1;
    $batch = wms_recompute_batch_lifecycle($db, 'BATCH-1');
    check_wms_batch($batch['lifecycle_status'] === 'PENDING_DISCREPANCY', 'an unresolved shortage blocks lifecycle advancement');
    $db['items'][0]['qty_shortage'] = 0;

    $db['items'][0]['handover_status'] = 'INSPECTED_VERIFIED';
    $batch = wms_recompute_batch_lifecycle($db, 'BATCH-1');
    check_wms_batch($batch['lifecycle_status'] === 'INSPECTED_VERIFIED', 'verified rows advance the batch to handover-ready');

    $db['items'][0]['sapo_import_result'] = array('pon_code' => 'LOCAL-PON');
    $batch = wms_recompute_batch_lifecycle($db, 'BATCH-1');
    check_wms_batch($batch['lifecycle_status'] === 'HANDED_OVER_SAPO', 'recorded Sapo imports advance the batch to handed over');

    check_wms_batch(wms_csv_safe_cell('=1+1') === "'=1+1", 'CSV formula prefixes are neutralized');
    check_wms_batch(wms_csv_safe_cell('normal SKU') === 'normal SKU', 'ordinary CSV text is preserved');

    $parsed = wms_parse_flexible_raw_text("Kiện\tSTT\tSKU\tSố lượng\tĐVT\nKiện 2\t07\tSKU-LOCAL-01\t2\tCái");
    check_wms_batch(count($parsed) === 1, 'header-based batch import parses one line');
    check_wms_batch($parsed[0]['pkg_id'] === 2 && $parsed[0]['stt'] === 7, 'package and line identifiers are parsed');
    check_wms_batch($parsed[0]['sku'] === 'SKU-LOCAL-01' && $parsed[0]['qty_invoice'] === 2.0, 'SKU and quantity are parsed');

    $idempPaths = array('idemp_file' => $dataDir . '/idempotency.json');
    $idemp = wms_check_idempotency($idempPaths, 'create_batch', 'LOCAL-KEY-1', array('batch' => 'BATCH-1'));
    check_wms_batch(is_array($idemp) && isset($idemp['hash']), 'first idempotent request returns a hash');
    wms_save_idempotency($idempPaths, $idemp, array('ok' => true, 'batch_id' => 'BATCH-1'));
    $idempStore = json_decode(file_get_contents($idempPaths['idemp_file']), true);
    check_wms_batch(isset($idempStore['create_batch:LOCAL-KEY-1']['response']['ok']), 'idempotent response is persisted for replay');

    $auditPaths = array('audit_file' => $dataDir . '/audit.jsonl');
    wms_append_audit_log($auditPaths, array('id' => 'LOCAL', 'name' => 'Local test', 'role' => 'ADMIN'), 'test-one', 'BATCH-1', 'LINE-1', array());
    wms_append_audit_log($auditPaths, array('id' => 'LOCAL', 'name' => 'Local test', 'role' => 'ADMIN'), 'test-two', 'BATCH-1', 'LINE-1', array());
    check_wms_batch(count(file($auditPaths['audit_file'])) === 2, 'audit entries append without overwriting');

    $commitDataFile = $dataDir . '/commit-data.json';
    $commitAuditFile = $dataDir . '/commit-audit.jsonl';
    $commitIdempFile = $dataDir . '/commit-idempotency.json';
    $commitPaths = array('audit_file' => $commitAuditFile, 'idemp_file' => $commitIdempFile);
    file_put_contents($commitDataFile, $previousJson = '{"state":"previous"}');
    $commitNewJson = '{"state":"committed"}';
    $commitUser = array('id' => 'LOCAL', 'name' => 'Local test', 'role' => 'ADMIN');
    $commitAuditMeta = array('user' => $commitUser, 'action' => 'TEST_COMMIT', 'batch_id' => 'BATCH-TXN', 'source_line_id' => 'LINE-TXN', 'changes' => array('state' => 'committed'), 'note' => 'synthetic');
    $commitIdempMeta = array('key' => 'create_batch:TXN-1', 'hash' => 'hash-1');
    $commitResponse = array('ok' => true, 'batch_id' => 'BATCH-TXN');
    $commitHandle = fopen($commitDataFile, 'r+');
    check_wms_batch(wms_write_locked_json($commitHandle, $commitNewJson, $previousJson), 'transaction fixture writes the primary JSON before finalization');
    $commitResult = wms_commit_mutation_sidecars($commitHandle, $commitNewJson, $previousJson, $commitPaths, $commitAuditMeta, $commitIdempMeta, $commitResponse);
    check_wms_batch($commitResult['ok'] === true, 'mutation finalizer commits audit and idempotency sidecars');
    check_wms_batch(file_get_contents($commitDataFile) === $commitNewJson && count(file($commitAuditFile)) === 1, 'successful finalization preserves primary and audit changes');
    $commitIdempStore = json_decode(file_get_contents($commitIdempFile), true);
    check_wms_batch(isset($commitIdempStore['create_batch:TXN-1']['response']['batch_id']), 'successful finalization persists the idempotency response');
    fclose($commitHandle);

    $auditFailData = $dataDir . '/audit-fail-data.json';
    file_put_contents($auditFailData, $previousJson);
    $auditFailHandle = fopen($auditFailData, 'r+');
    wms_write_locked_json($auditFailHandle, $commitNewJson, $previousJson);
    $auditFailPaths = array('audit_file' => $dataDir . '/missing/audit.jsonl', 'idemp_file' => $commitIdempFile);
    $auditFailResult = wms_commit_mutation_sidecars($auditFailHandle, $commitNewJson, $previousJson, $auditFailPaths, $commitAuditMeta);
    check_wms_batch($auditFailResult['ok'] === false && $auditFailResult['rollback_ok'] === true, 'audit persistence failure rolls back the primary JSON');
    check_wms_batch(file_get_contents($auditFailData) === $previousJson, 'audit failure leaves the old primary JSON snapshot');
    fclose($auditFailHandle);

    $idempFailData = $dataDir . '/idempotency-fail-data.json';
    $idempFailAudit = $dataDir . '/idempotency-fail-audit.jsonl';
    file_put_contents($idempFailData, $previousJson);
    $idempFailHandle = fopen($idempFailData, 'r+');
    wms_write_locked_json($idempFailHandle, $commitNewJson, $previousJson);
    $idempFailPaths = array('audit_file' => $idempFailAudit, 'idemp_file' => $dataDir . '/missing/idempotency.json');
    $idempFailResult = wms_commit_mutation_sidecars($idempFailHandle, $commitNewJson, $previousJson, $idempFailPaths, $commitAuditMeta, $commitIdempMeta, $commitResponse);
    check_wms_batch($idempFailResult['ok'] === false && $idempFailResult['rollback_ok'] === true, 'idempotency persistence failure rolls back audit and primary JSON');
    check_wms_batch(file_get_contents($idempFailData) === $previousJson && filesize($idempFailAudit) === 0, 'idempotency failure leaves neither the primary update nor its audit row');
    fclose($idempFailHandle);

    $transactionPaths = wms_resolve_data_paths($baseDir);
    $crashPreviousJson = '{"state":"before-crash"}';
    $crashNewJson = '{"state":"uncommitted-after-crash"}';
    $oldAudit = json_encode(array('action' => 'before-crash'), JSON_UNESCAPED_UNICODE) . "\n";
    $oldIdempotency = json_encode(array('create_batch:OLD' => array('payload_hash' => 'old-hash', 'saved_at' => 'fixture', 'response' => array('ok' => true))));
    file_put_contents($transactionPaths['data_file'], $crashPreviousJson);
    file_put_contents($transactionPaths['backup_file'], $crashPreviousJson);
    file_put_contents($transactionPaths['audit_file'], $oldAudit);
    file_put_contents($transactionPaths['idemp_file'], $oldIdempotency);
    $crashMeta = array('key' => 'create_batch:CRASH-1', 'hash' => 'crash-hash');
    check_wms_batch(wms_prepare_mutation_journal($transactionPaths, $crashPreviousJson, $crashMeta), 'transaction journal is prepared before mutation');
    $crashHandle = fopen($transactionPaths['data_file'], 'r+');
    flock($crashHandle, LOCK_EX);
    check_wms_batch(wms_write_locked_json($crashHandle, $crashNewJson, $crashPreviousJson), 'crash fixture writes the primary snapshot');
    $crashAudit = wms_append_audit_log($transactionPaths, $commitUser, 'CRASH_FIXTURE', 'BATCH-CRASH', 'LINE-CRASH', array('state' => 'changed'));
    check_wms_batch(!empty($crashAudit['ok']), 'crash fixture appends its audit row');
    check_wms_batch(wms_save_idempotency($transactionPaths, $crashMeta, array('ok' => true, 'batch_id' => 'BATCH-CRASH')), 'crash fixture writes its idempotency result');
    flock($crashHandle, LOCK_UN);
    fclose($crashHandle);
    file_put_contents($transactionPaths['data_file'], '{partial-json');
    check_wms_batch(wms_recover_pending_mutation($transactionPaths), 'startup recovery restores an interrupted multi-file transaction');
    check_wms_batch(file_get_contents($transactionPaths['data_file']) === $crashPreviousJson, 'startup recovery restores the primary JSON backup');
    check_wms_batch(file_get_contents($transactionPaths['audit_file']) === $oldAudit, 'startup recovery truncates the uncommitted audit append');
    check_wms_batch(file_get_contents($transactionPaths['idemp_file']) === $oldIdempotency, 'startup recovery restores the prior idempotency store');
    check_wms_batch(!file_exists($transactionPaths['transaction_file']), 'startup recovery clears the journal after restoring all files');

    $corruptPreviousJson = '{"state":"before-corrupt-journal"}';
    $corruptNewJson = '{"state":"after-corrupt-journal"}';
    $corruptAuditPrevious = json_encode(array('action' => 'before-corrupt-journal'), JSON_UNESCAPED_UNICODE) . "\n";
    $corruptIdempPrevious = json_encode(array('create_batch:OLD' => array('payload_hash' => 'old-hash', 'saved_at' => 'fixture', 'response' => array('ok' => true))));
    file_put_contents($transactionPaths['data_file'], $corruptPreviousJson);
    file_put_contents($transactionPaths['backup_file'], $corruptPreviousJson);
    file_put_contents($transactionPaths['audit_file'], $corruptAuditPrevious);
    file_put_contents($transactionPaths['idemp_file'], $corruptIdempPrevious);
    $corruptMeta = array('key' => 'create_batch:CORRUPT-1', 'hash' => 'corrupt-hash');
    check_wms_batch(wms_prepare_mutation_journal($transactionPaths, $corruptPreviousJson, $corruptMeta), 'corrupt-journal fixture prepares a valid transaction journal');
    $corruptHandle = fopen($transactionPaths['data_file'], 'r+');
    flock($corruptHandle, LOCK_EX);
    check_wms_batch(wms_write_locked_json($corruptHandle, $corruptNewJson, $corruptPreviousJson), 'corrupt-journal fixture writes the new primary snapshot');
    $corruptAudit = wms_append_audit_log($transactionPaths, $commitUser, 'CORRUPT_FIXTURE', 'BATCH-CORRUPT', 'LINE-CORRUPT', array('state' => 'changed'));
    check_wms_batch(!empty($corruptAudit['ok']), 'corrupt-journal fixture appends the new audit row');
    $corruptResponse = array('ok' => true, 'batch_id' => 'BATCH-CORRUPT');
    check_wms_batch(wms_save_idempotency($transactionPaths, $corruptMeta, $corruptResponse), 'corrupt-journal fixture writes the new idempotency result');
    flock($corruptHandle, LOCK_UN);
    fclose($corruptHandle);
    $unrecoveredData = file_get_contents($transactionPaths['data_file']);
    $unrecoveredAudit = file_get_contents($transactionPaths['audit_file']);
    $unrecoveredIdemp = file_get_contents($transactionPaths['idemp_file']);
    $corruptJournal = json_decode(file_get_contents($transactionPaths['transaction_file']), true);
    check_wms_batch(wms_validate_mutation_journal($corruptJournal, $transactionPaths), 'journal validator accepts a complete well-formed journal');
    $badIdempJournal = $corruptJournal;
    $badIdempJournal['idemp_previous_contents'] = '{invalid-json';
    check_wms_batch(!wms_validate_mutation_journal($badIdempJournal, $transactionPaths), 'journal validator rejects malformed prior idempotency contents');
    $badTypeJournal = $corruptJournal;
    $badTypeJournal['audit_existed'] = 'true';
    check_wms_batch(!wms_validate_mutation_journal($badTypeJournal, $transactionPaths), 'journal validator rejects sidecar flags with the wrong type');
    $inconsistentJournal = $corruptJournal;
    $inconsistentJournal['audit_existed'] = false;
    $inconsistentJournal['audit_previous_length'] = 1;
    check_wms_batch(!wms_validate_mutation_journal($inconsistentJournal, $transactionPaths), 'journal validator rejects inconsistent audit metadata');
    $badHashJournal = $corruptJournal;
    $badHashJournal['backup_sha256'] = 'not-a-sha256';
    check_wms_batch(!wms_validate_mutation_journal($badHashJournal, $transactionPaths), 'journal validator rejects malformed backup hashes');
    unset($corruptJournal['audit_existed']);
    file_put_contents($transactionPaths['transaction_file'], json_encode($corruptJournal));
    check_wms_batch(!wms_recover_pending_mutation($transactionPaths), 'recovery rejects a journal with missing sidecar metadata');
    check_wms_batch(file_get_contents($transactionPaths['data_file']) === $unrecoveredData, 'invalid journal rejection does not overwrite primary data');
    check_wms_batch(file_get_contents($transactionPaths['audit_file']) === $unrecoveredAudit, 'invalid journal rejection does not delete or truncate audit data');
    check_wms_batch(file_get_contents($transactionPaths['idemp_file']) === $unrecoveredIdemp, 'invalid journal rejection does not overwrite idempotency data');
    check_wms_batch(file_exists($transactionPaths['transaction_file']), 'invalid journal remains for operator inspection');
    @unlink($transactionPaths['transaction_file']);

    $writeFile = $dataDir . '/write-test.json';
    $previousJson = '{"state":"previous"}';
    $newJson = '{"state":"updated"}';
    file_put_contents($writeFile, $previousJson);
    $writeHandle = fopen($writeFile, 'r+');
    check_wms_batch(wms_write_locked_json($writeHandle, $newJson, $previousJson), 'locked JSON writer accepts a complete valid snapshot');
    check_wms_batch(file_get_contents($writeFile) === $newJson, 'locked JSON writer persists the full new snapshot');
    fclose($writeHandle);

    $readOnlyHandle = fopen($writeFile, 'r');
    check_wms_batch(!wms_write_locked_json($readOnlyHandle, $previousJson, $newJson), 'locked JSON writer fails when the stream cannot be truncated');
    check_wms_batch(file_get_contents($writeFile) === $newJson, 'failed locked JSON write leaves the existing snapshot intact');
    fclose($readOnlyHandle);

    $writeHandle = fopen($writeFile, 'r+');
    check_wms_batch(!wms_write_locked_json($writeHandle, '{invalid', $newJson), 'locked JSON writer rejects invalid new JSON before mutation');
    check_wms_batch(file_get_contents($writeFile) === $newJson, 'invalid JSON rejection leaves the existing snapshot intact');
    fclose($writeHandle);

    check_wms_batch(stream_wrapper_register('wmspartial', 'WmsPartialFailureStream'), 'partial-write fixture stream registers');
    WmsPartialFailureStream::$contents = $newJson;
    WmsPartialFailureStream::$writeCalls = 0;
    WmsPartialFailureStream::$failDuringWrite = true;
    $partialHandle = fopen('wmspartial://fixture', 'r+');
    $partialWriteResult = wms_write_locked_json($partialHandle, $previousJson, $newJson);
    check_wms_batch(!$partialWriteResult, 'locked JSON writer reports a partial write failure (calls=' . WmsPartialFailureStream::$writeCalls . ', injected=' . (WmsPartialFailureStream::$failDuringWrite ? 'pending' : 'used') . ')');
    check_wms_batch(WmsPartialFailureStream::$contents === $newJson, 'locked JSON writer restores the previous snapshot after a partial write');
    fclose($partialHandle);
    stream_wrapper_unregister('wmspartial');

    $atomicFaultPath = $dataDir . '/atomic-fault.json';
    $atomicPrevious = '{"batches":[],"items":[{"id":"ATOMIC-OLD"}]}';
    $atomicReplacement = '{"batches":[],"items":[{"id":"ATOMIC-NEW"}]}';
    file_put_contents($atomicFaultPath, $atomicPrevious);
    $partialWriteCalls = 0;
    $partialWriteBytes = 0;
    $partialTempWrite = array('write' => function($fp, $contents) use (&$partialWriteCalls, &$partialWriteBytes) {
        $partialWriteCalls++;
        $partialWriteBytes = @fwrite($fp, substr($contents, 0, max(1, (int)(strlen($contents) / 2))));
        return false;
    });
    check_wms_batch(!wms_atomic_store_valid_json_snapshot($atomicFaultPath, $atomicReplacement, true, $partialTempWrite), 'atomic snapshot store rejects an injected partial temporary-file write');
    check_wms_batch($partialWriteCalls === 1 && $partialWriteBytes > 0 && $partialWriteBytes < strlen($atomicReplacement), 'partial-write callback ran and wrote a strict prefix of the requested JSON');
    check_wms_batch(file_get_contents($atomicFaultPath) === $atomicPrevious && count(glob($atomicFaultPath . '.tmp-*')) === 0, 'partial temporary-file failure preserves the canonical snapshot and removes temp files');

    $flushCalls = 0;
    $flushFailure = array('flush' => function($fp) use (&$flushCalls) { $flushCalls++; return false; });
    check_wms_batch(!wms_atomic_store_valid_json_snapshot($atomicFaultPath, $atomicReplacement, true, $flushFailure), 'atomic snapshot store rejects an injected flush failure');
    check_wms_batch($flushCalls === 1, 'flush-failure callback ran exactly once');
    check_wms_batch(file_get_contents($atomicFaultPath) === $atomicPrevious && count(glob($atomicFaultPath . '.tmp-*')) === 0, 'flush failure preserves the canonical snapshot and removes temp files');

    $renameFailureCalls = 0;
    $renameFailure = array('rename' => function($from, $to) use (&$renameFailureCalls) { $renameFailureCalls++; return false; });
    check_wms_batch(!wms_atomic_store_valid_json_snapshot($atomicFaultPath, $atomicReplacement, true, $renameFailure), 'atomic snapshot store rejects an injected rename failure');
    check_wms_batch($renameFailureCalls === 1, 'rename-failure callback ran exactly once');
    check_wms_batch(file_get_contents($atomicFaultPath) === $atomicPrevious && count(glob($atomicFaultPath . '.tmp-*')) === 0 && count(glob($atomicFaultPath . '.old-*')) === 0, 'rename failure keeps the canonical snapshot and leaves no temp or old files');
    check_wms_batch(wms_atomic_store_valid_json_snapshot($atomicFaultPath, $atomicReplacement), 'local runtime atomically replaces an existing canonical snapshot');
    check_wms_batch(file_get_contents($atomicFaultPath) === $atomicReplacement, 'successful replacement publishes the complete new snapshot');

    mkdir($seedFaultDataDir, 0777, true);
    $seedFaultPaths = wms_resolve_data_paths($seedFaultBase);
    $seedFaultContents = '{"batches":[],"items":[{"id":"SEED-ATOMIC-FAULT"}]}';
    file_put_contents($seedFaultPaths['prod_seed_file'], $seedFaultContents);
    $seedFaultError = '';
    check_wms_batch(!wms_seed_sandbox_if_missing($seedFaultPaths, $seedFaultError, $partialTempWrite), 'first-run seed fails on an injected partial backup temp write');
    check_wms_batch($partialWriteCalls === 2 && !file_exists($seedFaultPaths['data_file']) && !file_exists($seedFaultPaths['backup_file']), 'first-run partial-write callback ran and left neither sandbox snapshot');
    check_wms_batch(file_get_contents($seedFaultPaths['prod_seed_file']) === $seedFaultContents && count(glob($seedFaultDataDir . '/*.tmp-*')) === 0, 'first-run partial-write failure preserves the source seed and cleans temporary files');
    check_wms_batch(!wms_seed_sandbox_if_missing($seedFaultPaths, $seedFaultError, $flushFailure), 'first-run seed fails on an injected backup flush failure');
    check_wms_batch($flushCalls === 2 && !file_exists($seedFaultPaths['data_file']) && !file_exists($seedFaultPaths['backup_file']), 'first-run flush callback ran and left neither sandbox snapshot');
    check_wms_batch(file_get_contents($seedFaultPaths['prod_seed_file']) === $seedFaultContents && count(glob($seedFaultDataDir . '/*.tmp-*')) === 0, 'first-run flush failure preserves the source seed and cleans temporary files');
    $renameCalls = 0;
    $firstSeedRenameSucceeded = false;
    $secondRenameFailure = array('rename' => function($from, $to) use (&$renameCalls, &$firstSeedRenameSucceeded) {
        $renameCalls++;
        if ($renameCalls === 2) return false;
        $firstSeedRenameSucceeded = @rename($from, $to);
        return $firstSeedRenameSucceeded;
    });
    check_wms_batch(!wms_seed_sandbox_if_missing($seedFaultPaths, $seedFaultError, $secondRenameFailure), 'first-run sandbox seed fails when publishing the primary snapshot fails after backup creation');
    check_wms_batch($renameCalls === 2 && $firstSeedRenameSucceeded, 'seed fault injection published the backup before failing the primary rename');
    check_wms_batch(!file_exists($seedFaultPaths['data_file']) && !file_exists($seedFaultPaths['backup_file']), 'failed first-run seed removes the partial backup and leaves no primary snapshot');
    check_wms_batch(file_get_contents($seedFaultPaths['prod_seed_file']) === $seedFaultContents && count(glob($seedFaultDataDir . '/*.tmp-*')) === 0, 'failed first-run seed preserves its source seed and removes temporary files');

    $resetFaultSeed = '{"batches":[],"items":[{"id":"RESET-SEED"}]}';
    $resetFaultPrevious = '{"batches":[],"items":[{"id":"RESET-PREVIOUS"}]}';
    $resetFaultBackup = '{"batches":[],"items":[{"id":"RESET-BACKUP-OLD"}]}';
    $resetFaultAudit = "{\"action\":\"BEFORE_RESET\"}\n";
    $resetFaultIdemp = '{"create_batch:OLD":{"payload_hash":"old","response":{"ok":true}}}';
    file_put_contents($transactionPaths['prod_seed_file'], $resetFaultSeed);
    file_put_contents($transactionPaths['data_file'], $resetFaultPrevious);
    file_put_contents($transactionPaths['backup_file'], $resetFaultBackup);
    file_put_contents($transactionPaths['audit_file'], $resetFaultAudit);
    file_put_contents($transactionPaths['idemp_file'], $resetFaultIdemp);
    $resetFaultError = '';
    $resetRenameCalls = 0;
    $resetRenameFailure = array('rename' => function($from, $to) use (&$resetRenameCalls) { $resetRenameCalls++; return false; });
    check_wms_batch(!wms_reset_sandbox($transactionPaths, $commitUser, $resetFaultError, $resetRenameFailure), 'sandbox reset fails when its pre-reset backup cannot be atomically replaced');
    check_wms_batch($resetRenameCalls === 1, 'reset backup rename-failure callback ran exactly once');
    check_wms_batch(file_get_contents($transactionPaths['data_file']) === $resetFaultPrevious && file_get_contents($transactionPaths['backup_file']) === $resetFaultBackup, 'reset backup rename failure preserves both canonical primary and backup');
    check_wms_batch(file_get_contents($transactionPaths['audit_file']) === $resetFaultAudit && file_get_contents($transactionPaths['idemp_file']) === $resetFaultIdemp && !file_exists($transactionPaths['transaction_file']), 'reset backup rename failure leaves sidecars unchanged and creates no journal');
    check_wms_batch(file_get_contents($transactionPaths['prod_seed_file']) === $resetFaultSeed && count(glob($transactionPaths['backup_file'] . '.tmp-*')) === 0, 'reset backup rename failure preserves the read-only seed and removes temp files');
} finally {
    foreach (glob($dataDir . '/*') as $file) {
        if (is_file($file)) unlink($file);
    }
    if (is_dir($dataDir)) rmdir($dataDir);
    foreach (glob($seedFaultDataDir . '/*') as $file) {
        if (is_file($file)) unlink($file);
    }
    $seedLock = $seedFaultDataDir . '/.wms_sandbox_seed.lock';
    if (file_exists($seedLock)) unlink($seedLock);
    if (is_dir($seedFaultDataDir)) rmdir($seedFaultDataDir);
    if (is_dir($seedFaultBase)) rmdir($seedFaultBase);
    if (is_dir($baseDir)) rmdir($baseDir);
    $_GET = $previousGet;
    if ($previousSandboxHeader === null) unset($_SERVER['HTTP_X_WMS_SANDBOX']);
    else $_SERVER['HTTP_X_WMS_SANDBOX'] = $previousSandboxHeader;
    putenv($previousSandboxEnv === false ? 'TTVINA_WMS_SANDBOX' : 'TTVINA_WMS_SANDBOX=' . $previousSandboxEnv);
}

echo "PASS $assertions WMS batch service assertions (synthetic local fixture)\n";
