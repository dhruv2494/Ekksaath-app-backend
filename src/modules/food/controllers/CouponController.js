const CouponService = require('../services/CouponService');

class CouponController {
  async getAvailableCoupons(req, res) {
    try {
      const userId = req.user.user_id;
      const coupons = await CouponService.getAvailableCoupons(userId);
      return res.status(200).json({ success: true, data: { coupons } });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async validateCoupon(req, res) {
    try {
      const userId = req.user.user_id;
      const { coupon_code } = req.body;
      const result = await CouponService.validateCoupon(userId, coupon_code);
      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getBestCoupon(req, res) {
    try {
      const userId = req.user.user_id;
      const bestCoupon = await CouponService.getBestCoupon(userId);
      return res.status(200).json({ success: true, data: { coupon: bestCoupon } });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new CouponController();
