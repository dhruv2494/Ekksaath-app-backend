const db = require('../models');
const { Restaurant } = db;
const { errorResponse } = require('../utils/response');

/**
 * Vendor Middleware
 * Verifies that the authenticated user is a restaurant owner/vendor
 */
const vendorMiddleware = async (req, res, next) => {
  try {
    if (!req.user || !req.user.user_id) {
      return errorResponse(res, 'Authentication required', 401);
    }

    // Check if user has a restaurant
    const restaurant = await Restaurant.findOne({
      where: { owner_id: req.user.user_id }
    });

    if (!restaurant) {
      return errorResponse(res, 'Access denied. No restaurant associated with this account.', 403);
    }

    // Attach restaurant to request for easy access
    req.restaurant = restaurant;
    req.restaurantId = restaurant.restaurant_id;

    next();
  } catch (error) {
    console.error('Vendor middleware error:', error);
    return errorResponse(res, 'Vendor verification failed', 500);
  }
};

module.exports = vendorMiddleware;
