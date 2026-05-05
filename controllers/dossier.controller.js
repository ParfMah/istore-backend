// controllers/dossier.controller.js
const CreditDossier = require('../models/CreditDossier');
const Product       = require('../models/Product');

const RATES = {
  'neuf':    0.03,
  'grade-a': 0.015,
  'grade-b': 0.02,
  'grade-c': 0.025
};

// ── Créer un dossier ─────────────────────────────────────────
exports.create = async (req, res) => {
  try {
    const { productId, apport, dureesMois, methode } = req.body;

    if (!productId || !apport || !dureesMois)
      return res.status(400).json({ message: 'productId, apport et dureesMois sont requis.' });

    const product = await Product.findById(productId);
    if (!product)
      return res.status(404).json({ message: 'Produit introuvable.' });

    if (product.stock <= 0)
      return res.status(400).json({ message: 'Ce produit est en rupture de stock.' });

    const priceTotal = product.priceReduced;
    const minApport  = priceTotal * 0.40;

    if (apport < minApport)
      return res.status(400).json({
        message: `L'apport minimum est de ${minApport.toFixed(2)} € (40% de ${priceTotal} €).`
      });

    if (apport >= priceTotal)
      return res.status(400).json({ message: 'L\'apport ne peut pas dépasser le prix total.' });

    // Déterminer le taux
    const condKey = product.conditionGrade
      ? `grade-${product.conditionGrade.toLowerCase()}`
      : product.condition;
    const tauxInteret = RATES[condKey] || 0.03;

    const montantFinance  = priceTotal - apport;
    const interetsTotal   = montantFinance * tauxInteret;
    const coutTotalCredit = montantFinance + interetsTotal;
    const mensualite      = coutTotalCredit / dureesMois;

    const dossier = await CreditDossier.create({
      client         : req.user._id,
      product        : productId,
      priceTotal,
      apport,
      montantFinance,
      tauxInteret,
      interetsTotal,
      mensualite,
      dureesMois,
      coutTotalCredit,
      montantRestant : coutTotalCredit,  // à réduire au fil des paiements
      montantPaye    : 0,
      status         : 'EN_ATTENTE'
    });

    const populated = await CreditDossier.findById(dossier._id)
      .populate('product', 'name model variant storage color images priceReduced')
      .populate('client',  'firstname lastname email phone');

    // Email de confirmation d'ouverture (non bloquant)
    try {
      const { sendDossierConfirmEmail } = require('../utils/emailSender');
      await sendDossierConfirmEmail({
        client  : populated.client,
        dossier : populated,
        product : populated.product
      });
    } catch(emailErr) {
      console.error('Email confirmation dossier non envoyé:', emailErr.message);
    }

    res.status(201).json(populated);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Mes dossiers (client) ────────────────────────────────────
exports.getMine = async (req, res) => {
  try {
    const dossiers = await CreditDossier.find({ client: req.user._id })
      .populate('product', 'name model storage color images')
      .sort({ createdAt: -1 });
    res.json(dossiers);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Un dossier (client ou admin) ─────────────────────────────
exports.getOne = async (req, res) => {
  try {
    const dossier = await CreditDossier.findById(req.params.id)
      .populate('product', 'name model variant storage color images priceReduced priceOriginal')
      .populate('client',  'firstname lastname email phone address');

    if (!dossier)
      return res.status(404).json({ message: 'Dossier introuvable.' });

    // Seul le propriétaire ou un admin peut voir
    if (
      req.user.role !== 'admin' &&
      dossier.client._id.toString() !== req.user._id.toString()
    ) return res.status(403).json({ message: 'Accès refusé.' });

    res.json(dossier);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Tous les dossiers (admin) ────────────────────────────────
exports.getAll = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const total   = await CreditDossier.countDocuments(filter);
    const dossiers = await CreditDossier.find(filter)
      .populate('product', 'name model storage color')
      .populate('client',  'firstname lastname email phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ total, page: parseInt(page), dossiers });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Changer le statut (admin) ────────────────────────────────
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['EN_ATTENTE', 'EN_COURS', 'TERMINE'];
    if (!allowed.includes(status))
      return res.status(400).json({ message: 'Statut invalide.' });

    const dossier = await CreditDossier.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: new Date() },
      { new: true }
    ).populate('client', 'firstname lastname email')
     .populate('product','name model');

    if (!dossier) return res.status(404).json({ message: 'Dossier introuvable.' });
    res.json(dossier);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Note admin ───────────────────────────────────────────────
exports.addNote = async (req, res) => {
  try {
    const { note } = req.body;
    const dossier = await CreditDossier.findByIdAndUpdate(
      req.params.id,
      { notesAdmin: note, updatedAt: new Date() },
      { new: true }
    );
    if (!dossier) return res.status(404).json({ message: 'Dossier introuvable.' });
    res.json(dossier);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};
