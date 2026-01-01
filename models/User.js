const mongoose = require('mongoose');

// Address schema
const addressSchema = new mongoose.Schema({
  type: { type: String, required: true, enum: ['Home', 'Work', 'Other'] },
  name: { type: String, required: true },
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  zip: { type: String, required: true },
  country: { type: String, required: true },
  isDefault: { type: Boolean, default: false },
}, { timestamps: true });

// User preferences schema
const preferencesSchema = new mongoose.Schema({
  // Language and Regional Settings
  language: { type: String, default: 'en', enum: ['en', 'ar', 'fr', 'es'] },
  currency: { type: String, default: 'usd', enum: ['usd', 'lyd'] },
  timezone: { type: String, default: 'Africa/Lagos' },
  
  // Notification Preferences
  emailNotifications: { type: Boolean, default: true },
  smsNotifications: { type: Boolean, default: false },
  marketingEmails: { type: Boolean, default: true },
  orderUpdates: { type: Boolean, default: true },
  promotionalOffers: { type: Boolean, default: true },
  
  // Privacy Settings
  profileVisible: { type: Boolean, default: true },
  showOrderHistory: { type: Boolean, default: true },
  allowAnalytics: { type: Boolean, default: true },
  
  // Security Settings
  twoFactorEnabled: { type: Boolean, default: false },
  loginNotifications: { type: Boolean, default: true },
  
  // Display Preferences
  theme: { type: String, default: 'light', enum: ['light', 'dark', 'auto'] },
  compactMode: { type: Boolean, default: false },
  
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  
  // Additional profile fields
  phone: { type: String },
  avatar: { type: String },
  dateOfBirth: { type: Date },
  gender: { type: String, enum: ['male', 'female', 'other'] },
  
  // Profile status
  emailVerified: { type: Boolean, default: false },
  twoFactorEnabled: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  
  // Addresses and preferences
  addresses: [addressSchema],
  preferences: { type: preferencesSchema, default: () => ({}) },
  
  // Statistics (calculated fields)
  totalOrders: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  
}, { timestamps: true });

// Virtual for member since
userSchema.virtual('memberSince').get(function() {
  return this.createdAt.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long' 
  });
});

// Ensure virtuals are serialized
userSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('User', userSchema); 