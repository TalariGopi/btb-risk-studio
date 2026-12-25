@echo off
rem bTB-RISK Studio - send the current files in this folder to GitHub.
rem Double-click this file. It saves (commits) every change and uploads (pushes) it.
cd /d "%~dp0"
title bTB-RISK Studio - push to GitHub
where git >nul 2>nul
if not %errorlevel%==0 (
  echo Git is not installed or not on PATH. Install it from https://git-scm.com and try again.
  pause
  goto :eof
)
set "REMOTE="
for /f %%r in ('git remote') do if not defined REMOTE set "REMOTE=%%r"
if not defined REMOTE (
  echo No GitHub remote is configured in this folder.
  pause
  goto :eof
)
echo.
echo Changed files:
git status --short
echo.
set "MSG="
set /p MSG=Describe this change (or press Enter for a default message): 
if not defined MSG set "MSG=Update bTB-RISK Studio"
git add -A
git commit -m "%MSG%"
echo.
echo Uploading to %REMOTE% ...
git push %REMOTE% HEAD:main
if %errorlevel%==0 (
  echo.
  echo Done. The live site updates within a few minutes.
) else (
  echo.
  echo The push did not go through. Read the message above; it is usually a sign-in problem.
)
pause
