const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  storeName: { type: String, default: 'FLOOKA' },
  storeDescription: { type: String, default: 'Libyan clothing brand representing art, history, quality and a journey.' },
  contactEmail: { type: String, default: 'contact@flooka.com' },
  contactPhone: { type: String, default: '+218 91 234 5678' },
  address: { type: String, default: 'Tripoli, Libya' },
  defaultCurrency: { type: String, enum: ['USD', 'LYD'], default: 'USD' },
  taxRate: { type: Number, default: 0 },
  shippingRate: { type: Number, default: 0 },
  exchangeRates: {
    USD: { type: Number, default: 1 },
    LYD: { type: Number, default: 4.8 },
  },
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema); 