const express = require('express');
require('dotenv').config();
const database = require('./src/config/database');
const UserRepository = require('./src/repositories/UserRepository');
const AccountRepository = require('./src/repositories/AccountRepository');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// Conectar a SQLite
database.connect().catch(console.error);

// ------------------- ENDPOINTS USUARIOS -------------------

// Obtener todos los usuarios
app.get('/api/users', async (req, res) => {
    try {
        const users = await UserRepository.findAll();
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener usuarios' });
    }
});

// Obtener usuario por ID
app.get('/api/users/:userId', async (req, res) => {
    try {
        const user = await UserRepository.findById(req.params.userId);
        if (!user) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener usuario' });
    }
});

// Crear usuario
app.post('/api/users', async (req, res) => {
    try {
        const { identification, names } = req.body;
        if (!identification || !names) {
            return res.status(400).json({ error: 'Faltan campos requeridos' });
        }

        const exists = await UserRepository.findByIdentification(identification);
        if (exists) {
            return res.status(400).json({ error: 'Usuario ya existe con esa identificación' });
        }

        const user = await UserRepository.create({
            userId: `u_${Date.now()}`,
            identification,
            names
        });

        res.status(201).json(user);
    } catch (error) {
        res.status(500).json({ error: 'Error al crear usuario' });
    }
});

// Actualizar usuario
app.put('/api/users/:userId', async (req, res) => {
    try {
        const { identification, names } = req.body;
        if (!identification || !names) {
            return res.status(400).json({ error: 'Faltan campos requeridos' });
        }

        const user = await UserRepository.update(req.params.userId, { identification, names });
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar usuario' });
    }
});

// Eliminar usuario
app.delete('/api/users/:userId', async (req, res) => {
    try {
        const result = await UserRepository.delete(req.params.userId);
        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        res.json({ message: 'Usuario eliminado correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar usuario' });
    }
});

// ------------------- ENDPOINTS CUENTAS -------------------

// Obtener todas las cuentas
app.get('/api/accounts', async (req, res) => {
    try {
        const accounts = await AccountRepository.findAll();
        res.json(accounts);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener cuentas' });
    }
});

// Obtener cuenta por ID
app.get('/api/accounts/:accountId', async (req, res) => {
    try {
        const account = await AccountRepository.findById(req.params.accountId);
        if (!account) {
            return res.status(404).json({ error: 'Cuenta no encontrada' });
        }
        res.json(account);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener cuenta' });
    }
});

// Obtener cuentas por usuario
app.get('/api/accounts/user/:userId', async (req, res) => {
    try {
        const accounts = await AccountRepository.findByUserId(req.params.userId);
        res.json(accounts);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener cuentas del usuario' });
    }
});

// Crear cuenta
app.post('/api/accounts', async (req, res) => {
    try {
        const { userId, type } = req.body;
        if (!userId || !type) {
            return res.status(400).json({ error: 'Faltan campos requeridos' });
        }

        const user = await UserRepository.findById(userId);
        if (!user) {
            return res.status(400).json({ error: 'Usuario no encontrado' });
        }

        const account = await AccountRepository.create({
            accountId: `acc_${Date.now()}`,
            userId,
            type,
            balance: 0
        });

        res.status(201).json(account);
    } catch (error) {
        res.status(500).json({ error: 'Error al crear cuenta' });
    }
});

// Actualizar cuenta
app.put('/api/accounts/:accountId', async (req, res) => {
    try {
        const { type } = req.body;
        if (!type) {
            return res.status(400).json({ error: 'Tipo de cuenta requerido' });
        }

        const account = await AccountRepository.update(req.params.accountId, { type });
        res.json(account);
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar cuenta' });
    }
});

// Eliminar cuenta
app.delete('/api/accounts/:accountId', async (req, res) => {
    try {
        const result = await AccountRepository.delete(req.params.accountId);
        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Cuenta no encontrada' });
        }
        res.json({ message: 'Cuenta eliminada correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar cuenta' });
    }
});

// ------------------- ENDPOINTS TRANSACCIONES -------------------

// Crear transacción
app.post('/api/accounts/:accountId/transactions', async (req, res) => {
    try {
        const { type, amount } = req.body;
        if (!type || typeof amount !== 'number' || amount <= 0) {
            return res.status(400).json({ error: 'Datos de transacción inválidos' });
        }

        const account = await AccountRepository.findById(req.params.accountId);
        if (!account) {
            return res.status(404).json({ error: 'Cuenta no encontrada' });
        }

        if (type === 'retiro') {
            if (account.balance <= 0) {
                return res.status(400).json({ error: 'La cuenta no tiene saldo disponible' });
            }
            if (account.balance < amount) {
                return res.status(400).json({ error: 'Saldo insuficiente para realizar el retiro' });
            }
        }

        const updatedAccount = await AccountRepository.addTransaction(req.params.accountId, {
            txId: `tx_${Date.now()}`,
            type,
            amount,
            date: new Date().toISOString()
        });

        res.json({ 
            account: updatedAccount,
            message: `${type === 'deposito' ? 'Depósito' : 'Retiro'} realizado correctamente`
        });
    } catch (error) {
        res.status(500).json({ error: 'Error al procesar la transacción' });
    }
});

// Obtener transacciones de una cuenta
app.get('/api/accounts/:accountId/transactions', async (req, res) => {
    try {
        const transactions = await AccountRepository.getTransactions(req.params.accountId);
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener transacciones' });
    }
});

// ------------------- INICIO DEL SERVIDOR -------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🏦 Minibanco SQL corriendo en http://localhost:${PORT}`);
    console.log(`📊 Base de datos: SQLite`);
});

// Cerrar conexión al terminar
process.on('SIGINT', () => {
    database.close();
    process.exit(0);
});