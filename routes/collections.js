const express = require('express');
const router = express.Router();
const Collection = require('../models/Collection');
const Product = require('../models/Product');
const auth = require('../middleware/auth');

// Get all collections
router.get('/', async (req, res) => {
  try {
    const collections = await Collection.find()
      .populate('products', 'name price images')
      .sort({ sortOrder: 1, createdAt: -1 });
    
    res.json(collections);
  } catch (error) {
    console.error('Error fetching collections:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new collection (Admin only)
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, image, bannerImage, status, featured, sortOrder, products, metadata } = req.body;

    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    // Validate required fields
    if (!name || !description) {
      return res.status(400).json({ message: 'Name and description are required' });
    }

    // Check if collection with same name already exists
    const existingCollection = await Collection.findOne({ name });
    if (existingCollection) {
      return res.status(400).json({ message: 'Collection with this name already exists' });
    }

    const collection = new Collection({
      name,
      description,
      image,
      bannerImage,
      status: status || 'active',
      featured: featured || false,
      sortOrder: sortOrder || 0,
      products: products || [],
      metadata: metadata || {}
    });

    await collection.save();
    
    res.status(201).json(collection);
  } catch (error) {
    console.error('Error creating collection:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add products to collection (Admin only) - MUST come before /:id
router.post('/:id/products', auth, async (req, res) => {
  try {
    const { productIds } = req.body;

    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const collection = await Collection.findById(req.params.id);
    if (!collection) {
      return res.status(404).json({ message: 'Collection not found' });
    }

    // Validate that all products exist
    const products = await Product.find({ _id: { $in: productIds } });
    if (products.length !== productIds.length) {
      return res.status(400).json({ message: 'Some products not found' });
    }

    // Add products to collection (avoid duplicates)
    const existingProductIds = collection.products.map(p => p.toString());
    const newProductIds = productIds.filter(id => !existingProductIds.includes(id));
    
    collection.products = [...collection.products, ...newProductIds];
    await collection.save();

    res.json(collection);
  } catch (error) {
    console.error('Error adding products to collection:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove products from collection (Admin only) - MUST come before /:id
router.delete('/:id/products', auth, async (req, res) => {
  try {
    const { productIds } = req.body;

    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const collection = await Collection.findById(req.params.id);
    if (!collection) {
      return res.status(404).json({ message: 'Collection not found' });
    }

    // Remove products from collection
    collection.products = collection.products.filter(
      productId => !productIds.includes(productId.toString())
    );
    
    await collection.save();

    res.json(collection);
  } catch (error) {
    console.error('Error removing products from collection:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get collection by ID
router.get('/:id', async (req, res) => {
  try {
    const collection = await Collection.findById(req.params.id)
      .populate('products', 'name price images description category');
    
    if (!collection) {
      return res.status(404).json({ message: 'Collection not found' });
    }
    
    res.json(collection);
  } catch (error) {
    console.error('Error fetching collection:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update collection (Admin only)
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, description, image, bannerImage, status, featured, sortOrder, products, metadata } = req.body;

    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const collection = await Collection.findById(req.params.id);
    if (!collection) {
      return res.status(404).json({ message: 'Collection not found' });
    }

    // Check if name is being changed and if it conflicts with existing collection
    if (name && name !== collection.name) {
      const existingCollection = await Collection.findOne({ name, _id: { $ne: req.params.id } });
      if (existingCollection) {
        return res.status(400).json({ message: 'Collection with this name already exists' });
      }
    }

    // Update fields
    if (name) collection.name = name;
    if (description) collection.description = description;
    if (image) collection.image = image;
    if (bannerImage) collection.bannerImage = bannerImage;
    if (status) collection.status = status;
    if (featured !== undefined) collection.featured = featured;
    if (sortOrder !== undefined) collection.sortOrder = sortOrder;
    if (products) collection.products = products;
    if (metadata) collection.metadata = metadata;

    await collection.save();
    
    res.json(collection);
  } catch (error) {
    console.error('Error updating collection:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete collection (Admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const collection = await Collection.findById(req.params.id);
    if (!collection) {
      return res.status(404).json({ message: 'Collection not found' });
    }

    await Collection.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Collection deleted successfully' });
  } catch (error) {
    console.error('Error deleting collection:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 