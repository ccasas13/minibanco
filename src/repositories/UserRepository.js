const database = require('../config/database');

class UserRepository {
    static findAll() {
        return new Promise((resolve, reject) => {
            const db = database.getDb();
            db.all('SELECT * FROM users ORDER BY createdAt DESC', [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    static findById(userId) {
        return new Promise((resolve, reject) => {
            const db = database.getDb();
            db.get('SELECT * FROM users WHERE userId = ?', [userId], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    static findByIdentification(identification) {
        return new Promise((resolve, reject) => {
            const db = database.getDb();
            db.get('SELECT * FROM users WHERE identification = ?', [identification], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    static create(userData) {
        return new Promise((resolve, reject) => {
            const db = database.getDb();
            const { userId, identification, names } = userData;
            
            db.run(
                'INSERT INTO users (userId, identification, names) VALUES (?, ?, ?)',
                [userId, identification, names],
                function(err) {
                    if (err) {
                        reject(err);
                    } else {
                        // Obtener el usuario creado
                        db.get('SELECT * FROM users WHERE userId = ?', [userId], (err, row) => {
                            if (err) reject(err);
                            else resolve(row);
                        });
                    }
                }
            );
        });
    }

    static update(userId, userData) {
        return new Promise((resolve, reject) => {
            const db = database.getDb();
            const { identification, names } = userData;
            
            db.run(
                'UPDATE users SET identification = ?, names = ? WHERE userId = ?',
                [identification, names, userId],
                function(err) {
                    if (err) {
                        reject(err);
                    } else {
                        UserRepository.findById(userId).then(resolve).catch(reject);
                    }
                }
            );
        });
    }

    static delete(userId) {
        return new Promise((resolve, reject) => {
            const db = database.getDb();
            db.run('DELETE FROM users WHERE userId = ?', [userId], function(err) {
                if (err) reject(err);
                else resolve({ deletedCount: this.changes });
            });
        });
    }
}

module.exports = UserRepository;