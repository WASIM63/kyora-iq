import { ConfigService } from '@nestjs/config';
const nodemailer = require('nodemailer');

export const sendOtp = async (userEmail: string, config?: ConfigService) => {
  const generatedOtp = Math.floor(100000 + Math.random() * 900000);

  // creating smtp server
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // Use true for port 465, false for port 587
    auth: {
      user: config?.get('SMTP_EMAIL'),
      pass: config?.get('SMTP_PASS'),
    },
  });

  // Send an email using async/await
  
  const info = await transporter.sendMail({
    from: `"Kyora IQ" <${config?.get('SMTP_EMAIL')}>`,
    to: userEmail,
    subject: 'Forgot Password',
    text: `To verify your email, please use this OTP ${generatedOtp}`,
  });

  console.log('Message sent:', info.messageId);

  return generatedOtp;
};
