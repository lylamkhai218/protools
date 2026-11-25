<?php
require dirname(__DIR__).'/public/office/production_schema.php';
require dirname(__DIR__).'/public/office/production_service.php';
$db=new PDO('sqlite::memory:'); $db->setAttribute(PDO::ATTR_ERRMODE,PDO::ERRMODE_EXCEPTION);
$db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE,PDO::FETCH_ASSOC);
$db->exec("CREATE TABLE tt_users(id INTEGER PRIMARY KEY, email TEXT, password_hash TEXT, full_name TEXT, role TEXT, status INT);
CREATE TABLE tt_tool_instances(id INTEGER PRIMARY KEY, tool_code TEXT UNIQUE,tool_name TEXT,oem_specs TEXT,category_prefix TEXT,current_status TEXT,current_location TEXT,assigned_operator TEXT,total_uses INT DEFAULT 0);
CREATE TABLE tt_tool_movements(id INTEGER PRIMARY KEY AUTOINCREMENT,tool_instance_id INT,drawing_code TEXT,operator_name TEXT,programmer_name TEXT,issued_at TEXT,issued_status TEXT,warehouse_staff TEXT,returned_at TEXT,returned_status TEXT,flank_wear_vb_mm REAL,inspector_name TEXT,note TEXT);
CREATE TABLE tt_wip_materials(id INTEGER PRIMARY KEY AUTOINCREMENT,advance_code TEXT UNIQUE,parent_wip_id INT,product_id INT,project_code TEXT,engineer_name TEXT,advance_length_meters DECIMAL(10,2),status TEXT,rack_location TEXT,issued_at TEXT,returned_at TEXT,returned_length_meters DECIMAL(10,2),consumed_length_meters DECIMAL(10,2),remnant_qr_code TEXT,measurement_method TEXT);
CREATE TABLE tt_products(id INTEGER PRIMARY KEY,sku TEXT,name_vn TEXT,unit TEXT);
CREATE TABLE tt_stock_items(id INTEGER PRIMARY KEY,product_id INT,qty_on_hand DECIMAL(12,2),qty_reserved DECIMAL(12,2),location_code TEXT);
CREATE TABLE tt_stock_ledger(id INTEGER PRIMARY KEY,trans_code TEXT,trans_type TEXT,product_id INT,qty_change DECIMAL(12,2),balance_after DECIMAL(12,2),location_code TEXT,created_by INT,note TEXT);
INSERT INTO tt_products VALUES(1,'TEST-SKU','Test wire','m'); INSERT INTO tt_stock_items VALUES(1,1,100,0,'Rack A');
INSERT INTO tt_users VALUES(1,'a@example.invalid','','Admin','ADMIN',1),(2,NULL,'','Worker','SALES',1),(3,NULL,'','Inspector','SALES',1),(4,NULL,'','Sales','SALES',1),(5,NULL,'','Engineer','SALES',1);
INSERT INTO tt_tool_instances VALUES(1,'NN-D12-011','Tool 1','D12','NN','NEW','WAREHOUSE',NULL,0),(2,'NN-D12-010','Tool 2','D12','NN','NEW','WAREHOUSE',NULL,0);");
production_migrate($db); production_migrate($db);
$db->exec("UPDATE tt_users SET workshop_role='CNC' WHERE id=2; UPDATE tt_users SET workshop_role='INSPECTOR' WHERE id=3; UPDATE tt_users SET workshop_role='ENGINEER' WHERE id=5; UPDATE tt_tool_instances SET self_checkout_enabled=1 WHERE id=1");
$admin=new ProductionService($db,array('id'=>1,'name'=>'Admin','role'=>'ADMIN','session_version'=>1));
$worker=new ProductionService($db,array('id'=>2,'name'=>'Worker','role'=>'SALES','workshop_role'=>'CNC','session_version'=>1));
$inspector=new ProductionService($db,array('id'=>3,'name'=>'Inspector','role'=>'SALES','workshop_role'=>'INSPECTOR','session_version'=>1));
$sales=new ProductionService($db,array('id'=>4,'name'=>'Sales','role'=>'SALES','session_version'=>1));
$count=0;
function check($condition,$message) { global $count; if (!$condition) throw new Exception($message); $count++; }
function fails($status,$fn) { try { $fn(); } catch (ProductionError $e) { check($e->status===$status,'Unexpected status: '.$e->status.' '.$e->getMessage()); return; } throw new Exception('Expected failure '.$status); }
$seq=0;
function writeRequest($s,$a,$p) { global $seq; return $s->write($a,$p,str_pad((string)++$seq,20,'0',STR_PAD_LEFT)); }
check(ProductionService::meters('1.99')===199,'fixed point 1.99');
check(ProductionService::meters('2.01')===201,'fixed point 2.01');
fails(422,function(){ProductionService::meters('-1');});
fails(422,function(){ProductionService::meters('1.999');});
fails(403,function()use($sales){$sales->resolve('NN-D12-011');});
fails(404,function()use($worker){$worker->resolve('nn-d12-011');});
fails(422,function()use($worker){writeRequest($worker,'production_self_checkout',array('tool_code'=>'NN-D12-011','drawing_code'=>'DRAW'));});
$scan=writeRequest($worker,'production_scan_create',array('tool_code'=>'NN-D12-011','drawing_code'=>'DRAW'));
$payload=array('tool_code'=>'NN-D12-011','drawing_code'=>'DRAW','scan_token'=>$scan['scan_token']);
$result=$worker->write('production_self_checkout',$payload,'same-request-000001');
check($worker->write('production_self_checkout',$payload,'same-request-000001')===$result,'lost response replay');
fails(409,function()use($worker,$payload){$payload['drawing_code']='OTHER';$worker->write('production_self_checkout',$payload,'same-request-000001');});
fails(409,function()use($admin){writeRequest($admin,'production_tool_checkout',array('tool_code'=>'NN-D12-011','drawing_code'=>'DRAW','holder_user_id'=>2,'manual_reason'=>'Test'));});
$id=$result['movement_id'];
writeRequest($worker,'production_return_request',array('movement_id'=>$id));
check($db->query('SELECT returned_at FROM tt_tool_movements WHERE id='.$id)->fetchColumn()===null,'request is not receipt');
fails(403,function()use($worker,$id){writeRequest($worker,'production_tool_checkin',array('movement_id'=>$id));});
writeRequest($admin,'production_tool_checkin',array('movement_id'=>$id));
check($db->query('SELECT current_location FROM tt_tool_instances WHERE id=1')->fetchColumn()==='INSPECTION','received must inspect');
fails(409,function()use($admin,$id){writeRequest($admin,'production_tool_checkin',array('movement_id'=>$id));});
fails(409,function()use($admin){writeRequest($admin,'production_tool_checkout',array('tool_code'=>'NN-D12-011','drawing_code'=>'DRAW','holder_user_id'=>2,'manual_reason'=>'Test'));});
fails(403,function()use($worker,$id){writeRequest($worker,'production_tool_inspect',array('movement_id'=>$id,'returned_status'=>'OLD'));});
writeRequest($inspector,'production_tool_inspect',array('movement_id'=>$id,'returned_status'=>'USED_1X','flank_wear_vb_mm'=>'0.1'));
check($db->query('SELECT current_location FROM tt_tool_instances WHERE id=1')->fetchColumn()==='WAREHOUSE','inspection release');
fails(409,function()use($inspector,$id){writeRequest($inspector,'production_tool_inspect',array('movement_id'=>$id,'returned_status'=>'OLD'));});
fails(422,function()use($admin){writeRequest($admin,'production_tool_checkout',array('tool_code'=>'NN-D12-011','drawing_code'=>'MANUAL-NO-REASON','holder_user_id'=>2));});
$before=$db->query('SELECT COUNT(*) FROM tt_tool_movements')->fetchColumn();
writeRequest($admin,'production_night_reconcile',array('movement_id'=>$id));
check($before==$db->query('SELECT COUNT(*) FROM tt_tool_movements')->fetchColumn(),'reconcile no issue');
$p=array('tool_code'=>'NN-D12-011','drawing_code'=>'DRAW','holder_user_id'=>2,'manual_reason'=>'Manual exception');
$next=writeRequest($admin,'production_tool_checkout',$p);
fails(404,function()use($admin,$next){writeRequest($admin,'production_tool_batch_checkin',array('items'=>array(array('movement_id'=>$next['movement_id']),array('movement_id'=>9999))));});
check($db->query('SELECT current_location FROM tt_tool_instances WHERE id=1')->fetchColumn()==='CNC_SHOP','batch failure rollback');
fails(422,function()use($admin,$next){writeRequest($admin,'production_tool_issue_reverse',array('movement_id'=>$next['movement_id'],'reason'=>'Fixture correction'));});
writeRequest($admin,'production_tool_issue_reverse',array('movement_id'=>$next['movement_id'],'reason'=>'Fixture correction','physical_return_confirmed'=>true));
check((int)$db->query('SELECT COUNT(*) FROM tt_production_corrections')->fetchColumn()===1,'original preserved in correction');
check($db->query('SELECT current_location FROM tt_tool_instances WHERE id=1')->fetchColumn()==='WAREHOUSE','correction returns custody');
fails(403,function()use($worker,$next){writeRequest($worker,'production_tool_issue_reverse',array('movement_id'=>$next['movement_id'],'reason'=>'Not permitted','physical_return_confirmed'=>true));});
fails(409,function()use($admin,$next){writeRequest($admin,'production_tool_issue_reverse',array('movement_id'=>$next['movement_id'],'reason'=>'Again','physical_return_confirmed'=>true));});
$expired=writeRequest($worker,'production_scan_create',array('tool_code'=>'NN-D12-011','drawing_code'=>'EXPIRED'));
$db->exec('UPDATE tt_production_scans SET expires_at=0');
fails(409,function()use($worker,$expired){writeRequest($worker,'production_self_checkout',array('tool_code'=>'NN-D12-011','drawing_code'=>'EXPIRED','scan_token'=>$expired['scan_token']));});
$db->exec('UPDATE tt_users SET session_version=2 WHERE id=2');
fails(401,function()use($worker){writeRequest($worker,'production_scan_create',array('tool_code'=>'NN-D12-010','drawing_code'=>'DRAW'));});
foreach (array('0','1.99','2','2.01') as $returned) {
    $issue=writeRequest($admin,'production_wip_advance',array('stock_item_id'=>1,'project_code'=>'PROJECT','engineer_user_id'=>2,'advance_length_meters'=>'5'));
    check($db->query('SELECT unit_cost_landed_vnd FROM tt_wip_materials WHERE id='.(int)$issue['wip_id'])->fetchColumn()===null,'unverified base stock cost remains null');
    $ret=writeRequest($admin,'production_wip_return',array('wip_id'=>$issue['wip_id'],'returned_length_meters'=>$returned,'measurement_method'=>'MANUAL_TAPE'));
    $unknownCosts=$db->query('SELECT consumed_cost_vnd,scrap_cost_vnd FROM tt_wip_materials WHERE id='.(int)$issue['wip_id'])->fetch();
    check($unknownCosts['consumed_cost_vnd']===null&&$unknownCosts['scrap_cost_vnd']===null,'unknown source leaves both cost components null');
    check(ProductionService::meters($ret['consumed_length_meters'])+ProductionService::meters($ret['returned_length_meters'])+ProductionService::meters($ret['scrap_length_meters'])===500,'conserve meters '.$returned);
    check(ProductionService::meters($ret['returned_length_meters'])===(ProductionService::meters($returned)>=200?ProductionService::meters($returned):0),'remnant threshold '.$returned);
    fails(409,function()use($admin,$issue){writeRequest($admin,'production_wip_return',array('wip_id'=>$issue['wip_id'],'returned_length_meters'=>'1','measurement_method'=>'MANUAL_TAPE'));});
}
$stockBefore=$db->query('SELECT qty_on_hand FROM tt_stock_items WHERE id=1')->fetchColumn();
fails(409,function()use($admin){writeRequest($admin,'production_wip_advance',array('stock_item_id'=>1,'project_code'=>'PROJECT','engineer_user_id'=>2,'advance_length_meters'=>'999'));});
check($stockBefore==$db->query('SELECT qty_on_hand FROM tt_stock_items WHERE id=1')->fetchColumn(),'overissue rollback');
$engineer=new ProductionService($db,array('id'=>5,'name'=>'Engineer','role'=>'SALES','workshop_role'=>'ENGINEER','session_version'=>1));
$issue=writeRequest($admin,'production_wip_advance',array('stock_item_id'=>1,'project_code'=>'REQUEST','engineer_user_id'=>5,'advance_length_meters'=>'5'));
$before=$db->query('SELECT qty_on_hand FROM tt_stock_items WHERE id=1')->fetchColumn();
writeRequest($engineer,'production_wip_return_request',array('wip_id'=>$issue['wip_id'],'returned_length_meters'=>'2'));
check($before==$db->query('SELECT qty_on_hand FROM tt_stock_items WHERE id=1')->fetchColumn(),'engineer request is not receipt');
fails(403,function()use($engineer,$issue){writeRequest($engineer,'production_wip_return',array('wip_id'=>$issue['wip_id'],'returned_length_meters'=>'2','measurement_method'=>'MANUAL_TAPE'));});
check($db->query('SELECT COUNT(*) FROM tt_production_audit')->fetchColumn()>=5,'audit recorded');

// Phase A: Web Staff Administration & manufacturer_code
$worker2=new ProductionService($db,array('id'=>2,'name'=>'Worker','role'=>'SALES','workshop_role'=>'CNC','session_version'=>2));
fails(403,function()use($worker2){$worker2->staffList();});
fails(403,function()use($worker2){writeRequest($worker2,'production_staff_create',array('employee_code'=>'CNC-01','full_name'=>'Thuc','workshop_role'=>'CNC','initial_password'=>'StrongPass-2026!','reason'=>'Test'));});
fails(422,function()use($admin){writeRequest($admin,'production_staff_create',array('employee_code'=>'BAD SPACE','full_name'=>'Thuc','workshop_role'=>'CNC','initial_password'=>'StrongPass-2026!','reason'=>'Test'));});
fails(422,function()use($admin){writeRequest($admin,'production_staff_create',array('employee_code'=>'CNC-01','full_name'=>'Thuc','workshop_role'=>'ADMIN','initial_password'=>'StrongPass-2026!','reason'=>'Test'));});
fails(422,function()use($admin){writeRequest($admin,'production_staff_create',array('employee_code'=>'CNC-01','full_name'=>'Thuc','workshop_role'=>'CNC','initial_password'=>'short','reason'=>'Test'));});
$staffCreated=writeRequest($admin,'production_staff_create',array('employee_code'=>'CNC-THUC','full_name'=>'Nguyen Van Thuc','workshop_role'=>'CNC','initial_password'=>'ThucPass-2026-Strong!','reason'=>'Khoi tao tai khoan tho phay'));
check(!empty($staffCreated['user_id']),'staff created id');
$newStaffId=(int)$staffCreated['user_id'];
fails(409,function()use($admin){writeRequest($admin,'production_staff_create',array('employee_code'=>'CNC-THUC','full_name'=>'Dup','workshop_role'=>'CNC','initial_password'=>'ThucPass-2026-Strong!','reason'=>'Dup test'));});
$rowStaff=$db->query("SELECT email,password_hash,role,workshop_role,status,must_change_password,session_version FROM tt_users WHERE id=".$newStaffId)->fetch();
check($rowStaff['email']===null&&$rowStaff['role']==='SALES'&&$rowStaff['workshop_role']==='CNC'&&(int)$rowStaff['must_change_password']===1,'staff defaults');
check(password_verify('ThucPass-2026-Strong!',$rowStaff['password_hash']),'staff bcrypt hash verified');
$auditDetail=$db->query("SELECT detail_json FROM tt_production_audit WHERE action='employee_created' AND entity_id=".$newStaffId)->fetchColumn();
check(strpos((string)$auditDetail,'ThucPass')===false,'password never logged to audit');
$staffList=$admin->staffList();
check(isset($staffList['staff'])&&count($staffList['staff'])>=6,'staff list returned');
foreach($staffList['staff'] as $st){check(!array_key_exists('password_hash',$st),'password_hash stripped from staffList');}
writeRequest($admin,'production_tool_create',array('tool_code'=>'DR-D08-099','tool_name'=>'Mui khoan D8','category_prefix'=>'DR','oem_specs'=>'D8x40x80'));
writeRequest($admin,'production_tool_checkout',array('tool_code'=>'DR-D08-099','drawing_code'=>'DRW-STAFF','holder_user_id'=>$newStaffId,'manual_reason'=>'Handover test'));
fails(409,function()use($admin){writeRequest($admin,'production_staff_disable',array('user_id'=>1,'reason'=>'Self lock blocked'));});
fails(403,function()use($worker2,$newStaffId){writeRequest($worker2,'production_staff_disable',array('user_id'=>$newStaffId,'reason'=>'Denied'));});
$disabled=writeRequest($admin,'production_staff_disable',array('user_id'=>$newStaffId,'reason'=>'Nghi viec'));
check($disabled['disabled']===true&&count($disabled['tool_handover'])===1,'disable returns open tool handover');
$rowAfter=$db->query("SELECT status,session_version FROM tt_users WHERE id=".$newStaffId)->fetch();
check((int)$rowAfter['status']===0&&(int)$rowAfter['session_version']===2,'disable revokes session');
$createdTool=writeRequest($admin,'production_tool_create',array('tool_code'=>'FL-D04-081','tool_name'=>'Pha tho nhiet D4','category_prefix'=>'FL','oem_specs'=>'D4x10x50','manufacturer_code'=>'OEM-FL-889'));
check(!empty($createdTool['tool_id']),'tool created with manufacturer_code');
$wb=$admin->workbench();
$foundTool=null;
foreach($wb['tools'] as $t){if($t['tool_code']==='FL-D04-081'){$foundTool=$t;break;}}
check($foundTool!==null&&$foundTool['manufacturer_code']==='OEM-FL-889','workbench returns manufacturer_code');

// Phase E003: globally shortest fitting remnant and honest inherited cost.
$remnantInsert=$db->prepare("INSERT INTO tt_wip_materials(advance_code,product_id,project_code,engineer_name,advance_length_meters,status,rack_location,issued_at,stock_item_id,engineer_user_id,available_length_meters,remnant_qr_code,unit_cost_landed_vnd) VALUES(?,1,?,'Warehouse',?,'RETURNED_REMNANT','Rack A',datetime('now'),1,2,?,?,?)");
$remnantInsert->execute(array('ADV-SEED-LONG','PARENT-LONG','10','10','REM-TEST-LONG','30000'));
$longRemnantId=(int)$db->lastInsertId();
$remnantInsert->execute(array('ADV-SEED-SHORT','PARENT-SHORT','3','3','REM-TEST-SHORT','24000'));
$shortRemnantId=(int)$db->lastInsertId();
for($i=0;$i<205;$i++)$remnantInsert->execute(array('ADV-DECOY-'.$i,'DECOY-'.$i,'4','4',sprintf('REM-DECOY-%03d',$i),null));
$wipPage=$admin->workbench()['wip'];$shortVisible=false;foreach($wipPage as $w){if((int)$w['id']===$shortRemnantId)$shortVisible=true;}
check(!$shortVisible,'oldest shortest remnant is outside the 200-row page');
check($admin->bestRemnant(1,'2.50')['remnant']['remnant_qr_code']==='REM-TEST-SHORT','server recommends shortest fit beyond the 200-row page');
fails(403,function()use($sales){$sales->bestRemnant(1,'2.50');});
fails(422,function()use($admin){$admin->bestRemnant(array(1),'2.50');});
fails(422,function()use($admin){$admin->bestRemnant(1,array('2.50'));});
fails(422,function()use($admin,$longRemnantId){writeRequest($admin,'production_wip_advance',array('stock_item_id'=>1,'project_code'=>'E003-OVERRIDE','engineer_user_id'=>5,'advance_length_meters'=>'2.50','parent_wip_id'=>$longRemnantId));});
$overrideIssue=writeRequest($admin,'production_wip_advance',array('stock_item_id'=>1,'project_code'=>'E003-OVERRIDE','engineer_user_id'=>5,'advance_length_meters'=>'2.50','parent_wip_id'=>$longRemnantId,'remnant_override_reason'=>'Physical roll is staged at the machine'));
check($overrideIssue['unit_cost_status']==='INHERITED_FROM_PARENT_WIP','override issue inherits known cost');
check((float)$db->query('SELECT unit_cost_landed_vnd FROM tt_wip_materials WHERE id='.(int)$overrideIssue['wip_id'])->fetchColumn()===30000.0,'inherited landed cost persisted');
check($admin->bestRemnant(1,'2.50')['remnant']['remnant_qr_code']==='REM-TEST-SHORT','shortest fit remains available after documented override');
$fitIssue=writeRequest($admin,'production_wip_advance',array('stock_item_id'=>1,'project_code'=>'E003-FIT','engineer_user_id'=>5,'advance_length_meters'=>'2.50','parent_wip_id'=>$shortRemnantId));
check((int)$db->query('SELECT parent_wip_id FROM tt_wip_materials WHERE id='.(int)$fitIssue['wip_id'])->fetchColumn()===$shortRemnantId,'issued WIP keeps parent remnant provenance');
check((float)$db->query('SELECT unit_cost_landed_vnd FROM tt_wip_materials WHERE id='.(int)$fitIssue['wip_id'])->fetchColumn()===24000.0,'shortest remnant landed cost inherited');
$warehouseView=(new ProductionService($db,array('id'=>2,'name'=>'Warehouse','role'=>'SALES','workshop_role'=>'WAREHOUSE','session_version'=>1)))->workbench();
$warehouseWip=null;foreach($warehouseView['wip'] as $row){if((int)$row['id']===(int)$fitIssue['wip_id']){$warehouseWip=$row;break;}}
check($warehouseWip!==null&&!array_key_exists('unit_cost_landed_vnd',$warehouseWip)&&!array_key_exists('consumed_cost_vnd',$warehouseWip)&&!array_key_exists('scrap_cost_vnd',$warehouseWip),'warehouse workbench omits WIP cost fields');
$engineerView=$engineer->workbench();$engineerWip=null;foreach($engineerView['wip'] as $row){if((int)$row['id']===(int)$fitIssue['wip_id']){$engineerWip=$row;break;}}
check($engineerWip!==null&&!array_key_exists('unit_cost_landed_vnd',$engineerWip)&&!array_key_exists('consumed_cost_vnd',$engineerWip)&&!array_key_exists('scrap_cost_vnd',$engineerWip),'engineer workbench omits own WIP cost fields');
$accountantView=(new ProductionService($db,array('id'=>4,'name'=>'Accountant','role'=>'ACCOUNTANT','session_version'=>1)))->workbench();
$accountantWip=null;foreach($accountantView['wip'] as $row){if((int)$row['id']===(int)$fitIssue['wip_id']){$accountantWip=$row;break;}}
check($accountantWip!==null&&(float)$accountantWip['unit_cost_landed_vnd']===24000.0&&$accountantWip['consumed_cost_vnd']===null,'accountant sees verified unit cost while active consumption stays unsettled');
$fitReturn=writeRequest($admin,'production_wip_return',array('wip_id'=>$fitIssue['wip_id'],'returned_length_meters'=>'0','measurement_method'=>'MANUAL_TAPE'));
check((float)$db->query('SELECT consumed_cost_vnd FROM tt_wip_materials WHERE id='.(int)$fitIssue['wip_id'])->fetchColumn()===60000.0&&(float)$db->query('SELECT scrap_cost_vnd FROM tt_wip_materials WHERE id='.(int)$fitIssue['wip_id'])->fetchColumn()===0.0,'consumed cost persists and no-scrap value is zero');
$scrapIssue=writeRequest($admin,'production_wip_advance',array('stock_item_id'=>1,'project_code'=>'E003-SCRAP','engineer_user_id'=>5,'advance_length_meters'=>'2.00','parent_wip_id'=>$longRemnantId,'remnant_override_reason'=>'Known source remnant selected for threshold case'));
$scrapReturn=writeRequest($admin,'production_wip_return',array('wip_id'=>$scrapIssue['wip_id'],'returned_length_meters'=>'1.99','measurement_method'=>'MANUAL_TAPE'));
check((float)$db->query('SELECT consumed_cost_vnd FROM tt_wip_materials WHERE id='.(int)$scrapIssue['wip_id'])->fetchColumn()===300.0&&(float)$db->query('SELECT scrap_cost_vnd FROM tt_wip_materials WHERE id='.(int)$scrapIssue['wip_id'])->fetchColumn()===59700.0&&round((float)$db->query('SELECT consumed_cost_vnd+scrap_cost_vnd FROM tt_wip_materials WHERE id='.(int)$scrapIssue['wip_id'])->fetchColumn(),2)===60000.0,'known WIP cost separates scrap below the 2 m threshold without losing value');
$accountantAfterScrap=(new ProductionService($db,array('id'=>4,'name'=>'Accountant','role'=>'ACCOUNTANT','session_version'=>1)))->workbench();$accountantScrapRow=null;foreach($accountantAfterScrap['wip'] as $row){if((int)$row['id']===(int)$scrapIssue['wip_id']){$accountantScrapRow=$row;break;}}
check($accountantScrapRow!==null&&(float)$accountantScrapRow['consumed_cost_vnd']===300.0&&(float)$accountantScrapRow['scrap_cost_vnd']===59700.0,'accountant workbench exposes separately persisted scrap value');
$cycleIssue=writeRequest($admin,'production_wip_advance',array('stock_item_id'=>1,'project_code'=>'E003-ROUNDTRIP','engineer_user_id'=>5,'advance_length_meters'=>'3.00','parent_wip_id'=>$longRemnantId,'remnant_override_reason'=>'Selected verified remnant for return-and-reissue roundtrip'));
$cycleReturn=writeRequest($admin,'production_wip_return',array('wip_id'=>$cycleIssue['wip_id'],'returned_length_meters'=>'2.02','measurement_method'=>'MANUAL_TAPE'));
$cycleRow=$db->query('SELECT * FROM tt_wip_materials WHERE id='.(int)$cycleIssue['wip_id'])->fetch();$cycleQr=$cycleRow['remnant_qr_code'];
check($cycleReturn['remnant_qr_code']===$cycleQr&&$cycleRow['status']==='RETURNED_REMNANT'&&(float)$cycleRow['available_length_meters']===2.02&&(float)$cycleRow['unit_cost_landed_vnd']===30000.0,'returned remnant keeps QR, available length, and inherited unit cost');
$resolvedCycle=$admin->remnant($cycleQr)['remnant'];$nextCycleFit=$admin->bestRemnant(1,'2.02')['remnant'];
check($resolvedCycle['remnant_qr_code']===$cycleQr,'restocked remnant QR resolves after return');
check((int)$nextCycleFit['id']===(int)$cycleIssue['wip_id'],'restocked remnant best fit expected '.$cycleIssue['wip_id'].' got '.var_export($nextCycleFit['id'],true));
$reuseIssue=writeRequest($admin,'production_wip_advance',array('stock_item_id'=>1,'project_code'=>'E003-REUSE-1','engineer_user_id'=>5,'advance_length_meters'=>'1.00','parent_wip_id'=>$cycleIssue['wip_id'],'remnant_override_reason'=>'Known-cost remnant is staged at the line'));
check((int)$db->query('SELECT parent_wip_id FROM tt_wip_materials WHERE id='.(int)$reuseIssue['wip_id'])->fetchColumn()===(int)$cycleIssue['wip_id']&&(float)$db->query('SELECT unit_cost_landed_vnd FROM tt_wip_materials WHERE id='.(int)$reuseIssue['wip_id'])->fetchColumn()===30000.0,'reissued WIP preserves QR remnant provenance and source unit cost');
writeRequest($admin,'production_wip_return',array('wip_id'=>$reuseIssue['wip_id'],'returned_length_meters'=>'0','measurement_method'=>'MANUAL_TAPE'));
$remainingCycle=(float)$db->query('SELECT available_length_meters FROM tt_wip_materials WHERE id='.(int)$cycleIssue['wip_id'])->fetchColumn();
check($remainingCycle===1.02&&$admin->remnant($cycleQr)['remnant']['remnant_qr_code']===$cycleQr,'partially reused remnant keeps only its remaining balance and QR');
$finalReuse=writeRequest($admin,'production_wip_advance',array('stock_item_id'=>1,'project_code'=>'E003-REUSE-2','engineer_user_id'=>5,'advance_length_meters'=>'1.02','parent_wip_id'=>$cycleIssue['wip_id']));
writeRequest($admin,'production_wip_return',array('wip_id'=>$finalReuse['wip_id'],'returned_length_meters'=>'0','measurement_method'=>'MANUAL_TAPE'));
$cycleTotal=(float)$db->query('SELECT SUM(consumed_cost_vnd+scrap_cost_vnd) FROM tt_wip_materials WHERE id IN('.(int)$cycleIssue['wip_id'].','.(int)$reuseIssue['wip_id'].','.(int)$finalReuse['wip_id'].')')->fetchColumn();
check((float)$db->query('SELECT available_length_meters FROM tt_wip_materials WHERE id='.(int)$cycleIssue['wip_id'])->fetchColumn()===0.0&&round($cycleTotal,2)===90000.0,'full remnant reuse exhausts balance and conserves source value');
fails(404,function()use($admin,$cycleQr){$admin->remnant($cycleQr);});
check($admin->bestRemnant(1,'0.01')['remnant']['remnant_qr_code']!==$cycleQr,'exhausted remnant QR is excluded from best-fit results');

echo 'PASS '.$count." domain assertions (SQLite smoke; MariaDB concurrency is a separate gate)\n";
