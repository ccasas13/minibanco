const database = require('./src/config/database');
const UserRepository = require('./src/repositories/UserRepository');
const AccountRepository = require('./src/repositories/AccountRepository');

async function createSampleData() {
    try {
        await database.connect();
        console.log('🔄 Creando datos de ejemplo...');

        // Crear usuarios de ejemplo
        const user1 = await UserRepository.create({
            userId: 'u_1703000001',
            identification: '12345678',
            names: 'Juan Pérez'
        });

        const user2 = await UserRepository.create({
            userId: 'u_1703000002',
            identification: '87654321',
            names: 'María García'
        });

        console.log('✅ Usuarios creados:', user1.names, user2.names);

        // Crear cuentas de ejemplo
        const account1 = await AccountRepository.create({
            accountId: 'acc_1703000001',
            userId: user1.userId,
            type: 'ahorros',
            balance: 0
        });

        const account2 = await AccountRepository.create({
            accountId: 'acc_1703000002',
            userId: user2.userId,
            type: 'corriente',
            balance: 0
        });

        console.log('✅ Cuentas creadas');

        // Crear transacciones de ejemplo
        await AccountRepository.addTransaction(account1.accountId, {
            txId: 'tx_1703000001',
            type: 'deposito',
            amount: 1000,
            date: new Date().toISOString()
        });

        await AccountRepository.addTransaction(account1.accountId, {
            txId: 'tx_1703000002',
            type: 'retiro',
            amount: 200,
            date: new Date().toISOString()
        });

        await AccountRepository.addTransaction(account2.accountId, {
            txId: 'tx_1703000003',
            type: 'deposito',
            amount: 500,
            date: new Date().toISOString()
        });

        console.log('✅ Transacciones de ejemplo creadas');
        console.log('🎉 Migración completada exitosamente');

    } catch (error) {
        console.error('❌ Error en la migración:', error);
    } finally {
        database.close();
    }
}

createSampleData();