const ReviewService = require('../services/ReviewService');

class ReviewController {
  async addReview(req, res) {
    try {
      const userId = req.user.user_id;
      const review = await ReviewService.addReview(userId, req.body);
      return res.status(201).json({ success: true, message: 'Review added', data: review });
    } catch (error) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  async getRestaurantReviews(req, res) {
    try {
      const { restaurant_id } = req.params;
      const result = await ReviewService.getRestaurantReviews(restaurant_id, req.query);
      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async likeReview(req, res) {
    try {
      const userId = req.user.user_id;
      const { review_id } = req.params;
      const result = await ReviewService.likeReview(userId, review_id);
      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async unlikeReview(req, res) {
    try {
      const userId = req.user.user_id;
      const { review_id } = req.params;
      const result = await ReviewService.unlikeReview(userId, review_id);
      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new ReviewController();
