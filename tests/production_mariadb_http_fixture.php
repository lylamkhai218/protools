<?php
// Create synthetic browser/API seed data in a fresh QA schema. Never resets tables.
require dirname(__DIR__).'/public/office/production_schema.php';
if (PHP_SAPI!=='cli'||getenv('TTVINA_MARIADB_TEST_ALLOW_SEED')!=='1') throw new RuntimeException('Explicit CLI QA fixture seed opt-in is required');
$keys=array('TTVINA_MARIADB_TEST_PORT','TTVINA_MARIADB_TEST_DATABASE','TTVINA_MARIADB_TEST_USER','TTVINA_MARIADB_TEST_PASSWORD','TTVINA_MARIADB_TEST_DATADIR');
$cfg=array();foreach($keys as$key){$value=getenv($key);if($value===false||$value==='')throw new RuntimeException('Missing isolated MariaDB setting: '.$key);$cfg[$key]=$value;}
if(!preg_match('/^\d{1,5}$/D',$cfg['TTVINA_MARIADB_TEST_PORT'])||(int)$cfg['TTVINA_MARIADB_TEST_PORT']<1024||(int)$cfg['TTVINA_MARIADB_TEST_PORT']>65535)throw new RuntimeException('Invalid isolated MariaDB port');
if(!preg_match('/^protools_qa_[a-z0-9_]+$/D',$cfg['TTVINA_MARIADB_TEST_DATABASE']))throw new RuntimeException('QA schema must use the disposable protools_qa_ prefix');
$root=realpath(dirname(__DIR__));$scratch=realpath($root.'/scratch');$expected=realpath($cfg['TTVINA_MARIADB_TEST_DATADIR']);
if(!$scratch||!$expected||dirname(dirname($expected))!==$scratch||basename($expected)!=='data'||!preg_match('/^mariadb-qa-[a-f0-9]{12}$/D',basename(dirname($expected))))throw new RuntimeException('Datadir must be a unique scratch/mariadb-qa-*/data path');
$pdo=new PDO('mysql:host=127.0.0.1;port='.(int)$cfg['TTVINA_MARIADB_TEST_PORT'].';dbname='.$cfg['TTVINA_MARIADB_TEST_DATABASE'].';charset=utf8mb4',$cfg['TTVINA_MARIADB_TEST_USER'],$cfg['TTVINA_MARIADB_TEST_PASSWORD'],array(PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,PDO::ATTR_EMULATE_PREPARES=>false,PDO::ATTR_TIMEOUT=>1));
$identity=$pdo->query('SELECT @@datadir AS datadir, @@port AS port, @@bind_address AS bind_address, DATABASE() AS db_name')->fetch(PDO::FETCH_ASSOC);
$actual=realpath(rtrim($identity['datadir'],'\\/'));
if(!$identity||$actual!==$expected||(int)$identity['port']!==(int)$cfg['TTVINA_MARIADB_TEST_PORT']||$identity['bind_address']!=='127.0.0.1'||$identity['db_name']!==$cfg['TTVINA_MARIADB_TEST_DATABASE'])throw new RuntimeException('Fresh QA database identity mismatch; refusing to seed');
if($pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN))throw new RuntimeException('Refusing to seed a non-empty QA schema');
$project=dirname(__DIR__);
$pdo->exec(file_get_contents($project.'/public/office/001_initial_schema.sql'));
$ddl=explode('-- 4. SEED',file_get_contents($project.'/public/office/007_production_tool_and_wip.sql'))[0];
$pdo->exec($ddl);
production_migrate($pdo);production_migrate($pdo);
$users=$pdo->prepare('INSERT INTO tt_users(id,email,password_hash,full_name,role,status,workshop_role) VALUES(?,?,?,?,?,1,?)');
foreach(array(array(1,'admin@example.invalid','Local Admin','ADMIN',null),array(2,'cnc@example.invalid','Local CNC','SALES','CNC'),array(3,'inspector@example.invalid','Local Inspector','SALES','INSPECTOR'),array(4,'warehouse@example.invalid','Local Warehouse','WAREHOUSE',null)) as $u)$users->execute(array($u[0],$u[1],password_hash('LocalTestOnly-2026',PASSWORD_BCRYPT),$u[2],$u[3],$u[4]));
$pdo->exec("INSERT INTO tt_tool_instances(id,tool_code,tool_name,category_prefix,current_status,current_location,self_checkout_enabled) VALUES(1,'D005-HTTP-001','QA scan fixture','NN','NEW','WAREHOUSE',1),(2,'D005-HTTP-002','QA spare fixture','NN','NEW','WAREHOUSE',1),(3,'D005-BROWSER-003','QA browser +24h fixture','NN','NEW','WAREHOUSE',1),(4,'D005-BROWSER-004','QA browser -24h fixture','NN','NEW','WAREHOUSE',1)");
$pdo->exec("INSERT INTO tt_products(id,sku,name_vn,unit) VALUES(1,'QA-METER','Local QA fixture','m'); INSERT INTO tt_stock_items(id,product_id,qty_on_hand,qty_reserved,location_code) VALUES(1,1,100,0,'QA rack')");
echo 'PASS fresh MariaDB HTTP fixture seeded; no existing table was reset'.PHP_EOL;
