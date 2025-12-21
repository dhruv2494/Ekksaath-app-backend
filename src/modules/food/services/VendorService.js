const db = require('../../../models');
const {
  Restaurant, MenuItem, MenuCategory, FoodOrder, FoodOrderItem,
  RestaurantTiming, RestaurantReview, DeliveryZone, Payment
} = db;
const { Op } = require('sequelize');
const SocketService = require('../../../services/SocketService');

class VendorService {
  /**
   * Get vendor dashboard overview
   * @param {string} vendorId - Vendor user ID
   * @returns {object} Dashboard data
   */
  async getDashboardOverview(vendorId) {
    // Get vendor's restaurant
    const restaurant = await Restaurant.findOne({
      where: { owner_id: vendorId }
    });

    if (!restaurant) {
      throw new Error('Restaurant not found for this vendor');
    }

    const restaurantId = restaurant.restaurant_id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get today's orders
    const todayOrders = await FoodOrder.findAll({
      where: {
        restaurant_id: restaurantId,
        created_at: { [Op.gte]: today }
      }
    });

    // Calculate today's revenue
    const todayRevenue = todayOrders
      .filter(order => order.payment_status === 'paid')
      .reduce((sum, order) => sum + parseFloat(order.total_amount), 0);

    // Get pending orders count
    const pendingOrders = await FoodOrder.count({
      where: {
        restaurant_id: restaurantId,
        order_status: 'pending'
      }
    });

    // Get active orders count (confirmed, preparing, ready)
    const activeOrders = await FoodOrder.count({
      where: {
        restaurant_id: restaurantId,
        order_status: ['confirmed', 'preparing', 'ready']
      }
    });

    // Get total menu items
    const totalMenuItems = await MenuItem.count({
      where: { restaurant_id: restaurantId }
    });

    // Get unavailable items count
    const unavailableItems = await MenuItem.count({
      where: {
        restaurant_id: restaurantId,
        is_available: false
      }
    });

    // Get average rating
    const reviews = await RestaurantReview.findAll({
      where: { restaurant_id: restaurantId },
      attributes: ['rating']
    });

    const averageRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    return {
      restaurant: {
        restaurant_id: restaurant.restaurant_id,
        restaurant_name: restaurant.restaurant_name,
        is_open: restaurant.is_open,
        average_rating: averageRating.toFixed(1),
        total_reviews: reviews.length
      },
      today: {
        orders_count: todayOrders.length,
        revenue: todayRevenue.toFixed(2),
        pending_orders: pendingOrders,
        active_orders: activeOrders
      },
      menu: {
        total_items: totalMenuItems,
        unavailable_items: unavailableItems,
        available_items: totalMenuItems - unavailableItems
      }
    };
  }

  /**
   * Get vendor's restaurant profile
   * @param {string} vendorId - Vendor user ID
   * @returns {object} Restaurant profile
   */
  async getRestaurantProfile(vendorId) {
    const restaurant = await Restaurant.findOne({
      where: { owner_id: vendorId },
      include: [
        {
          model: RestaurantTiming,
          as: 'timings'
        },
        {
          model: DeliveryZone,
          as: 'deliveryZones'
        }
      ]
    });

    if (!restaurant) {
      throw new Error('Restaurant not found for this vendor');
    }

    return restaurant;
  }

  /**
   * Update restaurant profile
   * @param {string} vendorId - Vendor user ID
   * @param {object} updateData - Profile update data
   * @returns {object} Updated restaurant
   */
  async updateRestaurantProfile(vendorId, updateData) {
    const restaurant = await Restaurant.findOne({
      where: { owner_id: vendorId }
    });

    if (!restaurant) {
      throw new Error('Restaurant not found for this vendor');
    }

    const allowedFields = [
      'restaurant_name', 'description', 'phone', 'email',
      'minimum_order_amount', 'delivery_time_minutes',
      'restaurant_image_url', 'cuisine_types', 'is_pure_veg'
    ];

    const filteredData = {};
    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        filteredData[field] = updateData[field];
      }
    });

    await restaurant.update(filteredData);
    return restaurant;
  }

  /**
   * Toggle restaurant open/close status
   * @param {string} vendorId - Vendor user ID
   * @param {boolean} isOpen - Open status
   * @returns {object} Updated restaurant
   */
  async toggleRestaurantStatus(vendorId, isOpen) {
    const restaurant = await Restaurant.findOne({
      where: { owner_id: vendorId }
    });

    if (!restaurant) {
      throw new Error('Restaurant not found for this vendor');
    }

    await restaurant.update({ is_open: isOpen });

    // Emit real-time event for restaurant status change
    SocketService.emitRestaurantStatusChange(restaurant.restaurant_id, {
      is_open: isOpen,
      message: isOpen ? 'Restaurant is now open' : 'Restaurant is now closed'
    });

    return restaurant;
  }

  /**
   * Get vendor's menu items with categories
   * @param {string} vendorId - Vendor user ID
   * @param {object} filters - Filter options
   * @returns {object} Menu items grouped by category
   */
  async getVendorMenu(vendorId, filters = {}) {
    const restaurant = await Restaurant.findOne({
      where: { owner_id: vendorId }
    });

    if (!restaurant) {
      throw new Error('Restaurant not found for this vendor');
    }

    const whereClause = { restaurant_id: restaurant.restaurant_id };

    if (filters.is_available !== undefined) {
      whereClause.is_available = filters.is_available;
    }

    if (filters.is_vegetarian !== undefined) {
      whereClause.is_vegetarian = filters.is_vegetarian;
    }

    if (filters.category_id) {
      whereClause.category_id = filters.category_id;
    }

    const menuItems = await MenuItem.findAll({
      where: whereClause,
      include: [
        {
          model: MenuCategory,
          as: 'category',
          attributes: ['category_id', 'category_name']
        }
      ],
      order: [['category_id', 'ASC'], ['item_name', 'ASC']]
    });

    // Group by category
    const groupedMenu = {};
    menuItems.forEach(item => {
      const categoryName = item.category?.category_name || 'Uncategorized';
      if (!groupedMenu[categoryName]) {
        groupedMenu[categoryName] = [];
      }
      groupedMenu[categoryName].push(item);
    });

    return groupedMenu;
  }

  /**
   * Add new menu item
   * @param {string} vendorId - Vendor user ID
   * @param {object} itemData - Menu item data
   * @returns {object} Created menu item
   */
  async addMenuItem(vendorId, itemData) {
    const restaurant = await Restaurant.findOne({
      where: { owner_id: vendorId }
    });

    if (!restaurant) {
      throw new Error('Restaurant not found for this vendor');
    }

    const menuItem = await MenuItem.create({
      restaurant_id: restaurant.restaurant_id,
      ...itemData
    });

    return menuItem;
  }

  /**
   * Update menu item
   * @param {string} vendorId - Vendor user ID
   * @param {string} itemId - Menu item ID
   * @param {object} updateData - Update data
   * @returns {object} Updated menu item
   */
  async updateMenuItem(vendorId, itemId, updateData) {
    const restaurant = await Restaurant.findOne({
      where: { owner_id: vendorId }
    });

    if (!restaurant) {
      throw new Error('Restaurant not found for this vendor');
    }

    const menuItem = await MenuItem.findOne({
      where: {
        item_id: itemId,
        restaurant_id: restaurant.restaurant_id
      }
    });

    if (!menuItem) {
      throw new Error('Menu item not found');
    }

    await menuItem.update(updateData);
    return menuItem;
  }

  /**
   * Delete menu item
   * @param {string} vendorId - Vendor user ID
   * @param {string} itemId - Menu item ID
   * @returns {object} Success message
   */
  async deleteMenuItem(vendorId, itemId) {
    const restaurant = await Restaurant.findOne({
      where: { owner_id: vendorId }
    });

    if (!restaurant) {
      throw new Error('Restaurant not found for this vendor');
    }

    const menuItem = await MenuItem.findOne({
      where: {
        item_id: itemId,
        restaurant_id: restaurant.restaurant_id
      }
    });

    if (!menuItem) {
      throw new Error('Menu item not found');
    }

    await menuItem.destroy();
    return { message: 'Menu item deleted successfully' };
  }

  /**
   * Toggle menu item availability
   * @param {string} vendorId - Vendor user ID
   * @param {string} itemId - Menu item ID
   * @param {boolean} isAvailable - Availability status
   * @returns {object} Updated menu item
   */
  async toggleItemAvailability(vendorId, itemId, isAvailable) {
    const restaurant = await Restaurant.findOne({
      where: { owner_id: vendorId }
    });

    if (!restaurant) {
      throw new Error('Restaurant not found for this vendor');
    }

    const menuItem = await MenuItem.findOne({
      where: {
        item_id: itemId,
        restaurant_id: restaurant.restaurant_id
      }
    });

    if (!menuItem) {
      throw new Error('Menu item not found');
    }

    await menuItem.update({ is_available: isAvailable });
    return menuItem;
  }

  /**
   * Get vendor's orders with filters
   * @param {string} vendorId - Vendor user ID
   * @param {object} filters - Filter options
   * @returns {object} Orders list with pagination
   */
  async getVendorOrders(vendorId, filters = {}) {
    const restaurant = await Restaurant.findOne({
      where: { owner_id: vendorId }
    });

    if (!restaurant) {
      throw new Error('Restaurant not found for this vendor');
    }

    const { page = 1, limit = 20, status, payment_status, start_date, end_date } = filters;
    const offset = (page - 1) * limit;

    const whereClause = { restaurant_id: restaurant.restaurant_id };

    if (status) {
      whereClause.order_status = status;
    }

    if (payment_status) {
      whereClause.payment_status = payment_status;
    }

    if (start_date) {
      whereClause.created_at = { [Op.gte]: new Date(start_date) };
    }

    if (end_date) {
      if (whereClause.created_at) {
        whereClause.created_at[Op.lte] = new Date(end_date);
      } else {
        whereClause.created_at = { [Op.lte]: new Date(end_date) };
      }
    }

    const { count, rows: orders } = await FoodOrder.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: FoodOrderItem,
          as: 'items'
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    return {
      orders,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        total_pages: Math.ceil(count / limit)
      }
    };
  }

  /**
   * Get order details
   * @param {string} vendorId - Vendor user ID
   * @param {string} orderId - Order ID
   * @returns {object} Order details
   */
  async getOrderDetails(vendorId, orderId) {
    const restaurant = await Restaurant.findOne({
      where: { owner_id: vendorId }
    });

    if (!restaurant) {
      throw new Error('Restaurant not found for this vendor');
    }

    const order = await FoodOrder.findOne({
      where: {
        order_id: orderId,
        restaurant_id: restaurant.restaurant_id
      },
      include: [
        {
          model: FoodOrderItem,
          as: 'items'
        }
      ]
    });

    if (!order) {
      throw new Error('Order not found');
    }

    return order;
  }

  /**
   * Update order status
   * @param {string} vendorId - Vendor user ID
   * @param {string} orderId - Order ID
   * @param {string} status - New status
   * @returns {object} Updated order
   */
  async updateOrderStatus(vendorId, orderId, status) {
    const restaurant = await Restaurant.findOne({
      where: { owner_id: vendorId }
    });

    if (!restaurant) {
      throw new Error('Restaurant not found for this vendor');
    }

    const order = await FoodOrder.findOne({
      where: {
        order_id: orderId,
        restaurant_id: restaurant.restaurant_id
      }
    });

    if (!order) {
      throw new Error('Order not found');
    }

    // Validate status transition
    const validTransitions = {
      'pending': ['confirmed', 'cancelled'],
      'confirmed': ['preparing', 'cancelled'],
      'preparing': ['ready', 'cancelled'],
      'ready': ['out_for_delivery'],
      'out_for_delivery': ['delivered']
    };

    if (!validTransitions[order.order_status]?.includes(status)) {
      throw new Error(`Cannot change status from ${order.order_status} to ${status}`);
    }

    await order.update({ order_status: status });

    // Emit real-time event
    SocketService.emitOrderStatusChange(orderId, {
      status,
      message: this.getStatusMessage(status),
      updated_at: new Date()
    });

    return order;
  }

  /**
   * Accept order
   * @param {string} vendorId - Vendor user ID
   * @param {string} orderId - Order ID
   * @param {number} preparationTime - Estimated preparation time in minutes
   * @returns {object} Updated order
   */
  async acceptOrder(vendorId, orderId, preparationTime = null) {
    const restaurant = await Restaurant.findOne({
      where: { owner_id: vendorId }
    });

    if (!restaurant) {
      throw new Error('Restaurant not found for this vendor');
    }

    const order = await FoodOrder.findOne({
      where: {
        order_id: orderId,
        restaurant_id: restaurant.restaurant_id,
        order_status: 'pending'
      }
    });

    if (!order) {
      throw new Error('Order not found or already processed');
    }

    const updateData = { order_status: 'confirmed' };

    if (preparationTime) {
      const estimatedTime = new Date();
      estimatedTime.setMinutes(estimatedTime.getMinutes() + preparationTime);
      updateData.estimated_delivery_time = estimatedTime;
    }

    await order.update(updateData);

    // Emit real-time event
    SocketService.emitOrderStatusChange(orderId, {
      status: 'confirmed',
      message: 'Restaurant has accepted your order',
      estimated_time: updateData.estimated_delivery_time
    });

    return order;
  }

  /**
   * Reject order
   * @param {string} vendorId - Vendor user ID
   * @param {string} orderId - Order ID
   * @param {string} reason - Rejection reason
   * @returns {object} Cancelled order
   */
  async rejectOrder(vendorId, orderId, reason) {
    const restaurant = await Restaurant.findOne({
      where: { owner_id: vendorId }
    });

    if (!restaurant) {
      throw new Error('Restaurant not found for this vendor');
    }

    const order = await FoodOrder.findOne({
      where: {
        order_id: orderId,
        restaurant_id: restaurant.restaurant_id,
        order_status: 'pending'
      }
    });

    if (!order) {
      throw new Error('Order not found or already processed');
    }

    await order.update({
      order_status: 'cancelled',
      cancellation_reason: reason,
      cancelled_by: 'restaurant'
    });

    // Initiate refund if payment was made
    if (order.payment_status === 'paid') {
      const payment = await Payment.findOne({
        where: {
          reference_type: 'food_order',
          reference_id: orderId
        }
      });

      if (payment) {
        const PaymentService = require('./PaymentService');
        await PaymentService.initiateRefund(payment.payment_id, null, `Order rejected by restaurant: ${reason}`);
      }
    }

    // Emit real-time event
    SocketService.emitOrderStatusChange(orderId, {
      status: 'cancelled',
      message: `Order cancelled by restaurant: ${reason}`,
      cancelled_at: new Date()
    });

    return order;
  }

  /**
   * Get vendor analytics
   * @param {string} vendorId - Vendor user ID
   * @param {object} filters - Date filters
   * @returns {object} Analytics data
   */
  async getAnalytics(vendorId, filters = {}) {
    const restaurant = await Restaurant.findOne({
      where: { owner_id: vendorId }
    });

    if (!restaurant) {
      throw new Error('Restaurant not found for this vendor');
    }

    const { start_date, end_date } = filters;
    const whereClause = { restaurant_id: restaurant.restaurant_id };

    if (start_date) {
      whereClause.created_at = { [Op.gte]: new Date(start_date) };
    }

    if (end_date) {
      if (whereClause.created_at) {
        whereClause.created_at[Op.lte] = new Date(end_date);
      } else {
        whereClause.created_at = { [Op.lte]: new Date(end_date) };
      }
    }

    // Get all orders in date range
    const orders = await FoodOrder.findAll({
      where: whereClause,
      include: [
        {
          model: FoodOrderItem,
          as: 'items'
        }
      ]
    });

    // Calculate metrics
    const totalOrders = orders.length;
    const completedOrders = orders.filter(o => o.order_status === 'delivered').length;
    const cancelledOrders = orders.filter(o => o.order_status === 'cancelled').length;

    const totalRevenue = orders
      .filter(o => o.payment_status === 'paid')
      .reduce((sum, o) => sum + parseFloat(o.total_amount), 0);

    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Get popular items
    const itemSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (!itemSales[item.item_name]) {
          itemSales[item.item_name] = {
            item_name: item.item_name,
            quantity_sold: 0,
            revenue: 0
          };
        }
        itemSales[item.item_name].quantity_sold += item.quantity;
        itemSales[item.item_name].revenue += parseFloat(item.item_total);
      });
    });

    const popularItems = Object.values(itemSales)
      .sort((a, b) => b.quantity_sold - a.quantity_sold)
      .slice(0, 10);

    return {
      period: {
        start_date: start_date || 'Beginning',
        end_date: end_date || 'Now'
      },
      summary: {
        total_orders: totalOrders,
        completed_orders: completedOrders,
        cancelled_orders: cancelledOrders,
        cancellation_rate: totalOrders > 0 ? ((cancelledOrders / totalOrders) * 100).toFixed(2) + '%' : '0%',
        total_revenue: totalRevenue.toFixed(2),
        average_order_value: averageOrderValue.toFixed(2)
      },
      popular_items: popularItems
    };
  }

  /**
   * Get status change message
   * @param {string} status - Order status
   * @returns {string} Status message
   */
  getStatusMessage(status) {
    const messages = {
      'confirmed': 'Restaurant has confirmed your order',
      'preparing': 'Your food is being prepared',
      'ready': 'Your order is ready for pickup',
      'out_for_delivery': 'Your order is out for delivery',
      'delivered': 'Order delivered successfully',
      'cancelled': 'Order has been cancelled'
    };
    return messages[status] || 'Order status updated';
  }
}

module.exports = new VendorService();
