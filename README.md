# MemeCoin Casino

A decentralized, provably fair casino built on Solana that allows players to gamble with any SPL token while enabling users to become the house by creating liquidity pools.

## 🎮 Features

- **Provably Fair Gaming**: Uses Solana blockhashes for transparent, verifiable randomness
- **Multi-Token Support**: Bet with any SPL token, not just SOL
- **Liquidity Pools**: Create pools for any token and earn house edge profits
- **Casino Games**: Coin Flip, Dice Roll, and Roulette with variable odds
- **Complete Transparency**: On-chain proof trail for all game results

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Rust 1.70+
- Solana CLI 1.16+
- Anchor CLI 0.28+

### Installation

```bash
# Clone and install dependencies
git clone <repository-url>
cd memecoin-casino
npm install

# Install frontend dependencies
cd app && npm install

# Build and deploy program
anchor build
anchor deploy --provider.cluster devnet

# Start development server
npm run dev
```

## 📁 Project Structure

```
memecoin-casino/
├── programs/memecoin-casino/    # Solana program (Rust)
│   ├── src/lib.rs              # Program entry point
│   ├── instructions/           # Program instructions
│   └── state/                  # Account structures
├── app/                        # React frontend (Next.js)
│   ├── src/components/         # React components
│   ├── src/hooks/              # Custom hooks
│   └── src/utils/              # Utility functions
├── tests/                      # Integration tests
└── .kiro/                      # Project specifications
```

## 🎯 Games

### Coin Flip
- **Payout**: 1.96x (with 2% house edge)
- **Options**: Heads or Tails
- **Min Bet**: 0.001 tokens
- **Max Bet**: 1% of pool liquidity

### Dice Roll (Coming Soon)
- **Payout**: Variable based on odds
- **Options**: Roll over/under target number
- **Range**: 2-12

### Roulette (Coming Soon)
- **Payout**: Variable (2x to 36x)
- **Options**: Red/Black, Even/Odd, Numbers
- **European style**: Single zero

## 🏗️ Development

```bash
# Run tests
anchor test

# Build frontend
cd app && npm run build

# Type checking
cd app && npm run type-check

# Linting
cd app && npm run lint
```

## 🛠️ Technology Stack

- **Blockchain**: Solana (Anchor framework)
- **Frontend**: React with Next.js and TypeScript
- **Styling**: Tailwind CSS with dark theme + neon accents
- **Wallet Integration**: Solana wallet adapter

## 📄 License

MIT License - see LICENSE file for details