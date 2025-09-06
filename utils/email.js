const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});


module.exports = transporter;
const sendVerificationEmail = async (email, verificationLink) => {
  try {
    await transporter.sendMail({
      from: process.env.FROM_EMAIL ,
      to: email,
      subject: 'لینک تایید ایمیل شما',
      text: `سلام!\nلطفاً برای تایید ایمیل خود روی لینک زیر کلیک کنید:\n${verificationLink}`,
      html: `
        <h2>تایید ایمیل</h2>
        <p>سلام!</p>
        <p>لطفاً برای تایید ایمیل خود روی لینک زیر کلیک کنید:</p>
        <a href="${verificationLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">تایید ایمیل</a>
      `
    });
  } catch (error) {
    console.error('Email sending failed:', error);
    throw error;
  }
};

const sendPasswordResetEmail = async (email, resetLink) => {
  try {
    await transporter.sendMail({
      from: process.env.FROM_EMAIL || 'noreply@jobportal.com',
      to: email,
      subject: 'Reset Your Password',
      text: `Hi!\nClick the link below to reset your password:\n${resetLink}`,
      html: `
        <h2>Password Reset</h2>
        <p>Hi!</p>
        <p>Click the link below to reset your password:</p>
        <a href="${resetLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a>
        <p><small>This link will expire in 10 minutes.</small></p>
      `
    });
  } catch (error) {
    console.error('Email sending failed:', error);
    throw error;
  }
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail
};
