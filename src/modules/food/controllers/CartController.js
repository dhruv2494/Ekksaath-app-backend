const CartService = require('../services/CartService');

/**
 * CartController
 * HTTP request handlers for cart operations
 */
class CartController {

  /**
   * Get user's cart
   * GET /api/food/cart
   */
  async getCart(req, res) {
    try {
      const userId = req.user.user_id;

      const cart = await CartService.getCart(userId);

      return res.status(200).json({
        success: true,
        data: cart
      });

    } catch (error) {
      console.error('Error in getCart:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch cart',
        error: error.message
      });
    }
  }

  /**
   * Add item to cart
   * POST /api/food/cart/items
   */
  async addToCart(req, res) {
    try {
      const userId = req.user.user_id;
      const { item_id, quantity, customizations, special_instructions } = req.body;

      // Validation
      if (!item_id) {
        return res.status(400).json({
          success: false,
          message: 'item_id is required'
        });
      }

      if (!quantity || quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Valid quantity is required'
        });
      }

      const itemData = {
        item_id,
        quantity: parseInt(quantity),
        customizations: customizations || [],
        special_instructions: special_instructions || null
      };

      const cart = await CartService.addToCart(userId, itemData);

      return res.status(200).json({
        success: true,
        message: 'Item added to cart',
        data: cart
      });

    } catch (error) {
      console.error('Error in addToCart:', error);

      // Handle specific business logic errors
      if (error.message.includes('not found') ||
          error.message.includes('unavailable') ||
          error.message.includes('closed') ||
          error.message.includes('different restaurants')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Failed to add item to cart',
        error: error.message
      });
    }
  }

  /**
   * Update cart item quantity
   * PUT /api/food/cart/items/:cart_item_id
   */
  async updateCartItem(req, res) {
    try {
      const userId = req.user.user_id;
      const { cart_item_id } = req.params;
      const { quantity } = req.body;

      if (!cart_item_id) {
        return res.status(400).json({
          success: false,
          message: 'cart_item_id is required'
        });
      }

      if (quantity === undefined || quantity < 0) {
        return res.status(400).json({
          success: false,
          message: 'Valid quantity is required'
        });
      }

      const cart = await CartService.updateCartItem(userId, cart_item_id, parseInt(quantity));

      return res.status(200).json({
        success: true,
        message: quantity === 0 ? 'Item removed from cart' : 'Cart item updated',
        data: cart
      });

    } catch (error) {
      console.error('Error in updateCartItem:', error);

      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Failed to update cart item',
        error: error.message
      });
    }
  }

  /**
   * Remove item from cart
   * DELETE /api/food/cart/items/:cart_item_id
   */
  async removeFromCart(req, res) {
    try {
      const userId = req.user.user_id;
      const { cart_item_id } = req.params;

      if (!cart_item_id) {
        return res.status(400).json({
          success: false,
          message: 'cart_item_id is required'
        });
      }

      const cart = await CartService.removeFromCart(userId, cart_item_id);

      return res.status(200).json({
        success: true,
        message: 'Item removed from cart',
        data: cart
      });

    } catch (error) {
      console.error('Error in removeFromCart:', error);

      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Failed to remove item from cart',
        error: error.message
      });
    }
  }

  /**
   * Clear entire cart
   * DELETE /api/food/cart
   */
  async clearCart(req, res) {
    try {
      const userId = req.user.user_id;

      const cart = await CartService.clearCart(userId);

      return res.status(200).json({
        success: true,
        message: 'Cart cleared',
        data: cart
      });

    } catch (error) {
      console.error('Error in clearCart:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to clear cart',
        error: error.message
      });
    }
  }

  /**
   * Apply coupon to cart
   * POST /api/food/cart/coupon
   */
  async applyCoupon(req, res) {
    try {
      const userId = req.user.user_id;
      const { coupon_code } = req.body;

      if (!coupon_code) {
        return res.status(400).json({
          success: false,
          message: 'coupon_code is required'
        });
      }

      const cart = await CartService.applyCoupon(userId, coupon_code.toUpperCase());

      return res.status(200).json({
        success: true,
        message: 'Coupon applied successfully',
        data: cart
      });

    } catch (error) {
      console.error('Error in applyCoupon:', error);

      if (error.message.includes('Invalid') ||
          error.message.includes('expired') ||
          error.message.includes('already used') ||
          error.message.includes('usage limit') ||
          error.message.includes('Minimum order') ||
          error.message.includes('empty')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Failed to apply coupon',
        error: error.message
      });
    }
  }

  /**
   * Remove coupon from cart
   * DELETE /api/food/cart/coupon
   */
  async removeCoupon(req, res) {
    try {
      const userId = req.user.user_id;

      const cart = await CartService.removeCoupon(userId);

      return res.status(200).json({
        success: true,
        message: 'Coupon removed',
        data: cart
      });

    } catch (error) {
      console.error('Error in removeCoupon:', error);

      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Failed to remove coupon',
        error: error.message
      });
    }
  }

  /**
   * Validate cart before checkout
   * GET /api/food/cart/validate
   */
  async validateCart(req, res) {
    try {
      const userId = req.user.user_id;

      const validation = await CartService.validateCart(userId);

      return res.status(200).json({
        success: true,
        data: validation
      });

    } catch (error) {
      console.error('Error in validateCart:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to validate cart',
        error: error.message
      });
    }
  }
}

module.exports = new CartController();
