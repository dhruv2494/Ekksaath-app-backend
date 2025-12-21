const express = require('express');
const router = express.Router();

// Import Food Module routes
const foodModuleRoutes = require('../modules/food/routes');

/**
 * Food Module Routes
 * Restaurant food delivery service
 */

// Health check
router.get('/health', (req, res) => {
  res.json({
    module: 'food',
    status: 'OK',
    message: 'Food Module APIs are operational',
    endpoints: {
      restaurants: 'GET /api/food/restaurants/nearby',
      categories: 'GET /api/food/categories',
      menu: 'GET /api/food/restaurants/:id/menu'
    }
  });
});

// Mount Food Module routes
router.use('/', foodModuleRoutes);

// TODO: Future implementations
// - Cart APIs (Phase 2)
// - Order APIs (Phase 2)
// - Coupon APIs (Phase 2)
// - Review APIs (Phase 2)
// - Restaurant vendor routes (Phase 5)
// - Delivery partner routes (Phase 5)

module.exports = router;
