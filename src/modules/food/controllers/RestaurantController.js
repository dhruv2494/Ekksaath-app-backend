const RestaurantService = require('../services/RestaurantService');
const { validationResult } = require('express-validator');

/**
 * Restaurant Controller
 * Handles HTTP requests for restaurant operations
 */
class RestaurantController {
  /**
   * GET /api/food/restaurants/nearby
   * Get nearby restaurants with filters
   */
  async getNearbyRestaurants(req, res) {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { latitude, longitude } = req.query;

      // Check required parameters
      if (!latitude || !longitude) {
        return res.status(400).json({
          success: false,
          message: 'Latitude and longitude are required'
        });
      }

      // Get restaurants
      const data = await RestaurantService.getNearbyRestaurants(req.query);

      res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      console.error('Error in getNearbyRestaurants:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch nearby restaurants',
        error: error.message
      });
    }
  }

  /**
   * GET /api/food/restaurants/:restaurant_id
   * Get restaurant details
   */
  async getRestaurantById(req, res) {
    try {
      const { restaurant_id } = req.params;

      const restaurant = await RestaurantService.getRestaurantById(restaurant_id);

      if (!restaurant) {
        return res.status(404).json({
          success: false,
          message: 'Restaurant not found'
        });
      }

      res.status(200).json({
        success: true,
        data: restaurant
      });
    } catch (error) {
      console.error('Error in getRestaurantById:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch restaurant details',
        error: error.message
      });
    }
  }

  /**
   * GET /api/food/restaurants/:restaurant_id/menu
   * Get restaurant menu
   */
  async getRestaurantMenu(req, res) {
    try {
      const { restaurant_id } = req.params;
      const filters = req.query;

      const menu = await RestaurantService.getRestaurantMenu(restaurant_id, filters);

      if (!menu) {
        return res.status(404).json({
          success: false,
          message: 'Restaurant not found'
        });
      }

      res.status(200).json({
        success: true,
        data: menu
      });
    } catch (error) {
      console.error('Error in getRestaurantMenu:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch restaurant menu',
        error: error.message
      });
    }
  }

  /**
   * GET /api/food/categories
   * Get all restaurant categories
   */
  async getCategories(req, res) {
    try {
      const { is_active } = req.query;

      const categories = await RestaurantService.getCategories(is_active);

      res.status(200).json({
        success: true,
        data: {
          categories
        }
      });
    } catch (error) {
      console.error('Error in getCategories:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch categories',
        error: error.message
      });
    }
  }

  /**
   * GET /api/food/restaurants/search
   * Search restaurants by name, cuisine, or category
   */
  async searchRestaurants(req, res) {
    try {
      const { search } = req.query;

      if (!search || search.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Search term is required'
        });
      }

      const data = await RestaurantService.searchRestaurants(req.query);

      res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      console.error('Error in searchRestaurants:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to search restaurants',
        error: error.message
      });
    }
  }

  /**
   * POST /api/food/restaurants/:restaurant_id/check-availability
   * Check delivery availability
   */
  async checkDeliveryAvailability(req, res) {
    try {
      const { restaurant_id } = req.params;
      const { latitude, longitude, pincode } = req.body;

      if (!latitude && !longitude && !pincode) {
        return res.status(400).json({
          success: false,
          message: 'Either latitude/longitude or pincode is required'
        });
      }

      const availability = await RestaurantService.checkDeliveryAvailability(
        restaurant_id,
        { latitude, longitude, pincode }
      );

      res.status(200).json({
        success: true,
        data: availability
      });
    } catch (error) {
      console.error('Error in checkDeliveryAvailability:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to check delivery availability',
        error: error.message
      });
    }
  }

  /**
   * GET /api/food/restaurants/:restaurant_id/reviews
   * Get restaurant reviews
   */
  async getRestaurantReviews(req, res) {
    try {
      const { restaurant_id } = req.params;
      const { page = 1, limit = 10 } = req.query;

      // This will be implemented when we create ReviewService
      // For now, return placeholder
      res.status(200).json({
        success: true,
        data: {
          restaurant_id,
          reviews: [],
          pagination: {
            current_page: parseInt(page),
            total_pages: 0,
            total_count: 0,
            limit: parseInt(limit)
          }
        },
        message: 'Review service will be implemented in next phase'
      });
    } catch (error) {
      console.error('Error in getRestaurantReviews:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch reviews',
        error: error.message
      });
    }
  }

  /**
   * GET /api/food/restaurants/:restaurant_id/offers
   * Get active offers
   */
  async getRestaurantOffers(req, res) {
    try {
      const { restaurant_id } = req.params;

      // Get restaurant with offers
      const restaurant = await RestaurantService.getRestaurantById(restaurant_id);

      if (!restaurant) {
        return res.status(404).json({
          success: false,
          message: 'Restaurant not found'
        });
      }

      res.status(200).json({
        success: true,
        data: {
          restaurant_id,
          restaurant_name: restaurant.restaurant_name,
          offers: restaurant.active_offers
        }
      });
    } catch (error) {
      console.error('Error in getRestaurantOffers:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch offers',
        error: error.message
      });
    }
  }

  /**
   * GET /api/food/restaurants/:restaurant_id/timings
   * Get operating hours
   */
  async getRestaurantTimings(req, res) {
    try {
      const { restaurant_id } = req.params;

      const restaurant = await RestaurantService.getRestaurantById(restaurant_id);

      if (!restaurant) {
        return res.status(404).json({
          success: false,
          message: 'Restaurant not found'
        });
      }

      res.status(200).json({
        success: true,
        data: {
          restaurant_id,
          restaurant_name: restaurant.restaurant_name,
          timings: restaurant.timings
        }
      });
    } catch (error) {
      console.error('Error in getRestaurantTimings:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch timings',
        error: error.message
      });
    }
  }

  /**
   * GET /api/food/restaurants/popular
   * Get popular restaurants
   */
  async getPopularRestaurants(req, res) {
    try {
      const { latitude, longitude, limit = 10 } = req.query;

      if (!latitude || !longitude) {
        return res.status(400).json({
          success: false,
          message: 'Latitude and longitude are required'
        });
      }

      // Get nearby restaurants sorted by rating
      const data = await RestaurantService.getNearbyRestaurants({
        latitude,
        longitude,
        sort_by: 'rating',
        limit
      });

      res.status(200).json({
        success: true,
        data: {
          restaurants: data.restaurants
        }
      });
    } catch (error) {
      console.error('Error in getPopularRestaurants:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch popular restaurants',
        error: error.message
      });
    }
  }

  /**
   * GET /api/food/restaurants/top-rated
   * Get top-rated restaurants
   */
  async getTopRatedRestaurants(req, res) {
    try {
      const { latitude, longitude, limit = 10 } = req.query;

      if (!latitude || !longitude) {
        return res.status(400).json({
          success: false,
          message: 'Latitude and longitude are required'
        });
      }

      // Get nearby restaurants sorted by rating with minimum rating
      const data = await RestaurantService.getNearbyRestaurants({
        latitude,
        longitude,
        min_rating: 4.0,
        sort_by: 'rating',
        limit
      });

      res.status(200).json({
        success: true,
        data: {
          restaurants: data.restaurants
        }
      });
    } catch (error) {
      console.error('Error in getTopRatedRestaurants:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch top-rated restaurants',
        error: error.message
      });
    }
  }
}

module.exports = new RestaurantController();
