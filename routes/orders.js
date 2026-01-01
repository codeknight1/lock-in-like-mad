const express = require('express');
const auth = require('../middleware/auth');
const Order = require('../models/Order');
const User = require('../models/User');
const router = express.Router();

// Create a new order
router.post('/', auth, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, paymentReference, total } = req.body;
    
    // Debug logging
    console.log('📦 Order creation request:', {
      userId: req.user.id,
      itemsCount: items?.length,
      paymentMethod,
      paymentReference,
      total
    });
    
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No items provided' });
    }
    
    // Calculate subtotal and total
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 1500; // Fixed shipping cost
    const tax = subtotal * 0.075; // 7.5% tax
    const calculatedTotal = subtotal + shipping + tax;
    
    // Use provided total or calculated total
    const finalTotal = total || calculatedTotal;
    
    // Create order
    const order = new Order({
      userId: req.user.id,
      items: items.map(item => {
        // Handle both flattened and nested product structures
        const productId = item.productId || (item.product && item.product.id);
        const name = item.name || (item.product && item.product.name);
        const image = item.image || (item.product && item.product.images && item.product.images[0]) || '/placeholder.svg';
        
        return {
          productId: productId,
          name: name,
          price: item.price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
          image: image
        };
      }),
      subtotal,
      shipping,
      tax,
      total: finalTotal,
      shippingAddress,
      paymentMethod: paymentMethod || 'paystack',
      paymentReference,
      status: 'pending',
      trackingNumber: `TRK${Date.now().toString().slice(-8).toUpperCase()}`
    });

    await order.save();

    // Update user statistics
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { totalOrders: 1, totalSpent: finalTotal }
    });

    res.status(201).json({ 
      message: 'Order created successfully',
      order: {
        _id: order._id,
        id: order._id, // Map _id to id for frontend consistency
        orderId: `ORD-${order._id.toString().slice(-6).toUpperCase()}`,
        total: order.total,
        status: order.status,
        trackingNumber: order.trackingNumber,
        createdAt: order.createdAt
      }
    });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ message: 'Failed to create order' });
  }
});

// Get user's orders
router.get('/', auth, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(20);

    const formattedOrders = orders.map(order => ({
      _id: order._id,
      id: order._id, // Map _id to id for frontend consistency
      orderId: `ORD-${order._id.toString().slice(-6).toUpperCase()}`,
      date: order.createdAt,
      status: order.status,
      total: order.total,
      items: order.items.length,
      trackingNumber: order.trackingNumber,
      paymentMethod: order.paymentMethod,
      shippingAddress: order.shippingAddress
    }));

    res.json({ orders: formattedOrders });
  } catch (error) {
    console.error('Orders fetch error:', error);
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
});

// Get all orders (admin only) - MUST come before /:orderId
router.get('/admin/all', auth, async (req, res) => {
  try {
    // Only allow admin to access all orders
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const orders = await Order.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(100);

    const formattedOrders = orders.map(order => ({
      _id: order._id,
      id: order._id,
      orderId: `ORD-${order._id.toString().slice(-6).toUpperCase()}`,
      date: order.createdAt,
      status: order.status,
      total: order.total,
      items: order.items,
      trackingNumber: order.trackingNumber,
      paymentMethod: order.paymentMethod,
      shippingAddress: order.shippingAddress,
      customer: order.userId ? order.userId.name : 'Unknown',
      customerEmail: order.userId ? order.userId.email : 'Unknown'
    }));

    res.json({ orders: formattedOrders });
  } catch (error) {
    console.error('Admin orders fetch error:', error);
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
});

// Get specific order details
router.get('/:orderId', auth, async (req, res) => {
  try {
    const order = await Order.findOne({ 
      _id: req.params.orderId, 
      userId: req.user.id 
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Format the order to include orderId
    const formattedOrder = {
      ...order.toObject(),
      orderId: `ORD-${order._id.toString().slice(-6).toUpperCase()}`,
      id: order._id // Map _id to id for frontend consistency
    };

    res.json({ order: formattedOrder });
  } catch (error) {
    console.error('Order fetch error:', error);
    res.status(500).json({ message: 'Failed to fetch order' });
  }
});

// Update order status (for admin use)
router.patch('/:orderId/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    
    // Only allow admin to update status
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ order });
  } catch (error) {
    console.error('Order status update error:', error);
    res.status(500).json({ message: 'Failed to update order status' });
  }
});

module.exports = router; 