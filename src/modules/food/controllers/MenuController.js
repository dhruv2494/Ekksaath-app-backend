const MenuService = require('../services/MenuService');

/**
 * MenuController
 * HTTP request handlers for menu operations
 */
class MenuController {

  /**
   * Get menu item by ID
   * GET /api/food/menu/items/:item_id
   */
  async getMenuItemById(req, res) {
    try {
      const { item_id } = req.params;

      if (!item_id) {
        return res.status(400).json({
          success: false,
          message: 'Item ID is required'
        });
      }

      const item = await MenuService.getMenuItemById(item_id);

      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'Menu item not found'
        });
      }

      return res.status(200).json({
        success: true,
        data: item
      });

    } catch (error) {
      console.error('Error in getMenuItemById:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch menu item',
        error: error.message
      });
    }
  }

  /**
   * Search menu items
   * GET /api/food/menu/search
   */
  async searchMenuItems(req, res) {
    try {
      const {
        search,
        latitude,
        longitude,
        radius_km,
        is_vegetarian,
        min_price,
        max_price,
        min_rating,
        cuisine_type,
        has_discount,
        sort_by,
        page,
        limit
      } = req.query;

      const params = {
        search,
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        radius_km: radius_km ? parseFloat(radius_km) : undefined,
        is_vegetarian: is_vegetarian === 'true' ? true : is_vegetarian === 'false' ? false : undefined,
        min_price: min_price ? parseFloat(min_price) : undefined,
        max_price: max_price ? parseFloat(max_price) : undefined,
        min_rating: min_rating ? parseFloat(min_rating) : undefined,
        cuisine_type,
        has_discount: has_discount === 'true' ? true : undefined,
        sort_by,
        page: page ? parseInt(page) : 1,
        limit: limit ? parseInt(limit) : 20
      };

      const result = await MenuService.searchMenuItems(params);

      return res.status(200).json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Error in searchMenuItems:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to search menu items',
        error: error.message
      });
    }
  }

  /**
   * Get popular menu items
   * GET /api/food/menu/popular
   */
  async getPopularItems(req, res) {
    try {
      const {
        latitude,
        longitude,
        radius_km,
        is_vegetarian,
        cuisine_type,
        limit
      } = req.query;

      const params = {
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        radius_km: radius_km ? parseFloat(radius_km) : undefined,
        is_vegetarian: is_vegetarian === 'true' ? true : is_vegetarian === 'false' ? false : undefined,
        cuisine_type,
        limit: limit ? parseInt(limit) : 20
      };

      const result = await MenuService.getPopularItems(params);

      return res.status(200).json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Error in getPopularItems:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch popular items',
        error: error.message
      });
    }
  }

  /**
   * Get top-rated menu items
   * GET /api/food/menu/top-rated
   */
  async getTopRatedItems(req, res) {
    try {
      const {
        latitude,
        longitude,
        radius_km,
        is_vegetarian,
        cuisine_type,
        limit
      } = req.query;

      const params = {
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        radius_km: radius_km ? parseFloat(radius_km) : undefined,
        is_vegetarian: is_vegetarian === 'true' ? true : is_vegetarian === 'false' ? false : undefined,
        cuisine_type,
        limit: limit ? parseInt(limit) : 20
      };

      const result = await MenuService.getTopRatedItems(params);

      return res.status(200).json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Error in getTopRatedItems:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch top-rated items',
        error: error.message
      });
    }
  }

  /**
   * Get new menu items
   * GET /api/food/menu/new-items
   */
  async getNewItems(req, res) {
    try {
      const {
        latitude,
        longitude,
        radius_km,
        is_vegetarian,
        cuisine_type,
        days,
        limit
      } = req.query;

      const params = {
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        radius_km: radius_km ? parseFloat(radius_km) : undefined,
        is_vegetarian: is_vegetarian === 'true' ? true : is_vegetarian === 'false' ? false : undefined,
        cuisine_type,
        days: days ? parseInt(days) : 30,
        limit: limit ? parseInt(limit) : 20
      };

      const result = await MenuService.getNewItems(params);

      return res.status(200).json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Error in getNewItems:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch new items',
        error: error.message
      });
    }
  }

  /**
   * Get menu items with deals
   * GET /api/food/menu/deals
   */
  async getItemsWithDeals(req, res) {
    try {
      const {
        latitude,
        longitude,
        radius_km,
        is_vegetarian,
        cuisine_type,
        min_discount,
        limit
      } = req.query;

      const params = {
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        radius_km: radius_km ? parseFloat(radius_km) : undefined,
        is_vegetarian: is_vegetarian === 'true' ? true : is_vegetarian === 'false' ? false : undefined,
        cuisine_type,
        min_discount: min_discount ? parseFloat(min_discount) : 5,
        limit: limit ? parseInt(limit) : 20
      };

      const result = await MenuService.getItemsWithDeals(params);

      return res.status(200).json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Error in getItemsWithDeals:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch items with deals',
        error: error.message
      });
    }
  }

  /**
   * Get menu category by ID
   * GET /api/food/menu/categories/:category_id
   */
  async getCategoryById(req, res) {
    try {
      const { category_id } = req.params;

      if (!category_id) {
        return res.status(400).json({
          success: false,
          message: 'Category ID is required'
        });
      }

      const category = await MenuService.getCategoryById(category_id);

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Menu category not found'
        });
      }

      return res.status(200).json({
        success: true,
        data: category
      });

    } catch (error) {
      console.error('Error in getCategoryById:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch menu category',
        error: error.message
      });
    }
  }

  /**
   * Get items by category
   * GET /api/food/menu/categories/:category_id/items
   */
  async getItemsByCategory(req, res) {
    try {
      const { category_id } = req.params;
      const {
        is_vegetarian,
        min_price,
        max_price,
        sort_by,
        page,
        limit
      } = req.query;

      if (!category_id) {
        return res.status(400).json({
          success: false,
          message: 'Category ID is required'
        });
      }

      const filters = {
        is_vegetarian: is_vegetarian === 'true' ? true : is_vegetarian === 'false' ? false : undefined,
        min_price: min_price ? parseFloat(min_price) : undefined,
        max_price: max_price ? parseFloat(max_price) : undefined,
        sort_by,
        page: page ? parseInt(page) : 1,
        limit: limit ? parseInt(limit) : 50
      };

      const result = await MenuService.getItemsByCategory(category_id, filters);

      return res.status(200).json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Error in getItemsByCategory:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch category items',
        error: error.message
      });
    }
  }

  /**
   * Bulk check item availability
   * POST /api/food/menu/check-availability
   */
  async bulkCheckAvailability(req, res) {
    try {
      const { item_ids } = req.body;

      if (!item_ids || !Array.isArray(item_ids) || item_ids.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'item_ids array is required'
        });
      }

      if (item_ids.length > 50) {
        return res.status(400).json({
          success: false,
          message: 'Cannot check more than 50 items at once'
        });
      }

      const result = await MenuService.bulkCheckAvailability(item_ids);

      return res.status(200).json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Error in bulkCheckAvailability:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to check item availability',
        error: error.message
      });
    }
  }

  /**
   * Get item reviews
   * GET /api/food/menu/items/:item_id/reviews
   */
  async getItemReviews(req, res) {
    try {
      const { item_id } = req.params;
      const { page, limit } = req.query;

      if (!item_id) {
        return res.status(400).json({
          success: false,
          message: 'Item ID is required'
        });
      }

      const result = await MenuService.getItemReviews(
        item_id,
        page ? parseInt(page) : 1,
        limit ? parseInt(limit) : 10
      );

      return res.status(200).json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Error in getItemReviews:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch item reviews',
        error: error.message
      });
    }
  }
}

module.exports = new MenuController();
