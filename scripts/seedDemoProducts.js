const mongoose = require('mongoose');
const Product = require('../models/Product');
require('dotenv').config({ path: __dirname + '/../.env' });

// Production-ready product structure (no demo data)
const productionProducts = [];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Clear existing products
    await Product.deleteMany({});
    console.log('Cleared existing products');

    if (productionProducts.length > 0) {
      // Insert production products
      const createdProducts = await Product.insertMany(productionProducts);
      console.log(`Created ${createdProducts.length} production products`);
    } else {
      console.log('No production products to seed. Add products through admin panel.');
    }

    console.log('Production seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding products:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

seed(); 