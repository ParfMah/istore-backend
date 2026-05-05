// utils/pdfGenerator.js
const PDFDocument = require('pdfkit');
const path        = require('path');
const fs          = require('fs');

/**
 * Génère une quittance PDF professionnelle.
 * RÈGLE CRITIQUE : Ne jamais appeler sans un paiement validé.
 *
 * @param {Object} opts
 * @param {string} opts.numero     - Numéro unique de quittance
 * @param {Object} opts.payment    - Document Payment peuplé
 * @param {Object} opts.dossier    - Document CreditDossier peuplé
 * @param {Object} opts.snapshot   - Snapshot des données client/produit
 * @returns {Promise<{pdfPath, pdfUrl}>}
 */
async function generateReceipt({ numero, payment, dossier, snapshot }) {
  return new Promise((resolve, reject) => {

    // ── Dossier de sortie ────────────────────────────────────
    const outputDir = path.join(__dirname, '..', 'uploads', 'receipts');
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

    const filename  = `${numero}.pdf`;
    const filePath  = path.join(outputDir, filename);
    const pdfUrl    = `/uploads/receipts/${filename}`;

    // ── Document PDF ─────────────────────────────────────────
    const doc = new PDFDocument({
      size    : 'A4',
      margins : { top: 50, bottom: 50, left: 60, right: 60 },
      info    : {
        Title   : `Quittance ${numero}`,
        Author  : process.env.COMPANY_NAME || 'iStore Pro',
        Subject : 'Quittance de paiement crédit'
      }
    });

    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // ── Couleurs & polices ───────────────────────────────────
    const BLUE    = '#0071e3';
    const DARK    = '#1d1d1f';
    const GRAY    = '#515154';
    const LIGHT   = '#f5f5f7';
    const BORDER  = '#d2d2d7';
    const SUCCESS = '#34c759';
    const W       = 495;  // largeur utile
    const L       = 60;   // marge gauche

    let y = 50;

    // ── En-tête entreprise ───────────────────────────────────
    // Bandeau supérieur
    doc.rect(0, 0, 595, 90).fill(DARK);

    doc.fillColor('#fff')
       .font('Helvetica-Bold')
       .fontSize(22)
       .text(process.env.COMPANY_NAME || 'iStore Pro', L, 20);

    doc.font('Helvetica')
       .fontSize(9)
       .fillColor('rgba(255,255,255,0.7)')
       .text(process.env.COMPANY_ADDRESS || '12 rue de la Paix, 75001 Paris, France', L, 47)
       .text(`${process.env.COMPANY_EMAIL || 'contact@istorepro.com'}  |  ${process.env.COMPANY_PHONE || '+33 1 23 45 67 89'}`, L, 60);

    // Badge "QUITTANCE" à droite
    doc.rect(390, 18, 145, 54).fill(BLUE);
    doc.fillColor('#fff')
       .font('Helvetica-Bold')
       .fontSize(11)
       .text('QUITTANCE', 390, 27, { width: 145, align: 'center' });
    doc.font('Helvetica')
       .fontSize(9)
       .text('DE PAIEMENT', 390, 44, { width: 145, align: 'center' });

    y = 110;

    // ── Numéro & date ────────────────────────────────────────
    doc.rect(L, y, W, 36).fill(LIGHT);
    doc.fillColor(DARK)
       .font('Helvetica-Bold')
       .fontSize(10)
       .text(`N° : ${numero}`, L + 12, y + 7);
    doc.font('Helvetica')
       .fillColor(GRAY)
       .fontSize(9)
       .text(
         `Émise le : ${formatDateFR(snapshot.dateValidation)}`,
         L + 12, y + 20
       );

    // Statut PAYÉ
    doc.rect(380, y + 6, 80, 24).fill(SUCCESS);
    doc.fillColor('#fff')
       .font('Helvetica-Bold')
       .fontSize(10)
       .text('PAYÉ', 380, y + 13, { width: 80, align: 'center' });

    y += 54;

    // ── Bloc client ──────────────────────────────────────────
    drawSection(doc, 'INFORMATIONS CLIENT', L, y, W, BLUE, DARK, LIGHT, BORDER);
    y += 26;

    const clientRows = [
      ['Nom complet',    snapshot.clientNom],
      ['Email',          snapshot.clientEmail],
      ['Téléphone',      snapshot.clientPhone || '—'],
    ];
    y = drawTable(doc, clientRows, L, y, W, LIGHT, BORDER, DARK, GRAY);
    y += 14;

    // ── Bloc produit ─────────────────────────────────────────
    drawSection(doc, 'PRODUIT FINANCÉ', L, y, W, BLUE, DARK, LIGHT, BORDER);
    y += 26;

    const produitRows = [
      ['Produit',         `${snapshot.produitNom} ${snapshot.produitStorage || ''}`],
      ['Prix total',      formatEUR(dossier.priceTotal)],
      ['Apport versé',    formatEUR(dossier.apport)],
      ['Montant financé', formatEUR(dossier.montantFinance)],
      ['Taux d\'intérêt', `${(dossier.tauxInteret * 100).toFixed(1)} %`],
      ['Durée',           `${dossier.dureesMois} mois`],
    ];
    y = drawTable(doc, produitRows, L, y, W, LIGHT, BORDER, DARK, GRAY);
    y += 14;

    // ── Bloc paiement ────────────────────────────────────────
    drawSection(doc, 'DÉTAIL DU PAIEMENT', L, y, W, BLUE, DARK, LIGHT, BORDER);
    y += 26;

    const paiementRows = [
      ['Méthode de paiement', formatMethode(snapshot.methodePaiement)],
      ['Date de validation',  formatDateFR(snapshot.dateValidation)],
      ['Référence dossier',   String(dossier._id).slice(-8).toUpperCase()],
    ];
    y = drawTable(doc, paiementRows, L, y, W, LIGHT, BORDER, DARK, GRAY);
    y += 14;

    // ── Récapitulatif financier (highlight) ──────────────────
    doc.rect(L, y, W, 70).fill(BLUE);

    const colW = W / 3;
    const items = [
      { label: 'MONTANT PAYÉ',    value: formatEUR(snapshot.montantPaye),    col: 0 },
      { label: 'RESTE À PAYER',   value: formatEUR(snapshot.montantRestant), col: 1 },
      { label: 'TOTAL CRÉDIT',    value: formatEUR(dossier.coutTotalCredit), col: 2 },
    ];

    items.forEach(({ label, value, col }) => {
      const x = L + col * colW;
      doc.fillColor('rgba(255,255,255,0.65)')
         .font('Helvetica')
         .fontSize(8)
         .text(label, x + 8, y + 10, { width: colW - 16, align: 'center' });
      doc.fillColor('#fff')
         .font('Helvetica-Bold')
         .fontSize(14)
         .text(value, x + 8, y + 24, { width: colW - 16, align: 'center' });

      if (col < 2) {
        doc.moveTo(L + (col + 1) * colW, y + 10)
           .lineTo(L + (col + 1) * colW, y + 60)
           .strokeColor('rgba(255,255,255,0.25)')
           .lineWidth(1)
           .stroke();
      }
    });

    // Mention "soldé" si applicable
    if (snapshot.montantRestant <= 0.01) {
      doc.rect(L + W - 100, y + 14, 90, 22).fill('#fff');
      doc.fillColor(SUCCESS)
         .font('Helvetica-Bold')
         .fontSize(10)
         .text('DOSSIER SOLDÉ', L + W - 100, y + 20, { width: 90, align: 'center' });
    }

    y += 84;

    // ── Pied de page ─────────────────────────────────────────
    doc.moveTo(L, y).lineTo(L + W, y).strokeColor(BORDER).lineWidth(1).stroke();
    y += 12;

    doc.fillColor(GRAY)
       .font('Helvetica')
       .fontSize(8)
       .text(
         `Ce document tient lieu de quittance officielle émise par ${process.env.COMPANY_NAME || 'iStore Pro'} à la date indiquée. ` +
         `Conservez-le précieusement pour tout litige ou réclamation.`,
         L, y, { width: W, align: 'center' }
       );

    y += 20;
    doc.font('Helvetica-Oblique')
       .fontSize(7)
       .fillColor(BORDER)
       .text(
         `Document généré automatiquement le ${formatDateFR(new Date())} — ${numero}`,
         L, y, { width: W, align: 'center' }
       );

    // ── Finalisation ─────────────────────────────────────────
    doc.end();

    stream.on('finish', () => resolve({ pdfPath: filePath, pdfUrl }));
    stream.on('error',  reject);
  });
}

// ── Helpers dessin ───────────────────────────────────────────
function drawSection(doc, title, x, y, w, blue, dark, light, border) {
  doc.rect(x, y, w, 24).fill(blue);
  doc.fillColor('#fff')
     .font('Helvetica-Bold')
     .fontSize(9)
     .text(title, x + 10, y + 8, { width: w - 20 });
}

function drawTable(doc, rows, x, y, w, light, border, dark, gray) {
  const rowH = 22;
  const col1 = 180;

  rows.forEach(([ label, value ], i) => {
    const bg = i % 2 === 0 ? '#ffffff' : light;
    doc.rect(x, y, w, rowH).fill(bg).stroke(border);

    doc.fillColor(gray)
       .font('Helvetica')
       .fontSize(9)
       .text(label, x + 10, y + 7, { width: col1 - 20 });

    doc.fillColor(dark)
       .font('Helvetica-Bold')
       .fontSize(9)
       .text(String(value), x + col1, y + 7, { width: w - col1 - 10 });

    y += rowH;
  });
  return y;
}

// ── Formatters ───────────────────────────────────────────────
function formatEUR(n) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n || 0);
}
function formatDateFR(d) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  }).format(new Date(d));
}
function formatMethode(m) {
  const map = {
    mobile_money : 'Mobile Money',
    virement     : 'Virement bancaire',
    especes      : 'Espèces (en boutique)',
    autre        : 'Autre'
  };
  return map[m] || m;
}

module.exports = { generateReceipt };
