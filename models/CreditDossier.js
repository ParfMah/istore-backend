// models/CreditDossier.js
const mongoose = require('mongoose');

const STATUSES = ['EN_ATTENTE', 'EN_COURS', 'TERMINE'];

const creditDossierSchema = new mongoose.Schema({
  // Références
  client  : {
    type    : mongoose.Schema.Types.ObjectId,
    ref     : 'User',
    required: [true, 'Le client est obligatoire.'],
    index   : true
  },
  product : {
    type    : mongoose.Schema.Types.ObjectId,
    ref     : 'Product',
    required: [true, 'Le produit est obligatoire.'],
    index   : true
  },

  // Données financières
  priceTotal      : { type: Number, required: true, min: 0 },
  apport          : {
    type    : Number,
    required: true,
    min     : [0, 'L\'apport ne peut être négatif.'],
    validate: {
      validator: function(v) { return v >= this.priceTotal * 0.40; },
      message  : 'L\'apport minimum est de 40% du prix total.'
    }
  },
  montantFinance  : { type: Number, required: true, min: 0 },
  tauxInteret     : { type: Number, required: true, min: 0, max: 1 },
  interetsTotal   : { type: Number, required: true, min: 0 },
  mensualite      : { type: Number, required: true, min: 0 },
  dureesMois      : {
    type    : Number,
    required: true,
    enum    : [3, 6, 9, 12, 18, 24]
  },
  coutTotalCredit : { type: Number, required: true, min: 0 },

  // Suivi remboursement
  montantRestant  : {
    type    : Number,
    required: true,
    min     : [0, 'Le montant restant ne peut être négatif.']
  },
  montantPaye     : { type: Number, default: 0, min: 0 },

  // Statut workflow
  status : {
    type    : String,
    enum    : STATUSES,
    default : 'EN_ATTENTE',
    index   : true
  },

  notesAdmin : { type: String, trim: true },

  createdAt  : { type: Date, default: Date.now },
  updatedAt  : { type: Date, default: Date.now }
}, { versionKey: false });

// Index composés
creditDossierSchema.index({ client: 1, status: 1 });
creditDossierSchema.index({ product: 1 });
creditDossierSchema.index({ createdAt: -1 });
creditDossierSchema.index({ montantRestant: 1 });

// Middleware pre-save
creditDossierSchema.pre('save', function(next) {
  this.updatedAt = new Date();

  // Auto-terminer si remboursé
  if (this.montantRestant <= 0.01 && this.status !== 'TERMINE') {
    this.status = 'TERMINE';
    this.montantRestant = 0;
  }
  next();
});

// Méthode instance : vérifier si soldé
creditDossierSchema.methods.isSolde = function() {
  return this.montantRestant <= 0.01;
};

// Méthode instance : pourcentage remboursé
creditDossierSchema.methods.pourcentagePaye = function() {
  if (!this.coutTotalCredit) return 0;
  return Math.round((this.montantPaye / this.coutTotalCredit) * 100);
};

module.exports = mongoose.model('CreditDossier', creditDossierSchema);
