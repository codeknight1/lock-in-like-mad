const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  category: { type: String, required: true },
  type: { type: String, default: 'general' },
  stock: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  images: [{ type: String }],
  sizes: [{ type: String }],
  colors: [{ type: String }],
  currency: { type: String, enum: ['USD', 'LYD'], default: 'USD' },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema); 