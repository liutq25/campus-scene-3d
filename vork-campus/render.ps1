param(
    [ValidateSet('bridge','lake','field','senior','colonnade','senior-hall','infirmary','infirmary-garden')][string]$View='bridge',
    [switch]$Preview
)
$ErrorActionPreference='Stop'
$vorkCampusRoot=Split-Path -Parent $PSCommandPath
$vorkWorkspace=Split-Path -Parent $vorkCampusRoot
$vorkExecutable=$env:VORK_EXE
if (!$vorkExecutable) { $vorkExecutable='C:\Users\liutq\Desktop\GPT 临时\Vork\vork-runtime\vork.exe' }
if (!(Test-Path -LiteralPath $vorkExecutable)) { throw 'Set VORK_EXE to the installed vork.exe path.' }
$env:VORK_NO_UPDATE_NOTIFIER='1'
$env:VORK_CACHE_DIR=Join-Path $vorkWorkspace '.scene-review\vork-cache'
$vorkCampusScene=Join-Path $vorkCampusRoot "full\$View.json"
$vorkRenderDirectory=Join-Path $vorkCampusRoot 'renders'
New-Item -ItemType Directory -Path $vorkRenderDirectory -Force | Out-Null
$vorkSamples=512
$vorkResolution='1200x800'
$vorkSuffix='final'
if ($Preview) { $vorkSamples=32; $vorkResolution='900x600'; $vorkSuffix='preview' }
$vorkCampusOutput=Join-Path $vorkRenderDirectory "$View-$vorkSuffix.png"
& $vorkExecutable check $vorkCampusScene
if ($LASTEXITCODE -ne 0) { throw 'Vork scene check failed.' }
& $vorkExecutable render $vorkCampusScene --profile std/path --set denoise=false --set "samples=$vorkSamples" --set "resolution=$vorkResolution" --set seed=17 --out $vorkCampusOutput
if ($LASTEXITCODE -ne 0) { throw 'Vork render failed; inspect its error and completion metadata.' }
Write-Host "Rendered: $vorkCampusOutput"
