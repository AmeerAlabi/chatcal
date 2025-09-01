const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Request timeout configuration
const DB_OPERATION_TIMEOUT = 5000; // 5 seconds timeout for database operations

// Ensure database directory exists
const dbDir = path.join(__dirname, '../../database');
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'users.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err);
        process.exit(1);
    }
    console.log('Connected to the SQLite database');
});

// Initialize database
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        googleId TEXT PRIMARY KEY,
        email TEXT UNIQUE,
        phone TEXT UNIQUE,
        tokens TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
});

async function saveUser(user) {
    return new Promise((resolve, reject) => {
        const { googleId, email, tokens } = user;
        const tokensJson = JSON.stringify(tokens);

        db.run(
            'INSERT OR REPLACE INTO users (googleId, email, tokens) VALUES (?, ?, ?)',
            [googleId, email, tokensJson],
            (err) => {
                if (err) reject(err);
                else resolve();
            }
        );
    });
}

async function getUser(googleId) {
    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            reject(new Error('Database operation timed out'));
        }, DB_OPERATION_TIMEOUT);

        db.get('SELECT * FROM users WHERE googleId = ?', [googleId], (err, row) => {
            clearTimeout(timeout);
            if (err) reject(err);
            else if (!row) resolve(null);
            else {
                resolve({
                    ...row,
                    tokens: JSON.parse(row.tokens)
                });
            }
        });
    });
}

async function getUserByPhone(phone) {
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM users WHERE phone = ?', [phone], (err, row) => {
            if (err) reject(err);
            else if (!row) resolve(null);
            else {
                resolve({
                    ...row,
                    tokens: JSON.parse(row.tokens)
                });
            }
        });
    });
}

async function linkPhoneToUser(googleId, phone) {
    return new Promise((resolve, reject) => {
        db.run(
            'UPDATE users SET phone = ? WHERE googleId = ?',
            [phone, googleId],
            (err) => {
                if (err) reject(err);
                else resolve();
            }
        );
    });
}

module.exports = {
    saveUser,
    getUser,
    getUserByPhone,
    linkPhoneToUser
};