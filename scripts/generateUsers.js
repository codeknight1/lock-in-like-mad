const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config({ path: __dirname + '/../.env' });

// Generate additional users for analytics
async function generateUsers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected');

    const users = [
      {
        name: "John Smith",
        email: "john.smith@email.com",
        passwordHash: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password: password
        role: "user",
        phone: "+1 (555) 234-5678",
        emailVerified: true,
        isActive: true,
        totalOrders: 0,
        totalSpent: 0,
      },
      {
        name: "Emily Davis",
        email: "emily.davis@email.com",
        passwordHash: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi",
        role: "user",
        phone: "+1 (555) 345-6789",
        emailVerified: true,
        isActive: true,
        totalOrders: 0,
        totalSpent: 0,
      },
      {
        name: "Michael Brown",
        email: "michael.brown@email.com",
        passwordHash: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi",
        role: "user",
        phone: "+1 (555) 456-7890",
        emailVerified: true,
        isActive: true,
        totalOrders: 0,
        totalSpent: 0,
      },
      {
        name: "Lisa Wilson",
        email: "lisa.wilson@email.com",
        passwordHash: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi",
        role: "user",
        phone: "+1 (555) 567-8901",
        emailVerified: true,
        isActive: true,
        totalOrders: 0,
        totalSpent: 0,
      },
      {
        name: "David Miller",
        email: "david.miller@email.com",
        passwordHash: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi",
        role: "user",
        phone: "+1 (555) 678-9012",
        emailVerified: true,
        isActive: true,
        totalOrders: 0,
        totalSpent: 0,
      }
    ];

    // Check if users already exist
    for (const userData of users) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        await User.create(userData);
        console.log(`Created user: ${userData.email}`);
      } else {
        console.log(`User already exists: ${userData.email}`);
      }
    }

    console.log('✅ User generation complete!');

  } catch (error) {
    console.error('Error generating users:', error);
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB disconnected');
  }
}

// Run the script
generateUsers(); 