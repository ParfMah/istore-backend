// controllers/product.controller.js
const Product = require('../models/Product');

exports.getAll = async (req, res) => {
  try {
    const { limit = 50, featured, model, variant, condition } = req.query;
    const filter = {};
    if (featured === 'true') filter.featured = true;
    if (model)     filter.model   = model;
    if (variant)   filter.variant = variant;
    if (condition) filter.condition = condition;

    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    res.json(products);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ message: 'Produit introuvable.' });
    res.json(p);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const p = await Product.create(req.body);
    res.status(201).json(p);
  } catch(err) {
    res.status(400).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!p) return res.status(404).json({ message: 'Produit introuvable.' });
    res.json(p);
  } catch(err) {
    res.status(400).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Produit supprimé.' });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};
