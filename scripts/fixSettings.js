const mongoose = require('mongoose');
const Settings = require('../models/Settings');
require('dotenv').config({ path: __dirname + '/../.env' });

async function fixSettings() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected');

    // Find all settings documents
    const settings = await Settings.find();
    console.log(`Found ${settings.length} settings documents`);

    for (const setting of settings) {
      // Update invalid currency values
      if (setting.defaultCurrency === 'SAR' || !['USD', 'LYD'].includes(setting.defaultCurrency)) {
        setting.defaultCurrency = 'USD';
        console.log(`Updated currency from ${setting.defaultCurrency} to USD`);
      }

      // Ensure all required fields exist
      if (!setting.storeName) setting.storeName = 'FLOOKA';
      if (!setting.storeDescription) setting.storeDescription = 'Libyan clothing brand representing art, history, quality and a journey.';
      if (!setting.contactEmail) setting.contactEmail = 'contact@flooka.com';
      if (!setting.contactPhone) setting.contactPhone = '+218 91 234 5678';
      if (!setting.address) setting.address = 'Tripoli, Libya';
      if (!setting.taxRate) setting.taxRate = 0;
      if (!setting.shippingRate) setting.shippingRate = 0;
      if (!setting.exchangeRates) {
        setting.exchangeRates = {
          USD: 1,
          LYD: 4.8
        };
      }

      await setting.save();
    }

    console.log('Settings fixed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error fixing settings:', error);
    process.exit(1);
  }
}

fixSettings(); 