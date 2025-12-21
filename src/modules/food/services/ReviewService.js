const db = require('../../../models');
const { RestaurantReview, ReviewImage, ReviewLike, Restaurant, User, FoodOrder } = db;

class ReviewService {
  async addReview(userId, reviewData) {
    const { order_id, restaurant_id, rating, review_text, images } = reviewData;

    // Verify order belongs to user and is delivered
    const order = await FoodOrder.findOne({
      where: { order_id, user_id: userId, order_status: 'delivered' }
    });

    if (!order) throw new Error('Invalid order or order not delivered');

    // Check if review already exists
    const existing = await RestaurantReview.findOne({ where: { order_id, user_id: userId } });
    if (existing) throw new Error('Review already submitted for this order');

    const review = await RestaurantReview.create({
      user_id: userId,
      restaurant_id: restaurant_id,
      order_id: order_id,
      rating: rating,
      review_text: review_text
    });

    // Add images if provided
    if (images && images.length > 0) {
      for (const imageUrl of images) {
        await ReviewImage.create({ review_id: review.review_id, image_url: imageUrl });
      }
    }

    // Update restaurant rating
    await this.updateRestaurantRating(restaurant_id);

    return await this.getReviewById(review.review_id);
  }

  async getReviewById(reviewId) {
    return await RestaurantReview.findByPk(reviewId, {
      include: [
        { model: User, as: 'user', attributes: ['user_id', 'full_name'] },
        { model: ReviewImage, as: 'images', attributes: ['image_id', 'image_url'] }
      ]
    });
  }

  async getRestaurantReviews(restaurantId, filters = {}) {
    const { rating_filter, page = 1, limit = 10 } = filters;
    const offset = (page - 1) * limit;

    const whereConditions = { restaurant_id: restaurantId };
    if (rating_filter) whereConditions.rating = rating_filter;

    const { count, rows } = await RestaurantReview.findAndCountAll({
      where: whereConditions,
      include: [
        { model: User, as: 'user', attributes: ['user_id', 'full_name'] },
        { model: ReviewImage, as: 'images', attributes: ['image_id', 'image_url'] }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    return {
      reviews: rows,
      pagination: {
        current_page: parseInt(page),
        total_pages: Math.ceil(count / limit),
        total_count: count,
        limit: parseInt(limit)
      }
    };
  }

  async likeReview(userId, reviewId) {
    const [like, created] = await ReviewLike.findOrCreate({
      where: { review_id: reviewId, user_id: userId }
    });

    return { liked: created, message: created ? 'Review liked' : 'Already liked' };
  }

  async unlikeReview(userId, reviewId) {
    const deleted = await ReviewLike.destroy({
      where: { review_id: reviewId, user_id: userId }
    });

    return { unliked: deleted > 0 };
  }

  async updateRestaurantRating(restaurantId) {
    const result = await RestaurantReview.findOne({
      where: { restaurant_id: restaurantId },
      attributes: [
        [db.sequelize.fn('AVG', db.sequelize.col('rating')), 'avg_rating'],
        [db.sequelize.fn('COUNT', db.sequelize.col('review_id')), 'total_ratings']
      ],
      raw: true
    });

    await Restaurant.update(
      {
        average_rating: parseFloat(result.avg_rating || 0).toFixed(2),
        total_ratings: parseInt(result.total_ratings || 0)
      },
      { where: { restaurant_id: restaurantId } }
    );
  }
}

module.exports = new ReviewService();
