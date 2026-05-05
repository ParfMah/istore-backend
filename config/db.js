// config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB connecté  : ${conn.connection.host}`);
    console.log(`📦 Base de données   : ${conn.connection.name}`);
    await ensureIndexes();
  } catch(err) {
    console.error('❌ Erreur connexion MongoDB :', err.message);
    process.exit(1);
  }
};

async function ensureIndexes() {
  try {
    const Payment = require('../models/Payment');
    const Receipt = require('../models/Receipt');
    await Payment.ensureIndexes();
    await Receipt.ensureIndexes();
    console.log('✅ Index MongoDB vérifiés.');
  } catch(err) {
    console.error('⚠ Erreur vérification index :', err.message);
  }
}

module.exports = connectDB;
