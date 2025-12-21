const db = require('../../../models');
const { Op } = require('sequelize');
const CartService = require('./CartService');
const PaymentService = require('./PaymentService');
const SocketService = require('../../../services/SocketService');

const {
  FoodOrder,
  FoodOrderItem,
  Cart,
  CartItem,
  Restaurant,
  MenuItem,
  User,
  CouponUsage,
  DeliveryPartner
} = db;

/**
 * OrderService
 * Business logic for food order operations
 */
class OrderService {

  /**
   * Place new order from cart
   */
  async placeOrder(userId, orderData) {
    const { delivery_address, delivery_latitude, delivery_longitude, payment_method, delivery_instructions } = orderData;

    // Validate cart
    const validation = await CartService.validateCart(userId);
    if (!validation.is_valid) {
      throw new Error(`Cart validation failed: ${validation.errors.join(', ')}`);
    }

    // Get cart
    const cart = await Cart.findOne({
      where: { user_id: userId, is_active: true },
      include: [
        { model: CartItem, as: 'items', include: [{ model: MenuItem, as: 'menuItem' }] },
        { model: Restaurant, as: 'restaurant' }
      ]
    });

    if (!cart || !cart.items || cart.items.length === 0) {
      throw new Error('Cart is empty');
    }

    const subtotal = cart.items.reduce((sum, item) => sum + parseFloat(item.item_total), 0);
    const discountAmount = parseFloat(cart.discount_amount || 0);
    const deliveryFee = 20.00; // Fixed for now
    const taxAmount = ((subtotal - discountAmount + deliveryFee) * 0.05);
    const totalAmount = subtotal - discountAmount + deliveryFee + taxAmount;

    // Prepare order items JSON for historical record
    const orderItemsJson = cart.items.map(item => ({
      item_id: item.item_id,
      item_name: item.menuItem.item_name,
      quantity: item.quantity,
      unit_price: parseFloat(item.item_price || 0),
      customization_total: parseFloat(item.customization_total || 0),
      item_total: parseFloat(item.item_total),
      customizations: item.customizations || [],
      special_instructions: item.special_instructions
    }));

    // Create order
    const order = await FoodOrder.create({
      user_id: userId,
      restaurant_id: cart.restaurant_id,
      order_status: 'pending',
      payment_status: 'pending',
      subtotal: subtotal,
      discount_amount: discountAmount,
      delivery_fee: deliveryFee,
      tax_amount: taxAmount,
      total_amount: totalAmount,
      delivery_address: delivery_address,
      order_items: orderItemsJson
    });

    // Create order items
    for (const cartItem of cart.items) {
      await FoodOrderItem.create({
        order_id: order.order_id,
        item_id: cartItem.item_id,
        item_name: cartItem.menuItem.item_name,
        quantity: cartItem.quantity,
        item_price: cartItem.item_price,
        customization_total: cartItem.customization_total || 0,
        item_total: cartItem.item_total,
        customizations: cartItem.customizations,
        special_instructions: cartItem.special_instructions
      });
    }

    // Record coupon usage
    if (cart.coupon_id) {
      await CouponUsage.create({
        user_id: userId,
        coupon_id: cart.coupon_id,
        order_id: order.order_id,
        discount_amount: discountAmount
      });
    }

    // Clear cart
    await CartItem.destroy({ where: { cart_id: cart.cart_id } });
    await cart.update({ restaurant_id: null, coupon_id: null, discount_amount: 0 });

    // Emit real-time event for new order
    SocketService.notifyRestaurant(cart.restaurant_id, 'order:new', {
      order_id: order.order_id,
      total_amount: totalAmount,
      items_count: cart.items.length
    });

    SocketService.emitOrderStatusChange(order.order_id, {
      status: 'pending',
      message: 'Order placed successfully'
    });

    return await this.getOrderById(userId, order.order_id);
  }

  /**
   * Get order by ID
   */
  async getOrderById(userId, orderId) {
    const order = await FoodOrder.findOne({
      where: { order_id: orderId, user_id: userId },
      include: [
        { model: Restaurant, as: 'restaurant', attributes: ['restaurant_id', 'restaurant_name', 'phone'] },
        { model: FoodOrderItem, as: 'items' },
        { model: DeliveryPartner, as: 'deliveryPartner', attributes: ['partner_id', 'full_name', 'phone'] }
      ]
    });

    if (!order) return null;
    return this.formatOrder(order);
  }

  /**
   * Get user's orders
   */
  async getUserOrders(userId, filters = {}) {
    const { status, page = 1, limit = 10 } = filters;
    const offset = (page - 1) * limit;

    const whereConditions = { user_id: userId };
    if (status) whereConditions.order_status = status;

    const { count, rows } = await FoodOrder.findAndCountAll({
      where: whereConditions,
      include: [
        { model: Restaurant, as: 'restaurant', attributes: ['restaurant_id', 'restaurant_name'] },
        { model: FoodOrderItem, as: 'items' }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    return {
      orders: rows.map(order => this.formatOrder(order)),
      pagination: {
        current_page: parseInt(page),
        total_pages: Math.ceil(count / limit),
        total_count: count,
        limit: parseInt(limit)
      }
    };
  }

  /**
   * Cancel order
   */
  async cancelOrder(userId, orderId, reason) {
    const order = await FoodOrder.findOne({
      where: { order_id: orderId, user_id: userId }
    });

    if (!order) throw new Error('Order not found');

    if (!['pending', 'confirmed'].includes(order.order_status)) {
      throw new Error('Order cannot be cancelled at this stage');
    }

    // Update order status
    await order.update({
      order_status: 'cancelled',
      cancellation_reason: reason
    });

    // Process refund if payment was made
    let refundResult = null;
    if (order.payment_status === 'paid') {
      try {
        // Get payment record
        const { Payment } = db;
        const payment = await Payment.findOne({
          where: {
            reference_type: 'food_order',
            reference_id: orderId,
            payment_status: 'completed'
          }
        });

        if (payment) {
          refundResult = await PaymentService.initiateRefund(
            payment.payment_id,
            null,
            reason || 'Order cancelled by customer'
          );
        }
      } catch (error) {
        console.error('Refund processing error:', error);
        // Don't fail the cancellation if refund fails
      }
    }

    const result = await this.getOrderById(userId, orderId);
    if (refundResult) {
      result.refund = refundResult;
    }

    // Emit real-time event for order cancellation
    SocketService.emitOrderStatusChange(orderId, {
      status: 'cancelled',
      message: `Order cancelled: ${reason || 'No reason provided'}`,
      refund: refundResult
    });

    return result;
  }

  /**
   * Track order
   */
  async trackOrder(userId, orderId) {
    const order = await this.getOrderById(userId, orderId);
    if (!order) throw new Error('Order not found');

    return {
      order_id: order.order_id,
      order_status: order.order_status,
      estimated_delivery_time: order.estimated_delivery_time,
      current_location: order.deliveryPartner ? {
        latitude: order.deliveryPartner.latitude,
        longitude: order.deliveryPartner.longitude
      } : null,
      timeline: this.getOrderTimeline(order)
    };
  }

  /**
   * Update order status (vendor/admin)
   */
  async updateOrderStatus(orderId, status, updateData = {}) {
    const order = await FoodOrder.findByPk(orderId);
    if (!order) throw new Error('Order not found');

    await order.update({ order_status: status, ...updateData });

    // Emit real-time event for status change
    const statusMessages = {
      confirmed: 'Restaurant confirmed your order',
      preparing: 'Restaurant is preparing your order',
      ready: 'Your order is ready for pickup',
      out_for_delivery: 'Your order is out for delivery',
      delivered: 'Your order has been delivered'
    };

    SocketService.emitOrderStatusChange(orderId, {
      status,
      message: statusMessages[status] || `Order status updated to ${status}`,
      ...updateData
    });

    return await FoodOrder.findByPk(orderId, {
      include: [{ model: Restaurant, as: 'restaurant' }, { model: FoodOrderItem, as: 'items' }]
    });
  }

  /**
   * Assign delivery partner
   */
  async assignDeliveryPartner(orderId, partnerId) {
    const order = await FoodOrder.findByPk(orderId);
    if (!order) throw new Error('Order not found');

    await order.update({ delivery_partner_id: partnerId, order_status: 'out_for_delivery' });

    // Emit real-time event for delivery partner assignment
    SocketService.emitOrderStatusChange(orderId, {
      status: 'out_for_delivery',
      message: 'Delivery partner assigned. Your order is on the way!'
    });

    SocketService.notifyDeliveryPartner(partnerId, 'order:assigned', {
      order_id: orderId,
      message: 'New order assigned to you'
    });

    return await this.getOrderById(order.user_id, orderId);
  }

  /**
   * Reorder (copy items to cart)
   */
  async reorder(userId, orderId) {
    const order = await FoodOrder.findOne({
      where: { order_id: orderId, user_id: userId },
      include: [{ model: FoodOrderItem, as: 'items' }]
    });

    if (!order) throw new Error('Order not found');

    // Clear current cart and add items
    await CartService.clearCart(userId);

    for (const item of order.items) {
      try {
        await CartService.addToCart(userId, {
          item_id: item.item_id,
          quantity: item.quantity,
          customizations: item.customizations,
          special_instructions: item.special_instructions
        });
      } catch (error) {
        console.error(`Failed to add item ${item.item_id}:`, error.message);
      }
    }

    return await CartService.getCart(userId);
  }

  /**
   * Format order for response
   */
  formatOrder(order) {
    return {
      order_id: order.order_id,
      user_id: order.user_id,
      restaurant_id: order.restaurant_id,
      restaurant: order.restaurant ? {
        restaurant_id: order.restaurant.restaurant_id,
        restaurant_name: order.restaurant.restaurant_name,
        phone: order.restaurant.phone
      } : null,
      order_status: order.order_status,
      payment_status: order.payment_status,
      subtotal: parseFloat(order.subtotal),
      discount_amount: parseFloat(order.discount_amount || 0),
      delivery_fee: parseFloat(order.delivery_fee || 0),
      tax_amount: parseFloat(order.tax_amount || 0),
      total_amount: parseFloat(order.total_amount),
      delivery_address: order.delivery_address,
      delivery_instructions: order.delivery_instructions,
      estimated_delivery_time: order.estimated_delivery_time,
      items: order.items ? order.items.map(item => ({
        item_id: item.item_id,
        item_name: item.item_name,
        quantity: item.quantity,
        item_price: parseFloat(item.item_price),
        customization_total: parseFloat(item.customization_total || 0),
        item_total: parseFloat(item.item_total),
        customizations: item.customizations
      })) : [],
      delivery_partner: order.deliveryPartner || null,
      created_at: order.created_at,
      updated_at: order.updated_at
    };
  }

  /**
   * Get order timeline
   */
  getOrderTimeline(order) {
    const timeline = [
      { status: 'pending', label: 'Order Placed', completed: true, timestamp: order.created_at }
    ];

    const statuses = ['confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered'];
    statuses.forEach(status => {
      timeline.push({
        status,
        label: this.getStatusLabel(status),
        completed: this.isStatusCompleted(order.order_status, status),
        timestamp: null
      });
    });

    return timeline;
  }

  getStatusLabel(status) {
    const labels = {
      confirmed: 'Order Confirmed',
      preparing: 'Preparing Food',
      ready: 'Ready for Pickup',
      out_for_delivery: 'Out for Delivery',
      delivered: 'Delivered'
    };
    return labels[status] || status;
  }

  isStatusCompleted(currentStatus, checkStatus) {
    const order = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered'];
    return order.indexOf(currentStatus) >= order.indexOf(checkStatus);
  }
}

module.exports = new OrderService();
