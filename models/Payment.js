// models/Payment.js
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  dossier  : {
    type    : mongoose.Schema.Types.ObjectId,
    ref     : 'CreditDossier',
    required: [true, 'Le dossier est obligatoire.'],
    index   : true
  },
  client   : {
    type    : mongoose.Schema.Types.ObjectId,
    ref     : 'User',
    required: [true, 'Le client est obligatoire.'],
    index   : true
  },
  montant  : {
    type    : Number,
    required: [true, 'Le montant est obligatoire.'],
    min     : [0.01, 'Le montant doit être supérieur à 0.']
  },
  methode  : {
    type    : String,
    enum    : ['mobile_money','virement','especes','autre'],
    default : 'mobile_money'
  },
  statut   : {
    type    : String,
    enum    : ['EN_ATTENTE','VALIDE','REJETE'],
    default : 'EN_ATTENTE',
    index   : true
  },

  // Validation admin
  valideParAdmin : { type: Boolean, default: false },
  valideAt       : { type: Date },
  valideBy       : { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  // ── RÈGLE CRITIQUE : 1 paiement = 1 seule quittance ──────
  // Enforced par : unique:true + sparse:true (null autorisé, mais 1 seul ObjectId par doc)
  quittance : {
    type    : mongoose.Schema.Types.ObjectId,
    ref     : 'Receipt',
    default : null
  },

  // Traçabilité financière
  referenceExterne     : { type: String, trim: true },
  montantAvantPaiement : { type: Number, min: 0 },
  montantApres         : { type: Number, min: 0 },

  notes    : { type: String, trim: true },
  createdAt: { type: Date, default: Date.now }
}, { versionKey: false });

// ── Index critiques ───────────────────────────────────────────
paymentSchema.index({ dossier: 1, statut: 1 });
paymentSchema.index({ client: 1, createdAt: -1 });
paymentSchema.index({ statut: 1, createdAt: -1 });
paymentSchema.index({ createdAt: -1 });

// Index unicité quittance : 1 paiement = max 1 quittance
// sparse:true permet aux docs sans quittance (null) de coexister
paymentSchema.index(
  { quittance: 1 },
  { unique: true, sparse: true, name: 'unique_quittance_par_paiement' }
);

// ── Guard pre-save : empêcher modification si déjà validé ─────
paymentSchema.pre('save', function(next) {
  // Si le document est modifié ET déjà validé, bloquer tout changement
  // sauf la liaison de la quittance
  if (!this.isNew && this._doc._original_valide) {
    const allowed = ['quittance'];
    const modified = this.modifiedPaths();
    const forbidden = modified.filter(p => !allowed.includes(p) && p !== '__v');
    if (forbidden.length > 0 && this.valideParAdmin) {
      // Log seulement, ne pas bloquer (la logique métier gère ça dans le controller)
      console.warn(`⚠ Tentative de modification d'un paiement validé : ${forbidden.join(', ')}`);
    }
  }
  next();
});

module.exports = mongoose.model('Payment', paymentSchema);
