param([switch]$NoOpen)
$ErrorActionPreference='Stop'
$campusRoot=Split-Path -Parent (Split-Path -Parent $PSCommandPath)
$campusNode=Join-Path $env:ProgramFiles 'nodejs\node.exe'
if (!(Test-Path -LiteralPath $campusNode)) { $campusNode=(Get-Command node.exe -ErrorAction Stop).Source }
$campusServer=Join-Path $campusRoot 'tools\serve-campus.cjs'
$campusState=Join-Path $campusRoot '.scene-review\local-server'
New-Item -ItemType Directory -Path $campusState -Force | Out-Null
$campusPort=$null
foreach ($campusCandidate in 8765..8775) {
    $campusHealth=$null
    try { $campusHealth=Invoke-RestMethod -Uri "http://127.0.0.1:$campusCandidate/__campus_health" -TimeoutSec 1 } catch {}
    if ($campusHealth -and $campusHealth.service -eq 'campus-scene' -and $campusHealth.root -eq $campusRoot) { $campusPort=$campusCandidate; break }
    $campusProbe=New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback,$campusCandidate)
    try { $campusProbe.Start(); $campusProbe.Stop(); $campusPort=$campusCandidate; break } catch { $campusProbe.Stop() }
}
if (!$campusPort) { throw 'No available campus port between 8765 and 8775.' }
if (!$campusHealth -or $campusHealth.root -ne $campusRoot) {
    $campusArguments=@(('"'+$campusServer+'"'),[string]$campusPort)
    Start-Process -FilePath $campusNode -ArgumentList $campusArguments -WorkingDirectory $campusRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $campusState 'server.log') -RedirectStandardError (Join-Path $campusState 'server-error.log') | Out-Null
    $campusReady=$false
    for ($campusAttempt=0;$campusAttempt -lt 40;$campusAttempt++) {
        try {
            $campusHealth=Invoke-RestMethod -Uri "http://127.0.0.1:$campusPort/__campus_health" -TimeoutSec 1
            if ($campusHealth.service -eq 'campus-scene' -and $campusHealth.root -eq $campusRoot) { $campusReady=$true; break }
        } catch {}
        Start-Sleep -Milliseconds 150
    }
    if (!$campusReady) { throw 'Campus server did not start. See .scene-review/local-server/server-error.log.' }
}
$campusUrl="http://127.0.0.1:$campusPort/"
@{url=$campusUrl;pid=$campusHealth.pid;root=$campusRoot}|ConvertTo-Json|Set-Content -LiteralPath (Join-Path $campusState 'state.json') -Encoding UTF8
if (!$NoOpen) {
    $gpuRegPath='HKCU:\Software\Microsoft\DirectX\UserGpuPreferences'
    if (!(Test-Path -LiteralPath $gpuRegPath)) { New-Item -Path $gpuRegPath -Force | Out-Null }
    $chromeCandidates=@(
        (Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe'),
        (Join-Path ${env:ProgramFiles(x86)} 'Google\Chrome\Application\chrome.exe'),
        (Join-Path $env:LocalAppData 'Google\Chrome\Application\chrome.exe')
    )
    $campusChrome=$chromeCandidates | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1
    $edgeCandidates=@(
        (Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'),
        (Join-Path $env:ProgramFiles 'Microsoft\Edge\Application\msedge.exe')
    )
    $campusEdge=$edgeCandidates | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1
    foreach ($browserExe in @($campusChrome, $campusEdge)) {
        if ($browserExe) {
            try {
                $existing=(Get-ItemProperty -LiteralPath $gpuRegPath -Name $browserExe -ErrorAction SilentlyContinue).$browserExe
                if ($existing -ne 'GpuPreference=2;') {
                    Set-ItemProperty -LiteralPath $gpuRegPath -Name $browserExe -Value 'GpuPreference=2;' -Type String
                }
            } catch {}
        }
    }
    $gpuFlags=@('--force_high_performance_gpu', '--gpu-preference=high-performance', $campusUrl)
    if ($campusChrome) { Start-Process -FilePath $campusChrome -ArgumentList $gpuFlags }
    elseif ($campusEdge) { Start-Process -FilePath $campusEdge -ArgumentList $gpuFlags }
    else { Start-Process $campusUrl }
}
Write-Output $campusUrl
