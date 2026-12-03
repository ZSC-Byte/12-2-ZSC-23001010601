@echo off
chcp 65001 >nul
title wy_course_backend_8601
setlocal

cd /d "%~dp0backend"

REM fall back to the default Node.js install folder when npm is not in PATH
where npm >nul 2>nul
if errorlevel 1 (
  if exist "%ProgramFiles%\nodejs\npm.cmd" (
    set "PATH=%ProgramFiles%\nodejs;%PATH%"
  )
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [error] npm not found. Please install Node.js for Windows first.
  pause
  exit /b 1
)

if not exist node_modules (
  echo [setup] installing backend dependencies...
  call npm i
  if errorlevel 1 (
    echo [error] npm install failed, please check the network.
    pause
    exit /b 1
  )
)

echo [run] backend starting on http://localhost:8601
echo [run] press Ctrl+C to stop the service
call npm start

pause
endlocal
