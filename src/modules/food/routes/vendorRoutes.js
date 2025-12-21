const express = require('express');
const router = express.Router();
const VendorController = require('../controllers/VendorController');
const { authenticate } = require('../../../middleware/authenticate');
const vendorMiddleware = require('../../../middleware/vendor');

// Apply authentication and vendor check to all vendor routes
router.use(authenticate);
router.use(vendorMiddleware);

// Dashboard
router.get('/dashboard', VendorController.getDashboard);

// Restaurant Profile Management
router.get('/profile', VendorController.getProfile);
router.put('/profile', VendorController.updateProfile);
router.patch('/status', VendorController.toggleStatus);

// Menu Management
router.get('/menu', VendorController.getMenu);
router.post('/menu/items', VendorController.addMenuItem);
router.put('/menu/items/:itemId', VendorController.updateMenuItem);
router.delete('/menu/items/:itemId', VendorController.deleteMenuItem);
router.patch('/menu/items/:itemId/availability', VendorController.toggleItemAvailability);

// Order Management
router.get('/orders', VendorController.getOrders);
router.get('/orders/:orderId', VendorController.getOrderDetails);
router.patch('/orders/:orderId/status', VendorController.updateOrderStatus);
router.post('/orders/:orderId/accept', VendorController.acceptOrder);
router.post('/orders/:orderId/reject', VendorController.rejectOrder);

// Analytics
router.get('/analytics', VendorController.getAnalytics);

module.exports = router;
