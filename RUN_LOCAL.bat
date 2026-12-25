@echo off
rem bTB-RISK Studio - run the tool on this computer.
rem Double-click this file. A browser tab opens at http://localhost:8765
rem Close this black window to stop the tool.
cd /d "%~dp0"
title bTB-RISK Studio (local) - close this window to stop
where py >nul 2>nul
if %errorlevel%==0 (
  start "" http://localhost:8765/index.html
  py -m http.server 8765
  goto :eof
)
where python >nul 2>nul
if %errorlevel%==0 (
  start "" http://localhost:8765/index.html
  python -m http.server 8765
  goto :eof
)
echo Python was not found, so the tool is being opened directly as a file.
start "" "%~dp0index.html"
pause
