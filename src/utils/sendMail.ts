const nodemailer = require('nodemailer');

export async function sendMail(mailId: string, subject: string, body: string) {
  // creating smtp server
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // Use true for port 465, false for port 587
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASS,
    },
  });

  // Send an email using async/await

  const info = await transporter.sendMail({
    from: `"Kyora IQ" <${process.env.SMTP_EMAIL}>`,
    to: mailId,
    subject,
    html: body,
  });

  console.log('Mail sent: ', mailId, info);
  return info;
}
