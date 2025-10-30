# 🎰 Memecoin Casino Backend Setup

## Quick Start (Automated)

### Option 1: Run Everything at Once
```bash
# Double-click or run:
start-all.bat
```

### Option 2: Manual Start
```bash
# Start backend API server
npm run start-backend

# In another terminal, start frontend
npm run dev
```

## Services

### 🔧 Backend API Server
- **URL**: http://localhost:3001
- **Database**: SQLite (`casino.db`)
- **Health Check**: http://localhost:3001/api/health

### 🎮 Frontend
- **URL**: http://localhost:3000
- **Framework**: Next.js + React

## API Endpoints

### Game Management
- `GET /api/games` - Get game history
- `POST /api/games` - Record new game
- `GET /api/stats/:playerAddress` - Get player stats
- `GET /api/stats` - Get overall casino stats

### Health
- `GET /api/health` - Server health check

## Database Schema

### Games Table
```sql
CREATE TABLE games (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_address TEXT NOT NULL,
  game_type TEXT NOT NULL,
  bet_amount REAL NOT NULL,
  result TEXT NOT NULL,
  payout REAL DEFAULT 0,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  tx_signature TEXT
);
```

### Player Stats Table
```sql
CREATE TABLE player_stats (
  player_address TEXT PRIMARY KEY,
  total_games INTEGER DEFAULT 0,
  total_wagered REAL DEFAULT 0,
  total_won REAL DEFAULT 0,
  last_played DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Example API Usage

### Record a Game
```bash
curl -X POST http://localhost:3001/api/games \
  -H "Content-Type: application/json" \
  -d '{
    "player_address": "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
    "game_type": "coinflip",
    "bet_amount": 0.1,
    "result": "win",
    "payout": 0.2,
    "tx_signature": "abc123..."
  }'
```

### Get Player Stats
```bash
curl http://localhost:3001/api/stats/9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM
```

## Troubleshooting

### Port Already in Use
If you get port errors:
```bash
# Kill processes on port 3001
npx kill-port 3001

# Kill processes on port 3000  
npx kill-port 3000
```

### Database Issues
The SQLite database is automatically created. If you need to reset it:
```bash
# Delete the database file
del casino.db

# Restart the backend server
npm run start-backend
```

## Development

### Adding New API Endpoints
Edit `server.js` and add your routes following the existing pattern.

### Database Migrations
For schema changes, modify the table creation code in `server.js` and restart the server.

## Status
✅ **Backend API**: Running on port 3001  
✅ **Frontend**: Running on port 3000  
✅ **Database**: SQLite initialized  
✅ **Auto-install**: Dependencies managed automatically