@echo off
REM ============================================================
REM  NexHigh Linux - one-click launcher (double-click this file)
REM  Starts the dev server, host bridge, embedded browser and Nexus embedded engine
REM  in four separate windows. Close a window to stop that service.
REM ============================================================
cd /d "%~dp0"
title NexHigh Launcher

echo Starting NexHigh services from %CD%
echo.

start "NexHigh Web Server" cmd /k "cd /d "%CD%" && node scripts/dev-server.js"
start "NexHigh Host Bridge" cmd /k "cd /d "%CD%" && node scripts/nx-bridge.js --token testtoken123"
start "NexHigh Browser Engine" cmd /k "cd /d "%CD%" && node scripts/nx-browser.js browsertoken"
start "Nexus Embedded" cmd /k "cd /d "%CD%" && node scripts/nx-nexus-embed.js nexus-token"

echo.
echo Services launching in separate windows.
echo Open http://localhost:3210 in your browser.
echo Login: root / toor
echo.
echo NOTE: keep the four windows open while using the OS.
echo Press any key to close this launcher (services keep running).
pause >nul
