# Sécurité — iStore Pro

## Backend

### Authentification
- JWT signé avec `JWT_SECRET` (variable .env)
- Expiration token : 7 jours
- Vérification en base à chaque requête protégée (compte toujours actif)
- Middleware `auth` → vérifie token + existence utilisateur
- Middleware `admin` → vérifie rôle admin (après auth)

### Protection routes
| Groupe de routes        | Protection         |
|-------------------------|--------------------|
| POST /api/auth/*        | Rate limit 20/15min (anti brute-force) |
| GET /api/products       | Publique           |
| POST/PUT/DELETE /api/products | auth + admin |
| GET /api/dossiers/me    | auth (client)      |
| GET /api/dossiers       | auth + admin       |
| POST /api/payments      | auth (client)      |
| PUT /api/payments/:id/valider | auth + admin |
| GET /api/receipts/me    | auth (client)      |
| GET /api/receipts       | auth + admin       |
| POST /api/contact       | Rate limit 10/heure |
| GET /api/admin/*        | auth + admin       |

### Sécurité serveur
- Headers sécurisés (X-Content-Type-Options, X-Frame-Options, X-XSS-Protection)
- X-Powered-By supprimé
- Rate limiting global : 300 req/15min par IP
- Sanitization inputs : suppression opérateurs MongoDB ($, .)
- CORS restreint aux origines autorisées
- Body parsing limité à 2MB

### Mots de passe
- Hashés avec bcryptjs (salt rounds : 12)
- Jamais renvoyés dans les réponses API (.select('-password'))
- Validation longueur minimum 8 caractères

## Frontend

### Protection pages admin
- `admin.guard.js` injecté dans le `<head>` de toutes les pages admin
- Redirection immédiate vers /connexion.html si token manquant ou rôle ≠ admin
- Token JWT stocké en localStorage (côté client)

### Validation formulaires
- Validation côté client avant envoi (format, longueur, cohérence)
- Les validations backend sont indépendantes et ne font pas confiance au frontend

## Règles métier anti-fraude
- Anti-double validation paiement : 3 vérifications cumulatives
  1. `valideParAdmin === true`
  2. `statut === 'VALIDE'`
  3. `quittance !== null`
- Bouton validation désactivé immédiatement après clic (frontend)
- Index MongoDB unique sur Payment.quittance (backend)
- Index MongoDB unique sur Receipt.payment (base de données)
