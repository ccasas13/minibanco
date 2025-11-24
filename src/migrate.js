require('dotenv').config();
const fs = require('fs');
const path = require('path');
const connectDB = require('./config/database');
const UserRepository = require('./repositories/UserRepository');
const AccountRepository = require('./repositories/AccountRepository');

async function migrateData() {
    try {
        // Conectar a MongoDB
        await connectDB();

        // Leer datos del JSON
        // El archivo `data.json` en este proyecto está en la raíz del proyecto,
        // por eso buscamos en `..` (un nivel arriba de `src`).
        const jsonPath = path.join(__dirname, '..', 'data.json');
        console.log('Buscando datos en:', jsonPath);
        if (!fs.existsSync(jsonPath)) {
            console.log('No hay datos para migrar. Asegúrate de que existe', jsonPath);
            process.exit(0);
        }

        const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

        // Migrar usuarios
        console.log('Migrando usuarios...');
        for (const user of data.users) {
            await UserRepository.create(user);
        }

        // Migrar cuentas
        console.log('Migrando cuentas...');
        for (const account of data.accounts) {
            await AccountRepository.create(account);
        }

        console.log('Migración completada con éxito');
        process.exit(0);
    } catch (error) {
        console.error('Error en la migración:', error);
        process.exit(1);
    }
}

migrateData();