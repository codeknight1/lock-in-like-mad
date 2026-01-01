const express = require('express');
const Product = require('../models/Product');
const auth = require('../middleware/auth');
const mongoose = require('mongoose');

const router = express.Router();

// List all products (public)
router.get('/', async (req, res) => {
  try {
    // Build query based on filters
    const query = {};
    
    // Filter by type (new, featured, general)
    if (req.query.type) {
      query.type = req.query.type;
    }
    
    // Filter by category
    if (req.query.category) {
      query.category = req.query.category;
    }
    
    // Filter by status
    if (req.query.status) {
      query.status = req.query.status;
    }
    
    const products = await Product.find(query);
    const currency = req.query.currency || 'USD';
    // For now, use hardcoded rates; in production, fetch from settings
    const rates = { USD: 1, LYD: 4.8 };
    const converted = products.map(p => {
      const productObj = p.toObject();
      return {
        ...productObj,
        id: productObj._id, // Map _id to id for frontend consistency
        price: Math.round(p.price * (rates[currency] / rates[p.currency || 'USD']) * 100) / 100,
        currency,
      };
    });
    res.json({ products: converted });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Error fetching products' });
  }
});

// Get product by ID (public)
router.get('/:id', async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  
  const productObj = product.toObject();
  const productWithId = {
    ...productObj,
    id: productObj._id, // Map _id to id for frontend consistency
  };
  
  res.json({ product: productWithId });
});

// Create product (admin only)
router.post('/', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const product = await Product.create(req.body);
  const productObj = product.toObject();
  const productWithId = {
    ...productObj,
    id: productObj._id, // Map _id to id for frontend consistency
  };
  res.status(201).json({ product: productWithId });
});

// Update product (admin only)
router.put('/:id', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  
  const productObj = product.toObject();
  const productWithId = {
    ...productObj,
    id: productObj._id, // Map _id to id for frontend consistency
  };
  res.json({ product: productWithId });
});

// Delete product (admin only)
router.delete('/:id', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Product deleted' });
});

module.exports = router; 