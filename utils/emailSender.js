// utils/emailSender.js
const transporter = require('../config/mailer');
const fs          = require('fs');

/**
 * Envoie la quittance PDF par email après validation d'un paiement.
 */
async function sendReceiptEmail({ client, receipt, dossier }) {
  const company   = process.env.COMPANY_NAME    || 'iStore Pro';
  const compEmail = process.env.EMAIL_USER;
  const compPhone = process.env.COMPANY_PHONE   || '+33 1 23 45 67 89';
  const compAddr  = process.env.COMPANY_ADDRESS || '12 rue de la Paix, 75001 Paris';

  const prenom  = client.firstname || 'Client';
  const nom     = client.lastname  || '';
  const numero  = receipt.numero;
  const montant = fmt(receipt.snapshot?.montantPaye    || 0);
  const restant = fmt(receipt.snapshot?.montantRestant || 0);
  const produit = `${receipt.snapshot?.produitNom || ''} ${receipt.snapshot?.produitStorage || ''}`.trim();
  const isSolde = (receipt.snapshot?.montantRestant || 0) <= 0.01;

  const html = `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
<div style="max-width:600px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.10);">

  <div style="background:#1d1d1f;padding:32px 40px;text-align:center;">
    <p style="color:#fff;font-size:22px;font-weight:800;margin:0;">&#63743; ${company}</p>
    <p style="color:rgba(255,255,255,.5);font-size:12px;margin:6px 0 0;">${compAddr}</p>
  </div>

  <div style="background:#0071e3;padding:18px 40px;text-align:center;">
    <p style="color:#fff;font-size:14px;font-weight:700;margin:0;text-transform:uppercase;letter-spacing:.04em;">
      ✓ Paiement validé — Quittance ${numero}
    </p>
  </div>

  <div style="padding:40px;">
    <p style="font-size:16px;color:#1d1d1f;margin:0 0 8px;">Bonjour <strong>${prenom} ${nom}</strong>,</p>
    <p style="font-size:14px;color:#515154;line-height:1.7;margin:0 0 28px;">
      Votre paiement a été <strong style="color:#34c759;">reçu et validé</strong>.
      La quittance officielle est jointe à cet email en PDF.
    </p>

    <div style="background:#f5f5f7;border-radius:12px;padding:24px;margin-bottom:28px;">
      <p style="font-size:11px;font-weight:600;color:#86868b;text-transform:uppercase;letter-spacing:.06em;margin:0 0 16px;">Récapitulatif</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr>
          <td style="padding:8px 0;color:#515154;border-bottom:1px solid #e8e8ed;">Produit</td>
          <td style="padding:8px 0;text-align:right;font-weight:600;color:#1d1d1f;border-bottom:1px solid #e8e8ed;">${produit}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#515154;border-bottom:1px solid #e8e8ed;">N° Quittance</td>
          <td style="padding:8px 0;text-align:right;font-weight:600;color:#0071e3;font-family:monospace;border-bottom:1px solid #e8e8ed;">${numero}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#515154;border-bottom:1px solid #e8e8ed;">Montant payé</td>
          <td style="padding:8px 0;text-align:right;font-weight:700;color:#34c759;font-size:16px;border-bottom:1px solid #e8e8ed;">${montant}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#515154;">Reste à payer</td>
          <td style="padding:8px 0;text-align:right;font-weight:700;color:${isSolde ? '#34c759' : '#ff3b30'};">
            ${isSolde ? '✓ Dossier soldé' : restant}
          </td>
        </tr>
      </table>
    </div>

    ${isSolde
      ? `<div style="background:linear-gradient(135deg,#d1fae5,#a7f3d0);border-radius:12px;padding:20px;margin-bottom:28px;text-align:center;">
           <p style="font-size:24px;margin:0 0 8px;">🎉</p>
           <p style="font-size:15px;font-weight:700;color:#065f46;margin:0 0 4px;">Félicitations !</p>
           <p style="font-size:13px;color:#047857;margin:0;">Votre dossier est entièrement soldé.</p>
         </div>`
      : `<div style="background:#fef3c7;border-radius:12px;padding:16px 20px;margin-bottom:28px;">
           <p style="font-size:13px;color:#92400e;margin:0;">
             💡 Reste à payer : <strong>${restant}</strong>. Connectez-vous pour déclarer votre prochain versement.
           </p>
         </div>`}

    <p style="font-size:13px;color:#86868b;line-height:1.7;margin:0;">
      Pour toute question : <a href="mailto:${compEmail}" style="color:#0071e3;">${compEmail}</a>
      · <strong>${compPhone}</strong>
    </p>
  </div>

  <div style="background:#f5f5f7;padding:18px 40px;text-align:center;border-top:1px solid #e8e8ed;">
    <p style="font-size:11px;color:#86868b;margin:0;">
      © ${new Date().getFullYear()} ${company} · Email automatique, ne pas répondre directement.
    </p>
  </div>

</div>
</body>
</html>`;

  // Pièce jointe PDF
  const attachments = [];
  if (receipt.pdfPath && fs.existsSync(receipt.pdfPath)) {
    attachments.push({
      filename    : `Quittance-${numero}.pdf`,
      path        : receipt.pdfPath,
      contentType : 'application/pdf'
    });
  }

  await transporter.sendMail({
    from    : `"${company}" <${compEmail}>`,
    to      : client.email,
    subject : `✓ Paiement validé — Quittance ${numero} | ${company}`,
    html,
    attachments
  });

  console.log(`📧 Quittance envoyée à ${client.email} (${numero})`);
}

/**
 * Email de confirmation d'ouverture de dossier.
 */
async function sendDossierConfirmEmail({ client, dossier, product }) {
  const company   = process.env.COMPANY_NAME || 'iStore Pro';
  const compEmail = process.env.EMAIL_USER;

  const html = `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
<div style="max-width:600px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;">
  <div style="background:#1d1d1f;padding:28px 40px;text-align:center;">
    <p style="color:#fff;font-size:20px;font-weight:800;margin:0;">&#63743; ${company}</p>
  </div>
  <div style="padding:36px 40px;">
    <p style="font-size:16px;color:#1d1d1f;margin:0 0 12px;">Bonjour <strong>${client.firstname} ${client.lastname}</strong>,</p>
    <p style="font-size:14px;color:#515154;line-height:1.7;margin:0 0 20px;">
      Votre dossier de crédit a été ouvert pour : <strong>${product?.name || ''} ${product?.storage || ''}</strong>.
    </p>
    <div style="background:#f5f5f7;border-radius:12px;padding:20px;font-size:14px;">
      <p style="margin:0 0 8px;"><strong>Apport :</strong> ${fmt(dossier.apport)}</p>
      <p style="margin:0 0 8px;"><strong>Montant financé :</strong> ${fmt(dossier.montantFinance)}</p>
      <p style="margin:0 0 8px;"><strong>Mensualité :</strong> ${fmt(dossier.mensualite)} × ${dossier.dureesMois} mois</p>
      <p style="margin:0;"><strong>Total crédit :</strong> ${fmt(dossier.coutTotalCredit)}</p>
    </div>
    <p style="font-size:13px;color:#515154;margin-top:20px;">Notre équipe examinera votre dossier sous 24h ouvrées.</p>
  </div>
  <div style="background:#f5f5f7;padding:14px 40px;text-align:center;border-top:1px solid #e8e8ed;">
    <p style="font-size:11px;color:#86868b;margin:0;">© ${new Date().getFullYear()} ${company}</p>
  </div>
</div>
</body>
</html>`;

  await transporter.sendMail({
    from    : `"${company}" <${compEmail}>`,
    to      : client.email,
    subject : `Votre dossier de crédit est ouvert — ${company}`,
    html
  });
}

function fmt(n) {
  return new Intl.NumberFormat('fr-FR', { style:'currency', currency:'EUR' }).format(n || 0);
}

module.exports = { sendReceiptEmail, sendDossierConfirmEmail };
