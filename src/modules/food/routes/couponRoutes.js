const express = require('express');
const router = express.Router();
const CouponController = require('../controllers/CouponController');
const { authenticate } = require('../../../middleware/authenticate');

router.get('/coupons', authenticate, CouponController.getAvailableCoupons);
router.post('/coupons/validate', authenticate, CouponController.validateCoupon);
router.get('/coupons/best', authenticate, CouponController.getBestCoupon);

module.exports = router;
