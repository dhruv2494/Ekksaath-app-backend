const db = require('../../../models');
const { Op } = require('sequelize');

const {
  Cart,
  CartItem,
  MenuItem,
  Restaurant,
  MenuCategory,
  Coupon,
  CouponUsage
} = db;

/**
 * CartService
 * Business logic for shopping cart operations
 */
class CartService {

  /**
   * Get user's active cart
   * @param {string} userId - User UUID
   * @returns {Object} Cart with items
   */
  async getCart(userId) {
    let cart = await Cart.findOne({
      where: {
        user_id: userId,
        is_active: true
      },
      include: [
        {
          model: CartItem,
          as: 'items',
          include: [
            {
              model: MenuItem,
              as: 'menuItem',
              include: [
                {
                  model: Restaurant,
                  as: 'restaurant',
                  attributes: ['restaurant_id', 'restaurant_name', 'is_open', 'is_active', 'min_order_amount']
                },
                {
                  model: MenuCategory,
                  as: 'category',
                  attributes: ['category_id', 'category_name']
                }
              ]
            }
          ]
        },
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_id', 'restaurant_name', 'is_open', 'is_active', 'min_order_amount', 'delivery_radius_km']
        }
      ]
    });

    if (!cart) {
      return {
        cart_id: null,
        user_id: userId,
        restaurant_id: null,
        items: [],
        item_count: 0,
        subtotal: 0,
        discount_amount: 0,
        total_amount: 0,
        applied_coupon: null
      };
    }

    return this.formatCart(cart);
  }

  /**
   * Add item to cart
   * @param {string} userId - User UUID
   * @param {Object} itemData - Item details
   * @returns {Object} Updated cart
   */
  async addToCart(userId, itemData) {
    const { item_id, quantity, customizations, special_instructions } = itemData;

    // Validate menu item exists and is available
    const menuItem = await MenuItem.findOne({
      where: { item_id, is_available: true, deleted_at: null },
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_id', 'restaurant_name', 'is_open', 'is_active']
        }
      ]
    });

    if (!menuItem) {
      throw new Error('Menu item not found or unavailable');
    }

    if (!menuItem.restaurant || !menuItem.restaurant.is_active || !menuItem.restaurant.is_open) {
      throw new Error('Restaurant is currently closed or inactive');
    }

    const restaurantId = menuItem.restaurant_id;

    // Get or create cart
    let cart = await Cart.findOne({
      where: { user_id: userId, is_active: true }
    });

    if (cart) {
      // Check if cart belongs to same restaurant (null means empty cart, can accept any restaurant)
      if (cart.restaurant_id && cart.restaurant_id !== restaurantId) {
        throw new Error('Cannot add items from different restaurants. Please clear your cart first.');
      }
      // If cart is empty (restaurant_id is null), update it with new restaurant
      if (!cart.restaurant_id) {
        await cart.update({ restaurant_id: restaurantId });
      }
    } else {
      // Create new cart
      cart = await Cart.create({
        user_id: userId,
        restaurant_id: restaurantId,
        is_active: true
      });
    }

    // Calculate item price with customizations
    const itemPrice = parseFloat(menuItem.final_price || menuItem.price);
    let customizationTotal = 0;

    if (customizations && customizations.length > 0) {
      // Here you would validate and calculate customization prices
      // For now, we'll use the provided customizations as-is
      customizations.forEach(custom => {
        if (custom.price_adjustment) {
          customizationTotal += parseFloat(custom.price_adjustment);
        }
      });
    }

    // Check if item already exists in cart
    const existingCartItem = await CartItem.findOne({
      where: {
        cart_id: cart.cart_id,
        item_id: item_id
      }
    });

    if (existingCartItem) {
      // Update quantity
      await existingCartItem.update({
        quantity: existingCartItem.quantity + quantity,
        item_price: itemPrice,
        customization_total: customizationTotal,
        customizations: customizations || existingCartItem.customizations,
        special_instructions: special_instructions || existingCartItem.special_instructions
      });
    } else {
      // Add new item to cart
      await CartItem.create({
        cart_id: cart.cart_id,
        item_id: item_id,
        quantity: quantity,
        item_price: itemPrice,
        customization_total: customizationTotal,
        customizations: customizations || [],
        special_instructions: special_instructions
      });
    }

    // Update cart totals
    await this.updateCartTotals(cart.cart_id);

    // Return updated cart
    return await this.getCart(userId);
  }

  /**
   * Update cart item quantity
   * @param {string} userId - User UUID
   * @param {string} cartItemId - Cart item UUID
   * @param {number} quantity - New quantity
   * @returns {Object} Updated cart
   */
  async updateCartItem(userId, cartItemId, quantity) {
    // Get user's active cart
    const cart = await Cart.findOne({
      where: { user_id: userId, is_active: true }
    });

    if (!cart) {
      throw new Error('Cart not found');
    }

    // Find cart item
    const cartItem = await CartItem.findOne({
      where: {
        cart_item_id: cartItemId,
        cart_id: cart.cart_id
      }
    });

    if (!cartItem) {
      throw new Error('Cart item not found');
    }

    if (quantity <= 0) {
      // Remove item if quantity is 0 or negative
      await cartItem.destroy();
    } else {
      // Update quantity only (item_total is calculated automatically as VIRTUAL field)
      await cartItem.update({
        quantity: quantity
      });
    }

    // Update cart totals
    await this.updateCartTotals(cart.cart_id);

    // Return updated cart
    return await this.getCart(userId);
  }

  /**
   * Remove item from cart
   * @param {string} userId - User UUID
   * @param {string} cartItemId - Cart item UUID
   * @returns {Object} Updated cart
   */
  async removeFromCart(userId, cartItemId) {
    const cart = await Cart.findOne({
      where: { user_id: userId, is_active: true }
    });

    if (!cart) {
      throw new Error('Cart not found');
    }

    const cartItem = await CartItem.findOne({
      where: {
        cart_item_id: cartItemId,
        cart_id: cart.cart_id
      }
    });

    if (!cartItem) {
      throw new Error('Cart item not found');
    }

    await cartItem.destroy();

    // Update cart totals
    await this.updateCartTotals(cart.cart_id);

    return await this.getCart(userId);
  }

  /**
   * Clear entire cart
   * @param {string} userId - User UUID
   * @returns {Object} Empty cart
   */
  async clearCart(userId) {
    const cart = await Cart.findOne({
      where: { user_id: userId, is_active: true }
    });

    if (cart) {
      // Delete all cart items
      await CartItem.destroy({
        where: { cart_id: cart.cart_id }
      });

      // Reset cart
      await cart.update({
        restaurant_id: null,
        coupon_id: null,
        discount_amount: 0
      });

      // Update totals
      await this.updateCartTotals(cart.cart_id);
    }

    return await this.getCart(userId);
  }

  /**
   * Apply coupon to cart
   * @param {string} userId - User UUID
   * @param {string} couponCode - Coupon code
   * @returns {Object} Updated cart with coupon applied
   */
  async applyCoupon(userId, couponCode) {
    const cart = await Cart.findOne({
      where: { user_id: userId, is_active: true },
      include: [
        {
          model: CartItem,
          as: 'items'
        }
      ]
    });

    if (!cart || !cart.items || cart.items.length === 0) {
      throw new Error('Cart is empty');
    }

    // Find coupon
    const coupon = await Coupon.findOne({
      where: {
        coupon_code: couponCode,
        is_active: true,
        valid_from: { [Op.lte]: new Date() },
        valid_until: { [Op.gte]: new Date() }
      }
    });

    if (!coupon) {
      throw new Error('Invalid or expired coupon code');
    }

    // Check if user has already used this coupon
    const usageCount = await CouponUsage.count({
      where: {
        user_id: userId,
        coupon_id: coupon.coupon_id
      }
    });

    if (coupon.max_uses_per_user && usageCount >= coupon.max_uses_per_user) {
      throw new Error('You have already used this coupon the maximum number of times');
    }

    // Check total uses
    if (coupon.max_total_uses) {
      const totalUses = await CouponUsage.count({
        where: { coupon_id: coupon.coupon_id }
      });
      if (totalUses >= coupon.max_total_uses) {
        throw new Error('This coupon has reached its usage limit');
      }
    }

    // Calculate subtotal
    const subtotal = cart.items.reduce((sum, item) => sum + parseFloat(item.item_total), 0);

    // Check minimum order amount
    if (coupon.min_order_amount && subtotal < parseFloat(coupon.min_order_amount)) {
      throw new Error(`Minimum order amount of ₹${coupon.min_order_amount} required for this coupon`);
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discount_type === 'percentage') {
      discountAmount = (subtotal * parseFloat(coupon.discount_value)) / 100;
      if (coupon.max_discount_amount) {
        discountAmount = Math.min(discountAmount, parseFloat(coupon.max_discount_amount));
      }
    } else if (coupon.discount_type === 'fixed') {
      discountAmount = parseFloat(coupon.discount_value);
    }

    // Apply coupon to cart
    await cart.update({
      coupon_id: coupon.coupon_id,
      discount_amount: discountAmount
    });

    return await this.getCart(userId);
  }

  /**
   * Remove coupon from cart
   * @param {string} userId - User UUID
   * @returns {Object} Updated cart without coupon
   */
  async removeCoupon(userId) {
    const cart = await Cart.findOne({
      where: { user_id: userId, is_active: true }
    });

    if (!cart) {
      throw new Error('Cart not found');
    }

    await cart.update({
      coupon_id: null,
      discount_amount: 0
    });

    return await this.getCart(userId);
  }

  /**
   * Validate cart before checkout
   * @param {string} userId - User UUID
   * @returns {Object} Validation result
   */
  async validateCart(userId) {
    const cart = await Cart.findOne({
      where: { user_id: userId, is_active: true },
      include: [
        {
          model: CartItem,
          as: 'items',
          include: [
            {
              model: MenuItem,
              as: 'menuItem',
              attributes: ['item_id', 'item_name', 'is_available', 'price', 'deleted_at']
            }
          ]
        },
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_id', 'restaurant_name', 'is_open', 'is_active', 'min_order_amount']
        }
      ]
    });

    const errors = [];
    const warnings = [];

    if (!cart || !cart.items || cart.items.length === 0) {
      errors.push('Cart is empty');
      return {
        is_valid: false,
        errors,
        warnings
      };
    }

    // Check restaurant status
    if (!cart.restaurant || !cart.restaurant.is_active) {
      errors.push('Restaurant is no longer active');
    }

    if (!cart.restaurant || !cart.restaurant.is_open) {
      errors.push('Restaurant is currently closed');
    }

    // Check each item
    for (const cartItem of cart.items) {
      if (!cartItem.menuItem) {
        errors.push(`Item removed from menu`);
        continue;
      }

      if (cartItem.menuItem.deleted_at) {
        errors.push(`${cartItem.menuItem.item_name} is no longer available`);
      }

      if (!cartItem.menuItem.is_available) {
        errors.push(`${cartItem.menuItem.item_name} is currently unavailable`);
      }

      // Check if price changed
      const currentPrice = parseFloat(cartItem.menuItem.price);
      const cartPrice = parseFloat(cartItem.unit_price);
      if (Math.abs(currentPrice - cartPrice) > 0.01) {
        warnings.push(`Price changed for ${cartItem.menuItem.item_name}`);
      }
    }

    // Check minimum order amount
    const subtotal = cart.items.reduce((sum, item) => sum + parseFloat(item.item_total), 0);
    if (cart.restaurant && cart.restaurant.min_order_amount) {
      if (subtotal < parseFloat(cart.restaurant.min_order_amount)) {
        errors.push(`Minimum order amount is ₹${cart.restaurant.min_order_amount}`);
      }
    }

    return {
      is_valid: errors.length === 0,
      errors,
      warnings,
      cart_summary: {
        item_count: cart.items.length,
        subtotal: subtotal,
        discount_amount: parseFloat(cart.discount_amount || 0),
        total_amount: subtotal - parseFloat(cart.discount_amount || 0)
      }
    };
  }

  /**
   * Update cart totals
   * @param {string} cartId - Cart UUID
   */
  async updateCartTotals(cartId) {
    const cart = await Cart.findByPk(cartId, {
      include: [
        {
          model: CartItem,
          as: 'items'
        }
      ]
    });

    if (!cart) {
      return;
    }

    // If no items, reset cart
    if (!cart.items || cart.items.length === 0) {
      await cart.update({
        restaurant_id: null,
        coupon_id: null,
        discount_amount: 0
      });
      return;
    }

    // Calculate subtotal
    const subtotal = cart.items.reduce((sum, item) => sum + parseFloat(item.item_total), 0);

    // Recalculate discount if coupon applied
    if (cart.coupon_id) {
      const coupon = await Coupon.findByPk(cart.coupon_id);
      if (coupon && coupon.is_active) {
        let discountAmount = 0;
        if (coupon.discount_type === 'percentage') {
          discountAmount = (subtotal * parseFloat(coupon.discount_value)) / 100;
          if (coupon.max_discount_amount) {
            discountAmount = Math.min(discountAmount, parseFloat(coupon.max_discount_amount));
          }
        } else if (coupon.discount_type === 'fixed') {
          discountAmount = parseFloat(coupon.discount_value);
        }
        await cart.update({ discount_amount: discountAmount });
      } else {
        // Coupon no longer valid, remove it
        await cart.update({
          coupon_id: null,
          discount_amount: 0
        });
      }
    }
  }

  /**
   * Format cart for response
   * @param {Object} cart - Sequelize cart instance
   * @returns {Object} Formatted cart
   */
  formatCart(cart) {
    const items = cart.items || [];
    const subtotal = items.reduce((sum, item) => sum + parseFloat(item.item_total), 0);
    const discountAmount = parseFloat(cart.discount_amount || 0);
    const totalAmount = subtotal - discountAmount;

    return {
      cart_id: cart.cart_id,
      user_id: cart.user_id,
      restaurant_id: cart.restaurant_id,
      restaurant: cart.restaurant ? {
        restaurant_id: cart.restaurant.restaurant_id,
        restaurant_name: cart.restaurant.restaurant_name,
        is_open: cart.restaurant.is_open,
        is_active: cart.restaurant.is_active,
        min_order_amount: parseFloat(cart.restaurant.min_order_amount || 0)
      } : null,
      items: items.map(item => ({
        cart_item_id: item.cart_item_id,
        item_id: item.item_id,
        item_name: item.menuItem ? item.menuItem.item_name : 'Unknown Item',
        quantity: item.quantity,
        item_price: parseFloat(item.item_price || 0),
        customization_total: parseFloat(item.customization_total || 0),
        item_total: parseFloat(item.item_total),
        customizations: item.customizations || [],
        special_instructions: item.special_instructions,
        menu_item: item.menuItem ? {
          item_id: item.menuItem.item_id,
          item_name: item.menuItem.item_name,
          is_available: item.menuItem.is_available,
          item_image_url: item.menuItem.item_image_url,
          is_vegetarian: item.menuItem.is_vegetarian
        } : null
      })),
      item_count: items.length,
      subtotal: parseFloat(subtotal.toFixed(2)),
      discount_amount: parseFloat(discountAmount.toFixed(2)),
      total_amount: parseFloat(totalAmount.toFixed(2)),
      applied_coupon: cart.coupon_code ? cart.coupon_code : null,
      created_at: cart.created_at,
      updated_at: cart.updated_at
    };
  }
}

module.exports = new CartService();
