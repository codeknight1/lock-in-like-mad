const express = require('express');
const auth = require('../middleware/auth');
const crypto = require('crypto');
const router = express.Router();

// Paystack webhook verification
const verifyPaystackWebhook = (req, res, next) => {
  const hash = crypto
    .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
    .update(JSON.stringify(req.body))
    .digest('hex');
  
  if (hash !== req.headers['x-paystack-signature']) {
    return res.status(400).json({ message: 'Invalid signature' });
  }
  
  next();
};

// Initialize Paystack payment
router.post('/initialize', auth, async (req, res) => {
  try {
    const { email, amount, reference, callback_url, metadata } = req.body;
    
    if (!email || !amount || !reference) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        amount: Math.round(amount * 100), // Convert to kobo
        reference,
        callback_url,
        metadata,
        currency: 'NGN'
      })
    });

    const data = await paystackResponse.json();
    
    if (!paystackResponse.ok) {
      return res.status(400).json({ message: data.message || 'Payment initialization failed' });
    }

    res.json(data);
  } catch (error) {
    console.error('Paystack initialization error:', error);
    res.status(500).json({ message: 'Payment initialization failed' });
  }
});

// Verify Paystack payment (public endpoint - no auth required)
router.post('/verify/:reference', async (req, res) => {
  try {
    const { reference } = req.params;
    
    const paystackResponse = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: {
        'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      }
    });

    const data = await paystackResponse.json();
    
    if (!paystackResponse.ok) {
      return res.status(400).json({ message: data.message || 'Payment verification failed' });
    }

    // Check if payment was successful
    if (data.data.status === 'success') {
      res.json({
        success: true,
        transactionId: data.data.id,
        reference: data.data.reference,
        amount: data.data.amount / 100, // Convert from kobo to naira
        metadata: data.data.metadata
      });
    } else {
      res.json({
        success: false,
        message: 'Payment was not successful',
        status: data.data.status
      });
    }
  } catch (error) {
    console.error('Paystack verification error:', error);
    res.status(500).json({ message: 'Payment verification failed' });
  }
});

// Paystack webhook handler
router.post('/webhook', verifyPaystackWebhook, async (req, res) => {
  try {
    const { event, data } = req.body;
    
    console.log('Paystack webhook received:', event, data.reference);
    
    if (event === 'charge.success') {
      // Payment was successful
      // Here you would typically update your order status
      // and send confirmation emails
      console.log('Payment successful for reference:', data.reference);
      
      // You can add order status update logic here
      // await Order.findOneAndUpdate(
      //   { paymentReference: data.reference },
      //   { status: 'paid', paymentStatus: 'completed' }
      // );
    }
    
    res.json({ received: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ message: 'Webhook processing failed' });
  }
});

// Mock payment processing (fallback)
router.post('/pay', auth, (req, res) => {
  setTimeout(() => {
    res.json({ success: true, transactionId: 'MOCK-' + Date.now() });
  }, 1000);
});

module.exports = router; 