@echo off
setlocal EnableDelayedExpansion

echo ==========================================
echo      Checking System Requirements
echo ==========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [WARNING] Node.js is NOT installed on this system.
    echo Attempting to install Node.js automatically...
    echo.
    
    REM Check if winget is available
    where winget >nul 2>nul
    if %errorlevel% neq 0 (
        echo [ERROR] 'winget' command not found. Cannot auto-install Node.js.
        echo Please manually install Node.js from https://nodejs.org/
        cmd /k
        exit /b 1
    )

    REM Install Node.js LTS using winget
    winget install -e --id OpenJS.NodeJS.LTS
    if !errorlevel! neq 0 (
        echo [ERROR] Failed to install Node.js.
        echo Please manually install Node.js from https://nodejs.org/
        cmd /k
        exit /b 1
    )

    echo.
    echo [SUCCESS] Node.js has been installed.
    echo [IMPORTANT] You must RESTART this script (or your computer) for the changes to take effect.
    cmd /k
    exit /b 0
)

echo.
echo ==========================================
echo      Installing Project Dependencies
echo ==========================================
echo.

call npm install

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Failed to install dependencies.
    cmd /k
    exit /b %errorlevel%
)

echo.
echo ==========================================
echo      Dependencies Installed Successfully
echo ==========================================
echo.
echo You can now run the project with: npm run dev
echo.
cmd /k
