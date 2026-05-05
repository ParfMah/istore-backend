// controllers/payment.controller.js
const Payment       = require('../models/Payment');
const CreditDossier = require('../models/CreditDossier');
const Receipt       = require('../models/Receipt');
const { generateReceipt } = require('../utils/pdfGenerator');
const { sendReceiptEmail } = require('../utils/emailSender');
const { generateReceiptNumber } = require('../utils/receiptNumber');

// ── Déclarer un paiement (client) ────────────────────────────
exports.declare = async (req, res) => {
  try {
    const { dossierId, montant, methode, referenceExterne, notes } = req.body;

    if (!dossierId || !montant)
      return res.status(400).json({ message: 'dossierId et montant sont requis.' });

    const dossier = await CreditDossier.findById(dossierId);
    if (!dossier)
      return res.status(404).json({ message: 'Dossier introuvable.' });

    // Seul le propriétaire du dossier peut déclarer
    if (dossier.client.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Accès refusé.' });

    if (dossier.status === 'TERMINE')
      return res.status(400).json({ message: 'Ce dossier est déjà terminé.' });

    if (parseFloat(montant) <= 0)
      return res.status(400).json({ message: 'Le montant doit être supérieur à 0.' });

    if (parseFloat(montant) > dossier.montantRestant + 0.01)
      return res.status(400).json({
        message: `Le montant déclaré (${montant}€) dépasse le reste à payer (${dossier.montantRestant.toFixed(2)}€).`
      });

    const payment = await Payment.create({
      dossier          : dossierId,
      client           : req.user._id,
      montant          : parseFloat(montant),
      methode          : methode || 'mobile_money',
      referenceExterne,
      notes,
      statut           : 'EN_ATTENTE',
      montantAvantPaiement: dossier.montantRestant
    });

    // Passer le dossier EN_COURS si encore EN_ATTENTE
    if (dossier.status === 'EN_ATTENTE') {
      dossier.status = 'EN_COURS';
      await dossier.save();
    }

    res.status(201).json({
      payment,
      message: 'Paiement déclaré. En attente de validation par l\'administrateur.',
      instructions: getInstructions(methode || 'mobile_money')
    });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Instructions de paiement selon méthode ───────────────────
function getInstructions(methode) {
  const base = {
    mobile_money: {
      titre  : 'Paiement par Mobile Money',
      etapes : [
        'Ouvrez votre application Mobile Money.',
        'Effectuez un virement au numéro : +33 6 00 00 00 00 (iStore Pro).',
        'Indiquez votre numéro de dossier en référence.',
        'Prenez une capture d\'écran de la confirmation.',
        'Notre équipe validera votre paiement sous 24h ouvrées.'
      ]
    },
    virement: {
      titre  : 'Virement bancaire',
      etapes : [
        'Effectuez un virement vers notre compte :',
        'Banque : BNP Paribas',
        'IBAN : FR76 1234 5678 9012 3456 7890 123',
        'BIC : BNPAFRPPXXX',
        'Référence : votre numéro de dossier',
        'Notre équipe validera sous 24-48h ouvrées.'
      ]
    },
    especes: {
      titre  : 'Paiement en espèces',
      etapes : [
        'Rendez-vous en boutique au : 12 rue de la Paix, 75001 Paris.',
        'Horaires : Lun–Sam, 9h–18h.',
        'Présentez votre numéro de dossier à l\'accueil.',
        'Un reçu vous sera remis immédiatement.',
        'Le paiement sera validé dans la journée.'
      ]
    },
    autre: {
      titre  : 'Autre méthode',
      etapes : [
        'Contactez-nous au +33 1 23 45 67 89.',
        'Ou par email : contact@istorepro.com.',
        'Indiquez votre numéro de dossier.',
        'Nous vous guiderons vers la meilleure option.'
      ]
    }
  };
  return base[methode] || base.autre;
}

// ── Mes paiements (client) ───────────────────────────────────
exports.getMine = async (req, res) => {
  try {
    const payments = await Payment.find({ client: req.user._id })
      .populate('dossier', 'montantRestant montantPaye status')
      .populate('quittance', 'numero pdfUrl')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Tous les paiements (admin) ───────────────────────────────
exports.getAll = async (req, res) => {
  try {
    const { statut, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (statut) filter.statut = statut;

    const total    = await Payment.countDocuments(filter);
    const payments = await Payment.find(filter)
      .populate('client',   'firstname lastname email')
      .populate('dossier',  'montantRestant montantPaye status')
      .populate('quittance','numero pdfUrl')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ total, page: parseInt(page), payments });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Paiements d'un dossier (admin) ───────────────────────────
exports.getByDossier = async (req, res) => {
  try {
    const payments = await Payment.find({ dossier: req.params.id })
      .populate('client',   'firstname lastname email')
      .populate('quittance','numero pdfUrl')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Valider un paiement (admin) — PARTIE 8 ───────────────────
exports.valider = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate({ path: 'dossier', populate: { path: 'product client' } })
      .populate('client', 'firstname lastname email phone');

    if (!payment)
      return res.status(404).json({ message: 'Paiement introuvable.' });

    // ── ANTI-DOUBLE VALIDATION ────────────────────────────────
    if (payment.valideParAdmin)
      return res.status(409).json({ message: 'Ce paiement a déjà été validé.' });

    if (payment.statut === 'VALIDE')
      return res.status(409).json({ message: 'Ce paiement est déjà marqué comme validé.' });

    if (payment.quittance)
      return res.status(409).json({ message: 'Une quittance existe déjà pour ce paiement.' });
    // ─────────────────────────────────────────────────────────

    const dossier = payment.dossier;
    const montant = payment.montant;

    // Mise à jour dossier
    const nouveauRestant = Math.max(0, dossier.montantRestant - montant);
    const nouveauPaye    = dossier.montantPaye + montant;

    dossier.montantRestant = nouveauRestant;
    dossier.montantPaye    = nouveauPaye;
    if (nouveauRestant <= 0.01) dossier.status = 'TERMINE';
    else if (dossier.status === 'EN_ATTENTE') dossier.status = 'EN_COURS';
    await dossier.save();

    // Mise à jour paiement
    payment.valideParAdmin      = true;
    payment.statut              = 'VALIDE';
    payment.valideAt            = new Date();
    payment.valideBy            = req.user._id;
    payment.montantApres        = nouveauRestant;
    await payment.save();

    // Génération quittance PDF (Partie 9)
    const numero = await generateReceiptNumber();
    const snapshot = {
      clientNom      : `${payment.client.firstname} ${payment.client.lastname}`,
      clientEmail    : payment.client.email,
      clientPhone    : payment.client.phone || '',
      produitNom     : dossier.product.name,
      produitStorage : dossier.product.storage,
      montantPaye    : montant,
      montantRestant : nouveauRestant,
      methodePaiement: payment.methode,
      dateValidation : new Date()
    };

    const pdfResult = await generateReceipt({ numero, payment, dossier, snapshot });

    const receipt = await Receipt.create({
      numero,
      payment  : payment._id,
      dossier  : dossier._id,
      client   : payment.client._id,
      snapshot,
      pdfPath  : pdfResult.pdfPath,
      pdfUrl   : pdfResult.pdfUrl
    });

    // Lier quittance au paiement
    payment.quittance = receipt._id;
    await payment.save();

    // Envoi email (Partie 10)
    try {
      await sendReceiptEmail({ client: payment.client, receipt, dossier });
    } catch(emailErr) {
      console.error('Email non envoyé (non bloquant):', emailErr.message);
    }

    res.json({
      message  : 'Paiement validé avec succès. Quittance générée.',
      payment,
      receipt  : { numero: receipt.numero, pdfUrl: receipt.pdfUrl }
    });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Rejeter un paiement (admin) ───────────────────────────────
exports.rejeter = async (req, res) => {
  try {
    const { motif } = req.body;
    const payment = await Payment.findById(req.params.id);

    if (!payment)
      return res.status(404).json({ message: 'Paiement introuvable.' });

    if (payment.valideParAdmin)
      return res.status(409).json({ message: 'Impossible de rejeter un paiement déjà validé.' });

    payment.statut = 'REJETE';
    payment.notes  = motif ? `REJETÉ : ${motif}` : 'REJETÉ par l\'administrateur.';
    await payment.save();

    res.json({ message: 'Paiement rejeté.', payment });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};
