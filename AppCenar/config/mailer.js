const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: Number(process.env.MAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  }
});

// Envia correo sin romper el flujo si falla SMTP
const sendMail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: `"AppCenar" <${process.env.MAIL_USER}>`,
      to,
      subject,
      html
    });
  } catch (error) {
    console.log('Error al enviar correo:', error.message);
  }
};

module.exports = { sendMail };
