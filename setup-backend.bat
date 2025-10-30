@echo off
echo 🎰 Setting up Memecoin Casino Backend...

REM Install Node.js dependencies
echo 📦 Installing Node.js dependencies...
if not exist "node_modules" (
    call npm install
)

if not exist "app\node_modules" (
    cd app
    call npm install
    cd ..
)

REM Check if we can use Windows Package Manager (winget) for easier installation
where winget >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Installing Rust via winget...
    winget install Rustlang.Rust.MSVC
) else (
    echo Please install Rust manually from https://rustup.rs/
    pause
)

REM Try to install Solana via Chocolatey if available
where choco >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Installing Solana via Chocolatey...
    choco install solana -y
) else (
    echo Please install Solana CLI manually from https://docs.solana.com/cli/install-solana-cli-tools
    pause
)

echo ✅ Setup complete! Run 'npm run start-backend' to start the backend services.
pause