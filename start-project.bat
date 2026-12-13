@echo off
setlocal
 title REACT LAB - DAY 02
cd /d "%~dp0"
cls
echo =====================================================
echo            REACT LAB - DAY 02 FULL PROJECT
echo =====================================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js was not found in PATH.
  echo Install Node.js 20 or newer, reopen this window, and retry.
  pause
  exit /b 1
)
for /f "tokens=*" %%v in ('node --version') do echo Node.js: %%v
for /f "tokens=*" %%v in ('npm --version') do echo npm: %%v
echo.
if not exist node_modules (
  echo First run: installing dependencies. This may take a few minutes...
  call npm install
  if errorlevel 1 (
    echo.
    echo ERROR: Dependency installation failed. Check the npm error above.
    pause
    exit /b 1
  )
)
echo.
echo Frontend: http://localhost:7070
echo Backend:  http://127.0.0.1:7071
echo Health:   http://127.0.0.1:7071/api/health
echo.
echo Keep this window open. Press Ctrl+C to stop both servers.
echo =====================================================
call npm run dev
if errorlevel 1 (
  echo.
  echo The project stopped because a server could not start.
  echo Check whether port 7070 or 7071 is already in use.
)
pause
endlocal
