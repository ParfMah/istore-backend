// server.js — iStore Pro Backend
// Sécurité renforcée : helmet, rate-limiting, sanitization, CORS strict

require('dotenv').config();
const express     = require('express');
const cors        = require('cors');
const path        = require('path');
const connectDB   = require('./config/db');

const app = express();

// ── Connexion DB ─────────────────────────────────────────────
connectDB();

// ── CORS ──────────────────────────────────────────────────────
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  'http://localhost:5173',
  'null', // fichiers ouverts directement
  'https://istore-pro-frontend.onrender.com', // URL Render frontend
  'https://istore-pro.onrender.com'           // URL alternative
];
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('CORS non autorisé pour cette origine.'));
  },
  methods          : ['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders   : ['Content-Type','Authorization'],
  credentials      : true
}));

// ── Body parsing ──────────────────────────────────────────────
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// ── Rate limiting manuel (sans dépendance externe) ─────────────
const rateLimitStore = new Map();

function rateLimit({ windowMs = 15 * 60 * 1000, max = 100, message = 'Trop de requêtes.' } = {}) {
  return (req, res, next) => {
    const key  = req.ip || req.connection.remoteAddress;
    const now  = Date.now();
    const data = rateLimitStore.get(key) || { count: 0, reset: now + windowMs };

    if (now > data.reset) {
      data.count = 0;
      data.reset = now + windowMs;
    }
    data.count++;
    rateLimitStore.set(key, data);

    res.setHeader('X-RateLimit-Limit',     max);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, max - data.count));

    if (data.count > max) {
      return res.status(429).json({ message });
    }
    next();
  };
}

// Rate limit global
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));

// Rate limit strict sur auth (anti brute-force)
const authRateLimit = rateLimit({
  windowMs : 15 * 60 * 1000,
  max      : 20,
  message  : 'Trop de tentatives de connexion. Réessayez dans 15 minutes.'
});

// ── Headers de sécurité manuels (équivalent helmet) ────────────
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options',    'nosniff');
  res.setHeader('X-Frame-Options',           'DENY');
  res.setHeader('X-XSS-Protection',          '1; mode=block');
  res.setHeader('Referrer-Policy',           'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy',        'camera=(), microphone=(), geolocation=()');
  res.removeHeader('X-Powered-By');
  next();
});

// ── Sanitization basique des inputs ───────────────────────────
app.use((req, res, next) => {
  const sanitize = (obj) => {
    if (!obj || typeof obj !== 'object') return obj;
    for (const key of Object.keys(obj)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete obj[key]; // Supprime les opérateurs MongoDB injectés
      } else if (typeof obj[key] === 'object') {
        sanitize(obj[key]);
      }
    }
    return obj;
  };
  if (req.body)  sanitize(req.body);
  if (req.query) sanitize(req.query);
  next();
});

// ── Logger requêtes (dev) ─────────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString().slice(11,19)} ${req.method.padEnd(6)} ${req.path}`);
    next();
  });
}

// ── Fichiers statiques (PDFs quittances) ─────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Routes API ───────────────────────────────────────────────
app.use('/api/auth',     authRateLimit, require('./routes/auth.routes'));
app.use('/api/products',               require('./routes/product.routes'));
app.use('/api/dossiers',               require('./routes/dossier.routes'));
app.use('/api/payments',               require('./routes/payment.routes'));
app.use('/api/receipts',               require('./routes/receipt.routes'));
app.use('/api/contact',  rateLimit({ windowMs: 60*60*1000, max: 10 }), require('./routes/contact.routes'));
app.use('/api/admin',                  require('./routes/admin.routes'));

// ── Health check ─────────────────────────────────────────────
app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', time: new Date().toISOString(), env: process.env.NODE_ENV || 'development' })
);

// ── 404 ──────────────────────────────────────────────────────
app.use((req, res) =>
  res.status(404).json({ message: `Route ${req.method} ${req.path} introuvable.` })
);

// ── Gestionnaire d'erreurs global ─────────────────────────────
app.use((err, req, res, next) => {
  // Erreur CORS
  if (err.message && err.message.includes('CORS')) {
    return res.status(403).json({ message: err.message });
  }
  // Erreur de validation Mongoose
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ message: messages.join(' ') });
  }
  // Erreur doublon MongoDB (index unique)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'champ';
    return res.status(409).json({ message: `Valeur déjà utilisée pour : ${field}.` });
  }
  // JWT invalide
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ message: 'Token invalide.' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Session expirée. Reconnectez-vous.' });
  }

  console.error('❌ Erreur serveur :', err.stack);
  res.status(500).json({ message: 'Erreur serveur interne.' });
});

// ── Démarrage ─────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 iStore Pro API démarrée`);
  console.log(`   URL     : http://localhost:${PORT}`);
  console.log(`   Env     : ${process.env.NODE_ENV || 'development'}`);
  console.log(`   MongoDB : ${process.env.MONGO_URI}\n`);
});
