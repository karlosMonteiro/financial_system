const mongoose = require('mongoose');

const MONGO_URI =
    process.env.MONGO_URI || 'mongodb://finance_user:finance_pass@mongo:27017/financeiro?authSource=admin';

async function connectDB() {
    if (!MONGO_URI) {
        throw new Error('MONGO_URI não definido');
    }

    mongoose.set('strictQuery', true);

    await mongoose.connect(MONGO_URI, {
        autoIndex: true, // útil no dev; em prod você pode desligar
    });

    console.log('[mongoose] conectado em', MONGO_URI);
}

module.exports = { connectDB };
