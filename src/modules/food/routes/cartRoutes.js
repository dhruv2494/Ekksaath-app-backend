const express = require('express');
const router = express.Router();
const CartController = require('../controllers/CartController');
const { authenticate } = require('../../../middleware/authenticate');

/**
 * Cart Routes
 * All routes for shopping cart operations
 */

// All cart routes require authentication

/**
 * @route   GET /api/food/cart
 * @desc    Get user's cart
 * @access  Private
 */
router.get('/cart', authenticate, CartController.getCart);

/**
 * @route   POST /api/food/cart/items
 * @desc    Add item to cart
 * @access  Private
 * @body    { item_id, quantity, customizations[], special_instructions }
 */
router.post('/cart/items', authenticate, CartController.addToCart);

/**
 * @route   PUT /api/food/cart/items/:cart_item_id
 * @desc    Update cart item quantity
 * @access  Private
 * @params  cart_item_id (UUID)
 * @body    { quantity }
 */
router.put('/cart/items/:cart_item_id', authenticate, CartController.updateCartItem);

/**
 * @route   DELETE /api/food/cart/items/:cart_item_id
 * @desc    Remove item from cart
 * @access  Private
 * @params  cart_item_id (UUID)
 */
router.delete('/cart/items/:cart_item_id', authenticate, CartController.removeFromCart);

/**
 * @route   DELETE /api/food/cart
 * @desc    Clear entire cart
 * @access  Private
 */
router.delete('/cart', authenticate, CartController.clearCart);

/**
 * @route   POST /api/food/cart/coupon
 * @desc    Apply coupon to cart
 * @access  Private
 * @body    { coupon_code }
 */
router.post('/cart/coupon', authenticate, CartController.applyCoupon);

/**
 * @route   DELETE /api/food/cart/coupon
 * @desc    Remove coupon from cart
 * @access  Private
 */
router.delete('/cart/coupon', authenticate, CartController.removeCoupon);

/**
 * @route   GET /api/food/cart/validate
 * @desc    Validate cart before checkout
 * @access  Private
 */
router.get('/cart/validate', authenticate, CartController.validateCart);

module.exports = router;
