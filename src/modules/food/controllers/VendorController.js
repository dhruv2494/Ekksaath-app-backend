const VendorService = require('../services/VendorService');

class VendorController {
  /**
   * Get vendor dashboard overview
   */
  async getDashboard(req, res) {
    try {
      const vendorId = req.user.user_id;
      const dashboard = await VendorService.getDashboardOverview(vendorId);

      res.json({
        success: true,
        data: dashboard,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error getting vendor dashboard:', error);
      res.status(500).json({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
    }
  }

  /**
   * Get restaurant profile
   */
  async getProfile(req, res) {
    try {
      const vendorId = req.user.user_id;
      const profile = await VendorService.getRestaurantProfile(vendorId);

      res.json({
        success: true,
        data: profile,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error getting restaurant profile:', error);
      res.status(500).json({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
    }
  }

  /**
   * Update restaurant profile
   */
  async updateProfile(req, res) {
    try {
      const vendorId = req.user.user_id;
      const updateData = req.body;

      const updatedRestaurant = await VendorService.updateRestaurantProfile(vendorId, updateData);

      res.json({
        success: true,
        message: 'Restaurant profile updated successfully',
        data: updatedRestaurant,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error updating restaurant profile:', error);
      res.status(500).json({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
    }
  }

  /**
   * Toggle restaurant open/close status
   */
  async toggleStatus(req, res) {
    try {
      const vendorId = req.user.user_id;
      const { is_open } = req.body;

      if (typeof is_open !== 'boolean') {
        return res.status(400).json({
          success: false,
          message: 'is_open must be a boolean value',
          timestamp: new Date()
        });
      }

      const updatedRestaurant = await VendorService.toggleRestaurantStatus(vendorId, is_open);

      res.json({
        success: true,
        message: `Restaurant is now ${is_open ? 'open' : 'closed'}`,
        data: updatedRestaurant,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error toggling restaurant status:', error);
      res.status(500).json({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
    }
  }

  /**
   * Get vendor's menu
   */
  async getMenu(req, res) {
    try {
      const vendorId = req.user.user_id;
      const filters = {
        is_available: req.query.is_available,
        is_vegetarian: req.query.is_vegetarian,
        category_id: req.query.category_id
      };

      const menu = await VendorService.getVendorMenu(vendorId, filters);

      res.json({
        success: true,
        data: menu,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error getting vendor menu:', error);
      res.status(500).json({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
    }
  }

  /**
   * Add menu item
   */
  async addMenuItem(req, res) {
    try {
      const vendorId = req.user.user_id;
      const itemData = req.body;

      // Validate required fields
      const requiredFields = ['item_name', 'price', 'category_id'];
      const missingFields = requiredFields.filter(field => !itemData[field]);

      if (missingFields.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Missing required fields: ${missingFields.join(', ')}`,
          timestamp: new Date()
        });
      }

      const menuItem = await VendorService.addMenuItem(vendorId, itemData);

      res.status(201).json({
        success: true,
        message: 'Menu item added successfully',
        data: menuItem,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error adding menu item:', error);
      res.status(500).json({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
    }
  }

  /**
   * Update menu item
   */
  async updateMenuItem(req, res) {
    try {
      const vendorId = req.user.user_id;
      const { itemId } = req.params;
      const updateData = req.body;

      const updatedItem = await VendorService.updateMenuItem(vendorId, itemId, updateData);

      res.json({
        success: true,
        message: 'Menu item updated successfully',
        data: updatedItem,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error updating menu item:', error);
      res.status(500).json({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
    }
  }

  /**
   * Delete menu item
   */
  async deleteMenuItem(req, res) {
    try {
      const vendorId = req.user.user_id;
      const { itemId } = req.params;

      const result = await VendorService.deleteMenuItem(vendorId, itemId);

      res.json({
        success: true,
        message: result.message,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error deleting menu item:', error);
      res.status(500).json({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
    }
  }

  /**
   * Toggle menu item availability
   */
  async toggleItemAvailability(req, res) {
    try {
      const vendorId = req.user.user_id;
      const { itemId } = req.params;
      const { is_available } = req.body;

      if (typeof is_available !== 'boolean') {
        return res.status(400).json({
          success: false,
          message: 'is_available must be a boolean value',
          timestamp: new Date()
        });
      }

      const updatedItem = await VendorService.toggleItemAvailability(vendorId, itemId, is_available);

      res.json({
        success: true,
        message: `Item is now ${is_available ? 'available' : 'unavailable'}`,
        data: updatedItem,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error toggling item availability:', error);
      res.status(500).json({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
    }
  }

  /**
   * Get vendor's orders
   */
  async getOrders(req, res) {
    try {
      const vendorId = req.user.user_id;
      const filters = {
        page: req.query.page,
        limit: req.query.limit,
        status: req.query.status,
        payment_status: req.query.payment_status,
        start_date: req.query.start_date,
        end_date: req.query.end_date
      };

      const result = await VendorService.getVendorOrders(vendorId, filters);

      res.json({
        success: true,
        data: result.orders,
        pagination: result.pagination,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error getting vendor orders:', error);
      res.status(500).json({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
    }
  }

  /**
   * Get order details
   */
  async getOrderDetails(req, res) {
    try {
      const vendorId = req.user.user_id;
      const { orderId } = req.params;

      const order = await VendorService.getOrderDetails(vendorId, orderId);

      res.json({
        success: true,
        data: order,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error getting order details:', error);
      const statusCode = error.message === 'Order not found' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
    }
  }

  /**
   * Update order status
   */
  async updateOrderStatus(req, res) {
    try {
      const vendorId = req.user.user_id;
      const { orderId } = req.params;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'Status is required',
          timestamp: new Date()
        });
      }

      const validStatuses = ['confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
          timestamp: new Date()
        });
      }

      const updatedOrder = await VendorService.updateOrderStatus(vendorId, orderId, status);

      res.json({
        success: true,
        message: 'Order status updated successfully',
        data: updatedOrder,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error updating order status:', error);
      res.status(500).json({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
    }
  }

  /**
   * Accept order
   */
  async acceptOrder(req, res) {
    try {
      const vendorId = req.user.user_id;
      const { orderId } = req.params;
      const { preparation_time } = req.body;

      const updatedOrder = await VendorService.acceptOrder(vendorId, orderId, preparation_time);

      res.json({
        success: true,
        message: 'Order accepted successfully',
        data: updatedOrder,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error accepting order:', error);
      res.status(500).json({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
    }
  }

  /**
   * Reject order
   */
  async rejectOrder(req, res) {
    try {
      const vendorId = req.user.user_id;
      const { orderId } = req.params;
      const { reason } = req.body;

      if (!reason) {
        return res.status(400).json({
          success: false,
          message: 'Rejection reason is required',
          timestamp: new Date()
        });
      }

      const cancelledOrder = await VendorService.rejectOrder(vendorId, orderId, reason);

      res.json({
        success: true,
        message: 'Order rejected successfully',
        data: cancelledOrder,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error rejecting order:', error);
      res.status(500).json({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
    }
  }

  /**
   * Get analytics
   */
  async getAnalytics(req, res) {
    try {
      const vendorId = req.user.user_id;
      const filters = {
        start_date: req.query.start_date,
        end_date: req.query.end_date
      };

      const analytics = await VendorService.getAnalytics(vendorId, filters);

      res.json({
        success: true,
        data: analytics,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error getting analytics:', error);
      res.status(500).json({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
    }
  }
}

module.exports = new VendorController();
