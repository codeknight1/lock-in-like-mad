require('dotenv').config();
const mongoose = require('mongoose');
const OTP = require('../models/OTP');
const { generateOTP, sendOTPEmail } = require('../utils/emailService');

async function testOTP() {
  try {
    console.log('🔧 Testing OTP System...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Test email configuration
    console.log('\n📧 Testing Email Configuration...');
    console.log('EMAIL_USER:', process.env.EMAIL_USER);
    console.log('EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? '***SET***' : 'NOT SET');
    
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.log('⚠️  Email credentials not configured. Please set EMAIL_USER and EMAIL_PASSWORD in .env');
      console.log('   For Gmail, you can use an App Password: https://support.google.com/accounts/answer/185833');
      return;
    }

    // Test OTP generation
    console.log('\n🔢 Testing OTP Generation...');
    const testOTP = generateOTP();
    console.log('Generated OTP:', testOTP);
    console.log('OTP Length:', testOTP.length);
    console.log('Is Numeric:', !isNaN(testOTP));

    // Test OTP storage
    console.log('\n💾 Testing OTP Storage...');
    const testEmail = 'test@example.com';
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    // Clean up any existing test OTPs
    await OTP.deleteMany({ email: testEmail });
    
    const otpRecord = await OTP.create({
      email: testEmail,
      otp: testOTP,
      type: 'email_verification',
      expiresAt
    });
    
    console.log('✅ OTP saved to database');
    console.log('OTP ID:', otpRecord._id);
    console.log('Expires at:', otpRecord.expiresAt);

    // Test OTP validation
    console.log('\n✅ Testing OTP Validation...');
    const isValid = otpRecord.isValid();
    console.log('OTP is valid:', isValid);

    // Test email sending (commented out to avoid spam)
    console.log('\n📧 Email sending test (commented out to avoid spam)');
    console.log('To test email sending, uncomment the following lines in the script:');
    console.log('// const emailSent = await sendOTPEmail(testEmail, testOTP, "email_verification");');
    console.log('// console.log("Email sent:", emailSent);');

    // Clean up
    await OTP.deleteMany({ email: testEmail });
    console.log('\n🧹 Cleaned up test data');

    console.log('\n🎉 OTP System Test Complete!');
    console.log('\n📋 Next Steps:');
    console.log('1. Configure your email credentials in .env');
    console.log('2. Test the registration flow in the frontend');
    console.log('3. Check your email for verification codes');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

testOTP(); 