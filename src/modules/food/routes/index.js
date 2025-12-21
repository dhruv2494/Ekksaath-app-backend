const express = require('express');
const router = express.Router();

// Import route modules
const restaurantRoutes = require('./restaurantRoutes');
const menuRoutes = require('./menuRoutes');
const cartRoutes = require('./cartRoutes');
const orderRoutes = require('./orderRoutes');
const couponRoutes = require('./couponRoutes');
const reviewRoutes = require('./reviewRoutes');
const utilityRoutes = require('./utilityRoutes');
const paymentRoutes = require('./paymentRoutes');
const vendorRoutes = require('./vendorRoutes');

/**
 * Food Module Routes Index
 * Combines all food-related route modules
 */

// Mount route modules
router.use('/', restaurantRoutes);
router.use('/', menuRoutes);
router.use('/', cartRoutes);
router.use('/', orderRoutes);
router.use('/', couponRoutes);
router.use('/', reviewRoutes);
router.use('/', utilityRoutes);
router.use('/', paymentRoutes);

// Vendor/Restaurant Owner routes
router.use('/vendor', vendorRoutes);

module.exports = router;
