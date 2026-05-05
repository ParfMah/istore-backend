// controllers/auth.controller.js
const User    = require('../models/User');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

// ── Inscription ──────────────────────────────────────────────
exports.register = async (req, res) => {
  try {
    const { firstname, lastname, email, phone, password } = req.body;

    if (!firstname || !lastname || !email || !password)
      return res.status(400).json({ message: 'Tous les champs obligatoires doivent être remplis.' });

    if (password.length < 8)
      return res.status(400).json({ message: 'Le mot de passe doit faire au moins 8 caractères.' });

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists)
      return res.status(409).json({ message: 'Un compte existe déjà avec cet email.' });

    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({ firstname, lastname, email, phone, password: hash });

    const token = signToken(user);
    res.status(201).json({
      token,
      user: { _id: user._id, firstname: user.firstname, lastname: user.lastname, email: user.email, role: user.role }
    });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Connexion ────────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: 'Email et mot de passe requis.' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user)
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });

    const token = signToken(user);
    res.json({
      token,
      user: { _id: user._id, firstname: user.firstname, lastname: user.lastname, email: user.email, role: user.role }
    });
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Profil ───────────────────────────────────────────────────
exports.me = async (req, res) => {
  res.json({
    _id: req.user._id, firstname: req.user.firstname,
    lastname: req.user.lastname, email: req.user.email,
    phone: req.user.phone, role: req.user.role,
    createdAt: req.user.createdAt
  });
};
