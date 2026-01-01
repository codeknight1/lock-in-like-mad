const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Wishlist = require('../models/Wishlist');
const Review = require('../models/Review');
const Order = require('../models/Order');
require('dotenv').config({ path: __dirname + '/../.env' });

// Production-ready user data structure (no demo data)
const productionUsers = [];

async function seedUserData() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected');

    // Clear existing demo data
    await User.deleteMany({ role: { $ne: 'admin' } });
    await Wishlist.deleteMany({});
    await Review.deleteMany({});
    await Order.deleteMany({});

    console.log('Cleared existing user data');

    if (productionUsers.length > 0) {
      // Insert production users
      const createdUsers = await User.insertMany(productionUsers);
      console.log(`Created ${createdUsers.length} production users`);
    } else {
      console.log('No production users to seed. Users will register through the application.');
    }

    console.log('Production user seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding user data:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

seedUserData(); 