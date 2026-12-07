const nodemailer = require('nodemailer');

// Railway bloquea el SMTP en el plan gratis, alli se envia por la API HTTP de Brevo
const brevoTransport = {
  name: 'brevo',
  version: '1.0.0',
  send: async (mail, callback) => {
    try {
      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'ApiCenar', email: process.env.MAIL_USER },
          to: [{ email: mail.data.to }],
          subject: mail.data.subject,
          htmlContent: mail.data.html,
        }),
      });
      if (!response.ok) {
        return callback(new Error(await response.text()));
      }
      const data = await response.json();
      callback(null, { messageId: data.messageId });
    } catch (error) {
      callback(error);
    }
  },
};

const transporter = process.env.BREVO_API_KEY
  ? nodemailer.createTransport(brevoTransport)
  : nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
  });

const sendMail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: process.env.MAIL_USER,
      to,
      subject,
      html,
    });
  } catch (error) {
    // No romper la peticion si falla el envio de correo
    console.log('Error al enviar correo:', error.message);
  }
};

module.exports = { sendMail };
