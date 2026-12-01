param([switch]$RunBrowser)

$ErrorActionPreference = 'Stop'

$repo = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$scratch = (Resolve-Path -LiteralPath (Join-Path $repo 'scratch')).Path
$mysqlBase = (Resolve-Path -LiteralPath (Join-Path $scratch 'mariadb-runtime\mariadb-10.6.23-winx64')).Path
$mysqlBin = Join-Path $mysqlBase 'bin'
$mysqlInstall = Join-Path $mysqlBin 'mysql_install_db.exe'
$mysqld = Join-Path $mysqlBin 'mysqld.exe'
$mysql = Join-Path $mysqlBin 'mysql.exe'
$mysqlAdmin = Join-Path $mysqlBin 'mysqladmin.exe'
$php = Join-Path $repo 'scratch\php\php.exe'
$node = (Get-Command node -ErrorAction Stop).Source
$browserBinary = $null
if ($RunBrowser) {
    $browserCandidates = @()
    if ($env:TTVINA_QA_CHROME_BIN) { $browserCandidates += $env:TTVINA_QA_CHROME_BIN }
    $browserCandidates += @(
        (Join-Path ([Environment]::GetFolderPath('ProgramFilesX86')) 'Google\Chrome\Application\chrome.exe'),
        (Join-Path ([Environment]::GetFolderPath('ProgramFiles')) 'Google\Chrome\Application\chrome.exe'),
        (Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'Google\Chrome\Application\chrome.exe'),
        (Join-Path ([Environment]::GetFolderPath('ProgramFilesX86')) 'Microsoft\Edge\Application\msedge.exe'),
        (Join-Path ([Environment]::GetFolderPath('ProgramFiles')) 'Microsoft\Edge\Application\msedge.exe')
    )
    $browserBinary = $browserCandidates | Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Leaf) } | Select-Object -First 1
    if (-not $browserBinary) { throw 'RunBrowser requested but no local Chrome/Edge executable was found. Set TTVINA_QA_CHROME_BIN to a Chromium binary.' }
}
foreach ($required in @($mysqlInstall, $mysqld, $mysql, $mysqlAdmin, $php)) {
    if (-not (Test-Path -LiteralPath $required -PathType Leaf)) { throw "Required local test binary missing: $required" }
}
$mariaDbVersion = (& $mysqld --version 2>&1 | Out-String).Trim()
if ($LASTEXITCODE -ne 0 -or $mariaDbVersion -notmatch 'Ver 10\.6\.23-MariaDB') { throw "Expected MariaDB 10.6.23 binary, got: $mariaDbVersion" }
Write-Output "MariaDB QA binary: $mariaDbVersion"

$suffix = [Guid]::NewGuid().ToString('N').Substring(0, 12)
$qaRoot = Join-Path $scratch "mariadb-qa-$suffix"
$dataDir = Join-Path $qaRoot 'data'
$tmpDir = Join-Path $qaRoot 'tmp'
$raceGateDir = Join-Path $qaRoot 'race-gate'
$sessionDir = Join-Path $scratch "production-qa-d005-http-session-$suffix"
$rateLimitDir = Join-Path $scratch "production-qa-d005-http-ratelimit-$suffix"
$configFile = Join-Path $qaRoot 'office.config.local.php'
$iniFile = Join-Path $qaRoot 'qa.ini'
$seedSql = Join-Path $qaRoot 'seed-access.sql'
$stdoutLog = Join-Path $qaRoot 'mysqld.stdout.log'
$stderrLog = Join-Path $qaRoot 'mysqld.stderr.log'
$httpStdout = Join-Path $qaRoot 'php.stdout.log'
$httpStderr = Join-Path $qaRoot 'php.stderr.log'
$httpStdout2 = Join-Path $qaRoot 'php2.stdout.log'
$httpStderr2 = Join-Path $qaRoot 'php2.stderr.log'
$browserProfile = Join-Path $qaRoot 'chrome-profile'
$database = "protools_qa_http_$suffix"
$seedUser = "qa_seed_$suffix"
$appUser = "qa_app_$suffix"
$rootPassword = [Guid]::NewGuid().ToString('N')
$seedPassword = [Guid]::NewGuid().ToString('N')
$appPassword = [Guid]::NewGuid().ToString('N')
$marker = [Guid]::NewGuid().ToString('N') + [Guid]::NewGuid().ToString('N')
$mysqlPort = 0
$httpPort = 0
$httpPort2 = 0
$dbProcess = $null
$phpProcess = $null
$phpProcess2 = $null
$ownedQaRoot = $false
$ownedSessionDir = $false
$ownedRateLimitDir = $false
$preserveQaArtifacts = $false
$diagnosticsPrinted = $false
$previousEnvironment = @{}
$environmentKeys = @(
    'DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASS', 'DB_PORT', 'TTVINA_CONFIG_FILE', 'TTVINA_TEST_SQLITE',
    'TTVINA_MARIADB_TEST_PORT', 'TTVINA_MARIADB_TEST_DATABASE', 'TTVINA_MARIADB_TEST_USER',
    'TTVINA_MARIADB_TEST_PASSWORD', 'TTVINA_MARIADB_TEST_DATADIR', 'TTVINA_MARIADB_TEST_ALLOW_RESET',
    'TTVINA_MARIADB_TEST_ALLOW_SEED', 'TTVINA_MARIADB_TEST_ALLOW_HTTP_HELPER', 'TTVINA_QA_HTTP_BACKEND',
    'TTVINA_QA_HTTP_BASE', 'TTVINA_QA_HTTP_BASE_2', 'TTVINA_QA_HTTP_MARKER', 'TTVINA_QA_SESSION_PATH', 'TTVINA_QA_RATE_LIMIT_DIR', 'TTVINA_QA_PHP_BIN',
    'TTVINA_QA_RACE_DIR',
    'TTVINA_QA_CHROME_BIN', 'TTVINA_QA_BROWSER_PROFILE',
    'TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID', 'TTVINA_SECRET_KEY'
)
foreach ($key in $environmentKeys) { $previousEnvironment[$key] = [Environment]::GetEnvironmentVariable($key, 'Process') }

function Set-QAEnvironment([string]$Name, [AllowNull()][string]$Value) {
    [Environment]::SetEnvironmentVariable($Name, $Value, 'Process')
}

function Get-FreeLoopbackPort {
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
    $listener.Start()
    try { return [int]$listener.LocalEndpoint.Port }
    finally { $listener.Stop() }
}

function Invoke-QAProgram([string]$FilePath, [string[]]$Arguments, [string]$Label) {
    & $FilePath @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Label failed with exit code $LASTEXITCODE" }
}

function Wait-QAProcess([System.Diagnostics.Process]$Process, [int]$TimeoutSeconds, [string]$Label) {
    if ($Process.WaitForExit($TimeoutSeconds * 1000)) { return }
    throw "$Label did not stop within $TimeoutSeconds seconds"
}

function Remove-OwnedQADirectory([string]$Path, [string]$ExpectedParent, [string]$ExpectedName, [bool]$Owned) {
    if (-not $Owned -or -not (Test-Path -LiteralPath $Path)) { return }
    $item = Get-Item -LiteralPath $Path -Force
    if (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) { throw "Refusing to recursively remove a reparse point: $Path" }
    $resolved = [IO.Path]::GetFullPath($item.FullName).TrimEnd('\')
    if ([IO.Path]::GetDirectoryName($resolved) -ne $ExpectedParent -or [IO.Path]::GetFileName($resolved) -ne $ExpectedName) { throw "Refusing cleanup outside the owned QA directory: $resolved" }
    Remove-Item -LiteralPath $resolved -Recurse -Force
}

try {
    foreach ($plannedPath in @($qaRoot, $sessionDir, $rateLimitDir)) {
        if (Test-Path -LiteralPath $plannedPath) { throw "Refusing to reuse an existing QA path: $plannedPath" }
    }
    New-Item -ItemType Directory -Path $qaRoot | Out-Null
    $ownedQaRoot = $true
    New-Item -ItemType Directory -Path $dataDir, $tmpDir, $raceGateDir | Out-Null
    New-Item -ItemType Directory -Path $sessionDir | Out-Null
    $ownedSessionDir = $true
    $mysqlPort = Get-FreeLoopbackPort
    do { $httpPort = Get-FreeLoopbackPort } while ($httpPort -eq $mysqlPort)
    do { $httpPort2 = Get-FreeLoopbackPort } while ($httpPort2 -in @($mysqlPort, $httpPort))
    $mysqlBaseIni = $mysqlBase.Replace('\', '/')
    $dataIni = $dataDir.Replace('\', '/')
    $tmpIni = $tmpDir.Replace('\', '/')
    $logIni = (Join-Path $qaRoot 'mysqld.err.log').Replace('\', '/')
    $pidIni = (Join-Path $qaRoot 'mysqld.pid').Replace('\', '/')
    $ini = @"
[mysqld]
basedir=$mysqlBaseIni
datadir=$dataIni
tmpdir=$tmpIni
port=$mysqlPort
bind-address=127.0.0.1
pid-file=$pidIni
log-error=$logIni
character-set-server=utf8mb4
collation-server=utf8mb4_unicode_ci

[client]
host=127.0.0.1
port=$mysqlPort
user=root
password=$rootPassword
"@
    Set-Content -LiteralPath $iniFile -Value $ini -Encoding ASCII

    Invoke-QAProgram $mysqlInstall @('-d', $dataDir, '-p', $rootPassword, '-P', [string]$mysqlPort, '-c', $iniFile, '-s') 'Fresh QA datadir initialization'

    $dbProcess = Start-Process -FilePath $mysqld -ArgumentList @("--defaults-file=`"$iniFile`"", '--console') -WindowStyle Hidden -PassThru -RedirectStandardOutput $stdoutLog -RedirectStandardError $stderrLog
    $ready = $false
    $deadline = [DateTime]::UtcNow.AddSeconds(30)
    while ([DateTime]::UtcNow -lt $deadline) {
        if ($dbProcess.HasExited) { throw "MariaDB stopped during startup. See $stderrLog" }
        $readyLog = Join-Path $qaRoot 'mysqld.err.log'
        $readyLogs = @($stderrLog, $readyLog, $stdoutLog) | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf }
        if ($readyLogs.Count -gt 0 -and (Select-String -LiteralPath $readyLogs -Pattern 'ready for connections' -Quiet)) {
            $ready = $true
            break
        }
        Start-Sleep -Milliseconds 250
    }
    if (-not $ready) { throw "MariaDB did not report readiness on loopback port $mysqlPort. See $stderrLog" }
    $identityLine = (& $mysql "--defaults-file=$iniFile" --batch --raw --skip-column-names -e 'SELECT @@datadir, @@port, @@bind_address, VERSION()' 2>&1 | Out-String).Trim()
    if ($LASTEXITCODE -ne 0) { throw "MariaDB root identity preflight failed before QA DDL: $identityLine" }
    $identityFields = $identityLine.Split([char]9)
    if ($identityFields.Count -ne 4) { throw "Unexpected MariaDB identity preflight output before QA DDL: $identityLine" }
    $actualDataDir = [IO.Path]::GetFullPath($identityFields[0].TrimEnd('\', '/')).TrimEnd('\')
    $expectedDataDir = [IO.Path]::GetFullPath($dataDir).TrimEnd('\')
    if ($actualDataDir -ine $expectedDataDir -or [int]$identityFields[1] -ne $mysqlPort -or $identityFields[2] -ne '127.0.0.1' -or $identityFields[3] -notmatch '^10\.6\.23-MariaDB(?:-|$)') {
        throw "MariaDB root identity preflight rejected a non-QA target before DDL: $identityLine"
    }
    Write-Output "PASS pre-DDL MariaDB identity: datadir=$actualDataDir port=$mysqlPort bind=127.0.0.1 version=$($identityFields[3])"

    $sql = @"
CREATE DATABASE $database CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER '$seedUser'@'127.0.0.1' IDENTIFIED BY '$seedPassword';
CREATE USER '$seedUser'@'localhost' IDENTIFIED BY '$seedPassword';
GRANT ALL PRIVILEGES ON $database.* TO '$seedUser'@'127.0.0.1';
GRANT ALL PRIVILEGES ON $database.* TO '$seedUser'@'localhost';
CREATE USER '$appUser'@'127.0.0.1' IDENTIFIED BY '$appPassword';
CREATE USER '$appUser'@'localhost' IDENTIFIED BY '$appPassword';
GRANT SELECT, INSERT, UPDATE, DELETE ON $database.* TO '$appUser'@'127.0.0.1';
GRANT SELECT, INSERT, UPDATE, DELETE ON $database.* TO '$appUser'@'localhost';
FLUSH PRIVILEGES;
"@
    Set-Content -LiteralPath $seedSql -Value $sql -Encoding ASCII
    Get-Content -LiteralPath $seedSql -Raw | & $mysql "--defaults-file=$iniFile" --batch --show-warnings
    if ($LASTEXITCODE -ne 0) { throw "QA schema and scoped account creation failed with exit code $LASTEXITCODE" }

    $phpConfig = @'
<?php
$scratch = realpath(dirname(__DIR__));
$expected = realpath(__DIR__ . '/data');
$configured = getenv('TTVINA_MARIADB_TEST_DATADIR');
$expectedDatabase = getenv('TTVINA_MARIADB_TEST_DATABASE');
$expectedPort = getenv('TTVINA_MARIADB_TEST_PORT');
$appUser = getenv('DB_USER');
$appPassword = getenv('DB_PASS');
if (!$scratch || !$expected || !$configured || realpath($configured) !== $expected
    || dirname(dirname($expected)) !== $scratch || basename($expected) !== 'data'
    || !preg_match('/^mariadb-qa-([a-f0-9]{12})$/D', basename(dirname($expected)), $match)
    || !preg_match('/^protools_qa_http_([a-f0-9]{12})$/D', (string)$expectedDatabase, $dbMatch)
    || $match[1] !== $dbMatch[1]
    || getenv('TTVINA_QA_HTTP_BACKEND') !== 'mariadb'
    || (getenv('TTVINA_TEST_SQLITE') !== false && getenv('TTVINA_TEST_SQLITE') !== '')
    || getenv('DB_HOST') !== '127.0.0.1' || getenv('DB_NAME') !== $expectedDatabase
    || getenv('DB_PORT') !== $expectedPort || !preg_match('/^[0-9]{1,5}$/D', (string)$expectedPort)
    || !preg_match('/^qa_app_[a-f0-9]{12}$/D', (string)$appUser) || $appUser !== 'qa_app_'.$match[1]
    || !is_string($appPassword) || $appPassword === '') {
    throw new RuntimeException('Refusing non-isolated D005 MariaDB HTTP configuration');
}
define('DB_HOST', '127.0.0.1');
define('DB_NAME', $expectedDatabase);
define('DB_USER', $appUser);
define('DB_PASS', $appPassword);
define('TELEGRAM_BOT_TOKEN', '');
define('TELEGRAM_CHAT_ID', '');
'@
    Set-Content -LiteralPath $configFile -Value $phpConfig -Encoding ASCII
    if (-not (Test-Path -LiteralPath $configFile -PathType Leaf)) { throw 'Explicit QA config was not created' }

    Set-QAEnvironment 'TTVINA_MARIADB_TEST_PORT' ([string]$mysqlPort)
    Set-QAEnvironment 'TTVINA_MARIADB_TEST_DATABASE' $database
    Set-QAEnvironment 'TTVINA_MARIADB_TEST_USER' $seedUser
    Set-QAEnvironment 'TTVINA_MARIADB_TEST_PASSWORD' $seedPassword
    Set-QAEnvironment 'TTVINA_MARIADB_TEST_DATADIR' $dataDir
    Set-QAEnvironment 'TTVINA_MARIADB_TEST_ALLOW_SEED' '1'
    Invoke-QAProgram $php @((Join-Path $repo 'tests/production_mariadb_http_fixture.php')) 'MariaDB HTTP QA seed'
    Set-QAEnvironment 'TTVINA_MARIADB_TEST_ALLOW_SEED' $null

    Set-QAEnvironment 'DB_HOST' '127.0.0.1'
    Set-QAEnvironment 'DB_NAME' $database
    Set-QAEnvironment 'DB_PORT' ([string]$mysqlPort)
    Set-QAEnvironment 'DB_USER' $appUser
    Set-QAEnvironment 'DB_PASS' $appPassword
    Set-QAEnvironment 'TTVINA_MARIADB_TEST_USER' $appUser
    Set-QAEnvironment 'TTVINA_MARIADB_TEST_PASSWORD' $appPassword
    Set-QAEnvironment 'TTVINA_CONFIG_FILE' $configFile
    Set-QAEnvironment 'TTVINA_TEST_SQLITE' ''
    Set-QAEnvironment 'TTVINA_QA_HTTP_BACKEND' 'mariadb'
    Set-QAEnvironment 'TTVINA_QA_HTTP_BASE' "http://127.0.0.1:$httpPort"
    Set-QAEnvironment 'TTVINA_QA_HTTP_BASE_2' "http://127.0.0.1:$httpPort2"
    Set-QAEnvironment 'TTVINA_QA_HTTP_MARKER' $marker
    Set-QAEnvironment 'TTVINA_QA_RACE_DIR' $raceGateDir
    Set-QAEnvironment 'TTVINA_QA_SESSION_PATH' $sessionDir
    New-Item -ItemType Directory -Path $rateLimitDir | Out-Null
    $ownedRateLimitDir = $true
    Set-QAEnvironment 'TTVINA_QA_RATE_LIMIT_DIR' $rateLimitDir
    Set-QAEnvironment 'TELEGRAM_BOT_TOKEN' ''
    Set-QAEnvironment 'TELEGRAM_CHAT_ID' ''
    Set-QAEnvironment 'TTVINA_SECRET_KEY' ''
    foreach ($flag in @('TTVINA_MARIADB_TEST_ALLOW_RESET', 'TTVINA_MARIADB_TEST_ALLOW_SEED', 'TTVINA_MARIADB_TEST_ALLOW_HTTP_HELPER')) { Set-QAEnvironment $flag $null }

    $router = Join-Path $repo 'tests/production_router.php'
    $public = Join-Path $repo 'public'
    $phpArgs = "-S 127.0.0.1:$httpPort -t `"$public`" `"$router`""
    $phpProcess = Start-Process -FilePath $php -ArgumentList $phpArgs -WindowStyle Hidden -PassThru -RedirectStandardOutput $httpStdout -RedirectStandardError $httpStderr
    $phpArgs2 = "-S 127.0.0.1:$httpPort2 -t $public $router"
    $phpProcess2 = Start-Process -FilePath $php -ArgumentList $phpArgs2 -WindowStyle Hidden -PassThru -RedirectStandardOutput $httpStdout2 -RedirectStandardError $httpStderr2
    Set-QAEnvironment 'TTVINA_QA_PHP_BIN' $php
    Set-QAEnvironment 'TTVINA_MARIADB_TEST_ALLOW_HTTP_HELPER' '1'
    try {
        Invoke-QAProgram $node @((Join-Path $repo 'tests/production_d005_mariadb_http_test.mjs')) 'D005 PHP HTTP over MariaDB acceptance'
        if ($RunBrowser) {
            Set-QAEnvironment 'TTVINA_QA_CHROME_BIN' $browserBinary
            Set-QAEnvironment 'TTVINA_QA_BROWSER_PROFILE' $browserProfile
            Invoke-QAProgram $node @((Join-Path $repo 'tests/production_d005_mariadb_browser_test.mjs')) 'D005 real Chromium UI retry and clock-skew subgate'
            if (Test-Path -LiteralPath (Join-Path $browserProfile 'cleanup-failed.txt') -PathType Leaf) { $preserveQaArtifacts = $true }
        }
    } catch {
        foreach ($diagnostic in @(
            @{ Label = 'PHP HTTP stderr'; Path = $httpStderr },
            @{ Label = 'PHP HTTP worker 2 stderr'; Path = $httpStderr2 },
            @{ Label = 'MariaDB stderr'; Path = $stderrLog },
            @{ Label = 'MariaDB server log'; Path = (Join-Path $qaRoot 'mysqld.err.log') }
        )) {
            if (Test-Path -LiteralPath $diagnostic.Path -PathType Leaf) {
                Write-Output \"--- $($diagnostic.Label) ---\"
                Get-Content -LiteralPath $diagnostic.Path -Tail 80
            }
        }
        $diagnosticsPrinted = $true
        throw
    }
} catch {
    if (-not $diagnosticsPrinted) {
        foreach ($diagnostic in @(
            @{ Label = 'MariaDB process stderr'; Path = $stderrLog },
            @{ Label = 'MariaDB server log'; Path = (Join-Path $qaRoot 'mysqld.err.log') },
            @{ Label = 'MariaDB process stdout'; Path = $stdoutLog }
        )) {
            if (Test-Path -LiteralPath $diagnostic.Path -PathType Leaf) {
                Write-Output ("--- " + $diagnostic.Label + " ---")
                Get-Content -LiteralPath $diagnostic.Path -Tail 100
            }
        }
        $diagnosticsPrinted = $true
    }
    throw
}
finally {
    if ($RunBrowser -and (Test-Path -LiteralPath (Join-Path $browserProfile 'cleanup-failed.txt') -PathType Leaf)) { $preserveQaArtifacts = $true }
    foreach ($worker in @($phpProcess, $phpProcess2)) {
        if ($worker -and -not $worker.HasExited) {
            try { $worker.Kill() } catch {}
            try { [void]$worker.WaitForExit(10000) } catch {}
            $worker.Refresh()
            if (-not $worker.HasExited) { $preserveQaArtifacts = $true }
        }
    }
    if (-not $preserveQaArtifacts -and $dbProcess -and -not $dbProcess.HasExited -and $mysqlPort -gt 0 -and (Test-Path -LiteralPath $iniFile -PathType Leaf)) {
        & $mysqlAdmin "--defaults-file=$iniFile" shutdown 2>$null | Out-Null
    }
    if ($dbProcess) {
        try { [void]$dbProcess.WaitForExit(10000) } catch {}
        $dbProcess.Refresh()
        if (-not $dbProcess.HasExited) {
            try { $dbProcess.Kill() } catch {}
            try { [void]$dbProcess.WaitForExit(5000) } catch {}
            $dbProcess.Refresh()
            if (-not $dbProcess.HasExited) { $preserveQaArtifacts = $true }
        }
    }

    foreach ($key in $environmentKeys) { [Environment]::SetEnvironmentVariable($key, $previousEnvironment[$key], 'Process') }

    if ($preserveQaArtifacts) {
        Write-Warning "A QA service did not stop; preserving generated QA paths for inspection: $qaRoot | $sessionDir | $rateLimitDir"
        throw "D005 runner cleanup failed; run is not accepted. Exact QA paths were preserved: $qaRoot | $sessionDir | $rateLimitDir"
    } else {
        $resolvedScratch = [IO.Path]::GetFullPath($scratch).TrimEnd('\')
        Remove-OwnedQADirectory $qaRoot $resolvedScratch "mariadb-qa-$suffix" $ownedQaRoot
        Remove-OwnedQADirectory $sessionDir $resolvedScratch "production-qa-d005-http-session-$suffix" $ownedSessionDir
        Remove-OwnedQADirectory $rateLimitDir $resolvedScratch "production-qa-d005-http-ratelimit-$suffix" $ownedRateLimitDir
    }
}
