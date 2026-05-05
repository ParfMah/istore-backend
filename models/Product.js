// models/Product.js
const mongoose = require('mongoose');

const specsSchema = new mongoose.Schema({
  ecran         : String,
  puce          : String,
  appareilPhoto : String,
  batterie      : String,
  connectivite  : String,
  os            : String
}, { _id: false });

const productSchema = new mongoose.Schema({
  name          : {
    type     : String,
    required : [true, 'Le nom est obligatoire.'],
    trim     : true
  },
  model         : {
    type     : String,
    required : [true, 'Le modèle est obligatoire.'],
    enum     : ['iPhone 13','iPhone 14','iPhone 15','iPhone 16','iPhone 17']
  },
  variant       : {
    type     : String,
    required : [true, 'La variante est obligatoire.'],
    enum     : ['standard','pro','pro-max']
  },
  condition     : {
    type     : String,
    required : [true, 'L\'état est obligatoire.'],
    enum     : ['neuf','occasion']
  },
  conditionGrade: {
    type    : String,
    enum    : ['A','B','C', null],
    default : null,
    validate: {
      validator: function(v) {
        // Grade requis uniquement si occasion
        if (this.condition === 'occasion' && !v) return false;
        return true;
      },
      message: 'Le grade est requis pour un produit d\'occasion.'
    }
  },
  storage       : { type: String, trim: true },
  color         : { type: String, trim: true },
  priceOriginal : {
    type    : Number,
    required: [true, 'Le prix original est obligatoire.'],
    min     : [0, 'Le prix ne peut être négatif.']
  },
  priceReduced  : {
    type    : Number,
    required: [true, 'Le prix réduit est obligatoire.'],
    min     : [0, 'Le prix ne peut être négatif.'],
    validate: {
      validator: function(v) { return v <= this.priceOriginal; },
      message  : 'Le prix réduit doit être inférieur ou égal au prix original.'
    }
  },
  description   : { type: String, trim: true },
  specs         : { type: specsSchema },
  stock         : {
    type    : Number,
    default : 0,
    min     : [0, 'Le stock ne peut être négatif.']
  },
  featured      : { type: Boolean, default: false },
  images        : [{ type: String }],
  createdAt     : { type: Date, default: Date.now }
}, { versionKey: false });

// Index de recherche
productSchema.index({ model: 1, variant: 1 });
productSchema.index({ condition: 1, conditionGrade: 1 });
productSchema.index({ priceReduced: 1 });
productSchema.index({ featured: 1 });
productSchema.index({ stock: 1 });
productSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Product', productSchema);
