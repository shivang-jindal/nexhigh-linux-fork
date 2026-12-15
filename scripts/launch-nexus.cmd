@echo off
REM Direct launcher for the bundled Nexus Browser (Windows).
REM This bypasses the bridge — use it if you just want to start the browser.
setlocal
set "EXE=%~dp0..\browser\nexus\Nexus.exe"
if not exist "%EXE%" (
  echo [ERROR] Bundled Nexus Browser not found at:
  echo   %EXE%
  echo Make sure the browser\nexus folder is present.
  exit /b 1
)
echo Launching Nexus Browser: %EXE%
start "" "%EXE%"
exit /b 0
