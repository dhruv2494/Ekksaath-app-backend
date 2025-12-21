const jwt = require('jsonwebtoken');
const db = require('../models');
const { User, FoodOrder, DeliveryPartner, Restaurant } = db;

/**
 * SocketService - Real-time communication service
 * Handles Socket.io events for order tracking, location updates, and notifications
 */
class SocketService {
  constructor() {
    this.io = null;
    this.connectedUsers = new Map(); // userId -> socketId
    this.connectedDeliveryPartners = new Map(); // partnerId -> socketId
    this.connectedRestaurants = new Map(); // restaurantId -> socketId
    this.orderRooms = new Map(); // orderId -> Set of socketIds
  }

  /**
   * Initialize Socket.io server
   * @param {object} server - HTTP server instance
   */
  initialize(server) {
    const { Server } = require('socket.io');

    this.io = new Server(server, {
      cors: {
        origin: process.env.CORS_ORIGIN || '*',
        methods: ['GET', 'POST'],
        credentials: true
      },
      pingTimeout: 60000,
      pingInterval: 25000
    });

    // Authentication middleware
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];

        if (!token) {
          return next(new Error('Authentication error: No token provided'));
        }

        // Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.userId = decoded.user_id;
        socket.userRole = decoded.role || 'customer';

        next();
      } catch (error) {
        console.error('Socket authentication error:', error.message);
        next(new Error('Authentication error: Invalid token'));
      }
    });

    // Connection handler
    this.io.on('connection', (socket) => {
      this.handleConnection(socket);
    });

    console.log('✓ Socket.io server initialized');
  }

  /**
   * Handle new socket connection
   */
  handleConnection(socket) {
    console.log(`Socket connected: ${socket.id} (User: ${socket.userId}, Role: ${socket.userRole})`);

    // Store connection based on user role
    if (socket.userRole === 'customer') {
      this.connectedUsers.set(socket.userId, socket.id);
    } else if (socket.userRole === 'delivery_partner') {
      this.connectedDeliveryPartners.set(socket.userId, socket.id);
    } else if (socket.userRole === 'restaurant' || socket.userRole === 'vendor') {
      this.connectedRestaurants.set(socket.userId, socket.id);
    }

    // Register event handlers
    this.registerEventHandlers(socket);

    // Handle disconnection
    socket.on('disconnect', () => {
      this.handleDisconnection(socket);
    });
  }

  /**
   * Register all event handlers for a socket
   */
  registerEventHandlers(socket) {
    // Order tracking
    socket.on('track:order', (data) => this.handleTrackOrder(socket, data));
    socket.on('order:join', (data) => this.handleJoinOrder(socket, data));
    socket.on('order:leave', (data) => this.handleLeaveOrder(socket, data));

    // Delivery partner location
    socket.on('location:update', (data) => this.handleLocationUpdate(socket, data));
    socket.on('partner:status', (data) => this.handlePartnerStatusUpdate(socket, data));

    // Restaurant events
    socket.on('restaurant:accept_order', (data) => this.handleRestaurantAcceptOrder(socket, data));
    socket.on('restaurant:ready', (data) => this.handleRestaurantReady(socket, data));

    // Chat/messaging (future)
    socket.on('message:send', (data) => this.handleSendMessage(socket, data));
  }

  /**
   * Handle disconnection
   */
  handleDisconnection(socket) {
    console.log(`Socket disconnected: ${socket.id} (User: ${socket.userId})`);

    // Remove from tracking
    this.connectedUsers.delete(socket.userId);
    this.connectedDeliveryPartners.delete(socket.userId);
    this.connectedRestaurants.delete(socket.userId);

    // Remove from all order rooms
    this.orderRooms.forEach((sockets, orderId) => {
      sockets.delete(socket.id);
      if (sockets.size === 0) {
        this.orderRooms.delete(orderId);
      }
    });
  }

  /**
   * Handle order tracking request
   */
  async handleTrackOrder(socket, data) {
    try {
      const { order_id } = data;

      // Verify user has access to this order
      const order = await FoodOrder.findOne({
        where: { order_id },
        include: [
          { model: DeliveryPartner, as: 'delivery_partner' },
          { model: Restaurant, as: 'restaurant' }
        ]
      });

      if (!order) {
        return socket.emit('error', { message: 'Order not found' });
      }

      // Check authorization
      const hasAccess =
        order.user_id === socket.userId ||
        order.restaurant_id === socket.userId ||
        order.delivery_partner_id === socket.userId;

      if (!hasAccess && socket.userRole !== 'admin') {
        return socket.emit('error', { message: 'Unauthorized to track this order' });
      }

      // Join order room
      const roomName = `order:${order_id}`;
      socket.join(roomName);

      // Add to order room tracking
      if (!this.orderRooms.has(order_id)) {
        this.orderRooms.set(order_id, new Set());
      }
      this.orderRooms.get(order_id).add(socket.id);

      // Send current order status
      const trackingData = {
        order_id: order.order_id,
        order_status: order.order_status,
        payment_status: order.payment_status,
        estimated_delivery_time: order.estimated_delivery_time,
        delivery_partner: order.delivery_partner ? {
          partner_id: order.delivery_partner.partner_id,
          name: order.delivery_partner.full_name,
          phone: order.delivery_partner.phone_number,
          vehicle_number: order.delivery_partner.vehicle_number,
          current_latitude: order.delivery_partner.current_latitude,
          current_longitude: order.delivery_partner.current_longitude
        } : null,
        restaurant: {
          restaurant_id: order.restaurant.restaurant_id,
          name: order.restaurant.restaurant_name,
          phone: order.restaurant.phone
        }
      };

      socket.emit('order:status', trackingData);
    } catch (error) {
      console.error('Track order error:', error);
      socket.emit('error', { message: error.message });
    }
  }

  /**
   * Handle joining order room
   */
  handleJoinOrder(socket, data) {
    const { order_id } = data;
    const roomName = `order:${order_id}`;
    socket.join(roomName);

    if (!this.orderRooms.has(order_id)) {
      this.orderRooms.set(order_id, new Set());
    }
    this.orderRooms.get(order_id).add(socket.id);

    console.log(`Socket ${socket.id} joined order room: ${roomName}`);
  }

  /**
   * Handle leaving order room
   */
  handleLeaveOrder(socket, data) {
    const { order_id } = data;
    const roomName = `order:${order_id}`;
    socket.leave(roomName);

    if (this.orderRooms.has(order_id)) {
      this.orderRooms.get(order_id).delete(socket.id);
      if (this.orderRooms.get(order_id).size === 0) {
        this.orderRooms.delete(order_id);
      }
    }

    console.log(`Socket ${socket.id} left order room: ${roomName}`);
  }

  /**
   * Handle delivery partner location update
   */
  async handleLocationUpdate(socket, data) {
    try {
      const { latitude, longitude, order_id } = data;

      if (socket.userRole !== 'delivery_partner') {
        return socket.emit('error', { message: 'Only delivery partners can update location' });
      }

      // Update delivery partner location in database
      await DeliveryPartner.update(
        {
          current_latitude: latitude,
          current_longitude: longitude,
          last_location_update: new Date()
        },
        { where: { partner_id: socket.userId } }
      );

      // Broadcast to order room if tracking an order
      if (order_id) {
        const roomName = `order:${order_id}`;
        this.io.to(roomName).emit('delivery:location', {
          order_id,
          latitude,
          longitude,
          timestamp: new Date()
        });
      }
    } catch (error) {
      console.error('Location update error:', error);
      socket.emit('error', { message: error.message });
    }
  }

  /**
   * Handle delivery partner status update
   */
  async handlePartnerStatusUpdate(socket, data) {
    try {
      const { status, order_id } = data;

      if (socket.userRole !== 'delivery_partner') {
        return socket.emit('error', { message: 'Unauthorized' });
      }

      // Valid statuses: online, offline, busy
      const validStatuses = ['online', 'offline', 'busy'];
      if (!validStatuses.includes(status)) {
        return socket.emit('error', { message: 'Invalid status' });
      }

      // Update partner status
      await DeliveryPartner.update(
        { is_online: status === 'online' },
        { where: { partner_id: socket.userId } }
      );

      socket.emit('partner:status_updated', { status });
    } catch (error) {
      console.error('Partner status update error:', error);
      socket.emit('error', { message: error.message });
    }
  }

  /**
   * Handle restaurant accepting order
   */
  async handleRestaurantAcceptOrder(socket, data) {
    try {
      const { order_id, estimated_preparation_time } = data;

      if (socket.userRole !== 'restaurant' && socket.userRole !== 'vendor') {
        return socket.emit('error', { message: 'Unauthorized' });
      }

      // Update order status
      const order = await FoodOrder.findByPk(order_id);
      if (!order || order.restaurant_id !== socket.userId) {
        return socket.emit('error', { message: 'Order not found or unauthorized' });
      }

      await order.update({
        order_status: 'confirmed',
        estimated_delivery_time: new Date(Date.now() + estimated_preparation_time * 60000)
      });

      // Notify customer
      this.emitOrderStatusChange(order_id, {
        status: 'confirmed',
        message: 'Restaurant accepted your order',
        estimated_delivery_time: order.estimated_delivery_time
      });
    } catch (error) {
      console.error('Accept order error:', error);
      socket.emit('error', { message: error.message });
    }
  }

  /**
   * Handle restaurant marking order as ready
   */
  async handleRestaurantReady(socket, data) {
    try {
      const { order_id } = data;

      const order = await FoodOrder.findByPk(order_id);
      if (!order || order.restaurant_id !== socket.userId) {
        return socket.emit('error', { message: 'Order not found or unauthorized' });
      }

      await order.update({ order_status: 'ready' });

      // Notify delivery partner and customer
      this.emitOrderStatusChange(order_id, {
        status: 'ready',
        message: 'Order is ready for pickup'
      });
    } catch (error) {
      console.error('Mark ready error:', error);
      socket.emit('error', { message: error.message });
    }
  }

  /**
   * Handle sending message (future feature)
   */
  handleSendMessage(socket, data) {
    const { order_id, message, recipient_type } = data;
    const roomName = `order:${order_id}`;

    this.io.to(roomName).emit('message:received', {
      order_id,
      from: socket.userId,
      from_role: socket.userRole,
      message,
      timestamp: new Date()
    });
  }

  // ==================== PUBLIC EMIT METHODS ====================

  /**
   * Emit order status change to all participants
   * Called from OrderService when order status changes
   */
  emitOrderStatusChange(orderId, statusData) {
    const roomName = `order:${orderId}`;

    this.io.to(roomName).emit('order:status_changed', {
      order_id: orderId,
      ...statusData,
      timestamp: new Date()
    });

    console.log(`Emitted status change for order ${orderId}:`, statusData.status);
  }

  /**
   * Notify specific user
   */
  notifyUser(userId, event, data) {
    const socketId = this.connectedUsers.get(userId);
    if (socketId) {
      this.io.to(socketId).emit(event, data);
    }
  }

  /**
   * Notify delivery partner
   */
  notifyDeliveryPartner(partnerId, event, data) {
    const socketId = this.connectedDeliveryPartners.get(partnerId);
    if (socketId) {
      this.io.to(socketId).emit(event, data);
    }
  }

  /**
   * Notify restaurant
   */
  notifyRestaurant(restaurantId, event, data) {
    const socketId = this.connectedRestaurants.get(restaurantId);
    if (socketId) {
      this.io.to(socketId).emit(event, data);
    }
  }

  /**
   * Broadcast to all connected clients
   */
  broadcast(event, data) {
    this.io.emit(event, data);
  }

  /**
   * Notify order participants (customer, restaurant, delivery partner)
   */
  async notifyOrderParticipants(orderId, event, data) {
    try {
      const order = await FoodOrder.findByPk(orderId);
      if (!order) return;

      // Notify customer
      this.notifyUser(order.user_id, event, data);

      // Notify restaurant
      if (order.restaurant_id) {
        this.notifyRestaurant(order.restaurant_id, event, data);
      }

      // Notify delivery partner
      if (order.delivery_partner_id) {
        this.notifyDeliveryPartner(order.delivery_partner_id, event, data);
      }
    } catch (error) {
      console.error('Notify order participants error:', error);
    }
  }

  /**
   * Get connection statistics
   */
  getStats() {
    return {
      connected_users: this.connectedUsers.size,
      connected_delivery_partners: this.connectedDeliveryPartners.size,
      connected_restaurants: this.connectedRestaurants.size,
      active_order_rooms: this.orderRooms.size,
      total_connections: this.io ? this.io.engine.clientsCount : 0
    };
  }

  /**
   * Get Socket.io instance
   */
  getIO() {
    return this.io;
  }
}

// Export singleton instance
module.exports = new SocketService();
