$p = Start-Process -FilePath 'node' -ArgumentList 'scripts/dev-server.js' -WorkingDirectory 'E:\Downloads\NexHigh-Linux' -PassThru -WindowStyle Hidden
Write-Host "SERVER_PID=$($p.Id)"
Start-Sleep -Seconds 2
try {
  $r = Invoke-WebRequest -Uri 'http://localhost:3210/index.html' -UseBasicParsing -TimeoutSec 5
  Write-Host "HTTP OK: $($r.StatusCode), length $($r.Content.Length)"
} catch {
  Write-Host "HTTP FAILED: $($_.Exception.Message)"
}