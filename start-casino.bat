@echo off
title MemeCoin Casino Launcher
color 0A

echo.
echo  ███╗   ███╗███████╗███╗   ███╗███████╗ ██████╗ ██████╗ ██╗███╗   ██╗
echo  ████╗ ████║██╔════╝████╗ ████║██╔════╝██╔════╝██╔═══██╗██║████╗  ██║
echo  ██╔████╔██║█████╗  ██╔████╔██║█████╗  ██║     ██║   ██║██║██╔██╗ ██║
echo  ██║╚██╔╝██║██╔══╝  ██║╚██╔╝██║██╔══╝  ██║     ██║   ██║██║██║╚██╗██║
echo  ██║ ╚═╝ ██║███████╗██║ ╚═╝ ██║███████╗╚██████╗╚██████╔╝██║██║ ╚████║
echo  ╚═╝     ╚═╝╚══════╝╚═╝     ╚═╝╚══════╝ ╚═════╝ ╚═════╝ ╚═╝╚═╝  ╚═══╝
echo.
echo                          🎰 CASINO LAUNCHER 🎰
echo.

echo [1/3] 📦 Installing dependencies...
call npm install --silent
if errorlevel 1 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)

cd app
call npm install --silent
if errorlevel 1 (
    echo ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)
cd ..

echo [2/3] 🚀 Starting Backend API Server...
start "MemeCoin Casino - Backend API" cmd /k "title Backend API Server && echo 🎰 MemeCoin Casino Backend API && echo. && npm run start-backend"

echo [3/3] 🎮 Starting Frontend...
timeout /t 2 /nobreak >nul
start "MemeCoin Casino - Frontend" cmd /k "title Frontend Server && echo 🎮 MemeCoin Casino Frontend && echo. && cd app && npm run dev"

echo.
echo ✅ MemeCoin Casino is starting up!
echo.
echo 🔗 Services:
echo    Backend API: http://localhost:3001
echo    Frontend:    http://localhost:3000 (or next available port)
echo.
echo 🎯 Features:
echo    • Demo games (no wallet required)
echo    • Real memecoin betting (wallet required)
echo    • Provably fair gaming
echo    • Instant payouts
echo.
echo 💡 Tip: Try the demo games first, then connect your wallet to play with real memecoins!
echo.
echo Press any key to close this launcher...
pause >nul