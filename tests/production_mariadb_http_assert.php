<?php
// CLI-only D005 verifier/mutator for one disposable MariaDB QA schema.
if (PHP_SAPI!=='cli'||getenv('TTVINA_MARIADB_TEST_ALLOW_HTTP_HELPER')!=='1') throw new RuntimeException('Explicit CLI QA helper opt-in is required');
$op=isset($argv[1])?(string)$argv[1]:'';
if(!in_array($op,array('expire','delete','consume','scan','checkout','race-checkout','browser-pending','browser-final','grants'),true))throw new RuntimeException('Unsupported QA helper operation');
$keys=array('TTVINA_MARIADB_TEST_PORT','TTVINA_MARIADB_TEST_DATABASE','TTVINA_MARIADB_TEST_USER','TTVINA_MARIADB_TEST_PASSWORD','TTVINA_MARIADB_TEST_DATADIR');
$cfg=array();foreach($keys as$key){$value=getenv($key);if($value===false||$value==='')throw new RuntimeException('Missing isolated MariaDB setting: '.$key);$cfg[$key]=$value;}
if(!preg_match('/^\d{1,5}$/D',$cfg['TTVINA_MARIADB_TEST_PORT'])||(int)$cfg['TTVINA_MARIADB_TEST_PORT']<1024||(int)$cfg['TTVINA_MARIADB_TEST_PORT']>65535||!preg_match('/^protools_qa_[a-z0-9_]+$/D',$cfg['TTVINA_MARIADB_TEST_DATABASE']))throw new RuntimeException('Invalid QA database identity settings');
$root=realpath(dirname(__DIR__));$scratch=realpath($root.'/scratch');$expected=realpath($cfg['TTVINA_MARIADB_TEST_DATADIR']);
if(!$scratch||!$expected||dirname(dirname($expected))!==$scratch||basename($expected)!=='data'||!preg_match('/^mariadb-qa-[a-f0-9]{12}$/D',basename(dirname($expected))))throw new RuntimeException('QA datadir must be a unique scratch/mariadb-qa-*/data path');
$pdo=new PDO('mysql:host=127.0.0.1;port='.(int)$cfg['TTVINA_MARIADB_TEST_PORT'].';dbname='.$cfg['TTVINA_MARIADB_TEST_DATABASE'].';charset=utf8mb4',$cfg['TTVINA_MARIADB_TEST_USER'],$cfg['TTVINA_MARIADB_TEST_PASSWORD'],array(PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,PDO::ATTR_EMULATE_PREPARES=>false,PDO::ATTR_TIMEOUT=>1));
$identity=$pdo->query('SELECT @@datadir AS datadir, @@port AS port, @@bind_address AS bind_address, DATABASE() AS db_name, CURRENT_USER() AS current_account')->fetch(PDO::FETCH_ASSOC);
$actual=realpath(rtrim($identity['datadir'],'\\/'));
if(!$identity||$actual!==$expected||(int)$identity['port']!==(int)$cfg['TTVINA_MARIADB_TEST_PORT']||$identity['bind_address']!=='127.0.0.1'||$identity['db_name']!==$cfg['TTVINA_MARIADB_TEST_DATABASE'])throw new RuntimeException('QA database identity mismatch; refusing helper operation');
if($op==='grants'){$grants=$pdo->query('SHOW GRANTS')->fetchAll(PDO::FETCH_COLUMN);echo json_encode(array('ok'=>true,'current_user'=>$identity['current_account'],'grants'=>$grants)).PHP_EOL;exit;}
$hash=isset($argv[2])?(string)$argv[2]:'';
if($op==='expire'||$op==='delete'||$op==='consume'){
    if(!preg_match('/^[a-f0-9]{64}$/D',$hash))throw new RuntimeException('A SHA-256 token hash is required');
    if($op==='expire'){$s=$pdo->prepare('UPDATE tt_production_scans SET expires_at=? WHERE token_hash=?');$s->execute(array(time()-1,$hash));}
    elseif($op==='delete'){$s=$pdo->prepare('DELETE FROM tt_production_scans WHERE token_hash=?');$s->execute(array($hash));}
    else{$s=$pdo->prepare('UPDATE tt_production_scans SET consumed_at=NOW() WHERE token_hash=?');$s->execute(array($hash));}
    if($s->rowCount()!==1)throw new RuntimeException('Expected exactly one QA scan row to change');
    echo json_encode(array('ok'=>true,'changed'=>1)).PHP_EOL;exit;
}
if($op==='scan'){
    $key=isset($argv[3])?(string)$argv[3]:'';$expectedExpiry=isset($argv[4])?(int)$argv[4]:0;
    $drawing=isset($argv[5])?(string)$argv[5]:'';
    if(!preg_match('/^[a-f0-9]{64}$/D',$hash)||!preg_match('/^[A-Za-z0-9_-]{16,100}$/D',$key)||!preg_match('/^[A-Za-z0-9_-]{1,100}$/D',$drawing))throw new RuntimeException('Invalid scan assertion parameters');
    $q=$pdo->prepare('SELECT actor_id,tool_id,drawing_code,expires_at,consumed_at FROM tt_production_scans WHERE token_hash=?');$q->execute(array($hash));$scan=$q->fetch(PDO::FETCH_ASSOC);
    $q=$pdo->prepare("SELECT COUNT(*) FROM tt_production_requests WHERE actor_id=2 AND action='production_scan_create' AND request_key=?");$q->execute(array($key));$requests=(int)$q->fetchColumn();
    $q=$pdo->prepare('SELECT COUNT(*) FROM tt_production_scans WHERE actor_id=2 AND tool_id=1 AND drawing_code=?');$q->execute(array($drawing));$operationScans=(int)$q->fetchColumn();
    echo json_encode(array('ok'=>true,'scan'=>$scan,'request_count'=>$requests,'operation_scan_count'=>$operationScans,'expiry_matches'=>$scan&&(int)$scan['expires_at']===$expectedExpiry)).PHP_EOL;exit;
}
if($op==='race-checkout'){
    $drawing=isset($argv[3])?(string)$argv[3]:'';
    $key1=isset($argv[4])?(string)$argv[4]:'';
    $key2=isset($argv[5])?(string)$argv[5]:'';
    if(!preg_match('/^[a-f0-9]{64}$/D',$hash)||!preg_match('/^[A-Za-z0-9_-]{1,100}$/D',$drawing)||!preg_match('/^[A-Za-z0-9_-]{16,100}$/D',$key1)||!preg_match('/^[A-Za-z0-9_-]{16,100}$/D',$key2)||$key1===$key2)throw new RuntimeException('Invalid multi-process checkout assertion parameters');
    $q=$pdo->prepare('SELECT actor_id,tool_id,drawing_code,expires_at,consumed_at FROM tt_production_scans WHERE token_hash=?');$q->execute(array($hash));$scan=$q->fetch(PDO::FETCH_ASSOC);
    $q=$pdo->prepare('SELECT id FROM tt_tool_movements WHERE tool_instance_id=2 AND drawing_code=? AND holder_user_id=2 AND issued_by=2 AND is_self_checkout=1 ORDER BY id');$q->execute(array($drawing));$movementIds=$q->fetchAll(PDO::FETCH_COLUMN);
    $q=$pdo->prepare('SELECT COUNT(*) FROM tt_tool_movements WHERE tool_instance_id=2 AND drawing_code=? AND holder_user_id=2 AND issued_by=2 AND is_self_checkout=1 AND returned_at IS NULL');$q->execute(array($drawing));$activeMovementCount=(int)$q->fetchColumn();
    $q=$pdo->prepare("SELECT COUNT(*) FROM tt_production_audit a JOIN tt_tool_movements m ON m.id=a.entity_id WHERE a.actor_id=2 AND a.action='production_self_checkout' AND m.tool_instance_id=2 AND m.drawing_code=? AND m.holder_user_id=2");$q->execute(array($drawing));$audit=(int)$q->fetchColumn();
    $q=$pdo->prepare("SELECT request_key FROM tt_production_requests WHERE actor_id=2 AND action='production_self_checkout' AND request_key IN (?,?) ORDER BY request_key");$q->execute(array($key1,$key2));$requestKeys=$q->fetchAll(PDO::FETCH_COLUMN);
    $tool=$pdo->query('SELECT current_location,total_uses FROM tt_tool_instances WHERE id=2')->fetch(PDO::FETCH_ASSOC);
    echo json_encode(array('ok'=>true,'scan'=>$scan,'movement_ids'=>$movementIds,'movement_count'=>count($movementIds),'active_movement_count'=>$activeMovementCount,'audit_count'=>$audit,'request_keys'=>$requestKeys,'tool'=>$tool)).PHP_EOL;exit;
}
if($op==='browser-pending'||$op==='browser-final'){
    $drawing=isset($argv[3])?(string)$argv[3]:'';
    $toolId=isset($argv[4])?(int)$argv[4]:0;
    $scanKey=isset($argv[5])?(string)$argv[5]:'';
    if(!preg_match('/^[a-f0-9]{64}$/D',$hash)||!preg_match('/^[A-Za-z0-9_-]{1,100}$/D',$drawing)||!in_array($toolId,array(3,4),true)||!preg_match('/^[a-f0-9]{48}$/D',$scanKey))throw new RuntimeException('Invalid browser scan assertion parameters');
    $q=$pdo->prepare('SELECT actor_id,tool_id,drawing_code,expires_at,consumed_at FROM tt_production_scans WHERE token_hash=?');$q->execute(array($hash));$scan=$q->fetch(PDO::FETCH_ASSOC);
    $q=$pdo->prepare("SELECT COUNT(*) FROM tt_production_scans WHERE actor_id=2 AND tool_id=? AND drawing_code=?");$q->execute(array($toolId,$drawing));$operationScans=(int)$q->fetchColumn();
    $q=$pdo->prepare("SELECT COUNT(*) FROM tt_production_requests WHERE actor_id=2 AND action='production_scan_create' AND request_key=?");$q->execute(array($scanKey));$scanRequests=(int)$q->fetchColumn();
    $q=$pdo->prepare('SELECT COUNT(*) FROM tt_tool_movements WHERE tool_instance_id=? AND drawing_code=? AND holder_user_id=2 AND issued_by=2 AND is_self_checkout=1');$q->execute(array($toolId,$drawing));$movementCount=(int)$q->fetchColumn();
    $q=$pdo->prepare("SELECT COUNT(*) FROM tt_production_audit a JOIN tt_tool_movements m ON m.id=a.entity_id WHERE a.actor_id=2 AND a.action='production_self_checkout' AND m.tool_instance_id=? AND m.drawing_code=? AND m.holder_user_id=2");$q->execute(array($toolId,$drawing));$auditCount=(int)$q->fetchColumn();
    $toolQuery=$pdo->prepare('SELECT current_location,total_uses FROM tt_tool_instances WHERE id=?');$toolQuery->execute(array($toolId));$tool=$toolQuery->fetch(PDO::FETCH_ASSOC);
    if($op==='browser-pending'){
        $ok=$scan&&$scan['actor_id']==2&&(int)$scan['tool_id']===$toolId&&$scan['drawing_code']===$drawing&&$scan['consumed_at']===null&&$operationScans===1&&$scanRequests===1&&$movementCount===0&&$auditCount===0&&$tool&&$tool['current_location']==='WAREHOUSE'&&(int)$tool['total_uses']===0;
        echo json_encode(array('ok'=>(bool)$ok,'scan'=>$scan,'operation_scan_count'=>$operationScans,'scan_request_count'=>$scanRequests,'movement_count'=>$movementCount,'audit_count'=>$auditCount,'tool'=>$tool)).PHP_EOL;exit($ok?0:2);
    }
    $checkoutKey=isset($argv[6])?(string)$argv[6]:'';$movementId=isset($argv[7])?(int)$argv[7]:0;
    if(!preg_match('/^[a-f0-9]{48}$/D',$checkoutKey)||$checkoutKey===$scanKey||$movementId<1)throw new RuntimeException('Invalid browser checkout assertion parameters');
    $q=$pdo->prepare("SELECT COUNT(*) FROM tt_production_requests WHERE actor_id=2 AND action='production_self_checkout' AND request_key=?");$q->execute(array($checkoutKey));$checkoutRequests=(int)$q->fetchColumn();
    $q=$pdo->prepare('SELECT id,returned_at FROM tt_tool_movements WHERE tool_instance_id=? AND drawing_code=? AND holder_user_id=2 AND issued_by=2 AND is_self_checkout=1 ORDER BY id');$q->execute(array($toolId,$drawing));$movements=$q->fetchAll(PDO::FETCH_ASSOC);
    $ok=$scan&&$scan['actor_id']==2&&(int)$scan['tool_id']===$toolId&&$scan['drawing_code']===$drawing&&$scan['consumed_at']!==null&&$operationScans===1&&$scanRequests===1&&$checkoutRequests===1&&count($movements)===1&&(int)$movements[0]['id']===$movementId&&$movements[0]['returned_at']===null&&$movementCount===1&&$auditCount===1&&$tool&&$tool['current_location']==='CNC_SHOP'&&(int)$tool['total_uses']===1;
    $actualMovementId=isset($movements[0]['id'])?(int)$movements[0]['id']:0;
    echo json_encode(array('ok'=>(bool)$ok,'scan'=>$scan,'operation_scan_count'=>$operationScans,'scan_request_count'=>$scanRequests,'checkout_request_count'=>$checkoutRequests,'movement_count'=>$movementCount,'movement_id'=>$actualMovementId,'active_movement_count'=>count(array_filter($movements,function($m){return $m['returned_at']===null;})),'audit_count'=>$auditCount,'tool'=>$tool)).PHP_EOL;exit($ok?0:2);
}
$movementId=(int)$hash;$key=isset($argv[3])?(string)$argv[3]:'';
if($movementId<1||!preg_match('/^[A-Za-z0-9_-]{16,100}$/D',$key))throw new RuntimeException('Invalid checkout assertion parameters');
$q=$pdo->prepare('SELECT COUNT(*) FROM tt_tool_movements WHERE tool_instance_id=1 AND drawing_code=? AND holder_user_id=2 AND returned_at IS NULL');$q->execute(array('HTTP-D005-REPLAY'));$movement=(int)$q->fetchColumn();
$q=$pdo->prepare('SELECT COUNT(*) FROM tt_tool_movements WHERE id=? AND tool_instance_id=1 AND drawing_code=? AND holder_user_id=2 AND returned_at IS NULL');$q->execute(array($movementId,'HTTP-D005-REPLAY'));$returnedMovement=(int)$q->fetchColumn();
$q=$pdo->prepare("SELECT COUNT(*) FROM tt_production_audit a JOIN tt_tool_movements m ON m.id=a.entity_id WHERE a.actor_id=2 AND a.action='production_self_checkout' AND m.tool_instance_id=1 AND m.drawing_code=? AND m.holder_user_id=2");$q->execute(array('HTTP-D005-REPLAY'));$audit=(int)$q->fetchColumn();
$q=$pdo->prepare("SELECT COUNT(*) FROM tt_production_requests WHERE actor_id=2 AND action='production_self_checkout' AND request_key=?");$q->execute(array($key));$requests=(int)$q->fetchColumn();
echo json_encode(array('ok'=>true,'movement_count'=>$movement,'returned_movement_count'=>$returnedMovement,'audit_count'=>$audit,'request_count'=>$requests)).PHP_EOL;
