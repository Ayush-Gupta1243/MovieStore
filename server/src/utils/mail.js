const nodemailer = require('nodemailer');

const hasMailConfig = Boolean(process.env.GMAIL_USER && process.env.GMAIL_PASSWORD);

const transporter = hasMailConfig
  ? nodemailer.createTransport({
      service: 'gmail',
      secure: true,
      port: 465,
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASSWORD,
      },
    })
  : null;

async function sendEMail(mailRequest) {
  if (!transporter) {
    throw new Error('Email is not configured. Set GMAIL_USER and GMAIL_PASSWORD on the backend host.');
  }

  return transporter.sendMail({
    ...mailRequest,
    from: process.env.GMAIL_USER,
  });
}

module.exports = { sendEMail };
