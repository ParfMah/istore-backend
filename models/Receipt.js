// models/Receipt.js
const mongoose = require('mongoose');

const snapshotSchema = new mongoose.Schema({
  clientNom       : String,
  clientEmail     : String,
  clientPhone     : String,
  produitNom      : String,
  produitStorage  : String,
  montantPaye     : Number,
  montantRestant  : Number,
  methodePaiement : String,
  dateValidation  : Date
}, { _id: false });

const receiptSchema = new mongoose.Schema({
  // Numéro unique lisible : QUI-AAAA-XXXXX
  numero   : {
    type    : String,
    required: [true, 'Le numéro de quittance est obligatoire.'],
    unique  : true,
    trim    : true,
    match   : [/^QUI-\d{4}-\d{5}$/, 'Format de numéro invalide.']
  },

  // ── RÈGLE ABSOLUE : 1 paiement = 1 seule quittance ────────
  // unique:true garantit qu'aucun paiement ne peut avoir deux quittances
  payment  : {
    type    : mongoose.Schema.Types.ObjectId,
    ref     : 'Payment',
    required: [true, 'Le paiement associé est obligatoire.'],
    unique  : true   // <<< CRITIQUE : enforced au niveau MongoDB
  },

  dossier  : {
    type    : mongoose.Schema.Types.ObjectId,
    ref     : 'CreditDossier',
    required: true,
    index   : true
  },
  client   : {
    type    : mongoose.Schema.Types.ObjectId,
    ref     : 'User',
    required: true,
    index   : true
  },

  // Snapshot immuable des données au moment de la génération
  snapshot : { type: snapshotSchema },

  // Fichier PDF
  pdfPath  : { type: String },   // chemin absolu serveur
  pdfUrl   : { type: String },   // URL /uploads/receipts/xxx.pdf

  createdAt: { type: Date, default: Date.now }
}, { versionKey: false });

// Index
receiptSchema.index({ numero: 1 });
receiptSchema.index({ client: 1, createdAt: -1 });
receiptSchema.index({ dossier: 1 });
receiptSchema.index({ createdAt: -1 });

// Empêcher toute modification après création (snapshot immuable)
receiptSchema.pre('save', function(next) {
  if (!this.isNew) {
    const modified = this.modifiedPaths().filter(p => p !== '__v');
    if (modified.length > 0) {
      return next(new Error(`Une quittance ne peut pas être modifiée après création. Champs modifiés : ${modified.join(', ')}`));
    }
  }
  next();
});

module.exports = mongoose.model('Receipt', receiptSchema);
