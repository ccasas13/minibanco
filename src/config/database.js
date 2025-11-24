const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
    constructor() {
        this.db = null;
    }

    connect() {
        return new Promise((resolve, reject) => {
            const dbPath = path.join(__dirname, '../../minibanco.db');
            this.db = new sqlite3.Database(dbPath, (err) => {
                if (err) {
                    console.error('Error conectando a SQLite:', err.message);
                    reject(err);
                } else {
                    console.log('✅ Conectado a SQLite database');
                    this.initTables().then(resolve).catch(reject);
                }
            });
        });
    }

    initTables() {
        return new Promise((resolve, reject) => {
            const createUsersTable = `
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT UNIQUE NOT NULL,
                    identification TEXT UNIQUE NOT NULL,
                    names TEXT NOT NULL,
                    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `;

            const createAccountsTable = `
                CREATE TABLE IF NOT EXISTS accounts (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    accountId TEXT UNIQUE NOT NULL,
                    userId TEXT NOT NULL,
                    type TEXT NOT NULL,
                    balance REAL DEFAULT 0,
                    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (userId) REFERENCES users (userId)
                )
            `;

            const createTransactionsTable = `
                CREATE TABLE IF NOT EXISTS transactions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    txId TEXT UNIQUE NOT NULL,
                    accountId TEXT NOT NULL,
                    type TEXT NOT NULL,
                    amount REAL NOT NULL,
                    date DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (accountId) REFERENCES accounts (accountId)
                )
            `;

            this.db.serialize(() => {
                this.db.run(createUsersTable);
                this.db.run(createAccountsTable);
                this.db.run(createTransactionsTable, (err) => {
                    if (err) reject(err);
                    else {
                        console.log('📊 Tablas inicializadas correctamente');
                        resolve();
                    }
                });
            });
        });
    }

    getDb() {
        return this.db;
    }

    close() {
        if (this.db) {
            this.db.close();
        }
    }
}

module.exports = new Database();