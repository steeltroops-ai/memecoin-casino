@echo off
echo 🎰 Starting Memecoin Casino - Full Stack...

echo 📦 Installing any missing dependencies...
call npm install --no-scripts
cd app
call npm install
cd ..

echo 🚀 Starting Backend Server...
start "Casino Backend" cmd /k "npm run start-backend"

echo ⏳ Waiting for backend to start...
timeout /t 3 /nobreak >nul

echo 🎮 Starting Frontend...
start "Casino Frontend" cmd /k "cd app && npm run dev"

echo ✅ Both services are starting!
echo 🎰 Backend API: http://localhost:3001
echo 🎮 Frontend: http://localhost:3000
echo.
echo Press any key to close this window...
pause >nul