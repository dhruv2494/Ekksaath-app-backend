const express = require('express');
const router = express.Router();
const ReviewController = require('../controllers/ReviewController');
const { authenticate } = require('../../../middleware/authenticate');

router.post('/reviews', authenticate, ReviewController.addReview);
router.get('/restaurants/:restaurant_id/reviews', authenticate, ReviewController.getRestaurantReviews);
router.post('/reviews/:review_id/like', authenticate, ReviewController.likeReview);
router.delete('/reviews/:review_id/like', authenticate, ReviewController.unlikeReview);

module.exports = router;
