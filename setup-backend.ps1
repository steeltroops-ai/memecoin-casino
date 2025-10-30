#!/usr/bin/env powershell
# Memecoin Casino Backend Setup Script
# This script automatically installs all dependencies and starts the backend services

Write-Host "🎰 Setting up Memecoin Casino Backend..." -ForegroundColor Green

# Function to check if command exists
function Test-Command($cmdname) {
    return [bool](Get-Command -Name $cmdname -ErrorAction SilentlyContinue)
}

# Install Node.js dependencies if not already installed
Write-Host "📦 Installing Node.js dependencies..." -ForegroundColor Yellow
if (!(Test-Path "node_modules")) {
    npm install
}

if (!(Test-Path "app/node_modules")) {
    Set-Location app
    npm install
    Set-Location ..
}

# Check and install Rust if needed
Write-Host "🦀 Checking Rust installation..." -ForegroundColor Yellow
if (!(Test-Command "cargo")) {
    Write-Host "Installing Rust..." -ForegroundColor Yellow
    Invoke-WebRequest -Uri "https://win.rustup.rs/x86_64" -OutFile "rustup-init.exe"
    .\rustup-init.exe -y
    $env:PATH += ";$env:USERPROFILE\.cargo\bin"
    Remove-Item "rustup-init.exe"
} else {
    Write-Host "✅ Rust is already installed" -ForegroundColor Green
}

# Check and install Solana CLI if needed
Write-Host "☀️ Checking Solana CLI installation..." -ForegroundColor Yellow
if (!(Test-Command "solana")) {
    Write-Host "Installing Solana CLI..." -ForegroundColor Yellow
    # Download Solana installer
    Invoke-WebRequest -Uri "https://release.solana.com/v1.18.4/solana-install-init-x86_64-pc-windows-msvc.exe" -OutFile "solana-installer.exe"
    .\solana-installer.exe
    $env:PATH += ";$env:USERPROFILE\.local\share\solana\install\active_release\bin"
    Remove-Item "solana-installer.exe"
} else {
    Write-Host "✅ Solana CLI is already installed" -ForegroundColor Green
}

# Check and install Anchor CLI if needed
Write-Host "⚓ Checking Anchor CLI installation..." -ForegroundColor Yellow
if (!(Test-Command "anchor")) {
    Write-Host "Installing Anchor CLI..." -ForegroundColor Yellow
    cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
    avm install latest
    avm use latest
} else {
    Write-Host "✅ Anchor CLI is already installed" -ForegroundColor Green
}

# Configure Solana for local development
Write-Host "🔧 Configuring Solana for local development..." -ForegroundColor Yellow
solana config set --url localhost
solana-keygen new --no-bip39-passphrase --silent --outfile ~/.config/solana/id.json --force

Write-Host "🏗️ Building Solana program..." -ForegroundColor Yellow
anchor build

Write-Host "🚀 Starting services..." -ForegroundColor Green

# Start Solana test validator in background
Write-Host "Starting Solana test validator..." -ForegroundColor Yellow
Start-Process -FilePath "solana-test-validator" -ArgumentList "--reset" -WindowStyle Hidden

# Wait for validator to start
Start-Sleep -Seconds 10

# Deploy the program
Write-Host "Deploying Solana program..." -ForegroundColor Yellow
anchor deploy

Write-Host "✅ Backend setup complete!" -ForegroundColor Green
Write-Host "🎰 Solana test validator is running on localhost:8899" -ForegroundColor Cyan
Write-Host "📊 You can now start the frontend with: npm run dev" -ForegroundColor Cyan