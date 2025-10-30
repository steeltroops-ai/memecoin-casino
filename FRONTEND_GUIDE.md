# 🎰 MemeCoin Casino - Frontend Guide

## 🚀 Quick Start

### One-Click Launch
```bash
# Double-click or run:
start-casino.bat
```

This will automatically:
- Install all dependencies
- Start the backend API server
- Start the frontend
- Open both in separate windows

## 🎮 New Features

### ✅ **Demo Mode (No Wallet Required)**
- Play all games with virtual coins
- No wallet connection needed
- Perfect for testing and learning
- Stats are saved locally

### ✅ **Stake-Style Interface**
- Clean, modern gambling website design
- Removed compressed headers and connectivity issues
- Intuitive game selection
- Live stats and recent games feed

### ✅ **Three Casino Games**

#### 🪙 **Coin Flip**
- Simple heads/tails betting
- 1.96x payout (2% house edge)
- Instant results with animations

#### 🎲 **Dice Roll**
- Roll under prediction system
- Variable multipliers (up to 49.5x)
- Adjustable win chance (2-98%)

#### 🎰 **Roulette**
- European roulette (0-36)
- Red/Black (2x) or Green/Zero (36x)
- Classic casino experience

## 🔄 Demo vs Real Mode

### Demo Mode (Default)
- **Virtual Balance**: 1000 demo coins
- **No Wallet**: Play immediately
- **Local Stats**: Saved in browser
- **Perfect For**: Learning, testing, fun

### Real Mode (Wallet Connected)
- **Real Memecoins**: BONK, WIF, PEPE, etc.
- **Solana Wallet**: Phantom, Solflare, etc.
- **Blockchain**: All bets on Solana
- **Provably Fair**: Verifiable randomness

## 🎯 User Experience

### Landing Experience
1. **Immediate Play**: Games work without any setup
2. **Demo Banner**: Clear indication of demo mode
3. **Easy Wallet Connection**: One-click to upgrade to real mode
4. **Game Previews**: See all games before connecting

### Game Interface
- **Sidebar Navigation**: Easy game switching
- **Live Animations**: Engaging visual feedback
- **Instant Results**: No waiting for outcomes
- **Balance Tracking**: Real-time balance updates

### Statistics Dashboard
- **Personal Stats**: Games played, win rate, net result
- **Live Casino Stats**: Players online, volume, biggest wins
- **Recent Games**: Live feed of other players' games

## 🛠 Technical Details

### Frontend Stack
- **Next.js 14**: React framework
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling
- **Solana Wallet Adapter**: Wallet integration

### Backend Integration
- **REST API**: http://localhost:3001
- **SQLite Database**: Game history and stats
- **Real-time Updates**: Live statistics

### Responsive Design
- **Mobile Friendly**: Works on all devices
- **Tablet Optimized**: Great tablet experience
- **Desktop First**: Optimized for desktop gambling

## 🎨 Design Philosophy

### Stake.com Inspired
- **Dark Theme**: Professional gambling aesthetic
- **Neon Accents**: Green, purple, yellow highlights
- **Card Layout**: Clean, organized sections
- **Smooth Animations**: Engaging interactions

### User-Centric
- **No Barriers**: Play immediately without setup
- **Progressive Enhancement**: Demo → Real money
- **Clear Feedback**: Always know what's happening
- **Trust Building**: Transparent stats and results

## 🔧 Development

### Local Development
```bash
# Backend
npm run start-backend

# Frontend
cd app && npm run dev

# Both together
npm run dev-full
```

### File Structure
```
app/src/
├── app/
│   ├── page.tsx          # Main casino interface
│   ├── layout.tsx        # Root layout (simplified)
│   └── globals.css       # Styling and animations
├── components/
│   ├── DemoStats.tsx     # Statistics dashboard
│   └── ...               # Other components
└── ...
```

### Key Components
- **Main Page**: Complete casino interface
- **Demo Games**: Self-contained game logic
- **Stats Dashboard**: Personal and live statistics
- **Wallet Integration**: Seamless Solana connection

## 🎯 Next Steps

### For Players
1. **Try Demo Games**: No risk, immediate fun
2. **Connect Wallet**: Upgrade to real memecoin betting
3. **Explore Games**: Each game has unique mechanics
4. **Track Stats**: Monitor your performance

### For Developers
1. **Add More Games**: Extend the game selection
2. **Enhance Animations**: More engaging visuals
3. **Mobile App**: React Native version
4. **Social Features**: Leaderboards, chat, tournaments

## 🎰 Ready to Play!

The frontend is now a fully functional gambling website that works immediately without any wallet connection. Players can:

- **Play instantly** with demo games
- **Learn the mechanics** risk-free
- **Connect wallet** when ready for real betting
- **Enjoy smooth animations** and professional design
- **Track their progress** with detailed statistics

Perfect for both newcomers and experienced crypto gamblers! 🚀