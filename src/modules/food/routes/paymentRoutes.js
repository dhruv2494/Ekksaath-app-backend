const express = require('express');
const router = express.Router();
const PaymentController = require('../controllers/PaymentController');
const { authenticate } = require('../../../middleware/authenticate');

/**
 * Payment Routes
 * All payment-related endpoints
 */

// Initialize payment (Razorpay order creation / Wallet / COD)
router.post('/payments/initialize', authenticate, PaymentController.initializePayment);

// Verify Razorpay payment signature
router.post('/payments/verify', authenticate, PaymentController.verifyPayment);

// Razorpay webhook (no auth - verified via signature)
router.post('/payments/webhook', PaymentController.handleWebhook);

// Get payment details
router.get('/payments/:payment_id', authenticate, PaymentController.getPaymentDetails);

// Initiate refund
router.post('/payments/:payment_id/refund', authenticate, PaymentController.initiateRefund);

module.exports = router;
