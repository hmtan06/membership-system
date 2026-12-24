@echo off
setlocal
cd /d "%~dp0"
echo ======================================
echo   MemberHub Windows Installer Builder
echo ======================================
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 22 or newer is required to build the installer.
  echo Download it from https://nodejs.org/ and run this file again.
  pause
  exit /b 1
)
echo Installing project dependencies...
call npm install
if errorlevel 1 goto failed
echo Checking application files...
call npm run check
if errorlevel 1 goto failed
echo Building Windows installer and portable app...
call npm run dist:win
if errorlevel 1 goto failed
echo.
echo Build complete. See the release folder.
explorer "%~dp0release"
pause
exit /b 0
:failed
echo.
echo Build failed. Review the error messages above.
pause
exit /b 1
