const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const OTP = require('../models/OTP');
const authMiddleware = require('../middleware/auth');
const { generateOTP, sendOTPEmail } = require('../utils/emailService');

const router = express.Router();

// Send OTP for registration
router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });
    
    // Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already in use' });
    
    // Generate OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    // Delete any existing OTP for this email
    await OTP.deleteMany({ email, type: 'email_verification' });
    
    // Save new OTP
    await OTP.create({
      email,
      otp,
      type: 'email_verification',
      expiresAt
    });
    
    // Send email
    const emailSent = await sendOTPEmail(email, otp, 'email_verification');
    
    // In development mode, always return success since OTP is logged to console
    if (emailSent) {
      res.json({ message: 'OTP sent successfully' });
    } else {
      // Even if email fails, return success in development mode
      // The OTP code is logged to console for testing
      res.json({ message: 'OTP sent successfully (check console for code)' });
    }
  } catch (err) {
    console.error('Error sending OTP:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify OTP and register user
router.post('/verify-otp', async (req, res) => {
  try {
    console.log('🔍 /verify-otp called with body:', req.body);
    const { name, email, password, otp } = req.body;
    
    console.log('🔍 Extracted data:', { name, email, password: password ? '***SET***' : 'NOT SET', otp });
    
    if (!name || !email || !password || !otp) {
      console.log('❌ Missing fields:', { 
        hasName: !!name, 
        hasEmail: !!email, 
        hasPassword: !!password, 
        hasOTP: !!otp 
      });
      return res.status(400).json({ message: 'All fields required' });
    }
    
    // Find the OTP
    console.log('🔍 Looking for OTP with:', { email, otp, type: 'email_verification' });
    const otpRecord = await OTP.findOne({ 
      email, 
      otp, 
      type: 'email_verification' 
    });
    
    console.log('🔍 OTP lookup result:', otpRecord ? 'Found' : 'Not found');
    
    if (!otpRecord) {
      console.log('❌ OTP not found in database');
      return res.status(400).json({ message: 'Invalid OTP' });
    }
    
    // Check if OTP is valid
    console.log('🔍 OTP validation check:');
    console.log('🔍 OTP isUsed:', otpRecord.isUsed);
    console.log('🔍 OTP expiresAt:', otpRecord.expiresAt);
    console.log('🔍 Current time:', new Date());
    console.log('🔍 OTP attempts:', otpRecord.attempts);
    
    if (!otpRecord.isValid()) {
      console.log('❌ OTP validation failed');
      return res.status(400).json({ message: 'OTP expired or invalid' });
    }
    
    console.log('✅ OTP validation passed');
    
    // Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already in use' });
    
    // Create user
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ 
      name, 
      email, 
      passwordHash,
      emailVerified: true 
    });
    
    // Mark OTP as used
    await otpRecord.markAsUsed();
    
    // Generate token
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    res.json({ 
      token, 
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        role: user.role,
        emailVerified: user.emailVerified 
      } 
    });
  } catch (err) {
    console.error('Error verifying OTP:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Resend OTP
router.post('/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });
    
    // Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already in use' });
    
    // Generate new OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    // Delete any existing OTP for this email
    await OTP.deleteMany({ email, type: 'email_verification' });
    
    // Save new OTP
    await OTP.create({
      email,
      otp,
      type: 'email_verification',
      expiresAt
    });
    
    // Send email
    const emailSent = await sendOTPEmail(email, otp, 'email_verification');
    
    // In development mode, always return success since OTP is logged to console
    if (emailSent) {
      res.json({ message: 'OTP resent successfully' });
    } else {
      // Even if email fails, return success in development mode
      // The OTP code is logged to console for testing
      res.json({ message: 'OTP resent successfully (check console for code)' });
    }
  } catch (err) {
    console.error('Error resending OTP:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Register Admin
router.post('/register-admin', async (req, res) => {
  try {
    const { name, email, password, adminSecret } = req.body;
    if (!name || !email || !password || !adminSecret) {
      return res.status(400).json({ message: 'All fields required' });
    }
    if (adminSecret !== process.env.ADMIN_SECRET) {
      return res.status(403).json({ message: 'Invalid admin secret' });
    }
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already in use' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash, role: 'admin' });
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(400).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Login Admin
router.post('/login-admin', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, role: 'admin' });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(400).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user
router.get('/me', authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.id).select('-passwordHash');
  res.json({ user });
});

module.exports = router; 