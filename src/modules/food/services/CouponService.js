const db = require('../../../models');
const { Op } = require('sequelize');
const { Coupon, CouponUsage, Cart } = db;

class CouponService {
  async getAvailableCoupons(userId) {
    const coupons = await Coupon.findAll({
      where: {
        is_active: true,
        valid_from: { [Op.lte]: new Date() },
        valid_until: { [Op.gte]: new Date() }
      }
    });

    const result = [];
    for (const coupon of coupons) {
      const usageCount = await CouponUsage.count({ where: { user_id: userId, coupon_id: coupon.coupon_id } });
      const canUse = !coupon.max_uses_per_user || usageCount < coupon.max_uses_per_user;

      result.push({
        coupon_id: coupon.coupon_id,
        coupon_code: coupon.coupon_code,
        description: coupon.description,
        discount_type: coupon.discount_type,
        discount_value: parseFloat(coupon.discount_value),
        min_order_amount: parseFloat(coupon.min_order_amount || 0),
        max_discount_amount: coupon.max_discount_amount ? parseFloat(coupon.max_discount_amount) : null,
        valid_until: coupon.valid_until,
        can_use: canUse,
        times_used: usageCount
      });
    }

    return result;
  }

  async validateCoupon(userId, couponCode) {
    const coupon = await Coupon.findOne({
      where: {
        coupon_code: couponCode,
        is_active: true,
        valid_from: { [Op.lte]: new Date() },
        valid_until: { [Op.gte]: new Date() }
      }
    });

    if (!coupon) {
      return { is_valid: false, message: 'Invalid or expired coupon' };
    }

    const usageCount = await CouponUsage.count({ where: { user_id: userId, coupon_id: coupon.coupon_id } });
    if (coupon.max_uses_per_user && usageCount >= coupon.max_uses_per_user) {
      return { is_valid: false, message: 'Coupon usage limit reached' };
    }

    const cart = await Cart.findOne({ where: { user_id: userId, is_active: true }, include: ['items'] });
    if (cart && cart.items) {
      const subtotal = cart.items.reduce((sum, item) => sum + parseFloat(item.item_total), 0);
      if (coupon.min_order_amount && subtotal < parseFloat(coupon.min_order_amount)) {
        return { is_valid: false, message: `Minimum order ₹${coupon.min_order_amount} required` };
      }
    }

    return { is_valid: true, coupon: this.formatCoupon(coupon) };
  }

  async getBestCoupon(userId) {
    const coupons = await this.getAvailableCoupons(userId);
    const cart = await Cart.findOne({ where: { user_id: userId, is_active: true }, include: ['items'] });

    if (!cart || !cart.items) return null;

    const subtotal = cart.items.reduce((sum, item) => sum + parseFloat(item.item_total), 0);
    let bestCoupon = null;
    let maxDiscount = 0;

    for (const coupon of coupons.filter(c => c.can_use)) {
      if (coupon.min_order_amount > subtotal) continue;

      let discount = 0;
      if (coupon.discount_type === 'percentage') {
        discount = (subtotal * coupon.discount_value) / 100;
        if (coupon.max_discount_amount) discount = Math.min(discount, coupon.max_discount_amount);
      } else if (coupon.discount_type === 'fixed') {
        discount = coupon.discount_value;
      }

      if (discount > maxDiscount) {
        maxDiscount = discount;
        bestCoupon = coupon;
      }
    }

    return bestCoupon ? { ...bestCoupon, estimated_discount: maxDiscount } : null;
  }

  formatCoupon(coupon) {
    return {
      coupon_id: coupon.coupon_id,
      coupon_code: coupon.coupon_code,
      description: coupon.description,
      discount_type: coupon.discount_type,
      discount_value: parseFloat(coupon.discount_value),
      min_order_amount: parseFloat(coupon.min_order_amount || 0),
      max_discount_amount: coupon.max_discount_amount ? parseFloat(coupon.max_discount_amount) : null
    };
  }
}

module.exports = new CouponService();
