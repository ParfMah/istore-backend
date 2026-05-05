// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firstname : {
    type     : String,
    required : [true, 'Le prénom est obligatoire.'],
    trim     : true,
    maxlength: [50, 'Le prénom ne peut dépasser 50 caractères.']
  },
  lastname  : {
    type     : String,
    required : [true, 'Le nom est obligatoire.'],
    trim     : true,
    maxlength: [50, 'Le nom ne peut dépasser 50 caractères.']
  },
  email     : {
    type      : String,
    required  : [true, 'L\'email est obligatoire.'],
    unique    : true,
    lowercase : true,
    trim      : true,
    match     : [/^\S+@\S+\.\S+$/, 'Format d\'email invalide.']
  },
  phone     : { type: String, trim: true },
  password  : {
    type     : String,
    required : [true, 'Le mot de passe est obligatoire.'],
    minlength: [8, 'Le mot de passe doit faire au moins 8 caractères.']
  },
  role      : {
    type    : String,
    enum    : ['client', 'admin'],
    default : 'client'
  },
  address   : { type: String, trim: true },
  isActive  : { type: Boolean, default: true },
  createdAt : { type: Date, default: Date.now }
}, { versionKey: false });

// Index sur email (unicité déjà garantie par unique:true)
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ createdAt: -1 });

// Méthode virtuelle : nom complet
userSchema.virtual('fullname').get(function() {
  return `${this.firstname} ${this.lastname}`;
});

module.exports = mongoose.model('User', userSchema);
