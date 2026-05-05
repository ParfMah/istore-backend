// middleware/auth.middleware.js
const jwt  = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware d'authentification JWT.
 * Vérifie le token Bearer dans le header Authorization.
 * Injecte req.user si valide.
 */
exports.auth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header)
      return res.status(401).json({ message: 'Authentification requise. Token manquant.' });

    if (!header.startsWith('Bearer '))
      return res.status(401).json({ message: 'Format de token invalide. Utilisez : Bearer <token>' });

    const token = header.split(' ')[1];

    if (!token || token.length < 10)
      return res.status(401).json({ message: 'Token vide ou invalide.' });

    // Vérification signature + expiration
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch(jwtErr) {
      if (jwtErr.name === 'TokenExpiredError')
        return res.status(401).json({ message: 'Session expirée. Veuillez vous reconnecter.' });
      return res.status(401).json({ message: 'Token invalide.' });
    }

    // Récupérer l'utilisateur en base (vérifie qu'il existe toujours)
    const user = await User.findById(decoded.id).select('-password');

    if (!user)
      return res.status(401).json({ message: 'Utilisateur introuvable. Compte supprimé ?' });

    if (!user.isActive)
      return res.status(403).json({ message: 'Compte désactivé. Contactez l\'administrateur.' });

    req.user = user;
    next();
  } catch(err) {
    console.error('Erreur middleware auth :', err.message);
    return res.status(500).json({ message: 'Erreur d\'authentification.' });
  }
};
