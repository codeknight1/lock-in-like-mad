const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: String,
  quantity: Number,
  price: Number,
  size: String,
  color: String,
});

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [orderItemSchema],
  status: { type: String, enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
  total: Number,
  shipping: {
    address: String,
    phone: String,
    name: String,
  },
  paymentMethod: String,
  trackingNumber: String,
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema); 