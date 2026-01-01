const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
require('dotenv').config({ path: __dirname + '/../.env' });

// Generate orders over the last 90 days with realistic patterns
async function generateAnalyticsData() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected');

    // Get existing users and products
    const users = await User.find({ role: 'user' });
    const products = await Product.find();

    if (users.length === 0) {
      console.log('No users found. Please run seedUserData.js first.');
      return;
    }

    if (products.length === 0) {
      console.log('No products found. Please run seedDemoProducts.js first.');
      return;
    }

    // Clear existing orders
    await Order.deleteMany({});
    console.log('Cleared existing orders');

    const orders = [];
    const now = new Date();
    const statuses = ['pending', 'processing', 'shipped', 'delivered'];
    const paymentMethods = ['credit_card', 'paypal', 'stripe'];

    // Generate orders for the last 90 days
    for (let day = 90; day >= 0; day--) {
      const orderDate = new Date(now.getTime() - (day * 24 * 60 * 60 * 1000));
      
      // Generate 1-5 orders per day (more on weekends)
      const dayOfWeek = orderDate.getDay();
      const ordersPerDay = dayOfWeek === 0 || dayOfWeek === 6 ? 
        Math.floor(Math.random() * 4) + 2 : // 2-5 orders on weekends
        Math.floor(Math.random() * 3) + 1;  // 1-3 orders on weekdays

      for (let i = 0; i < ordersPerDay; i++) {
        const user = users[Math.floor(Math.random() * users.length)];
        const numItems = Math.floor(Math.random() * 3) + 1; // 1-3 items per order
        
        const orderItems = [];
        let orderTotal = 0;

        for (let j = 0; j < numItems; j++) {
          const product = products[Math.floor(Math.random() * products.length)];
          const quantity = Math.floor(Math.random() * 2) + 1;
          const price = product.price;
          
          orderItems.push({
            productId: product._id,
            name: product.name,
            quantity: quantity,
            price: price,
            size: product.sizes[Math.floor(Math.random() * product.sizes.length)],
            color: product.colors[Math.floor(Math.random() * product.colors.length)]
          });
          
          orderTotal += price * quantity;
        }

        // Determine order status based on age
        let status;
        if (day === 0) {
          status = 'pending';
        } else if (day <= 2) {
          status = 'processing';
        } else if (day <= 7) {
          status = 'shipped';
        } else {
          status = 'delivered';
        }

        orders.push({
          userId: user._id,
          items: orderItems,
          status: status,
          total: Math.round(orderTotal * 100) / 100,
          shipping: {
            address: "123 Sample Street",
            phone: "+1 (555) 123-4567",
            name: user.name
          },
          paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
          trackingNumber: status === 'shipped' || status === 'delivered' ? 
            `TRK${Math.random().toString(36).substr(2, 9).toUpperCase()}` : null,
          createdAt: orderDate
        });
      }
    }

    // Insert all orders
    await Order.insertMany(orders);
    console.log(`✅ Generated ${orders.length} orders for analytics testing`);

    // Update user statistics
    for (const user of users) {
      const userOrders = orders.filter(order => order.userId.toString() === user._id.toString());
      const totalSpent = userOrders.reduce((sum, order) => sum + order.total, 0);
      
      await User.findByIdAndUpdate(user._id, {
        totalOrders: userOrders.length,
        totalSpent: Math.round(totalSpent * 100) / 100
      });
    }

    console.log('✅ Updated user statistics');
    console.log('Analytics data generation complete!');

  } catch (error) {
    console.error('Error generating analytics data:', error);
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB disconnected');
  }
}

// Run the script
generateAnalyticsData(); 