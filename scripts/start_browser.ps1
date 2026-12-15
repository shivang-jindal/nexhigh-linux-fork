$p = Start-Process -FilePath 'node' -ArgumentList 'scripts/nx-browser.js','browsertoken' -WorkingDirectory 'E:\Downloads\NexHigh-Linux' -PassThru -WindowStyle Hidden
Write-Host "BROWSER_ENGINE_PID=$($p.Id)"
Start-Sleep -Seconds 2
try {
  $r = Invoke-WebRequest -Uri 'http://127.0.0.1:4722/ping' -UseBasicParsing -TimeoutSec 5
  Write-Host "PING OK: $($r.Content)"
} catch {
  Write-Host "PING FAILED: $($_.Exception.Message)"
}