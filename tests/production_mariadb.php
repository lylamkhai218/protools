<?php
// Strictly disposable local MariaDB fixture. Never consumes Office configuration.
require dirname(__DIR__).'/public/office/production_service.php';
require dirname(__DIR__).'/public/office/production_schema.php';
function testDb() {
    if (getenv('TTVINA_MARIADB_TEST_ALLOW_RESET')!=='1') throw new RuntimeException('MariaDB fixture reset requires TTVINA_MARIADB_TEST_ALLOW_RESET=1');
    $keys=array('TTVINA_MARIADB_TEST_PORT','TTVINA_MARIADB_TEST_DATABASE','TTVINA_MARIADB_TEST_USER','TTVINA_MARIADB_TEST_PASSWORD','TTVINA_MARIADB_TEST_DATADIR');
    $config=array();
    foreach($keys as$key){$value=getenv($key);if($value===false||$value==='')throw new RuntimeException('Missing isolated MariaDB fixture setting: '.$key);$config[$key]=$value;}
    if (!preg_match('/^\d{1,5}$/D',$config['TTVINA_MARIADB_TEST_PORT'])||(int)$config['TTVINA_MARIADB_TEST_PORT']<1024||(int)$config['TTVINA_MARIADB_TEST_PORT']>65535) throw new RuntimeException('Invalid isolated MariaDB fixture port');
    if (!preg_match('/^protools_qa_[a-z0-9_]+$/D',$config['TTVINA_MARIADB_TEST_DATABASE'])) throw new RuntimeException('MariaDB fixture database must use the disposable protools_qa_ prefix');
    $expectedDir=strtolower(str_replace('\\','/',rtrim($config['TTVINA_MARIADB_TEST_DATADIR'],'\\/')));
    $scratchDir=realpath(dirname(__DIR__).'/scratch');
    $scratchPrefix=strtolower(str_replace('\\','/',$scratchDir===false?dirname(__DIR__).'/scratch':$scratchDir)).'/mariadb-qa-';
    if (strpos($expectedDir,$scratchPrefix)!==0||substr($expectedDir,-5)!=='/data') throw new RuntimeException('MariaDB fixture datadir must be under a dedicated workspace scratch/mariadb-qa-*/data path');
    $dsn='mysql:host=127.0.0.1;port='.$config['TTVINA_MARIADB_TEST_PORT'].';dbname='.$config['TTVINA_MARIADB_TEST_DATABASE'].';charset=utf8mb4';
    $pdo=new PDO($dsn,$config['TTVINA_MARIADB_TEST_USER'],$config['TTVINA_MARIADB_TEST_PASSWORD'],array(PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,PDO::ATTR_EMULATE_PREPARES=>false,PDO::ATTR_TIMEOUT=>1));
    $identity=$pdo->query('SELECT @@datadir AS datadir, @@port AS port, @@bind_address AS bind_address, DATABASE() AS db_name')->fetch(PDO::FETCH_ASSOC);
    $actualDir=strtolower(str_replace('\\','/',rtrim($identity['datadir'],'\\/')));
    if ($actualDir!==$expectedDir||(int)$identity['port']!==(int)$config['TTVINA_MARIADB_TEST_PORT']||$identity['bind_address']!=='127.0.0.1'||$identity['db_name']!==$config['TTVINA_MARIADB_TEST_DATABASE']) throw new RuntimeException('MariaDB fixture identity mismatch; refusing database reset');
    return $pdo;
}
if(isset($argv[1])&&$argv[1]==='race'){
    $actor=(int)$argv[2];$start=(float)$argv[3];while(microtime(true)<$start)usleep(1000);
    $service=new ProductionService(testDb(),array('id'=>$actor,'name'=>'Local test actor','role'=>$actor===1?'ADMIN':'WAREHOUSE','session_version'=>1));
    $mode=isset($argv[4])?(string)$argv[4]:'tool';$wip=in_array($mode,array('wip','remnant-wip'),true);$remnantId=isset($argv[5])?(int)$argv[5]:0;
    $payload=$mode==='wip'?array('stock_item_id'=>1,'project_code'=>'WIP-RACE','engineer_user_id'=>2,'advance_length_meters'=>'60'):
        ($mode==='remnant-wip'?array('stock_item_id'=>1,'project_code'=>'REMNANT-RACE','engineer_user_id'=>2,'advance_length_meters'=>'6','parent_wip_id'=>$remnantId):array('tool_instance_id'=>1,'drawing_code'=>'RACE','holder_user_id'=>2,'manual_reason'=>'Isolated concurrency test'));
    try{$result=$service->write($wip?'production_wip_advance':'production_tool_checkout',$payload,'mariadb-race-'.$mode.'-'.$actor);echo json_encode(array('status'=>200));}
    catch(ProductionError $e){echo json_encode(array('status'=>$e->status));}
    exit;
}
if(isset($argv[1])&&$argv[1]==='verify-race'){
    $db=testDb();$n=$db->query('SELECT COUNT(*) FROM tt_tool_movements WHERE tool_instance_id=1 AND returned_at IS NULL')->fetchColumn();
    if((int)$n!==1)throw new Exception('Race produced duplicate or missing loan');echo "PASS MariaDB race: exactly one open movement\n";exit;
}
if(isset($argv[1])&&$argv[1]==='verify-wip-race'){
    $db=testDb();$n=$db->query("SELECT COUNT(*) FROM tt_wip_materials WHERE project_code='WIP-RACE'")->fetchColumn();
    if((int)$n!==1||$db->query('SELECT qty_on_hand FROM tt_stock_items WHERE id=1')->fetchColumn()<0)throw new Exception('WIP race overissued');echo "PASS MariaDB WIP race: one issue, no negative stock\n";exit;
}
if(isset($argv[1])&&$argv[1]==='seed-remnant'){
    $db=testDb();
    $db->exec("INSERT INTO tt_wip_materials(advance_code,product_id,project_code,engineer_name,advance_length_meters,status,rack_location,issued_at,stock_item_id,engineer_user_id,available_length_meters,remnant_qr_code,unit_cost_landed_vnd) VALUES('ADV-MARIADB-REMNANT-RACE',1,'LOCAL-REMNANT-RACE','Local fixture',10,'RETURNED_REMNANT','Local test rack',NOW(),1,2,10,'REM-MARIADB-RACE',30000)");
    echo json_encode(array('id'=>(int)$db->lastInsertId(),'stock_before'=>(string)$db->query('SELECT qty_on_hand FROM tt_stock_items WHERE id=1')->fetchColumn()));exit;
}
if(isset($argv[1])&&$argv[1]==='verify-remnant-race'){
    $db=testDb();$parentId=isset($argv[2])?(int)$argv[2]:0;$stockBefore=isset($argv[3])?(string)$argv[3]:'';
    $parent=$db->prepare('SELECT status,available_length_meters,unit_cost_landed_vnd FROM tt_wip_materials WHERE id=?');$parent->execute(array($parentId));$source=$parent->fetch();
    $issued=$db->query("SELECT parent_wip_id,unit_cost_landed_vnd FROM tt_wip_materials WHERE project_code='REMNANT-RACE'")->fetchAll(PDO::FETCH_ASSOC);
    $balance=$db->query('SELECT qty_on_hand FROM tt_stock_items WHERE id=1')->fetchColumn();
    if(!$source||$source['status']!=='RETURNED_REMNANT'||ProductionService::meters((string)$source['available_length_meters'])!==400||!is_numeric($source['unit_cost_landed_vnd'])||(float)$source['unit_cost_landed_vnd']!==30000.0||count($issued)!==1||(int)$issued[0]['parent_wip_id']!==$parentId||(float)$issued[0]['unit_cost_landed_vnd']!==30000.0||ProductionService::meters($stockBefore)-ProductionService::meters((string)$balance)!==600)throw new Exception('Remnant race violated balance, lineage, or unit cost');
    echo "PASS MariaDB remnant race: one issue, 4.00 m remain, lineage/cost preserved, stock reduced once\n";exit;
}
$db=testDb();
// Fixture reset is allowed only after opt-in and live datadir/port/database identity checks.
$db->exec('SET FOREIGN_KEY_CHECKS=0');
foreach($db->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN)as$table){if(!preg_match('/^tt_[a-z_]+$/D',$table))throw new Exception('Unexpected table');$db->exec('DROP TABLE `'.$table.'`');}
$db->exec('SET FOREIGN_KEY_CHECKS=1');
$root=dirname(__DIR__);
$db->exec(file_get_contents($root.'/public/office/001_initial_schema.sql'));
$ddl=explode('-- 4. SEED',file_get_contents($root.'/public/office/007_production_tool_and_wip.sql'))[0];
$db->exec($ddl);$db->exec('SET FOREIGN_KEY_CHECKS=1');
production_migrate($db);production_migrate($db);
$users=$db->prepare('INSERT INTO tt_users(id,email,password_hash,full_name,role,status,workshop_role) VALUES(?,?,?,?,?,1,?)');
foreach(array(array(1,'a@example.invalid','Admin','ADMIN',null),array(2,'b@example.invalid','Worker','SALES','CNC'),array(3,'c@example.invalid','Inspector','SALES','INSPECTOR'),array(4,'d@example.invalid','Warehouse','WAREHOUSE',null))as$u)$users->execute(array($u[0],$u[1],password_hash('LocalTestOnly-2026',PASSWORD_BCRYPT),$u[2],$u[3],$u[4]));
$db->exec("INSERT INTO tt_tool_instances(id,tool_code,tool_name,category_prefix,current_status,current_location,self_checkout_enabled) VALUES(1,'RACE-001','Local fixture','NN','NEW','WAREHOUSE',1),(2,'D005-SCAN-001','Local scan fixture','NN','NEW','WAREHOUSE',1)");
$db->exec("INSERT INTO tt_products(id,sku,name_vn,unit) VALUES(1,'TEST-METER','Local fixture','m'); INSERT INTO tt_stock_items(id,product_id,qty_on_hand,qty_reserved,location_code) VALUES(1,1,100,0,'Local test rack')");
$admin=new ProductionService($db,array('id'=>1,'name'=>'Admin','role'=>'ADMIN','session_version'=>1));
$warehouse=new ProductionService($db,array('id'=>4,'name'=>'Warehouse','role'=>'WAREHOUSE','session_version'=>1));
$cnc=new ProductionService($db,array('id'=>2,'name'=>'Worker','role'=>'SALES','workshop_role'=>'CNC','session_version'=>1));
$scanPayload=array('tool_instance_id'=>2,'drawing_code'=>'D005-SCAN-01');
$scanKey='mariadb-d005-scan-create-0001';
$committedScan=$cnc->write('production_scan_create',$scanPayload,$scanKey);
$scanRow=$db->prepare('SELECT expires_at,consumed_at FROM tt_production_scans WHERE token_hash=?');
$scanRow->execute(array(hash('sha256',$committedScan['scan_token'])));
$persistedScan=$scanRow->fetch(PDO::FETCH_ASSOC);
if(!$persistedScan||$persistedScan['consumed_at']!==null||(int)$persistedScan['expires_at']!==(int)$committedScan['expires_at'])throw new Exception('D005 scan commit was not persisted');
$scanReplay=$cnc->write('production_scan_create',$scanPayload,$scanKey);
if($scanReplay['scan_token']!==$committedScan['scan_token']||(int)$scanReplay['expires_at']!==(int)$committedScan['expires_at']||(int)$scanReplay['server_now']<(int)$committedScan['server_now']||(int)$scanReplay['expires_in']<=0||(int)$scanReplay['expires_in']>120)throw new Exception('D005 valid retry changed token or fixed expiry');
$requestCount=$db->prepare("SELECT COUNT(*) FROM tt_production_requests WHERE actor_id=2 AND action='production_scan_create' AND request_key=?");
$requestCount->execute(array($scanKey));
$scanCount=$db->prepare('SELECT COUNT(*) FROM tt_production_scans WHERE actor_id=2 AND tool_id=2 AND drawing_code=?');
$scanCount->execute(array('D005-SCAN-01'));
if((int)$requestCount->fetchColumn()!==1||(int)$scanCount->fetchColumn()!==1)throw new Exception('D005 valid retry duplicated scan/request rows');
try{$cnc->write('production_scan_create',array('tool_instance_id'=>2,'drawing_code'=>'D005-DIFFERENT'),$scanKey);throw new Exception('D005 reused key with different payload was accepted');}
catch(ProductionError $e){if($e->status!==409)throw $e;}

$missingKey='mariadb-d005-scan-missing-0001';
$missingScan=$cnc->write('production_scan_create',$scanPayload,$missingKey);
$deleteScan=$db->prepare('DELETE FROM tt_production_scans WHERE token_hash=?');
$deleteScan->execute(array(hash('sha256',$missingScan['scan_token'])));
try{$cnc->write('production_scan_create',$scanPayload,$missingKey);throw new Exception('D005 missing scan replay was accepted');}
catch(ProductionError $e){if($e->status!==409)throw $e;}
$requestCount->execute(array($missingKey));
if((int)$requestCount->fetchColumn()!==1)throw new Exception('D005 missing scan replay created another request');

$expiredKey='mariadb-d005-scan-expired-0001';
$expiredScan=$cnc->write('production_scan_create',$scanPayload,$expiredKey);
$expireScan=$db->prepare('UPDATE tt_production_scans SET expires_at=? WHERE token_hash=?');
$expireScan->execute(array(time()-1,hash('sha256',$expiredScan['scan_token'])));
try{$cnc->write('production_scan_create',$scanPayload,$expiredKey);throw new Exception('D005 expired scan replay was accepted');}
catch(ProductionError $e){if($e->status!==409)throw $e;}
$requestCount->execute(array($expiredKey));
if((int)$requestCount->fetchColumn()!==1)throw new Exception('D005 expired scan replay created another request');

$checkoutScanKey='mariadb-d005-scan-checkout-0001';
$checkoutScan=$cnc->write('production_scan_create',$scanPayload,$checkoutScanKey);
$checkoutPayload=array_merge($scanPayload,array('scan_token'=>$checkoutScan['scan_token']));
$checkoutKey='mariadb-d005-self-checkout-0001';
$checkout=$cnc->write('production_self_checkout',$checkoutPayload,$checkoutKey);
$checkoutReplay=$cnc->write('production_self_checkout',$checkoutPayload,$checkoutKey);
$movementCount=$db->prepare('SELECT COUNT(*) FROM tt_tool_movements WHERE tool_instance_id=2 AND returned_at IS NULL');
$movementCount->execute();
$auditCount=$db->prepare("SELECT COUNT(*) FROM tt_production_audit WHERE action='production_self_checkout' AND entity_id=?");
$auditCount->execute(array($checkout['movement_id']));
if((int)$checkoutReplay['movement_id']!==(int)$checkout['movement_id']||(int)$movementCount->fetchColumn()!==1||(int)$auditCount->fetchColumn()!==1)throw new Exception('D005 checkout retry duplicated movement or audit');
try{$cnc->write('production_scan_create',$scanPayload,$checkoutScanKey);throw new Exception('D005 consumed scan creation replay was accepted');}
catch(ProductionError $e){if($e->status!==409)throw $e;}
echo "PASS MariaDB D005 scan retry: fixed token/expiry, 409 missing/expired/consumed/conflicting key, single checkout/audit\n";
$db->exec("INSERT INTO tt_products(id,sku,name_vn,unit) VALUES(2,'TEST-100%','100% wire','m'),(3,'TEST-METER-X','Other wire','m'),(4,'EMPTY-SEARCH','Empty item','m'); INSERT INTO tt_stock_items(id,product_id,qty_on_hand,qty_reserved,location_code) VALUES(2,2,8,0,'Search rack'),(3,3,8,0,'Search rack'),(4,4,1,1,'Search rack')");
$percent=$warehouse->stockSearch('100%');$underscore=$warehouse->stockSearch('TEST_');$empty=$warehouse->stockSearch('EMPTY');
if(count($percent['stocks'])!==1||$percent['stocks'][0]['sku']!=='TEST-100%'||count($underscore['stocks'])!==0||count($empty['stocks'])!==0)throw new Exception('MariaDB stock search literal/availability check failed');
echo "PASS MariaDB stock search: literal wildcard escaping and unavailable stock filter\n";
$seq=0;$checks=0;
foreach(array('0','1.99','2','2.01')as$ret){
    $issue=$admin->write('production_wip_advance',array('stock_item_id'=>1,'project_code'=>'LOCAL','engineer_user_id'=>2,'advance_length_meters'=>'5'),'mariadb-wip-issue-'.++$seq);
    $r=$admin->write('production_wip_return',array('wip_id'=>$issue['wip_id'],'returned_length_meters'=>$ret,'measurement_method'=>'MANUAL_TAPE'),'mariadb-wip-return-'.++$seq);
    if(ProductionService::meters($r['consumed_length_meters'])+ProductionService::meters($r['returned_length_meters'])+ProductionService::meters($r['scrap_length_meters'])!==500)throw new Exception('MariaDB conservation failed');$checks++;
}
echo 'PASS MariaDB additive migration twice, '.$checks." WIP boundary assertions; race fixture ready\n";
