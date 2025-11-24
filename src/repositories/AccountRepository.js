const database = require('../config/database');

class AccountRepository {
    static findAll() {
        return new Promise((resolve, reject) => {
            const db = database.getDb();
            const query = `
                SELECT a.*, u.names as userName, u.identification as userIdentification
                FROM accounts a
                LEFT JOIN users u ON a.userId = u.userId
                ORDER BY a.createdAt DESC
            `;
            db.all(query, [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    static findById(accountId) {
        return new Promise((resolve, reject) => {
            const db = database.getDb();
            const query = `
                SELECT a.*, u.names as userName, u.identification as userIdentification
                FROM accounts a
                LEFT JOIN users u ON a.userId = u.userId
                WHERE a.accountId = ?
            `;
            db.get(query, [accountId], async (err, row) => {
                if (err) {
                    reject(err);
                } else if (row) {
                    // Obtener transacciones de la cuenta
                    const transactions = await AccountRepository.getTransactions(accountId);
                    resolve({ ...row, transactions });
                } else {
                    resolve(null);
                }
            });
        });
    }

    static findByUserId(userId) {
        return new Promise((resolve, reject) => {
            const db = database.getDb();
            db.all('SELECT * FROM accounts WHERE userId = ?', [userId], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    static create(accountData) {
        return new Promise((resolve, reject) => {
            const db = database.getDb();
            const { accountId, userId, type, balance = 0 } = accountData;
            
            db.run(
                'INSERT INTO accounts (accountId, userId, type, balance) VALUES (?, ?, ?, ?)',
                [accountId, userId, type, balance],
                function(err) {
                    if (err) {
                        reject(err);
                    } else {
                        AccountRepository.findById(accountId).then(resolve).catch(reject);
                    }
                }
            );
        });
    }

    static getTransactions(accountId) {
        return new Promise((resolve, reject) => {
            const db = database.getDb();
            db.all(
                'SELECT * FROM transactions WHERE accountId = ? ORDER BY date DESC',
                [accountId],
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });
    }

    static addTransaction(accountId, transactionData) {
        return new Promise((resolve, reject) => {
            const db = database.getDb();
            const { txId, type, amount, date } = transactionData;
            
            db.serialize(() => {
                db.run('BEGIN TRANSACTION');
                
                // Insertar transacción
                db.run(
                    'INSERT INTO transactions (txId, accountId, type, amount, date) VALUES (?, ?, ?, ?, ?)',
                    [txId, accountId, type, amount, date],
                    function(err) {
                        if (err) {
                            db.run('ROLLBACK');
                            reject(err);
                            return;
                        }
                        
                        // Actualizar balance
                        const balanceChange = type === 'deposito' ? amount : -amount;
                        db.run(
                            'UPDATE accounts SET balance = balance + ? WHERE accountId = ?',
                            [balanceChange, accountId],
                            function(err) {
                                if (err) {
                                    db.run('ROLLBACK');
                                    reject(err);
                                } else {
                                    db.run('COMMIT');
                                    AccountRepository.findById(accountId).then(resolve).catch(reject);
                                }
                            }
                        );
                    }
                );
            });
        });
    }

    static update(accountId, accountData) {
        return new Promise((resolve, reject) => {
            const db = database.getDb();
            const { type } = accountData;
            
            db.run(
                'UPDATE accounts SET type = ? WHERE accountId = ?',
                [type, accountId],
                function(err) {
                    if (err) {
                        reject(err);
                    } else {
                        AccountRepository.findById(accountId).then(resolve).catch(reject);
                    }
                }
            );
        });
    }

    static delete(accountId) {
        return new Promise((resolve, reject) => {
            const db = database.getDb();
            db.serialize(() => {
                db.run('BEGIN TRANSACTION');
                
                // Eliminar transacciones primero
                db.run('DELETE FROM transactions WHERE accountId = ?', [accountId], function(err) {
                    if (err) {
                        db.run('ROLLBACK');
                        reject(err);
                        return;
                    }
                    
                    // Eliminar cuenta
                    db.run('DELETE FROM accounts WHERE accountId = ?', [accountId], function(err) {
                        if (err) {
                            db.run('ROLLBACK');
                            reject(err);
                        } else {
                            db.run('COMMIT');
                            resolve({ deletedCount: this.changes });
                        }
                    });
                });
            });
        });
    }
}

module.exports = AccountRepository;