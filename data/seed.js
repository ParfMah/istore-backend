// data/seed.js — iStore Pro
// Usage : npm run seed  |  npm run seed -- --force

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('../models/User');
const Product  = require('../models/Product');
const products = require('./products.seed');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('\n✅ Connecté à MongoDB\n');

    // ── Produits ─────────────────────────────────────────────
    const count = await Product.countDocuments();
    if (count > 0 && !process.argv.includes('--force')) {
      console.log(`ℹ  ${count} produits déjà en base. (--force pour réinitialiser)`);
    } else {
      if (count > 0) { await Product.deleteMany({}); console.log('🗑  Produits supprimés.'); }
      await Product.insertMany(products);
      console.log(`✅ ${products.length} produits insérés.`);
    }

    // ── Admin ─────────────────────────────────────────────────
    if (!await User.findOne({ email: 'admin@istorepro.com' })) {
      await User.create({
        firstname: 'Admin', lastname: 'iStore',
        email: 'admin@istorepro.com', phone: '+33100000000',
        password: await bcrypt.hash('Admin1234!', 12), role: 'admin'
      });
      console.log('✅ Admin : admin@istorepro.com / Admin1234!');
    } else { console.log('ℹ  Admin déjà existant.'); }

    // ── Client test ───────────────────────────────────────────
    if (!await User.findOne({ email: 'client@test.com' })) {
      await User.create({
        firstname: 'Jean', lastname: 'Dupont',
        email: 'client@test.com', phone: '+33612345678',
        password: await bcrypt.hash('Client1234!', 12), role: 'client'
      });
      console.log('✅ Client test : client@test.com / Client1234!');
    } else { console.log('ℹ  Client test déjà existant.'); }

    console.log(`\n📊 Produits: ${await Product.countDocuments()} | Users: ${await User.countDocuments()}`);
    console.log('🚀 Seed terminé !\n');
    process.exit(0);
  } catch(err) {
    console.error('❌ Erreur seed :', err.message);
    process.exit(1);
  }
}

seed();
