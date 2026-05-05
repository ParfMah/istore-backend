// middleware/admin.middleware.js

/**
 * Middleware de vérification rôle admin.
 * Doit être utilisé APRÈS le middleware auth.
 */
exports.admin = (req, res, next) => {
  if (!req.user)
    return res.status(401).json({ message: 'Authentification requise.' });

  if (req.user.role !== 'admin')
    return res.status(403).json({
      message: 'Accès refusé. Cette action est réservée aux administrateurs.'
    });

  next();
};
