<?php
// Isolated fake fixture only. Not a production seed or deploy artifact.
$path=getenv('TTVINA_TEST_FIXTURE_PATH');
if ($path===false||$path==='') throw new RuntimeException('Set TTVINA_TEST_FIXTURE_PATH to a new disposable production-qa-d005-http-*.sqlite file');
$root=realpath(dirname(__DIR__));
$scratch=realpath($root.'/scratch');
$parent=realpath(dirname($path));
if (!$scratch||$parent!==$scratch||!preg_match('/^production-qa-d005-http-[A-Za-z0-9-]+\.sqlite$/D',basename($path))) {
    throw new RuntimeException('QA fixture path must be a new production-qa-d005-http-*.sqlite directly under project scratch');
}
if (file_exists($path)||is_link($path)) throw new RuntimeException('Refusing to overwrite existing QA fixture or follow a symlink');
$path=$scratch.DIRECTORY_SEPARATOR.basename($path);
require __DIR__.'/production_domain.php';
$db->exec("UPDATE tt_products SET sku='TEST-METER',name_vn='Local fixture material'; UPDATE tt_users SET session_version=1,must_change_password=0;
UPDATE tt_users SET employee_code='LOCAL-CNC' WHERE id=2; UPDATE tt_tool_instances SET self_checkout_enabled=1 WHERE id=2;");
$s=$db->prepare('UPDATE tt_users SET password_hash=?');$s->execute(array(password_hash('LocalTestOnly-2026',PASSWORD_BCRYPT)));
$db->exec('VACUUM INTO '.$db->quote($path));
echo "Isolated HTTP fixture ready. No production connections.\n";
