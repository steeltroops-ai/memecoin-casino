const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize SQLite database
const dbPath = path.join(__dirname, 'casino.db');
const db = new sqlite3.Database(dbPath);

// Initialize database tables
db.serialize(() => {
    // Games table
    db.run(`CREATE TABLE IF NOT EXISTS games (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_address TEXT NOT NULL,
    game_type TEXT NOT NULL,
    bet_amount REAL NOT NULL,
    result TEXT NOT NULL,
    payout REAL DEFAULT 0,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    tx_signature TEXT
  )`);

    // Player stats table
    db.run(`CREATE TABLE IF NOT EXISTS player_stats (
    player_address TEXT PRIMARY KEY,
    total_games INTEGER DEFAULT 0,
    total_wagered REAL DEFAULT 0,
    total_won REAL DEFAULT 0,
    last_played DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

    // Pool stats table
    db.run(`CREATE TABLE IF NOT EXISTS pool_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pool_address TEXT NOT NULL,
    total_volume REAL DEFAULT 0,
    total_players INTEGER DEFAULT 0,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

// API Routes

// Get game history
app.get('/api/games', (req, res) => {
    const { player, limit = 50 } = req.query;

    let query = 'SELECT * FROM games';
    let params = [];

    if (player) {
        query += ' WHERE player_address = ?';
        params.push(player);
    }

    query += ' ORDER BY timestamp DESC LIMIT ?';
    params.push(parseInt(limit));

    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Record a new game
app.post('/api/games', (req, res) => {
    const { player_address, game_type, bet_amount, result, payout, tx_signature } = req.body;

    db.run(
        'INSERT INTO games (player_address, game_type, bet_amount, result, payout, tx_signature) VALUES (?, ?, ?, ?, ?, ?)',
        [player_address, game_type, bet_amount, result, payout || 0, tx_signature],
        function (err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }

            // Update player stats
            db.run(`INSERT OR REPLACE INTO player_stats (player_address, total_games, total_wagered, total_won, last_played)
              VALUES (?, 
                      COALESCE((SELECT total_games FROM player_stats WHERE player_address = ?), 0) + 1,
                      COALESCE((SELECT total_wagered FROM player_stats WHERE player_address = ?), 0) + ?,
                      COALESCE((SELECT total_won FROM player_stats WHERE player_address = ?), 0) + ?,
                      CURRENT_TIMESTAMP)`,
                [player_address, player_address, player_address, bet_amount, player_address, payout || 0]);

            res.json({ id: this.lastID, message: 'Game recorded successfully' });
        }
    );
});

// Get player statistics
app.get('/api/stats/:playerAddress', (req, res) => {
    const { playerAddress } = req.params;

    db.get('SELECT * FROM player_stats WHERE player_address = ?', [playerAddress], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(row || { player_address: playerAddress, total_games: 0, total_wagered: 0, total_won: 0 });
    });
});

// Get overall casino statistics
app.get('/api/stats', (req, res) => {
    db.all(`SELECT 
            COUNT(*) as total_games,
            COUNT(DISTINCT player_address) as unique_players,
            SUM(bet_amount) as total_volume,
            SUM(payout) as total_payouts,
            AVG(bet_amount) as avg_bet
          FROM games`, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows[0]);
    });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
    console.log(`🎰 Casino Backend Server running on http://localhost:${PORT}`);
    console.log(`📊 Database: ${dbPath}`);
    console.log(`🔗 API endpoints available at http://localhost:${PORT}/api/`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('✅ Database connection closed.');
        }
        process.exit(0);
    });
});