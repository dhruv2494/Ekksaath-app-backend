const express = require('express');
const router = express.Router();
const MenuController = require('../controllers/MenuController');
const { authenticate } = require('../../../middleware/authenticate');

/**
 * Menu Routes
 * All routes for menu item operations
 */

// All menu routes require authentication

/**
 * @route   GET /api/food/menu/items/:item_id
 * @desc    Get menu item details with customizations
 * @access  Private
 * @params  item_id (UUID)
 */
router.get('/menu/items/:item_id', authenticate, MenuController.getMenuItemById);

/**
 * @route   GET /api/food/menu/search
 * @desc    Search menu items across restaurants
 * @access  Private
 * @query   search, latitude, longitude, radius_km, is_vegetarian, min_price, max_price,
 *          min_rating, cuisine_type, has_discount, sort_by, page, limit
 */
router.get('/menu/search', authenticate, MenuController.searchMenuItems);

/**
 * @route   GET /api/food/menu/popular
 * @desc    Get popular menu items (high order count)
 * @access  Private
 * @query   latitude, longitude, radius_km, is_vegetarian, cuisine_type, limit
 */
router.get('/menu/popular', authenticate, MenuController.getPopularItems);

/**
 * @route   GET /api/food/menu/top-rated
 * @desc    Get top-rated menu items (rating >= 4.0)
 * @access  Private
 * @query   latitude, longitude, radius_km, is_vegetarian, cuisine_type, limit
 */
router.get('/menu/top-rated', authenticate, MenuController.getTopRatedItems);

/**
 * @route   GET /api/food/menu/new-items
 * @desc    Get newly added menu items
 * @access  Private
 * @query   latitude, longitude, radius_km, is_vegetarian, cuisine_type, days, limit
 */
router.get('/menu/new-items', authenticate, MenuController.getNewItems);

/**
 * @route   GET /api/food/menu/deals
 * @desc    Get menu items with active deals/discounts
 * @access  Private
 * @query   latitude, longitude, radius_km, is_vegetarian, cuisine_type, min_discount, limit
 */
router.get('/menu/deals', authenticate, MenuController.getItemsWithDeals);

/**
 * @route   GET /api/food/menu/categories/:category_id
 * @desc    Get menu category details
 * @access  Private
 * @params  category_id (UUID)
 */
router.get('/menu/categories/:category_id', authenticate, MenuController.getCategoryById);

/**
 * @route   GET /api/food/menu/categories/:category_id/items
 * @desc    Get all items in a menu category
 * @access  Private
 * @params  category_id (UUID)
 * @query   is_vegetarian, min_price, max_price, sort_by, page, limit
 */
router.get('/menu/categories/:category_id/items', authenticate, MenuController.getItemsByCategory);

/**
 * @route   POST /api/food/menu/check-availability
 * @desc    Bulk check availability of multiple items
 * @access  Private
 * @body    { item_ids: [UUID] } - Array of menu item UUIDs (max 50)
 */
router.post('/menu/check-availability', authenticate, MenuController.bulkCheckAvailability);

/**
 * @route   GET /api/food/menu/items/:item_id/reviews
 * @desc    Get reviews for a specific menu item
 * @access  Private
 * @params  item_id (UUID)
 * @query   page, limit
 */
router.get('/menu/items/:item_id/reviews', authenticate, MenuController.getItemReviews);

module.exports = router;
