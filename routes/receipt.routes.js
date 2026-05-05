// routes/receipt.routes.js
const express   = require('express');
const router    = express.Router();
const ctrl      = require('../controllers/receipt.controller');
const { auth }  = require('../middleware/auth.middleware');
const { admin } = require('../middleware/admin.middleware');

// Client : ses quittances
router.get('/me',     auth,        ctrl.getMine);

// Admin : toutes les quittances
router.get('/',       auth, admin, ctrl.getAll);

// Admin ou client propriétaire : une quittance
router.get('/:id',    auth,        ctrl.getOne);

module.exports = router;
