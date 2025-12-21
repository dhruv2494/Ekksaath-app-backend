const PaymentService = require('../services/PaymentService');

class PaymentController {
  /**
   * Initialize payment for an order
   * POST /food/payments/initialize
   */
  async initializePayment(req, res) {
    try {
      const userId = req.user.user_id;
      const { order_id, payment_method } = req.body;

      if (!order_id || !payment_method) {
        return res.status(400).json({
          success: false,
          message: 'Order ID and payment method are required'
        });
      }

      const validMethods = ['card', 'upi', 'netbanking', 'wallet', 'cod'];
      if (!validMethods.includes(payment_method)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid payment method'
        });
      }

      const result = await PaymentService.initializePayment(userId, order_id, {
        payment_method
      });

      return res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Initialize payment error:', error);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Verify Razorpay payment
   * POST /food/payments/verify
   */
  async verifyPayment(req, res) {
    try {
      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        payment_id
      } = req.body;

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !payment_id) {
        return res.status(400).json({
          success: false,
          message: 'Missing required payment verification parameters'
        });
      }

      const result = await PaymentService.verifyPayment({
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        payment_id
      });

      return res.status(200).json(result);
    } catch (error) {
      console.error('Verify payment error:', error);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Handle Razorpay webhook
   * POST /food/payments/webhook
   */
  async handleWebhook(req, res) {
    try {
      const signature = req.headers['x-razorpay-signature'];
      const webhookData = req.body;

      if (!signature) {
        return res.status(400).json({
          success: false,
          message: 'Missing webhook signature'
        });
      }

      const result = await PaymentService.handleWebhook(webhookData, signature);

      return res.status(200).json(result);
    } catch (error) {
      console.error('Webhook error:', error);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Get payment details
   * GET /food/payments/:payment_id
   */
  async getPaymentDetails(req, res) {
    try {
      const userId = req.user.user_id;
      const { payment_id } = req.params;

      const payment = await PaymentService.getPaymentDetails(userId, payment_id);

      return res.status(200).json({
        success: true,
        data: payment
      });
    } catch (error) {
      console.error('Get payment details error:', error);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Initiate refund
   * POST /food/payments/:payment_id/refund
   */
  async initiateRefund(req, res) {
    try {
      const { payment_id } = req.params;
      const { amount, reason } = req.body;

      const result = await PaymentService.initiateRefund(payment_id, amount, reason);

      return res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Refund error:', error);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new PaymentController();
