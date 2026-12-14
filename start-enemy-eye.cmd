@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Enemy Eye requires Node.js 22 or newer.
  echo Install Node.js, then run this file again.
  pause
  exit /b 1
)
node enemy-eye.js
pause

