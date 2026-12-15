$p = Start-Process -FilePath 'node' -ArgumentList 'scripts/nx-bridge.js','--token','testtoken123' -WorkingDirectory 'E:\Downloads\NexHigh-Linux' -PassThru -WindowStyle Hidden
Write-Host "BRIDGE_PID=$($p.Id)"
Start-Sleep -Seconds 2
try {
  $r = Invoke-WebRequest -Uri 'http://127.0.0.1:4711/ping' -UseBasicParsing -TimeoutSec 5
  Write-Host "PING OK: $($r.Content)"
} catch {
  Write-Host "PING FAILED: $($_.Exception.Message)"
}