require('dotenv').config();
const connectDB = require('./config/database');
const UserRepository = require('./repositories/UserRepository');
const AccountRepository = require('./repositories/AccountRepository');

async function showData() {
    try {
        await connectDB();
        
        console.log('\n📊 DATOS EN LA BASE DE DATOS:\n');
        
        // Mostrar usuarios
        const users = await UserRepository.findAll();
        console.log('👥 USUARIOS:', users.length);
        users.forEach(user => {
            console.log(`- ${user.names} (ID: ${user.identification})`);
        });

        // Mostrar cuentas
        const accounts = await AccountRepository.findAll();
        console.log('\n💰 CUENTAS:', accounts.length);
        accounts.forEach(account => {
            console.log(`- Cuenta ${account.type} (ID: ${account.accountId})`);
            console.log(`  Saldo: $${account.balance}`);
            console.log(`  Transacciones: ${account.transactions.length}`);
        });

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        process.exit(0);
    }
}

showData();