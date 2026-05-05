// routes/contact.routes.js
const express  = require('express');
const router   = express.Router();
const nodemailer = require('nodemailer');

router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message)
      return res.status(400).json({ message: 'Champs obligatoires manquants.' });

    // Transporter email
    const transporter = nodemailer.createTransport({
      host  : process.env.EMAIL_HOST,
      port  : parseInt(process.env.EMAIL_PORT) || 587,
      auth  : { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });

    await transporter.sendMail({
      from   : `"iStore Pro Contact" <${process.env.EMAIL_USER}>`,
      to     : process.env.EMAIL_USER,
      subject: `[Contact] ${subject || 'Message depuis le site'}`,
      html   : `
        <h2>Nouveau message de contact</h2>
        <p><strong>Nom :</strong> ${name}</p>
        <p><strong>Email :</strong> ${email}</p>
        <p><strong>Sujet :</strong> ${subject}</p>
        <hr/>
        <p>${message.replace(/\n/g,'<br>')}</p>
      `
    });

    res.json({ message: 'Message envoyé avec succès.' });
  } catch(err) {
    // Ne pas bloquer si email échoue en dev
    console.error('Contact email error:', err.message);
    res.json({ message: 'Message reçu.' });
  }
});

module.exports = router;
