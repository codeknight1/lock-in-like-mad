require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('MongoDB connected for checking products');
})
.catch((err) => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

const checkProducts = async () => {
  try {
    console.log('Checking products in database...\n');

    // Get all products
    const allProducts = await Product.find();
    console.log(`Total products: ${allProducts.length}\n`);

    // Group by type
    const productsByType = {};
    allProducts.forEach(product => {
      const type = product.type || 'general';
      if (!productsByType[type]) {
        productsByType[type] = [];
      }
      productsByType[type].push(product);
    });

    // Display products by type
    Object.keys(productsByType).forEach(type => {
      console.log(`${type.toUpperCase()} products (${productsByType[type].length}):`);
      productsByType[type].forEach(product => {
        console.log(`  - ${product.name} (ID: ${product._id})`);
      });
      console.log('');
    });

    // Check for new arrivals specifically
    const newProducts = await Product.find({ type: 'new' });
    console.log(`\nNew Arrivals (type='new'): ${newProducts.length} products`);
    newProducts.forEach(product => {
      console.log(`  - ${product.name} (ID: ${product._id})`);
    });

    process.exit(0);
  } catch (error) {
    console.error('Error checking products:', error);
    process.exit(1);
  }
};

// Run the script
checkProducts(); 