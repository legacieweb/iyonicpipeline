const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

const sendWelcomeEmail = async (email, name) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Welcome to IyoniCorp Pipeline!',
      html: `
        <h1>Welcome ${name}!</h1>
        <p>Thank you for signing up to IyoniCorp Pipeline Management System.</p>
        <p>You can now start managing your sales pipeline and leads.</p>
        <p>Login to your dashboard: <a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/login">Click here</a></p>
      `
    });
  } catch (err) {
    console.log('Email error:', err);
  }
};

const sendPipelineNotification = async (email, businessName, recruiterName) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'New Lead: ' + businessName,
      html: `
        <h2>New Lead Added</h2>
        <p>A new lead has been added for <strong>${businessName}</strong></p>
        <p>Recruiter: ${recruiterName}</p>
      `
    });
  } catch (err) {
    console.log('Email error:', err);
  }
};

module.exports = {
  sendWelcomeEmail,
  sendPipelineNotification
};
