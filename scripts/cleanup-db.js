const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');

async function cleanupDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // 1. Remove all orders
    console.log('🗑️  Removing all orders...');
    const ordersResult = await Order.deleteMany({});
    console.log(`✅ Removed ${ordersResult.deletedCount} orders`);

    // 2. Remove all users except admin
    console.log('👥 Removing all users except admin...');
    const usersResult = await User.deleteMany({ role: { $ne: 'admin' } });
    console.log(`✅ Removed ${usersResult.deletedCount} non-admin users`);

    // 3. Reset admin user statistics
    console.log('🔄 Resetting admin user statistics...');
    const adminUser = await User.findOne({ role: 'admin' });
    if (adminUser) {
      adminUser.totalOrders = 0;
      adminUser.totalSpent = 0;
      await adminUser.save();
      console.log('✅ Reset admin user statistics');
    } else {
      console.log('⚠️  No admin user found');
    }

    // 4. Check remaining data
    console.log('\n📊 Database Status After Cleanup:');
    
    const remainingUsers = await User.countDocuments();
    console.log(`👥 Users: ${remainingUsers}`);
    
    const remainingOrders = await Order.countDocuments();
    console.log(`📦 Orders: ${remainingOrders}`);
    
    const remainingProducts = await Product.countDocuments();
    console.log(`🛍️  Products: ${remainingProducts}`);

    // 5. List remaining users
    const users = await User.find({}, 'name email role');
    console.log('\n👤 Remaining Users:');
    users.forEach(user => {
      console.log(`  - ${user.name} (${user.email}) - ${user.role}`);
    });

    console.log('\n✅ Database cleanup completed successfully!');
    console.log('🚀 Ready for testing and deployment');

  } catch (error) {
    console.error('❌ Error during cleanup:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run the cleanup
cleanupDatabase(); 