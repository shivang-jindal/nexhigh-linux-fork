@echo off
REM Stop all NexHigh services
taskkill /FI "WINDOWTITLE eq NexHigh Web Server*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq NexHigh Host Bridge*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq NexHigh Browser Engine*" /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3210 :4711 :4722" ^| findstr LISTENING') do taskkill /PID %%a /F >nul 2>&1
echo NexHigh services stopped.
pause >nul
