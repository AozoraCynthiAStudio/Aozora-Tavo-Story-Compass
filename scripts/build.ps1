$ErrorActionPreference = 'Stop'
$repo = Split-Path $PSScriptRoot -Parent
$source = Join-Path $repo 'plugin'
& node (Join-Path $PSScriptRoot 'bundle-route.cjs')
if ($LASTEXITCODE -ne 0) { throw 'Plugin bundling failed' }
& node --check (Join-Path $source 'ui/route-tail.js')
if ($LASTEXITCODE -ne 0) { throw 'Message fragment syntax check failed' }
$manifest = Get-Content -LiteralPath (Join-Path $source 'manifest.json') -Raw -Encoding UTF8 | ConvertFrom-Json
foreach ($name in $manifest.entry) {
    & node --check (Join-Path $source $name)
    if ($LASTEXITCODE -ne 0) { throw "Syntax check failed: $name" }
}
$dist = Join-Path $repo 'dist'
New-Item -ItemType Directory -Force -Path $dist | Out-Null
$basename = "Aozora剧情罗盘_v$($manifest.version)"
$zip = Join-Path $dist "$basename.zip"
$tpg = Join-Path $dist "$basename.tpg"
Add-Type -AssemblyName System.IO.Compression.FileSystem
# Keep historical artwork and test fixtures in the source tree.
$retiredAssets = @(
    'compass-mark.svg', 'entry-icon.svg', 'route-stars.svg',
    'route-mist-paper.png', 'route-mist-emblem.png', 'route-night-river.png',
    'journal/frame.png', 'journal/avatar.png', 'journal/back.png',
    'journal/agendaIcon.png', 'journal/newsIcon.png', 'journal/peopleIcon.png', 'journal/thoughtsIcon.png',
    'journal/compass-header.png', 'journal/home-header.png', 'journal/time-frame.png', 'journal/time-paper.png',
    'journal/agenda-empty.png', 'journal/news-empty.png', 'journal/people-empty.png', 'journal/thoughts-empty.png',
    'journal/letter-calendar.png', 'journal/letter-notes.png', 'journal/letter-signature.png',
    'journal/letter-letter.png', 'journal/letter-folio.png',
    'journal/letter-agenda-empty.png', 'journal/letter-news-empty.png', 'journal/letter-thoughts-empty.png',
    'journal/mist-calendar.png', 'journal/mist-letter.png', 'journal/mist-notes.png', 'journal/mist-mark.png'
) | ForEach-Object { 'assets/' + $_ }
$sourceFiles = @(Get-ChildItem -LiteralPath $source -File -Recurse | ForEach-Object {
    $relative = ($_.FullName.Substring($source.Length + 1) -replace '\\', '/')
    if ($relative -notlike 'tests/*' -and $relative -notlike 'assets/journal/*' -and $relative -ne 'ui/journal.css' -and $relative -notin $retiredAssets) {
        [pscustomobject]@{ Path = $_.FullName; Relative = $relative }
    }
})
$runtimeText = ($sourceFiles | Where-Object { $_.Relative -match '\.(js|css|json|html)$' } | ForEach-Object {
    Get-Content -LiteralPath $_.Path -Raw -Encoding UTF8
}) -join "`n"
foreach ($asset in $retiredAssets) {
    $name = [IO.Path]::GetFileName($asset)
    $stem = [IO.Path]::GetFileNameWithoutExtension($asset)
    if ($runtimeText.Contains($name) -or $runtimeText.Contains('"' + $stem + '"') -or $runtimeText.Contains("'" + $stem + "'")) {
        throw "Runtime references retired asset: $asset"
    }
}
$bufferZip = Join-Path $dist ([guid]::NewGuid().ToString() + ".zip")
try {
    $output = [IO.Compression.ZipFile]::Open($bufferZip, [IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($file in $sourceFiles) {
            [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($output, $file.Path, $file.Relative, [IO.Compression.CompressionLevel]::Optimal) | Out-Null
        }
    } finally { $output.Dispose() }
    Move-Item -LiteralPath $bufferZip -Destination $zip -Force
} finally {
    if (Test-Path -LiteralPath $bufferZip) { Remove-Item -LiteralPath $bufferZip }
}
Copy-Item -LiteralPath $zip -Destination $tpg -Force
$archive = [IO.Compression.ZipFile]::OpenRead($zip)
try {
    $entries = @($archive.Entries | Where-Object { $_.Name })
    if ($entries.Count -ne $sourceFiles.Count) { throw 'Package file count mismatch' }
    foreach ($entry in $entries) {
        $stream = $entry.Open()
        $buffer = New-Object IO.MemoryStream
        try {
            $stream.CopyTo($buffer)
            $disk = [IO.File]::ReadAllBytes((Join-Path $source $entry.FullName))
            if ([Convert]::ToBase64String($disk) -cne [Convert]::ToBase64String($buffer.ToArray())) { throw "Package mismatch: $($entry.FullName)" }
        } finally { $stream.Dispose(); $buffer.Dispose() }
    }
} finally { $archive.Dispose() }
$hash = (Get-FileHash -LiteralPath $tpg -Algorithm SHA256).Hash.ToLowerInvariant()
Set-Content -LiteralPath (Join-Path $dist 'SHA256SUMS.txt') -Value "$hash  $basename.tpg" -Encoding utf8
Write-Output "Verified package: $tpg"
