<?php
// Test-only router; fail closed if a caller exposes it beyond loopback.
$remote=isset($_SERVER['REMOTE_ADDR'])?(string)$_SERVER['REMOTE_ADDR']:'';
if (!in_array($remote,array('127.0.0.1','::1'),true)) {
    http_response_code(403);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(array('ok'=>false));
    return true;
}
$root=realpath(dirname(__DIR__));
$scratch=$root?realpath($root.'/scratch'):false;
$marker=getenv('TTVINA_QA_HTTP_MARKER');
$sessionDir=getenv('TTVINA_QA_SESSION_PATH');
$sessionPath=$sessionDir?realpath($sessionDir):false;
$rateDir=getenv('TTVINA_QA_RATE_LIMIT_DIR');
$ratePath=$rateDir?realpath($rateDir):false;
$ratePathValid=true;
if ($rateDir!==false&&$rateDir!=='') $ratePathValid=$ratePath&&dirname($ratePath)===$scratch&&is_writable($ratePath)&&preg_match('/^production-qa-d005-http-ratelimit-[A-Za-z0-9-]+$/D',basename($ratePath));
if ($marker) {
    if (!$scratch||!$sessionPath||dirname($sessionPath)!==$scratch||!is_writable($sessionPath)||!preg_match('/^production-qa-d005-http-session-[A-Za-z0-9-]+$/D',basename($sessionPath))||!$ratePathValid) {
        http_response_code(503);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(array('ok'=>false,'error'=>'Invalid isolated QA session or rate-limit directory'));
        return true;
    }
    session_save_path($sessionPath);
}
$path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
function ttvina_qa_identity_matches($backend,$scratch) {
    global $ratePath;
    $root=realpath(dirname(__DIR__));
    if (!$root||!$scratch) return false;
    if (!defined('TELEGRAM_BOT_TOKEN')) define('TELEGRAM_BOT_TOKEN','');
    if (!defined('TELEGRAM_CHAT_ID')) define('TELEGRAM_CHAT_ID','');
    if ($backend==='sqlite') {
        $fixture=getenv('TTVINA_TEST_SQLITE');
        $realFixture=$fixture?realpath($fixture):false;
        if (!$realFixture||dirname($realFixture)!==$scratch||!preg_match('/^production-qa-d005-http-[A-Za-z0-9-]+\.sqlite$/D',basename($realFixture))) return false;
        require_once $root.'/public/office/config.php';
        $pdo=get_db();
        if ($pdo->getAttribute(PDO::ATTR_DRIVER_NAME)!=='sqlite') return false;
        $dbFile=$pdo->query('PRAGMA database_list')->fetch(PDO::FETCH_ASSOC);
        return $dbFile&&isset($dbFile['file'])&&realpath($dbFile['file'])===$realFixture;
    }
    if ($backend!=='mariadb') return false;
    if (!$ratePath) return false;
    $expectedDir=getenv('TTVINA_MARIADB_TEST_DATADIR');
    $expectedDatabase=getenv('TTVINA_MARIADB_TEST_DATABASE');
    $expectedPort=getenv('TTVINA_MARIADB_TEST_PORT');
    $configFile=getenv('TTVINA_CONFIG_FILE');
    $realExpected=$expectedDir?realpath($expectedDir):false;
    $realConfig=$configFile?realpath($configFile):false;
    $portValid=$expectedPort!==false&&preg_match('/^\d{1,5}$/D',$expectedPort)&&(int)$expectedPort>=1024&&(int)$expectedPort<=65535;
    $user=getenv('DB_USER');
    $staticChecks=array(
        'scratch_datadir'=>(bool)$realExpected&&dirname(dirname($realExpected))===$scratch&&basename($realExpected)==='data',
        'run_id_match'=>(bool)$realExpected&&preg_match('/^mariadb-qa-([a-f0-9]{12})$/D',basename(dirname($realExpected)),$match)&&preg_match('/^protools_qa_http_([a-f0-9]{12})$/D',(string)$expectedDatabase,$dbMatch)&&$match[1]===$dbMatch[1],
        'port_valid'=>$portValid,
        'sqlite_disabled'=>in_array(getenv('TTVINA_TEST_SQLITE'),array(false,''),true),
        'loopback_host'=>getenv('DB_HOST')==='127.0.0.1',
        'schema_matches'=>getenv('DB_NAME')===$expectedDatabase,
        'port_matches'=>getenv('DB_PORT')===$expectedPort,
        'app_user_valid'=>(bool)preg_match('/^qa_app_[a-f0-9]{12}$/D',(string)$user),
        'app_user_matches'=>(bool)$realExpected&&$user==='qa_app_'.$match[1],
        'config_is_run_scoped'=>(bool)$realConfig&&basename($realConfig)==='office.config.local.php'&&dirname($realConfig)===dirname($realExpected)
    );
    if (in_array(false,$staticChecks,true)) {
        error_log('D005 API identity config checks failed: '.json_encode(array_keys(array_filter($staticChecks,function($passed){return !$passed;}))));
        return false;
    }
    require_once $root.'/public/office/config.php';
    $pdo=get_db();
    $identity=$pdo->query('SELECT @@datadir AS datadir, @@port AS port, @@bind_address AS bind_address, DATABASE() AS db_name, VERSION() AS db_version, CURRENT_USER() AS current_account')->fetch(PDO::FETCH_ASSOC);
    $actual=$identity?realpath(rtrim($identity['datadir'],'\\/')):false;
    $identityMatches=$identity&&$actual===$realExpected&&(int)$identity['port']===(int)$expectedPort&&$identity['bind_address']==='127.0.0.1'&&$identity['db_name']===$expectedDatabase&&strpos($identity['current_account'],$user.'@')===0&&$pdo->getAttribute(PDO::ATTR_DRIVER_NAME)==='mysql'&&TELEGRAM_BOT_TOKEN===''&&TELEGRAM_CHAT_ID==='';
    if (!$identityMatches) error_log('D005 API identity values did not match run-scoped expectations');
    return (bool)$identityMatches;
}
if (!$marker||strlen((string)$marker)<24||!preg_match('/^[A-Za-z0-9-]+$/D',(string)$marker)) {
    http_response_code(503);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(array('ok'=>false,'error'=>'QA marker missing; test router fails closed'));
    return true;
}
if ($path!=='/_qa_health'&&(preg_match('#^/office/api\.php$#',$path)||preg_match('#^/office/san-xuat(?:/.*)?$#',$path))) {
    $backend=getenv('TTVINA_QA_HTTP_BACKEND');
    if (!$backend) $backend='sqlite';
    try { $identityOk=ttvina_qa_identity_matches($backend,$scratch); }
    catch (Exception $error) { error_log('D005 API identity preflight error: '.$error->getMessage()); $identityOk=false; }
    if (!$identityOk) {
        http_response_code(503);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(array('ok'=>false,'error'=>'QA API identity invalid'));
        return true;
    }
}
if ($path==='/office/api.php'&&isset($_SERVER['HTTP_X_TTVINA_QA_RACE'])) {
    $raceMarker=(string)$_SERVER['HTTP_X_TTVINA_QA_RACE'];
    $raceLane=isset($_SERVER['HTTP_X_TTVINA_QA_RACE_LANE'])?(string)$_SERVER['HTTP_X_TTVINA_QA_RACE_LANE']:'';
    $raceDir=getenv('TTVINA_QA_RACE_DIR');
    $realRaceDir=$raceDir?realpath($raceDir):false;
    $expectedDir=getenv('TTVINA_MARIADB_TEST_DATADIR');
    $realExpected=$expectedDir?realpath($expectedDir):false;
    if (!hash_equals((string)$marker,$raceMarker)||!in_array($raceLane,array('one','two'),true)||!$realRaceDir||!$realExpected||dirname($realRaceDir)!==dirname($realExpected)||basename($realRaceDir)!=='race-gate') {
        http_response_code(503);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(array('ok'=>false,'error'=>'Invalid isolated QA race gate'));
        return true;
    }
    $readyFile=$realRaceDir.'/'.$raceLane.'.ready';
    $readyHandle=@fopen($readyFile,'x');
    if (!$readyHandle) {
        http_response_code(503);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(array('ok'=>false,'error'=>'QA race gate lane already used'));
        return true;
    }
    fwrite($readyHandle,(string)getmypid());
    fclose($readyHandle);
    $otherFile=$realRaceDir.($raceLane==='one'?'/two.ready':'/one.ready');
    $deadline=microtime(true)+10;
    while (!is_file($otherFile)&&microtime(true)<$deadline) usleep(10000);
    if (!is_file($otherFile)) {
        http_response_code(503);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(array('ok'=>false,'error'=>'QA race gate timed out'));
        return true;
    }
    $pidOne=trim((string)@file_get_contents($realRaceDir.'/one.ready'));
    $pidTwo=trim((string)@file_get_contents($realRaceDir.'/two.ready'));
    if (!preg_match('/^[0-9]+$/D',$pidOne)||!preg_match('/^[0-9]+$/D',$pidTwo)||$pidOne===$pidTwo) {
        http_response_code(503);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(array('ok'=>false,'error'=>'QA race requests did not reach separate PHP processes'));
        return true;
    }
    header('X-QA-Race-Workers: '.$pidOne.','.$pidTwo);
}
if ($path==='/_qa_health') {
    if (!$marker||!$sessionPath||!$scratch) {
        http_response_code(503);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(array('ok'=>false));
        return true;
    }
    $backend=getenv('TTVINA_QA_HTTP_BACKEND');
    if (!$backend) $backend='sqlite';
    $health=array('ok'=>true,'marker'=>$marker,'backend'=>$backend,'session_path'=>$sessionPath,'rate_limit_path'=>$ratePath?:null,'php_version'=>PHP_VERSION);
    if ($backend==='sqlite') {
        $fixture=getenv('TTVINA_TEST_SQLITE');
        $realFixture=$fixture?realpath($fixture):false;
        if (!$realFixture||dirname($realFixture)!==$scratch||!preg_match('/^production-qa-d005-http-[A-Za-z0-9-]+\.sqlite$/D',basename($realFixture))) {
            http_response_code(503);
            header('Content-Type: application/json; charset=utf-8');
            echo json_encode(array('ok'=>false));
            return true;
        }
        $health['sqlite']=$realFixture;
    } elseif ($backend==='mariadb') {
        $expectedDir=getenv('TTVINA_MARIADB_TEST_DATADIR');
        $expectedDatabase=getenv('TTVINA_MARIADB_TEST_DATABASE');
        $expectedPort=getenv('TTVINA_MARIADB_TEST_PORT');
        $configFile=getenv('TTVINA_CONFIG_FILE');
        $realExpected=$expectedDir?realpath($expectedDir):false;
        $realConfig=$configFile?realpath($configFile):false;
        $portValid=$expectedPort!==false&&preg_match('/^\d{1,5}$/D',$expectedPort)&&(int)$expectedPort>=1024&&(int)$expectedPort<=65535;
        if (!$realExpected||dirname(dirname($realExpected))!==$scratch||basename($realExpected)!=='data'||!preg_match('/^mariadb-qa-[a-f0-9]{12}$/D',basename(dirname($realExpected)))||!preg_match('/^protools_qa_[a-z0-9_]+$/D',(string)$expectedDatabase)||!$portValid||getenv('DB_HOST')!=='127.0.0.1'||getenv('DB_NAME')!==$expectedDatabase||!$realConfig||basename($realConfig)!=='office.config.local.php'||dirname($realConfig)!==dirname($realExpected)) {
            http_response_code(503);
            header('Content-Type: application/json; charset=utf-8');
            echo json_encode(array('ok'=>false,'error'=>'Invalid isolated QA database configuration'));
            return true;
        }
        try {
            require_once dirname(__DIR__).'/public/office/config.php';
            $pdo=get_db();
            $identity=$pdo->query('SELECT @@datadir AS datadir, @@port AS port, @@bind_address AS bind_address, DATABASE() AS db_name, VERSION() AS db_version, CURRENT_USER() AS current_account')->fetch(PDO::FETCH_ASSOC);
            $realActual=realpath(rtrim($identity['datadir'],'\\/'));
            if (!$identity||$realActual!==$realExpected||(int)$identity['port']!==(int)$expectedPort||$identity['bind_address']!=='127.0.0.1'||$identity['db_name']!==$expectedDatabase||!defined('TELEGRAM_BOT_TOKEN')||TELEGRAM_BOT_TOKEN!==''||!defined('TELEGRAM_CHAT_ID')||TELEGRAM_CHAT_ID!=='') {
                http_response_code(503);
                header('Content-Type: application/json; charset=utf-8');
                echo json_encode(array('ok'=>false,'error'=>'QA database identity or no-network notification guard mismatch'));
                return true;
            }
            $health['database']=$identity['db_name'];
            $health['datadir']=$realActual;
            $health['port']=(int)$identity['port'];
            $health['bind_address']=$identity['bind_address'];
            $health['db_version']=$identity['db_version'];
            $health['current_user']=$identity['current_account'];
            $health['driver']=$pdo->getAttribute(PDO::ATTR_DRIVER_NAME);
        } catch (Exception $error) {
            http_response_code(503);
            header('Content-Type: application/json; charset=utf-8');
            echo json_encode(array('ok'=>false,'error'=>'QA database unavailable'));
            return true;
        }
    } else {
        http_response_code(503);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(array('ok'=>false));
        return true;
    }
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($health);
    return true;
}
if(preg_match('#^/office/san-xuat(?:/.*)?$#',$path)) {require dirname(__DIR__).'/public/office/san-xuat.php';return true;}
return false;
