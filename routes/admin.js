const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Settings = require('../models/Settings');
const auth = require('../middleware/auth');

const router = express.Router();

// Get basic stats (admin only)
router.get('/stats', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const users = await User.countDocuments();
  const products = await Product.countDocuments();
  const orders = await Order.countDocuments();
  res.json({ users, products, orders });
});

// Analytics endpoint
router.get('/analytics', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  
  try {
    const { timeRange = '30d' } = req.query;
    
    // Calculate date ranges
    const now = new Date();
    const days = timeRange === '7d' ? 7 : timeRange === '90d' ? 90 : timeRange === '1y' ? 365 : 30;
    const startDate = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));
    const lastMonthStart = new Date(startDate.getTime() - (30 * 24 * 60 * 60 * 1000));
    
    // Get all orders within the time range
    const orders = await Order.find({
      createdAt: { $gte: startDate },
      status: { $ne: 'cancelled' }
    }).populate('items.productId');
    
    // Get orders from last month for comparison
    const lastMonthOrders = await Order.find({
      createdAt: { $gte: lastMonthStart, $lt: startDate },
      status: { $ne: 'cancelled' }
    });
    
    // Calculate weekly sales data
    const weeklySales = [];
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
      return {
        date: date.toISOString().split('T')[0],
        day: daysOfWeek[date.getDay()],
        start: new Date(date.setHours(0, 0, 0, 0)),
        end: new Date(date.setHours(23, 59, 59, 999))
      };
    }).reverse();
    
    for (const dayData of last7Days) {
      const dayOrders = orders.filter(order => 
        order.createdAt >= dayData.start && order.createdAt <= dayData.end
      );
      const sales = dayOrders.reduce((sum, order) => sum + (order.total || 0), 0);
      const orderCount = dayOrders.length;
      
      weeklySales.push({
        day: dayData.day,
        sales: Math.round(sales * 100) / 100,
        orders: orderCount
      });
    }
    
    // Calculate monthly trends (last 12 months)
    const monthlyTrends = [];
    for (let i = 11; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999);
      
      const monthOrders = await Order.find({
        createdAt: { $gte: monthStart, $lte: monthEnd },
        status: { $ne: 'cancelled' }
      });
      
      const monthCustomers = await User.countDocuments({
        createdAt: { $gte: monthStart, $lte: monthEnd }
      });
      
      const sales = monthOrders.reduce((sum, order) => sum + (order.total || 0), 0);
      const orderCount = monthOrders.length;
      
      monthlyTrends.push({
        month: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        sales: Math.round(sales * 100) / 100,
        orders: orderCount,
        customers: monthCustomers
      });
    }
    
    // Calculate top categories
    const categorySales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.productId && item.productId.category) {
          const category = item.productId.category;
          if (!categorySales[category]) {
            categorySales[category] = { sales: 0, revenue: 0 };
          }
          categorySales[category].sales += item.quantity || 0;
          categorySales[category].revenue += (item.price || 0) * (item.quantity || 0);
        }
      });
    });
    
    const topCategories = Object.entries(categorySales)
      .map(([name, data]) => ({
        name,
        value: Math.round(data.revenue * 100) / 100,
        sales: data.sales
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
    
    // Calculate top products
    const productSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.productId) {
          const productId = item.productId._id.toString();
          if (!productSales[productId]) {
            productSales[productId] = {
              name: item.productId.name,
              sales: 0,
              revenue: 0
            };
          }
          productSales[productId].sales += item.quantity || 0;
          productSales[productId].revenue += (item.price || 0) * (item.quantity || 0);
        }
      });
    });
    
    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10)
      .map(product => ({
        ...product,
        revenue: Math.round(product.revenue * 100) / 100
      }));
    
    // Calculate customer metrics
    const totalCustomers = await User.countDocuments({ role: 'user' });
    const newCustomers = await User.countDocuments({
      role: 'user',
      createdAt: { $gte: startDate }
    });
    
    const returningCustomers = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: { $ne: 'cancelled' }
        }
      },
      {
        $group: {
          _id: '$userId',
          orderCount: { $sum: 1 }
        }
      },
      {
        $match: {
          orderCount: { $gt: 1 }
        }
      },
      {
        $count: 'returningCustomers'
      }
    ]);
    
    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    const lastMonthRevenue = lastMonthOrders.reduce((sum, order) => sum + (order.total || 0), 0);
    const monthlyGrowth = lastMonthRevenue > 0 
      ? Math.round(((totalRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 * 100) / 100
      : 0;
    
    const averageOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;
    const conversionRate = totalCustomers > 0 ? Math.round((orders.length / totalCustomers) * 100 * 100) / 100 : 0;
    
    const customerMetrics = {
      totalCustomers,
      newCustomers,
      returningCustomers: returningCustomers[0]?.returningCustomers || 0,
      conversionRate,
      averageOrderValue: Math.round(averageOrderValue * 100) / 100
    };
    
    const revenueMetrics = {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      monthlyGrowth,
      dailyAverage: Math.round((totalRevenue / days) * 100) / 100
    };
    
    res.json({
      weeklySales,
      monthlyTrends,
      topCategories,
      topProducts,
      customerMetrics,
      revenueMetrics,
    });
    
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Error fetching analytics data' });
  }
});

// Reports endpoint
router.get('/reports', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  
  try {
    const { period = 'monthly' } = req.query;
    
    // Calculate date ranges based on period
    const now = new Date();
    let startDate, endDate;
    
    switch (period) {
      case 'weekly':
        startDate = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
        endDate = now;
        break;
      case 'monthly':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        break;
      case 'quarterly':
        const quarter = Math.floor(now.getMonth() / 3);
        startDate = new Date(now.getFullYear(), quarter * 3, 1);
        endDate = new Date(now.getFullYear(), (quarter + 1) * 3, 0, 23, 59, 59, 999);
        break;
      case 'yearly':
        startDate = new Date(now.getFullYear(), 0, 1);
        endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    }
    
    // Get orders for the period
    const orders = await Order.find({
      createdAt: { $gte: startDate, $lte: endDate },
      status: { $ne: 'cancelled' }
    }).populate('userId', 'name email').populate('items.productId');
    
    // Calculate period metrics
    const revenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    const orderCount = orders.length;
    const avgOrderValue = orderCount > 0 ? revenue / orderCount : 0;
    
    // Get new customers for the period
    const newCustomers = await User.countDocuments({
      role: 'user',
      createdAt: { $gte: startDate, $lte: endDate }
    });
    
    // Calculate growth metrics
    const previousStartDate = new Date(startDate.getTime() - (endDate.getTime() - startDate.getTime()));
    const previousOrders = await Order.find({
      createdAt: { $gte: previousStartDate, $lt: startDate },
      status: { $ne: 'cancelled' }
    });
    
    const previousRevenue = previousOrders.reduce((sum, order) => sum + (order.total || 0), 0);
    const monthlyGrowth = previousRevenue > 0 ? ((revenue - previousRevenue) / previousRevenue) * 100 : 0;
    
    // Calculate conversion rate
    const totalCustomers = await User.countDocuments({ role: 'user' });
    const conversionRate = totalCustomers > 0 ? (orderCount / totalCustomers) * 100 : 0;
    
    // Calculate customer retention
    const returningCustomers = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          status: { $ne: 'cancelled' }
        }
      },
      {
        $group: {
          _id: '$userId',
          orderCount: { $sum: 1 }
        }
      },
      {
        $match: {
          orderCount: { $gt: 1 }
        }
      },
      {
        $count: 'returningCustomers'
      }
    ]);
    
    const customerRetention = totalCustomers > 0 ? 
      ((returningCustomers[0]?.returningCustomers || 0) / totalCustomers) * 100 : 0;
    
    // Generate sales data for table
    const salesData = orders.slice(0, 20).map(order => ({
      id: order._id.toString().slice(-8).toUpperCase(),
      customer: order.userId?.name || 'Unknown Customer',
      date: order.createdAt.toISOString(),
      total: `$${(order.total || 0).toFixed(2)}`,
      status: order.status.charAt(0).toUpperCase() + order.status.slice(1),
      items: order.items.reduce((sum, item) => sum + (item.quantity || 0), 0)
    }));
    
    // Calculate top products
    const productSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.productId) {
          const productId = item.productId._id.toString();
          if (!productSales[productId]) {
            productSales[productId] = {
              name: item.productId.name,
              sales: 0,
              revenue: 0
            };
          }
          productSales[productId].sales += item.quantity || 0;
          productSales[productId].revenue += (item.price || 0) * (item.quantity || 0);
        }
      });
    });
    
    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10)
      .map(product => ({
        ...product,
        revenue: Math.round(product.revenue * 100) / 100,
        growth: Math.random() * 20 - 5 // Random growth for demo
      }));
    
    // Calculate customer segments
    const customerSegments = [
      {
        segment: 'New Customers',
        customers: newCustomers,
        revenue: revenue * 0.3, // Estimate
        percentage: 30
      },
      {
        segment: 'Returning Customers',
        customers: returningCustomers[0]?.returningCustomers || 0,
        revenue: revenue * 0.5, // Estimate
        percentage: 50
      },
      {
        segment: 'VIP Customers',
        customers: Math.floor(totalCustomers * 0.2),
        revenue: revenue * 0.2, // Estimate
        percentage: 20
      }
    ];
    
    // Generate period-specific data
    const periodData = {
      revenue: Math.round(revenue * 100) / 100,
      orders: orderCount,
      newCustomers,
      avgOrderValue: Math.round(avgOrderValue * 100) / 100
    };
    
    const response = {
      weekly: period === 'weekly' ? periodData : { revenue: 0, orders: 0, newCustomers: 0, avgOrderValue: 0 },
      monthly: period === 'monthly' ? periodData : { revenue: 0, orders: 0, newCustomers: 0, avgOrderValue: 0 },
      quarterly: period === 'quarterly' ? periodData : { revenue: 0, orders: 0, newCustomers: 0, avgOrderValue: 0 },
      yearly: period === 'yearly' ? periodData : { revenue: 0, orders: 0, newCustomers: 0, avgOrderValue: 0 },
      growthMetrics: {
        monthlyGrowth: Math.round(monthlyGrowth * 100) / 100,
        conversionRate: Math.round(conversionRate * 100) / 100,
        customerRetention: Math.round(customerRetention * 100) / 100,
        averageOrderValue: Math.round(avgOrderValue * 100) / 100
      },
      salesData,
      topProducts,
      customerSegments
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('Reports error:', error);
    res.status(500).json({ message: 'Error fetching reports data' });
  }
});

// Settings endpoints
router.get('/settings', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});
  res.json({ settings });
});

router.put('/settings', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});
  Object.assign(settings, req.body);
  await settings.save();
  res.json({ settings });
});

// User management
router.get('/users', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const users = await User.find().select('-passwordHash');
  res.json({ users });
});

router.get('/users/:id', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const user = await User.findById(req.params.id).select('-passwordHash');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user });
});

router.put('/users/:id', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-passwordHash');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user });
});

router.delete('/users/:id', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted' });
});

module.exports = router; 