const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Wishlist = require('../models/Wishlist');
const Review = require('../models/Review');
const Order = require('../models/Order');
const Product = require('../models/Product');
const mongoose = require('mongoose');

const router = express.Router();

// Get user profile with all related data
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-passwordHash')
      .populate('addresses');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's orders
    const orders = await Order.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(10);

    // Get user's wishlist with product details
    const wishlistItems = await Wishlist.find({ userId: req.user.id })
      .populate('productId')
      .sort({ addedAt: -1 });

    // Get user's reviews with product details
    const reviews = await Review.find({ userId: req.user.id })
      .populate('productId')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const totalOrders = await Order.countDocuments({ userId: req.user.id });
    const totalSpent = await Order.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.user.id) } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);

    // Update user statistics
    await User.findByIdAndUpdate(req.user.id, {
      totalOrders,
      totalSpent: totalSpent[0]?.total || 0
    });

    // Format wishlist data
    const formattedWishlist = wishlistItems
      .filter(item => item.productId) // Filter out items with null productId
      .map(item => ({
        _id: item._id,
        id: item._id, // Map _id to id for frontend consistency
        productId: item.productId._id,
        name: item.productId.name,
        price: item.productId.price,
        image: item.productId.images[0] || '/placeholder.svg?height=80&width=80',
        inStock: item.productId.stock > 0,
        addedAt: item.addedAt
      }));

    // Format reviews data
    const formattedReviews = reviews
      .filter(review => review.productId) // Filter out reviews with null productId
      .map(review => ({
        _id: review._id,
        id: review._id, // Map _id to id for frontend consistency
        productId: review.productId._id,
        productName: review.productId.name,
        productImage: review.productId.images[0] || '/placeholder.svg?height=60&width=60',
        rating: review.rating,
        title: review.title,
        comment: review.comment,
        date: review.createdAt,
        verified: review.verified,
        helpful: review.helpful
      }));

    // Format orders data
    const formattedOrders = orders.map(order => ({
      _id: order._id,
      id: order._id, // Map _id to id for frontend consistency
      orderId: `ORD-${order._id.toString().slice(-6).toUpperCase()}`,
      date: order.createdAt,
      status: order.status,
      total: order.total,
      items: order.items.length,
      trackingNumber: order.trackingNumber
    }));

    res.json({
      user: {
        ...user.toObject(),
        totalOrders,
        totalSpent: totalSpent[0]?.total || 0
      },
      orders: formattedOrders,
      wishlist: formattedWishlist,
      reviews: formattedReviews
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
router.put('/', auth, async (req, res) => {
  try {
    const { name, email, phone, dateOfBirth, gender, avatar } = req.body;
    
    console.log('📝 Profile update request:', {
      userId: req.user.id,
      name,
      email,
      phone,
      dateOfBirth,
      gender,
      avatar
    });
    
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (phone) updateData.phone = phone;
    if (dateOfBirth) updateData.dateOfBirth = dateOfBirth;
    if (gender) updateData.gender = gender;
    if (avatar) updateData.avatar = avatar;

    console.log('📝 Update data:', updateData);

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true }
    ).select('-passwordHash');

    console.log('✅ Profile updated successfully for user:', user.name);

    res.json({ user });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Address management
router.get('/addresses', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('addresses');
    res.json({ addresses: user.addresses });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/addresses', auth, async (req, res) => {
  try {
    const { type, name, street, city, state, zip, country, isDefault } = req.body;
    
    // If this is the default address, unset other defaults
    if (isDefault) {
      await User.findByIdAndUpdate(req.user.id, {
        'addresses.isDefault': false
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $push: { addresses: { type, name, street, city, state, zip, country, isDefault } } },
      { new: true }
    ).select('addresses');

    res.json({ addresses: user.addresses });
  } catch (error) {
    console.error('Address add error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/addresses/:addressId', auth, async (req, res) => {
  try {
    const { type, name, street, city, state, zip, country, isDefault } = req.body;
    
    // If this is the default address, unset other defaults
    if (isDefault) {
      await User.findByIdAndUpdate(req.user.id, {
        'addresses.isDefault': false
      });
    }

    const user = await User.findOneAndUpdate(
      { 
        _id: req.user.id, 
        'addresses._id': req.params.addressId 
      },
      {
        $set: {
          'addresses.$.type': type,
          'addresses.$.name': name,
          'addresses.$.street': street,
          'addresses.$.city': city,
          'addresses.$.state': state,
          'addresses.$.zip': zip,
          'addresses.$.country': country,
          'addresses.$.isDefault': isDefault
        }
      },
      { new: true }
    ).select('addresses');

    res.json({ addresses: user.addresses });
  } catch (error) {
    console.error('Address update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/addresses/:addressId', auth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { addresses: { _id: req.params.addressId } } },
      { new: true }
    ).select('addresses');

    res.json({ addresses: user.addresses });
  } catch (error) {
    console.error('Address delete error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Preferences management
router.get('/preferences', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('preferences');
    res.json({ preferences: user.preferences });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/preferences', auth, async (req, res) => {
  try {
    const {
      language,
      currency,
      timezone,
      emailNotifications,
      smsNotifications,
      marketingEmails,
      orderUpdates,
      promotionalOffers,
      profileVisible,
      showOrderHistory,
      allowAnalytics,
      twoFactorEnabled,
      loginNotifications,
      theme,
      compactMode
    } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { 
        preferences: {
          language,
          currency,
          timezone,
          emailNotifications,
          smsNotifications,
          marketingEmails,
          orderUpdates,
          promotionalOffers,
          profileVisible,
          showOrderHistory,
          allowAnalytics,
          twoFactorEnabled,
          loginNotifications,
          theme,
          compactMode
        }
      },
      { new: true }
    ).select('preferences');

    res.json({ preferences: user.preferences });
  } catch (error) {
    console.error('Preferences update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Security and Account Management
router.put('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required' });
    }
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Verify current password
    const bcrypt = require('bcryptjs');
    const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    
    // Hash new password
    const saltRounds = 12;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);
    
    // Update password
    await User.findByIdAndUpdate(req.user.id, { passwordHash: newPasswordHash });
    
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/update-phone', auth, async (req, res) => {
  try {
    const { phone } = req.body;
    
    if (!phone) {
      return res.status(400).json({ message: 'Phone number is required' });
    }
    
    // Basic phone validation
    const phoneRegex = /^(\+234|0)[789][01]\d{8}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ message: 'Please enter a valid Nigerian phone number' });
    }
    
    // Check if phone is already taken by another user
    const existingUser = await User.findOne({ phone, _id: { $ne: req.user.id } });
    if (existingUser) {
      return res.status(400).json({ message: 'Phone number is already registered' });
    }
    
    await User.findByIdAndUpdate(req.user.id, { phone });
    
    res.json({ message: 'Phone number updated successfully' });
  } catch (error) {
    console.error('Phone update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/enable-2fa', auth, async (req, res) => {
  try {
    // In a production environment, you would implement actual 2FA
    // For now, we'll just update the preference
    await User.findByIdAndUpdate(req.user.id, { 
      'preferences.twoFactorEnabled': true 
    });
    
    res.json({ message: 'Two-factor authentication enabled' });
  } catch (error) {
    console.error('2FA enable error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/disable-2fa', auth, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { 
      'preferences.twoFactorEnabled': false 
    });
    
    res.json({ message: 'Two-factor authentication disabled' });
  } catch (error) {
    console.error('2FA disable error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/download-data', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-passwordHash')
      .populate('addresses');
    
    const orders = await Order.find({ userId: req.user.id })
      .sort({ createdAt: -1 });
    
    const wishlist = await Wishlist.find({ userId: req.user.id })
      .populate('productId');
    
    const reviews = await Review.find({ userId: req.user.id })
      .populate('productId');
    
    const userData = {
      profile: user,
      orders: orders,
      wishlist: wishlist,
      reviews: reviews,
      exportDate: new Date().toISOString()
    };
    
    res.json({ 
      message: 'Data export prepared successfully',
      data: userData 
    });
  } catch (error) {
    console.error('Data export error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/delete-account', auth, async (req, res) => {
  try {
    const { password } = req.body;
    
    if (!password) {
      return res.status(400).json({ message: 'Password is required to delete account' });
    }
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Verify password
    const bcrypt = require('bcryptjs');
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Password is incorrect' });
    }
    
    // Delete user data (in production, you might want to anonymize instead of delete)
    await User.findByIdAndDelete(req.user.id);
    await Order.deleteMany({ userId: req.user.id });
    await Wishlist.deleteMany({ userId: req.user.id });
    await Review.deleteMany({ userId: req.user.id });
    
    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    console.error('Account deletion error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Wishlist management
router.get('/wishlist', auth, async (req, res) => {
  try {
    const wishlistItems = await Wishlist.find({ userId: req.user.id })
      .populate('productId')
      .sort({ addedAt: -1 });

    const formattedWishlist = wishlistItems
      .filter(item => item.productId) // Filter out items with null productId
      .map(item => ({
        _id: item._id,
        id: item._id, // Map _id to id for frontend consistency
        productId: item.productId._id,
        name: item.productId.name,
        price: item.productId.price,
        image: item.productId.images[0] || '/placeholder.svg?height=80&width=80',
        inStock: item.productId.stock > 0,
        addedAt: item.addedAt
      }));

    res.json({ wishlist: formattedWishlist });
  } catch (error) {
    console.error('Wishlist fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/wishlist/:productId', auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const wishlistItem = await Wishlist.create({
      userId: req.user.id,
      productId: req.params.productId
    });

    res.status(201).json({ message: 'Product added to wishlist' });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Product already in wishlist' });
    }
    console.error('Wishlist add error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/wishlist/:productId', auth, async (req, res) => {
  try {
    await Wishlist.findOneAndDelete({
      userId: req.user.id,
      productId: req.params.productId
    });

    res.json({ message: 'Product removed from wishlist' });
  } catch (error) {
    console.error('Wishlist remove error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reviews management
router.get('/reviews', auth, async (req, res) => {
  try {
    const reviews = await Review.find({ userId: req.user.id })
      .populate('productId')
      .sort({ createdAt: -1 });

    const formattedReviews = reviews
      .filter(review => review.productId) // Filter out reviews with null productId
      .map(review => ({
        _id: review._id,
        id: review._id, // Map _id to id for frontend consistency
        productId: review.productId._id,
        productName: review.productId.name,
        productImage: review.productId.images[0] || '/placeholder.svg?height=60&width=60',
        rating: review.rating,
        title: review.title,
        comment: review.comment,
        date: review.createdAt,
        verified: review.verified,
        helpful: review.helpful
      }));

    res.json({ reviews: formattedReviews });
  } catch (error) {
    console.error('Reviews fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/reviews', auth, async (req, res) => {
  try {
    const { productId, orderId, rating, title, comment } = req.body;

    // Check if user has already reviewed this product for this order
    const existingReview = await Review.findOne({
      userId: req.user.id,
      productId,
      orderId
    });

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this product for this order' });
    }

    const review = await Review.create({
      userId: req.user.id,
      productId,
      orderId,
      rating,
      title,
      comment,
      verified: true // Auto-verify for now
    });

    res.status(201).json({ review });
  } catch (error) {
    console.error('Review create error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get pending reviews (products delivered but not reviewed)
router.get('/pending-reviews', auth, async (req, res) => {
  try {
    // Get delivered orders
    const deliveredOrders = await Order.find({
      userId: req.user.id,
      status: 'delivered'
    });

    const pendingReviews = [];
    
    for (const order of deliveredOrders) {
      for (const item of order.items) {
        // Check if user has already reviewed this product for this order
        const existingReview = await Review.findOne({
          userId: req.user.id,
          productId: item.productId,
          orderId: order._id
        });

        if (!existingReview) {
          const product = await Product.findById(item.productId);
          if (product) {
            pendingReviews.push({
              _id: `${order._id}-${item.productId}`,
              productId: item.productId,
              productName: product.name,
              productImage: product.images[0] || '/placeholder.svg?height=60&width=60',
              deliveryDate: order.updatedAt,
              orderId: order._id
            });
          }
        }
      }
    }

    res.json({ pendingReviews });
  } catch (error) {
    console.error('Pending reviews fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 