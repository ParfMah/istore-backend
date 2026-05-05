// routes/dossier.routes.js
const express    = require('express');
const router     = express.Router();
const ctrl       = require('../controllers/dossier.controller');
const { auth }   = require('../middleware/auth.middleware');
const { admin }  = require('../middleware/admin.middleware');

// Client : créer un dossier
router.post('/',        auth, ctrl.create);

// Client : voir ses propres dossiers
router.get('/me',       auth, ctrl.getMine);

// Client : voir un dossier (propriétaire)
router.get('/:id',      auth, ctrl.getOne);

// Admin : tous les dossiers
router.get('/',         auth, admin, ctrl.getAll);

// Admin : changer le statut
router.put('/:id/status', auth, admin, ctrl.updateStatus);

// Admin : ajouter une note
router.put('/:id/notes',  auth, admin, ctrl.addNote);

module.exports = router;
