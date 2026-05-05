// utils/receiptNumber.js
const Receipt = require('../models/Receipt');

/**
 * Génère un numéro de quittance unique au format :
 * QUI-AAAA-XXXXX (ex: QUI-2025-00042)
 */
async function generateReceiptNumber() {
  const year  = new Date().getFullYear();
  const count = await Receipt.countDocuments();
  const seq   = String(count + 1).padStart(5, '0');
  return `QUI-${year}-${seq}`;
}

module.exports = { generateReceiptNumber };
