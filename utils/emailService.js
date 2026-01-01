const nodemailer = require('nodemailer');

// Create transporter (you can configure this with your email service)
const createTransporter = () => {
  // For development, you can use Gmail or other services
  // For production, consider using services like SendGrid, AWS SES, etc.
  
  // Gmail configuration with App Password (recommended)
  // You need to enable 2FA and generate an App Password
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER || 'uthmanabdurrahman@gmail.com',
      pass: process.env.EMAIL_PASSWORD || 'atir bokv bvdh ubdx'
    }
  });
  
  // Alternative: Use a service like SendGrid
  // return nodemailer.createTransport({
  //   host: 'smtp.sendgrid.net',
  //   port: 587,
  //   secure: false,
  //   auth: {
  //     user: 'apikey',
  //     pass: process.env.SENDGRID_API_KEY
  //   }
  // });
};

// Generate OTP code
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP email
const sendOTPEmail = async (email, otp, type = 'email_verification') => {
  try {
    // SIMPLE MODE: Log OTP to console (easiest for development)
    
    
    // To enable real email sending, uncomment the code below:
    
    const transporter = createTransporter();
    
    let subject, html;
    
    if (type === 'email_verification') {
      subject = 'Verify Your Email - FLOOKA';
      html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">FLOOKA</h1>
          </div>
          <div style="padding: 30px; background: #f9f9f9;">
            <h2 style="color: #333; margin-bottom: 20px;">Verify Your Email Address</h2>
            <p style="color: #666; line-height: 1.6;">
              Thank you for signing up with FLOOKA! To complete your registration, please enter the verification code below:
            </p>
            <div style="background: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
              <h1 style="color: #667eea; font-size: 32px; letter-spacing: 8px; margin: 0;">${otp}</h1>
            </div>
            <p style="color: #666; line-height: 1.6;">
              This code will expire in 10 minutes. If you didn't create an account with FLOOKA, please ignore this email.
            </p>
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
              <p style="color: #999; font-size: 12px;">
                Best regards,<br>
                The FLOOKA Team
              </p>
            </div>
          </div>
        </div>
      `;
    } else if (type === 'password_reset') {
      subject = 'Reset Your Password - FLOOKA';
      html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">FLOOKA</h1>
          </div>
          <div style="padding: 30px; background: #f9f9f9;">
            <h2 style="color: #333; margin-bottom: 20px;">Reset Your Password</h2>
            <p style="color: #666; line-height: 1.6;">
              You requested to reset your password. Please enter the verification code below:
            </p>
            <div style="background: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
              <h1 style="color: #667eea; font-size: 32px; letter-spacing: 8px; margin: 0;">${otp}</h1>
            </div>
            <p style="color: #666; line-height: 1.6;">
              This code will expire in 10 minutes. If you didn't request a password reset, please ignore this email.
            </p>
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
              <p style="color: #999; font-size: 12px;">
                Best regards,<br>
                The FLOOKA Team
              </p>
            </div>
          </div>
        </div>
      `;
    }
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@flooka.com',
      to: email,
      subject: subject,
      html: html
    };
    
    const info = await transporter.sendMail(mailOptions);

    
    
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

module.exports = {
  generateOTP,
  sendOTPEmail
}; 