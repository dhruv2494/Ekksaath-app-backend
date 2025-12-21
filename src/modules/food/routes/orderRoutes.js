const express = require('express');
const router = express.Router();
const OrderController = require('../controllers/OrderController');
const { authenticate } = require('../../../middleware/authenticate');

/**
 * Order Routes - All require authentication
 */

router.post('/orders', authenticate, OrderController.placeOrder);
router.get('/orders', authenticate, OrderController.getUserOrders);
router.get('/orders/:order_id', authenticate, OrderController.getOrderById);
router.post('/orders/:order_id/cancel', authenticate, OrderController.cancelOrder);
router.get('/orders/:order_id/track', authenticate, OrderController.trackOrder);
router.post('/orders/:order_id/reorder', authenticate, OrderController.reorder);

module.exports = router;
