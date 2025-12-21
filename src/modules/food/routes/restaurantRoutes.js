const express = require('express');
const router = express.Router();
const RestaurantController = require('../controllers/RestaurantController');
const { authenticate } = require('../../../middleware/authenticate');

/**
 * Restaurant Routes
 * All routes for restaurant operations
 */

// Public routes (no authentication required)

/**
 * @route   GET /api/food/categories
 * @desc    Get all restaurant categories
 * @access  Public
 */
router.get('/categories', RestaurantController.getCategories);

// Protected routes (authentication required)

/**
 * @route   GET /api/food/restaurants/search
 * @desc    Search restaurants by name, cuisine, or category
 * @access  Private
 * @query   search, latitude, longitude, cuisine_type, is_vegetarian, min_rating, sort_by, page, limit
 */
router.get('/restaurants/search', authenticate, RestaurantController.searchRestaurants);

/**
 * @route   GET /api/food/restaurants/nearby
 * @desc    Get nearby restaurants with filters
 * @access  Private
 * @query   latitude, longitude, radius_km, cuisine_type, is_vegetarian, min_rating, sort_by, page, limit
 */
router.get('/restaurants/nearby', authenticate, RestaurantController.getNearbyRestaurants);

/**
 * @route   GET /api/food/restaurants/popular
 * @desc    Get popular restaurants
 * @access  Private
 * @query   latitude, longitude, limit
 */
router.get('/restaurants/popular', authenticate, RestaurantController.getPopularRestaurants);

/**
 * @route   GET /api/food/restaurants/top-rated
 * @desc    Get top-rated restaurants
 * @access  Private
 * @query   latitude, longitude, limit
 */
router.get('/restaurants/top-rated', authenticate, RestaurantController.getTopRatedRestaurants);

/**
 * @route   GET /api/food/restaurants/:restaurant_id
 * @desc    Get restaurant details
 * @access  Private
 * @params  restaurant_id
 */
router.get('/restaurants/:restaurant_id', authenticate, RestaurantController.getRestaurantById);

/**
 * @route   GET /api/food/restaurants/:restaurant_id/menu
 * @desc    Get restaurant menu
 * @access  Private
 * @params  restaurant_id
 * @query   category_id, is_vegetarian, search, sort_by
 */
router.get('/restaurants/:restaurant_id/menu', authenticate, RestaurantController.getRestaurantMenu);

/**
 * @route   POST /api/food/restaurants/:restaurant_id/delivery-availability
 * @desc    Check delivery availability
 * @access  Private
 * @params  restaurant_id
 * @body    latitude, longitude, pincode
 */
router.post('/restaurants/:restaurant_id/delivery-availability', authenticate, RestaurantController.checkDeliveryAvailability);

/**
 * @route   GET /api/food/restaurants/:restaurant_id/reviews
 * @desc    Get restaurant reviews
 * @access  Private
 * @params  restaurant_id
 * @query   page, limit, rating_filter, sort_by
 */
router.get('/restaurants/:restaurant_id/reviews', authenticate, RestaurantController.getRestaurantReviews);

/**
 * @route   GET /api/food/restaurants/:restaurant_id/offers
 * @desc    Get active offers
 * @access  Private
 * @params  restaurant_id
 */
router.get('/restaurants/:restaurant_id/offers', authenticate, RestaurantController.getRestaurantOffers);

/**
 * @route   GET /api/food/restaurants/:restaurant_id/timings
 * @desc    Get operating hours
 * @access  Private
 * @params  restaurant_id
 */
router.get('/restaurants/:restaurant_id/timings', authenticate, RestaurantController.getRestaurantTimings);

module.exports = router;
