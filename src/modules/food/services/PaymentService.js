const db = require('../../../models');
const { Payment, Wallet, WalletTransaction, FoodOrder } = db;
const { Op } = require('sequelize');
const crypto = require('crypto');
const SocketService = require('../../../services/SocketService');

class PaymentService {
  /**
   * Initialize Razorpay payment order
   * @param {string} userId - User ID
   * @param {string} orderId - Food order ID
   * @param {object} paymentData - Payment details
   * @returns {object} Razorpay order details
   */
  async initializePayment(userId, orderId, paymentData) {
    const { payment_method } = paymentData;

    // Get order details
    const order = await FoodOrder.findOne({
      where: { order_id: orderId, user_id: userId }
    });

    if (!order) {
      throw new Error('Order not found');
    }

    if (order.payment_status === 'paid') {
      throw new Error('Order already paid');
    }

    // Handle different payment methods
    if (payment_method === 'wallet') {
      return await this.processWalletPayment(userId, order);
    } else if (payment_method === 'cod') {
      return await this.processCODPayment(order);
    } else {
      // Razorpay payment (card, upi, netbanking)
      return await this.createRazorpayOrder(order, payment_method);
    }
  }

  /**
   * Create Razorpay order
   * @param {object} order - Food order object
   * @param {string} paymentMethod - Payment method type
   * @returns {object} Razorpay order details
   */
  async createRazorpayOrder(order, paymentMethod) {
    // In production, use actual Razorpay SDK
    // const Razorpay = require('razorpay');
    // const razorpay = new Razorpay({
    //   key_id: process.env.RAZORPAY_KEY_ID,
    //   key_secret: process.env.RAZORPAY_KEY_SECRET
    // });

    const amountInPaise = Math.round(parseFloat(order.total_amount) * 100);

    // For now, create a mock Razorpay order
    // In production, this would be: const razorpayOrder = await razorpay.orders.create({...})
    const razorpayOrder = {
      id: `order_${crypto.randomBytes(12).toString('hex')}`,
      entity: 'order',
      amount: amountInPaise,
      amount_paid: 0,
      amount_due: amountInPaise,
      currency: 'INR',
      receipt: order.order_id,
      status: 'created',
      attempts: 0,
      created_at: Math.floor(Date.now() / 1000)
    };

    // Create payment record
    const payment = await Payment.create({
      user_id: order.user_id,
      reference_type: 'food_order',
      reference_id: order.order_id,
      payment_method: paymentMethod,
      payment_gateway: 'razorpay',
      payment_gateway_order_id: razorpayOrder.id,
      amount: order.total_amount,
      currency: 'INR',
      payment_status: 'pending'
    });

    return {
      razorpay_order_id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      payment_id: payment.payment_id,
      key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_xxxxxxxx' // Return for frontend
    };
  }

  /**
   * Verify Razorpay payment signature
   * @param {object} paymentData - Payment verification data
   * @returns {object} Verification result
   */
  async verifyPayment(paymentData) {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      payment_id
    } = paymentData;

    // Get payment record
    const payment = await Payment.findByPk(payment_id);
    if (!payment) {
      throw new Error('Payment record not found');
    }

    // Verify signature
    const isValid = this.verifyRazorpaySignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValid) {
      // Update payment as failed
      await payment.update({
        payment_status: 'failed',
        failure_reason: 'Invalid signature'
      });
      throw new Error('Payment verification failed');
    }

    // Update payment as completed
    await payment.update({
      payment_gateway_payment_id: razorpay_payment_id,
      payment_status: 'completed',
      paid_at: new Date()
    });

    // Update order payment status
    const order = await FoodOrder.findByPk(payment.reference_id);
    await order.update({
      payment_status: 'paid',
      payment_method: payment.payment_method,
      order_status: 'confirmed'
    });

    // Emit real-time event for payment confirmation
    SocketService.emitOrderStatusChange(order.order_id, {
      status: 'confirmed',
      message: 'Payment successful! Restaurant will confirm your order soon.',
      payment_status: 'paid'
    });

    // Notify restaurant of new paid order
    SocketService.notifyRestaurant(order.restaurant_id, 'order:paid', {
      order_id: order.order_id,
      message: 'New paid order received'
    });

    return {
      success: true,
      message: 'Payment verified successfully',
      order_id: order.order_id,
      payment_id: payment.payment_id
    };
  }

  /**
   * Verify Razorpay signature
   * @param {string} orderId - Razorpay order ID
   * @param {string} paymentId - Razorpay payment ID
   * @param {string} signature - Razorpay signature
   * @returns {boolean} Verification result
   */
  verifyRazorpaySignature(orderId, paymentId, signature) {
    const secret = process.env.RAZORPAY_KEY_SECRET || 'test_secret';
    const body = `${orderId}|${paymentId}`;

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(body)
      .digest('hex');

    return expectedSignature === signature;
  }

  /**
   * Process wallet payment
   * @param {string} userId - User ID
   * @param {object} order - Food order object
   * @returns {object} Payment result
   */
  async processWalletPayment(userId, order) {
    // Get user wallet
    const wallet = await Wallet.findOne({ where: { user_id: userId } });

    if (!wallet) {
      throw new Error('Wallet not found');
    }

    const orderAmount = parseFloat(order.total_amount);
    const walletBalance = parseFloat(wallet.balance);

    if (walletBalance < orderAmount) {
      throw new Error(`Insufficient wallet balance. Available: ₹${walletBalance}, Required: ₹${orderAmount}`);
    }

    // Create payment record
    const payment = await Payment.create({
      user_id: userId,
      reference_type: 'food_order',
      reference_id: order.order_id,
      payment_method: 'wallet',
      payment_gateway: 'wallet',
      amount: orderAmount,
      currency: 'INR',
      payment_status: 'completed',
      paid_at: new Date()
    });

    // Deduct from wallet
    const newBalance = walletBalance - orderAmount;
    await wallet.update({ balance: newBalance });

    // Create wallet transaction
    await WalletTransaction.create({
      wallet_id: wallet.wallet_id,
      transaction_type: 'debit',
      amount: orderAmount,
      transaction_status: 'completed',
      reference_type: 'food_order',
      reference_id: order.order_id,
      description: `Payment for food order #${order.order_id.substring(0, 8)}`,
      balance_after: newBalance
    });

    // Update order
    await order.update({
      payment_status: 'paid',
      payment_method: 'wallet',
      order_status: 'confirmed'
    });

    // Emit real-time event for wallet payment
    SocketService.emitOrderStatusChange(order.order_id, {
      status: 'confirmed',
      message: 'Payment successful via wallet! Restaurant will confirm your order soon.',
      payment_status: 'paid'
    });

    // Notify restaurant of new paid order
    SocketService.notifyRestaurant(order.restaurant_id, 'order:paid', {
      order_id: order.order_id,
      payment_method: 'wallet',
      message: 'New paid order received (Wallet payment)'
    });

    return {
      success: true,
      message: 'Payment completed using wallet',
      payment_id: payment.payment_id,
      order_id: order.order_id,
      wallet_balance: newBalance
    };
  }

  /**
   * Process COD payment
   * @param {object} order - Food order object
   * @returns {object} Payment result
   */
  async processCODPayment(order) {
    // Create payment record for COD
    const payment = await Payment.create({
      user_id: order.user_id,
      reference_type: 'food_order',
      reference_id: order.order_id,
      payment_method: 'cod',
      payment_gateway: 'cod',
      amount: order.total_amount,
      currency: 'INR',
      payment_status: 'pending' // Will be marked completed on delivery
    });

    // Update order
    await order.update({
      payment_method: 'cod',
      order_status: 'confirmed'
    });

    return {
      success: true,
      message: 'Order confirmed. Pay on delivery.',
      payment_id: payment.payment_id,
      order_id: order.order_id
    };
  }

  /**
   * Handle payment webhook from Razorpay
   * @param {object} webhookData - Webhook payload
   * @param {string} signature - Webhook signature
   * @returns {object} Processing result
   */
  async handleWebhook(webhookData, signature) {
    // Verify webhook signature
    const isValid = this.verifyWebhookSignature(webhookData, signature);

    if (!isValid) {
      throw new Error('Invalid webhook signature');
    }

    const { event, payload } = webhookData;

    switch (event) {
      case 'payment.captured':
        return await this.handlePaymentCaptured(payload.payment.entity);

      case 'payment.failed':
        return await this.handlePaymentFailed(payload.payment.entity);

      case 'order.paid':
        return await this.handleOrderPaid(payload.order.entity);

      default:
        console.log(`Unhandled webhook event: ${event}`);
        return { success: true, message: 'Event logged' };
    }
  }

  /**
   * Verify webhook signature
   * @param {object} webhookData - Webhook payload
   * @param {string} signature - Webhook signature
   * @returns {boolean} Verification result
   */
  verifyWebhookSignature(webhookData, signature) {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || 'webhook_secret';
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(JSON.stringify(webhookData))
      .digest('hex');

    return expectedSignature === signature;
  }

  /**
   * Handle payment captured event
   * @param {object} paymentEntity - Razorpay payment entity
   */
  async handlePaymentCaptured(paymentEntity) {
    const payment = await Payment.findOne({
      where: { payment_gateway_payment_id: paymentEntity.id }
    });

    if (payment && payment.payment_status !== 'completed') {
      await payment.update({
        payment_status: 'completed',
        paid_at: new Date(paymentEntity.created_at * 1000)
      });

      // Update order
      const order = await FoodOrder.findByPk(payment.reference_id);
      if (order) {
        await order.update({
          payment_status: 'paid',
          order_status: 'confirmed'
        });
      }
    }

    return { success: true };
  }

  /**
   * Handle payment failed event
   * @param {object} paymentEntity - Razorpay payment entity
   */
  async handlePaymentFailed(paymentEntity) {
    const payment = await Payment.findOne({
      where: { payment_gateway_payment_id: paymentEntity.id }
    });

    if (payment) {
      await payment.update({
        payment_status: 'failed',
        failure_reason: paymentEntity.error_description || 'Payment failed'
      });
    }

    return { success: true };
  }

  /**
   * Handle order paid event
   * @param {object} orderEntity - Razorpay order entity
   */
  async handleOrderPaid(orderEntity) {
    const payment = await Payment.findOne({
      where: { payment_gateway_order_id: orderEntity.id }
    });

    if (payment) {
      await payment.update({
        payment_status: 'completed',
        paid_at: new Date()
      });

      const order = await FoodOrder.findByPk(payment.reference_id);
      if (order) {
        await order.update({
          payment_status: 'paid',
          order_status: 'confirmed'
        });
      }
    }

    return { success: true };
  }

  /**
   * Get payment details
   * @param {string} userId - User ID
   * @param {string} paymentId - Payment ID
   * @returns {object} Payment details
   */
  async getPaymentDetails(userId, paymentId) {
    const payment = await Payment.findOne({
      where: { payment_id: paymentId, user_id: userId },
      include: [
        {
          model: FoodOrder,
          as: 'foodOrder',
          attributes: ['order_id', 'order_status', 'total_amount']
        }
      ]
    });

    if (!payment) {
      throw new Error('Payment not found');
    }

    return payment;
  }

  /**
   * Initiate refund
   * @param {string} paymentId - Payment ID
   * @param {number} amount - Refund amount (optional, defaults to full amount)
   * @param {string} reason - Refund reason
   * @returns {object} Refund result
   */
  async initiateRefund(paymentId, amount = null, reason = 'Order cancelled') {
    const payment = await Payment.findByPk(paymentId);

    if (!payment) {
      throw new Error('Payment not found');
    }

    if (payment.payment_status !== 'completed') {
      throw new Error('Cannot refund incomplete payment');
    }

    const refundAmount = amount || parseFloat(payment.amount);

    // Handle wallet refunds
    if (payment.payment_method === 'wallet') {
      return await this.processWalletRefund(payment, refundAmount, reason);
    }

    // Handle Razorpay refunds
    if (payment.payment_gateway === 'razorpay') {
      return await this.processRazorpayRefund(payment, refundAmount, reason);
    }

    // COD doesn't need refund
    if (payment.payment_method === 'cod') {
      await payment.update({
        refund_status: 'completed',
        refund_amount: 0
      });
      return { success: true, message: 'COD order cancelled, no refund needed' };
    }

    throw new Error('Unsupported payment method for refund');
  }

  /**
   * Process wallet refund
   * @param {object} payment - Payment object
   * @param {number} amount - Refund amount
   * @param {string} reason - Refund reason
   */
  async processWalletRefund(payment, amount, reason) {
    const wallet = await Wallet.findOne({ where: { user_id: payment.user_id } });

    if (!wallet) {
      throw new Error('Wallet not found');
    }

    const newBalance = parseFloat(wallet.balance) + amount;
    await wallet.update({ balance: newBalance });

    // Create wallet transaction
    await WalletTransaction.create({
      wallet_id: wallet.wallet_id,
      transaction_type: 'credit',
      amount: amount,
      transaction_status: 'completed',
      reference_type: 'refund',
      reference_id: payment.payment_id,
      description: `Refund: ${reason}`,
      balance_after: newBalance
    });

    // Update payment
    await payment.update({
      refund_status: 'completed',
      refund_amount: amount,
      refunded_at: new Date()
    });

    return {
      success: true,
      message: 'Refund processed to wallet',
      refund_amount: amount,
      wallet_balance: newBalance
    };
  }

  /**
   * Process Razorpay refund
   * @param {object} payment - Payment object
   * @param {number} amount - Refund amount
   * @param {string} reason - Refund reason
   */
  async processRazorpayRefund(payment, amount, reason) {
    // In production, use actual Razorpay SDK
    // const refund = await razorpay.payments.refund(payment.payment_gateway_payment_id, {
    //   amount: Math.round(amount * 100),
    //   notes: { reason }
    // });

    // Mock refund response
    const refund = {
      id: `rfnd_${crypto.randomBytes(12).toString('hex')}`,
      entity: 'refund',
      amount: Math.round(amount * 100),
      currency: 'INR',
      payment_id: payment.payment_gateway_payment_id,
      status: 'processed',
      created_at: Math.floor(Date.now() / 1000)
    };

    // Update payment
    await payment.update({
      refund_status: 'processing',
      refund_amount: amount,
      refund_reference_id: refund.id,
      refunded_at: new Date()
    });

    return {
      success: true,
      message: 'Refund initiated. Amount will be credited in 5-7 business days.',
      refund_amount: amount,
      refund_id: refund.id
    };
  }
}

module.exports = new PaymentService();
