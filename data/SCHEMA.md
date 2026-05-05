# Base de données — iStore Pro
# Documentation des collections MongoDB

## Collections

### users
| Champ       | Type     | Contraintes                        |
|-------------|----------|------------------------------------|
| firstname   | String   | required, maxlength:50             |
| lastname    | String   | required, maxlength:50             |
| email       | String   | required, unique, lowercase        |
| phone       | String   | optionnel                          |
| password    | String   | required, bcrypt hash              |
| role        | String   | enum: client|admin, default:client |
| isActive    | Boolean  | default: true                      |
| createdAt   | Date     | default: now                       |

Index: email(unique), role, createdAt

---

### products
| Champ          | Type    | Contraintes                            |
|----------------|---------|----------------------------------------|
| name           | String  | required                               |
| model          | String  | enum: iPhone 13-17                     |
| variant        | String  | enum: standard|pro|pro-max             |
| condition      | String  | enum: neuf|occasion                    |
| conditionGrade | String  | enum: A|B|C|null (requis si occasion)  |
| storage        | String  | ex: 256 Go                             |
| color          | String  | ex: Titane naturel                     |
| priceOriginal  | Number  | >= 0                                   |
| priceReduced   | Number  | >= 0, <= priceOriginal                 |
| stock          | Number  | >= 0, default: 0                       |
| featured       | Boolean | default: false                         |
| images         | [String]| URLs relatives                         |
| specs          | Object  | ecran, puce, appareilPhoto…            |

Index: model+variant, condition+grade, priceReduced, featured, stock

---

### credit_dossiers
| Champ           | Type     | Contraintes                      |
|-----------------|----------|----------------------------------|
| client          | ObjectId | ref: User, required              |
| product         | ObjectId | ref: Product, required           |
| priceTotal      | Number   | >= 0                             |
| apport          | Number   | >= 40% de priceTotal             |
| montantFinance  | Number   | = priceTotal - apport            |
| tauxInteret     | Number   | 0.015 | 0.02 | 0.025 | 0.03      |
| interetsTotal   | Number   | = montantFinance × tauxInteret   |
| mensualite      | Number   | = coutTotalCredit / dureesMois   |
| dureesMois      | Number   | enum: 3|6|9|12|18|24             |
| coutTotalCredit | Number   | = montantFinance + interetsTotal |
| montantRestant  | Number   | >= 0, décrémenté à chaque paiement|
| montantPaye     | Number   | default: 0                       |
| status          | String   | EN_ATTENTE|EN_COURS|TERMINE      |

Index: client+status, product, createdAt, montantRestant

---

### payments
| Champ               | Type     | Contraintes                         |
|---------------------|----------|-------------------------------------|
| dossier             | ObjectId | ref: CreditDossier, required        |
| client              | ObjectId | ref: User, required                 |
| montant             | Number   | > 0                                 |
| methode             | String   | mobile_money|virement|especes|autre |
| statut              | String   | EN_ATTENTE|VALIDE|REJETE            |
| valideParAdmin      | Boolean  | default: false                      |
| valideAt            | Date     | set on validation                   |
| valideBy            | ObjectId | ref: User (admin)                   |
| quittance           | ObjectId | ref: Receipt, UNIQUE sparse         |
| montantAvantPaiement| Number   | snapshot avant validation           |
| montantApres        | Number   | snapshot après validation           |

RÈGLE CRITIQUE : index unique sparse sur quittance
→ 1 paiement = 1 seule quittance maximum

---

### receipts
| Champ    | Type     | Contraintes                       |
|----------|----------|-----------------------------------|
| numero   | String   | UNIQUE, format: QUI-AAAA-XXXXX   |
| payment  | ObjectId | ref: Payment, UNIQUE              |
| dossier  | ObjectId | ref: CreditDossier                |
| client   | ObjectId | ref: User                         |
| snapshot | Object   | données immuables au moment T     |
| pdfPath  | String   | chemin fichier serveur            |
| pdfUrl   | String   | URL accessible /uploads/receipts/ |

RÈGLE CRITIQUE : payment UNIQUE → 1 paiement = 1 seule quittance
RÈGLE CRITIQUE : snapshot immuable (pre-save bloque modification)

---

## Règles métier encodées en base

1. apport >= 40% priceTotal (validator Mongoose)
2. priceReduced <= priceOriginal (validator Mongoose)
3. 1 paiement = max 1 quittance (index unique Payment.quittance)
4. 1 quittance = max 1 paiement (unique Receipt.payment)
5. Receipt.snapshot immuable après création (pre-save hook)
6. Dossier auto-TERMINE quand montantRestant <= 0.01 (pre-save hook)
