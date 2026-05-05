// controllers/receipt.controller.js
const Receipt = require('../models/Receipt');

// ── Mes quittances (client) ──────────────────────────────────
exports.getMine = async (req, res) => {
  try {
    const receipts = await Receipt.find({ client: req.user._id })
      .populate('payment', 'montant methode valideAt')
      .populate('dossier', 'coutTotalCredit montantRestant')
      .sort({ createdAt: -1 });
    res.json(receipts);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Toutes les quittances (admin) ────────────────────────────
exports.getAll = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const total    = await Receipt.countDocuments();
    const receipts = await Receipt.find()
      .populate('client',  'firstname lastname email')
      .populate('payment', 'montant methode valideAt')
      .populate('dossier', 'coutTotalCredit montantRestant status')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({ total, page: parseInt(page), receipts });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Une quittance ────────────────────────────────────────────
exports.getOne = async (req, res) => {
  try {
    const receipt = await Receipt.findById(req.params.id)
      .populate('client',  'firstname lastname email phone')
      .populate('payment', 'montant methode valideAt referenceExterne')
      .populate('dossier', 'coutTotalCredit montantRestant montantPaye priceTotal apport montantFinance tauxInteret dureesMois');

    if (!receipt)
      return res.status(404).json({ message: 'Quittance introuvable.' });

    // Seul le propriétaire ou un admin peut accéder
    if (
      req.user.role !== 'admin' &&
      receipt.client._id.toString() !== req.user._id.toString()
    ) return res.status(403).json({ message: 'Accès refusé.' });

    res.json(receipt);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};
