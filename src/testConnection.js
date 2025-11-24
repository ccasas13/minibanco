const mongoose = require('mongoose');

async function testConnection() {
    try {
        await mongoose.connect('mongodb://localhost:27017/minibanco');
        console.log('✅ Conexión exitosa a MongoDB');
        console.log('📊 Base de datos: minibanco');
        console.log('🔗 URL: mongodb://localhost:27017/minibanco');
    } catch (error) {
        console.error('❌ Error de conexión:', error.message);
        console.log('\nVerifica que:');
        console.log('1. MongoDB esté instalado');
        console.log('2. El servicio de MongoDB esté corriendo');
        console.log('3. El puerto 27017 esté disponible');
    } finally {
        await mongoose.disconnect();
    }
}

testConnection();