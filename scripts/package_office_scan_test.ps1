$ErrorActionPreference = 'Stop'

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot '..')
$testRoot = Join-Path $projectRoot 'public/office/san-xuat/test'
$ocrRoot = Join-Path $testRoot 'vendor/ocr'
$manifestPath = Join-Path $projectRoot 'tools/office-assets/model.json'
$installedAssetsPath = Join-Path $projectRoot 'tools/office-assets/installed-assets.json'

foreach ($required in @(
    (Join-Path $testRoot 'index.html'),
    (Join-Path $testRoot '.htaccess'),
    (Join-Path $testRoot 'scan-test-20261105.css'),
    (Join-Path $testRoot 'scan-test-20261105.js'),
    (Join-Path $testRoot 'scan-engine-20261105.js'),
    (Join-Path $testRoot 'scan-benchmark-core.js'),
    (Join-Path $testRoot 'photo-scan-v5.js'),
    (Join-Path $testRoot 'barcode-scan-v1.js'),
    (Join-Path $testRoot 'vendor/barcode-v2/reader.js'),
    (Join-Path $testRoot 'vendor/barcode-v2/share.js'),
    (Join-Path $testRoot 'vendor/barcode-v2/zxing_reader.wasm'),
    (Join-Path $testRoot 'vendor/barcode-v2/LICENSE.txt'),
    $manifestPath,
    $installedAssetsPath
)) {
    if (!(Test-Path -LiteralPath $required -PathType Leaf)) {
        throw "Missing release input: $required"
    }
}

$manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
$installedAssets = Get-Content -LiteralPath $installedAssetsPath -Raw | ConvertFrom-Json
$ocrAssets = @($installedAssets.PSObject.Properties | Where-Object { $_.Name -like 'ocr/*' } | Sort-Object Name)
if ($ocrAssets.Count -eq 0) {
    throw 'Installed asset manifest does not pin any OCR runtime files.'
}

$expectedOcrNames = @($ocrAssets | ForEach-Object { $_.Name.Substring(4) } | Sort-Object)
$actualOcrNames = @(Get-ChildItem -LiteralPath $ocrRoot -File | ForEach-Object Name | Sort-Object)
if (Compare-Object -ReferenceObject $expectedOcrNames -DifferenceObject $actualOcrNames) {
    throw 'OCR runtime file set differs from tools/office-assets/installed-assets.json.'
}

$modelRelativePath = 'ocr/eng.traineddata.gz'
$modelAsset = $ocrAssets | Where-Object { $_.Name -eq $modelRelativePath } | Select-Object -First 1
if (!$modelAsset -or $manifest.sha256 -notmatch '^[a-fA-F0-9]{64}$' -or $modelAsset.Value -ne $manifest.sha256) {
    throw 'OCR model manifest and installed-asset pin do not agree.'
}

$releaseRelativeFiles = @(
    'index.html',
    '.htaccess',
    'scan-test-20261105.css',
    'scan-test-20261105.js',
    'scan-engine-20261105.js',
    'scan-benchmark-core.js',
    'photo-scan-v5.js',
    'barcode-scan-v1.js',
    'vendor/barcode-v2/reader.js',
    'vendor/barcode-v2/share.js',
    'vendor/barcode-v2/zxing_reader.wasm',
    'vendor/barcode-v2/LICENSE.txt'
) + @($expectedOcrNames | ForEach-Object { "vendor/ocr/$_" })
if (($releaseRelativeFiles | Sort-Object -Unique).Count -ne $releaseRelativeFiles.Count) {
    throw 'Release manifest contains duplicate file paths.'
}

$expectedSourceHashes = @{}
foreach ($relativePath in $releaseRelativeFiles) {
    if ($relativePath -match '(^/|(^|/)\.\.?(/|$)|\\|:)' ) {
        throw "Unsafe release path: $relativePath"
    }
    $sourcePath = Join-Path $testRoot ($relativePath.Replace('/', [IO.Path]::DirectorySeparatorChar))
    if (!(Test-Path -LiteralPath $sourcePath -PathType Leaf)) {
        throw "Missing release input: $sourcePath"
    }
    $sourceItem = Get-Item -LiteralPath $sourcePath -Force
    if ($sourceItem.Attributes -band [IO.FileAttributes]::ReparsePoint) {
        throw "Release inputs must not be links or reparse points: $sourcePath"
    }

    $actualHash = (Get-FileHash -LiteralPath $sourcePath -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($relativePath.StartsWith('vendor/ocr/', [StringComparison]::Ordinal)) {
        $assetKey = 'ocr/' + $relativePath.Substring('vendor/ocr/'.Length)
        $pinnedAsset = $ocrAssets | Where-Object { $_.Name -eq $assetKey } | Select-Object -First 1
        if (!$pinnedAsset -or $pinnedAsset.Value -notmatch '^[a-fA-F0-9]{64}$' -or $actualHash -ne $pinnedAsset.Value.ToLowerInvariant()) {
            throw "OCR asset checksum does not match installed-assets.json: $relativePath"
        }
    }
    $expectedSourceHashes[$relativePath] = $actualHash
}

$actualModelHash = $expectedSourceHashes['vendor/ocr/eng.traineddata.gz']
if ($actualModelHash -ne $manifest.sha256.ToLowerInvariant()) {
    throw 'English OCR model checksum does not match the pinned local manifest.'
}

$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$releaseRoot = Join-Path $projectRoot "scratch/office-scan-test-release-$stamp"
$publicHtml = Join-Path $releaseRoot 'public_html'
$officeRoot = Join-Path $publicHtml 'office'
$targetRoot = Join-Path $officeRoot 'san-xuat/test'
$archivePath = Join-Path $releaseRoot "office-san-xuat-test-$stamp.zip"

New-Item -ItemType Directory -Path $targetRoot -Force | Out-Null
foreach ($relativePath in $releaseRelativeFiles) {
    $sourcePath = Join-Path $testRoot ($relativePath.Replace('/', [IO.Path]::DirectorySeparatorChar))
    $destinationPath = Join-Path $targetRoot ($relativePath.Replace('/', [IO.Path]::DirectorySeparatorChar))
    $destinationDirectory = Split-Path -Parent $destinationPath
    New-Item -ItemType Directory -Path $destinationDirectory -Force | Out-Null
    Copy-Item -LiteralPath $sourcePath -Destination $destinationPath
}

Add-Type -AssemblyName System.IO.Compression
$archiveFileStream = [System.IO.File]::Open(
    $archivePath,
    [System.IO.FileMode]::CreateNew,
    [System.IO.FileAccess]::ReadWrite,
    [System.IO.FileShare]::None
)
$archiveWriter = [System.IO.Compression.ZipArchive]::new(
    $archiveFileStream,
    [System.IO.Compression.ZipArchiveMode]::Create,
    $false
)
try {
    foreach ($relativePath in $releaseRelativeFiles) {
        $stagedPath = Join-Path $targetRoot ($relativePath.Replace('/', [IO.Path]::DirectorySeparatorChar))
        $entryPath = 'office/san-xuat/test/' + $relativePath.Replace('\', '/')
        $entry = $archiveWriter.CreateEntry($entryPath, [System.IO.Compression.CompressionLevel]::Optimal)
        $sourceStream = [System.IO.File]::OpenRead($stagedPath)
        $entryStream = $entry.Open()
        try {
            $sourceStream.CopyTo($entryStream)
        } finally {
            $entryStream.Dispose()
            $sourceStream.Dispose()
        }
    }
} finally {
    $archiveWriter.Dispose()
    $archiveFileStream.Dispose()
}
$archiveHash = (Get-FileHash -LiteralPath $archivePath -Algorithm SHA256).Hash.ToLowerInvariant()
$archiveReadStream = [System.IO.File]::OpenRead($archivePath)
$archiveEntries = [System.IO.Compression.ZipArchive]::new(
    $archiveReadStream,
    [System.IO.Compression.ZipArchiveMode]::Read,
    $false
)
try {
    $expectedArchiveEntries = @($releaseRelativeFiles | ForEach-Object { 'office/san-xuat/test/' + $_.Replace('\', '/') } | Sort-Object)
    $actualArchiveEntries = @($archiveEntries.Entries | ForEach-Object FullName | Sort-Object)
    if (Compare-Object -ReferenceObject $expectedArchiveEntries -DifferenceObject $actualArchiveEntries) {
        throw 'Release archive contains missing, unexpected, or out-of-scope files.'
    }
    if ($actualArchiveEntries | Where-Object { $_ -notmatch '^office/san-xuat/test/' -or $_ -match '(^|/)\.\.?(/|$)' }) {
        throw 'Release archive contains a path outside the isolated test route.'
    }
    if (!$actualArchiveEntries.Contains('office/san-xuat/test/.htaccess')) {
        throw 'Release archive is missing the route-specific .htaccess camera policy.'
    }
    if (!$actualArchiveEntries.Contains('office/san-xuat/test/vendor/ocr/eng.traineddata.gz')) {
        throw 'Release archive is missing the pinned English OCR model.'
    }
    if (!$actualArchiveEntries.Contains('office/san-xuat/test/vendor/barcode-v2/zxing_reader.wasm')) {
        throw 'Release archive is missing the barcode reader.'
    }
    foreach ($entry in $archiveEntries.Entries) {
        $relativePath = $entry.FullName.Substring('office/san-xuat/test/'.Length)
        $stream = $entry.Open()
        $sha256 = [Security.Cryptography.SHA256]::Create()
        try {
            $archiveHashBytes = $sha256.ComputeHash($stream)
            $archiveFileHash = ([BitConverter]::ToString($archiveHashBytes)).Replace('-', '').ToLowerInvariant()
        } finally {
            $stream.Dispose()
            $sha256.Dispose()
        }
        if ($archiveFileHash -ne $expectedSourceHashes[$relativePath]) {
            throw "Packaged bytes differ from the verified source file: $relativePath"
        }
    }
} finally {
    $archiveEntries.Dispose()
}
Write-Output "Package: $archivePath"
Write-Output "SHA256: $archiveHash"
Write-Output "Page: public_html/office/san-xuat/test/"
Write-Output "Files: $($releaseRelativeFiles.Count) allowlisted entries"
Write-Output "OCR runtime checksums: $($ocrAssets.Count) verified"
Write-Output "Archive scope and file hashes: verified"
