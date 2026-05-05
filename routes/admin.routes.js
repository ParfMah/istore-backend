// routes/admin.routes.js
const express   = require('express');
const router    = express.Router();
const User      = require('../models/User');
const { auth }  = require('../middleware/auth.middleware');
const { admin } = require('../middleware/admin.middleware');

// Liste des clients
router.get('/clients', auth, admin, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const total   = await User.countDocuments({ role: 'client' });
    const clients = await User.find({ role: 'client' })
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({ total, page: parseInt(page), clients });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
