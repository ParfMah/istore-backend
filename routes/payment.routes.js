// routes/payment.routes.js
const express   = require('express');
const router    = express.Router();
const ctrl      = require('../controllers/payment.controller');
const { auth }  = require('../middleware/auth.middleware');
const { admin } = require('../middleware/admin.middleware');

// Client : déclarer un paiement
router.post('/',              auth, ctrl.declare);

// Client : voir ses paiements
router.get('/me',             auth, ctrl.getMine);

// Admin : tous les paiements
router.get('/',               auth, admin, ctrl.getAll);

// Admin : paiements d'un dossier
router.get('/dossier/:id',    auth, admin, ctrl.getByDossier);

// Admin : valider un paiement (PARTIE 8)
router.put('/:id/valider',    auth, admin, ctrl.valider);

// Admin : rejeter un paiement
router.put('/:id/rejeter',    auth, admin, ctrl.rejeter);

module.exports = router;
