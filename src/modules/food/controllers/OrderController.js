const OrderService = require('../services/OrderService');

class OrderController {
  async placeOrder(req, res) {
    try {
      const userId = req.user.user_id;
      const order = await OrderService.placeOrder(userId, req.body);
      return res.status(201).json({ success: true, message: 'Order placed successfully', data: order });
    } catch (error) {
      console.error('Error in placeOrder:', error);
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  async getOrderById(req, res) {
    try {
      const userId = req.user.user_id;
      const { order_id } = req.params;
      const order = await OrderService.getOrderById(userId, order_id);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
      return res.status(200).json({ success: true, data: order });
    } catch (error) {
      console.error('Error in getOrderById:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getUserOrders(req, res) {
    try {
      const userId = req.user.user_id;
      const result = await OrderService.getUserOrders(userId, req.query);
      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      console.error('Error in getUserOrders:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async cancelOrder(req, res) {
    try {
      const userId = req.user.user_id;
      const { order_id } = req.params;
      const { reason } = req.body;
      const order = await OrderService.cancelOrder(userId, order_id, reason);
      return res.status(200).json({ success: true, message: 'Order cancelled', data: order });
    } catch (error) {
      console.error('Error in cancelOrder:', error);
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  async trackOrder(req, res) {
    try {
      const userId = req.user.user_id;
      const { order_id } = req.params;
      const tracking = await OrderService.trackOrder(userId, order_id);
      return res.status(200).json({ success: true, data: tracking });
    } catch (error) {
      console.error('Error in trackOrder:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async reorder(req, res) {
    try {
      const userId = req.user.user_id;
      const { order_id } = req.params;
      const cart = await OrderService.reorder(userId, order_id);
      return res.status(200).json({ success: true, message: 'Items added to cart', data: cart });
    } catch (error) {
      console.error('Error in reorder:', error);
      return res.status(400).json({ success: false, message: error.message });
    }
  }
}

module.exports = new OrderController();
