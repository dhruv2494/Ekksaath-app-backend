const db = require('../../../models');
const { Op } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const {
  MenuItem,
  MenuCategory,
  MenuItemCustomization,
  CustomizationOption,
  Restaurant,
  RestaurantReview,
  User
} = db;

/**
 * MenuService
 * Business logic for menu operations
 */
class MenuService {

  /**
   * Get menu item by ID with complete details
   * @param {string} itemId - Menu item UUID
   * @returns {Object} Menu item with customizations and restaurant details
   */
  async getMenuItemById(itemId) {
    const item = await MenuItem.findOne({
      where: {
        item_id: itemId,
        deleted_at: null
      },
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: [
            'restaurant_id',
            'restaurant_name',
            'average_rating',
            'total_ratings',
            'is_open',
            'is_active',
            'delivery_radius_km',
            'avg_preparation_time_minutes',
            'city',
            'latitude',
            'longitude'
          ]
        },
        {
          model: MenuCategory,
          as: 'category',
          attributes: ['category_id', 'category_name', 'description']
        },
        {
          model: MenuItemCustomization,
          as: 'customizations',
          include: [
            {
              model: CustomizationOption,
              as: 'options',
              attributes: [
                'option_id',
                'option_name',
                'price_adjustment',
                'is_default',
                'is_available',
                'display_order'
              ],
              where: { is_available: true },
              required: false
            }
          ],
          required: false
        }
      ]
    });

    if (!item) {
      return null;
    }

    // Format the response
    return this.formatMenuItem(item);
  }

  /**
   * Search menu items across all restaurants
   * @param {Object} params - Search parameters
   * @returns {Object} Search results with pagination
   */
  async searchMenuItems(params) {
    const {
      search = '',
      latitude,
      longitude,
      radius_km = 10,
      is_vegetarian,
      min_price,
      max_price,
      min_rating,
      cuisine_type,
      has_discount,
      sort_by = 'relevance', // relevance, price_low, price_high, rating
      page = 1,
      limit = 20
    } = params;

    const offset = (page - 1) * limit;

    // Build where conditions
    const whereConditions = {
      is_available: true,
      deleted_at: null
    };

    // Search in item name or description
    if (search) {
      whereConditions[Op.or] = [
        { item_name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    // Filter by vegetarian
    if (is_vegetarian !== undefined) {
      whereConditions.is_vegetarian = is_vegetarian;
    }

    // Filter by price range
    if (min_price) {
      whereConditions.price = { ...whereConditions.price, [Op.gte]: min_price };
    }
    if (max_price) {
      whereConditions.price = { ...whereConditions.price, [Op.lte]: max_price };
    }

    // Filter by rating
    if (min_rating) {
      whereConditions.average_rating = { [Op.gte]: min_rating };
    }

    // Filter by discount
    if (has_discount) {
      whereConditions.discount_percentage = { [Op.gt]: 0 };
    }

    // Build restaurant where conditions
    const restaurantWhere = {
      is_active: true,
      is_open: true
    };

    // Location-based filtering
    let distanceSelect = null;
    if (latitude && longitude) {
      // Haversine distance calculation
      distanceSelect = sequelize.literal(`
        (6371 * acos(
          cos(radians(${latitude})) *
          cos(radians(restaurant.latitude)) *
          cos(radians(restaurant.longitude) - radians(${longitude})) +
          sin(radians(${latitude})) *
          sin(radians(restaurant.latitude))
        ))
      `);

      // Bounding box for initial filtering
      const lat_range = radius_km / 111.32;
      const lon_range = radius_km / (111.32 * Math.cos(latitude * Math.PI / 180));

      restaurantWhere.latitude = {
        [Op.between]: [latitude - lat_range, latitude + lat_range]
      };
      restaurantWhere.longitude = {
        [Op.between]: [longitude - lon_range, longitude + lon_range]
      };
    }

    // Cuisine type filter
    if (cuisine_type) {
      const cuisines = cuisine_type.split(',');
      restaurantWhere.cuisine_types = {
        [Op.or]: cuisines.map(c => ({ [Op.like]: `%${c}%` }))
      };
    }

    // Build order clause
    let order = [];
    switch (sort_by) {
      case 'price_low':
        order = [['price', 'ASC']];
        break;
      case 'price_high':
        order = [['price', 'DESC']];
        break;
      case 'rating':
        order = [['average_rating', 'DESC'], ['total_ratings', 'DESC']];
        break;
      case 'popularity':
        order = [['total_ratings', 'DESC']];
        break;
      case 'relevance':
      default:
        order = [['average_rating', 'DESC'], ['total_ratings', 'DESC']];
        break;
    }

    // Fetch items
    const { count, rows } = await MenuItem.findAndCountAll({
      where: whereConditions,
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: [
            'restaurant_id',
            'restaurant_name',
            'average_rating',
            'is_open',
            'is_active',
            'latitude',
            'longitude'
          ],
          where: restaurantWhere,
          required: true
        },
        {
          model: MenuCategory,
          as: 'category',
          attributes: ['category_id', 'category_name']
        }
      ],
      order,
      limit: parseInt(limit),
      offset: parseInt(offset),
      distinct: true
    });

    // Format items and calculate distance
    const items = rows.map(item => {
      const formatted = this.formatMenuItem(item, false); // Don't include full customizations

      // Add distance if location provided
      if (latitude && longitude && item.restaurant) {
        const distance = this.calculateDistance(
          latitude,
          longitude,
          item.restaurant.latitude,
          item.restaurant.longitude
        );
        formatted.distance_km = distance;
      }

      return formatted;
    });

    // Filter by distance if location provided
    let filteredItems = items;
    if (latitude && longitude) {
      filteredItems = items.filter(item => item.distance_km <= radius_km);
    }

    return {
      items: filteredItems,
      pagination: {
        current_page: parseInt(page),
        total_pages: Math.ceil(count / limit),
        total_count: count,
        limit: parseInt(limit)
      },
      filters_applied: {
        search: search || null,
        is_vegetarian: is_vegetarian !== undefined ? is_vegetarian : null,
        price_range: { min: min_price || null, max: max_price || null },
        min_rating: min_rating || null,
        cuisine_type: cuisine_type || null,
        has_discount: has_discount || null,
        location: latitude && longitude ? { latitude, longitude, radius_km } : null
      }
    };
  }

  /**
   * Get popular menu items (high order count)
   * @param {Object} params - Filter parameters
   * @returns {Object} Popular items
   */
  async getPopularItems(params) {
    const {
      latitude,
      longitude,
      radius_km = 10,
      is_vegetarian,
      cuisine_type,
      limit = 20
    } = params;

    const whereConditions = {
      is_available: true,
      deleted_at: null,
      total_orders: { [Op.gt]: 0 } // Only items with orders
    };

    if (is_vegetarian !== undefined) {
      whereConditions.is_vegetarian = is_vegetarian;
    }

    const restaurantWhere = {
      is_active: true,
      is_open: true
    };

    // Location-based filtering
    if (latitude && longitude) {
      const lat_range = radius_km / 111.32;
      const lon_range = radius_km / (111.32 * Math.cos(latitude * Math.PI / 180));

      restaurantWhere.latitude = {
        [Op.between]: [latitude - lat_range, latitude + lat_range]
      };
      restaurantWhere.longitude = {
        [Op.between]: [longitude - lon_range, longitude + lon_range]
      };
    }

    if (cuisine_type) {
      const cuisines = cuisine_type.split(',');
      restaurantWhere.cuisine_types = {
        [Op.or]: cuisines.map(c => ({ [Op.like]: `%${c}%` }))
      };
    }

    const items = await MenuItem.findAll({
      where: whereConditions,
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_id', 'restaurant_name', 'average_rating', 'latitude', 'longitude'],
          where: restaurantWhere,
          required: true
        },
        {
          model: MenuCategory,
          as: 'category',
          attributes: ['category_id', 'category_name']
        }
      ],
      order: [['total_orders', 'DESC'], ['average_rating', 'DESC']],
      limit: parseInt(limit)
    });

    return {
      items: items.map(item => this.formatMenuItem(item, false))
    };
  }

  /**
   * Get top-rated menu items (rating >= 4.0)
   * @param {Object} params - Filter parameters
   * @returns {Object} Top-rated items
   */
  async getTopRatedItems(params) {
    const {
      latitude,
      longitude,
      radius_km = 10,
      is_vegetarian,
      cuisine_type,
      limit = 20
    } = params;

    const whereConditions = {
      is_available: true,
      deleted_at: null,
      average_rating: { [Op.gte]: 4.0 },
      total_ratings: { [Op.gte]: 5 } // At least 5 ratings
    };

    if (is_vegetarian !== undefined) {
      whereConditions.is_vegetarian = is_vegetarian;
    }

    const restaurantWhere = {
      is_active: true,
      is_open: true
    };

    if (latitude && longitude) {
      const lat_range = radius_km / 111.32;
      const lon_range = radius_km / (111.32 * Math.cos(latitude * Math.PI / 180));

      restaurantWhere.latitude = {
        [Op.between]: [latitude - lat_range, latitude + lat_range]
      };
      restaurantWhere.longitude = {
        [Op.between]: [longitude - lon_range, longitude + lon_range]
      };
    }

    if (cuisine_type) {
      const cuisines = cuisine_type.split(',');
      restaurantWhere.cuisine_types = {
        [Op.or]: cuisines.map(c => ({ [Op.like]: `%${c}%` }))
      };
    }

    const items = await MenuItem.findAll({
      where: whereConditions,
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_id', 'restaurant_name', 'average_rating', 'latitude', 'longitude'],
          where: restaurantWhere,
          required: true
        },
        {
          model: MenuCategory,
          as: 'category',
          attributes: ['category_id', 'category_name']
        }
      ],
      order: [['average_rating', 'DESC'], ['total_ratings', 'DESC']],
      limit: parseInt(limit)
    });

    return {
      items: items.map(item => this.formatMenuItem(item, false))
    };
  }

  /**
   * Get newly added menu items (created in last 30 days)
   * @param {Object} params - Filter parameters
   * @returns {Object} New items
   */
  async getNewItems(params) {
    const {
      latitude,
      longitude,
      radius_km = 10,
      is_vegetarian,
      cuisine_type,
      days = 30,
      limit = 20
    } = params;

    const dateThreshold = new Date();
    dateThreshold.setDate(dateThreshold.getDate() - days);

    const whereConditions = {
      is_available: true,
      deleted_at: null,
      created_at: { [Op.gte]: dateThreshold }
    };

    if (is_vegetarian !== undefined) {
      whereConditions.is_vegetarian = is_vegetarian;
    }

    const restaurantWhere = {
      is_active: true,
      is_open: true
    };

    if (latitude && longitude) {
      const lat_range = radius_km / 111.32;
      const lon_range = radius_km / (111.32 * Math.cos(latitude * Math.PI / 180));

      restaurantWhere.latitude = {
        [Op.between]: [latitude - lat_range, latitude + lat_range]
      };
      restaurantWhere.longitude = {
        [Op.between]: [longitude - lon_range, longitude + lon_range]
      };
    }

    if (cuisine_type) {
      const cuisines = cuisine_type.split(',');
      restaurantWhere.cuisine_types = {
        [Op.or]: cuisines.map(c => ({ [Op.like]: `%${c}%` }))
      };
    }

    const items = await MenuItem.findAll({
      where: whereConditions,
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_id', 'restaurant_name', 'average_rating', 'latitude', 'longitude'],
          where: restaurantWhere,
          required: true
        },
        {
          model: MenuCategory,
          as: 'category',
          attributes: ['category_id', 'category_name']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit)
    });

    return {
      items: items.map(item => this.formatMenuItem(item, false))
    };
  }

  /**
   * Get menu items with active deals/discounts
   * @param {Object} params - Filter parameters
   * @returns {Object} Items with deals
   */
  async getItemsWithDeals(params) {
    const {
      latitude,
      longitude,
      radius_km = 10,
      is_vegetarian,
      cuisine_type,
      min_discount = 5, // Minimum discount percentage
      limit = 20
    } = params;

    const whereConditions = {
      is_available: true,
      deleted_at: null,
      discount_percentage: { [Op.gte]: min_discount }
    };

    if (is_vegetarian !== undefined) {
      whereConditions.is_vegetarian = is_vegetarian;
    }

    const restaurantWhere = {
      is_active: true,
      is_open: true
    };

    if (latitude && longitude) {
      const lat_range = radius_km / 111.32;
      const lon_range = radius_km / (111.32 * Math.cos(latitude * Math.PI / 180));

      restaurantWhere.latitude = {
        [Op.between]: [latitude - lat_range, latitude + lat_range]
      };
      restaurantWhere.longitude = {
        [Op.between]: [longitude - lon_range, longitude + lon_range]
      };
    }

    if (cuisine_type) {
      const cuisines = cuisine_type.split(',');
      restaurantWhere.cuisine_types = {
        [Op.or]: cuisines.map(c => ({ [Op.like]: `%${c}%` }))
      };
    }

    const items = await MenuItem.findAll({
      where: whereConditions,
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_id', 'restaurant_name', 'average_rating', 'latitude', 'longitude'],
          where: restaurantWhere,
          required: true
        },
        {
          model: MenuCategory,
          as: 'category',
          attributes: ['category_id', 'category_name']
        }
      ],
      order: [['discount_percentage', 'DESC'], ['average_rating', 'DESC']],
      limit: parseInt(limit)
    });

    return {
      items: items.map(item => this.formatMenuItem(item, false))
    };
  }

  /**
   * Get menu category by ID
   * @param {string} categoryId - Menu category UUID
   * @returns {Object} Category details with item count
   */
  async getCategoryById(categoryId) {
    const category = await MenuCategory.findOne({
      where: { category_id: categoryId },
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_id', 'restaurant_name', 'is_open', 'is_active']
        }
      ]
    });

    if (!category) {
      return null;
    }

    // Get item count
    const itemCount = await MenuItem.count({
      where: {
        category_id: categoryId,
        is_available: true,
        deleted_at: null
      }
    });

    return {
      category_id: category.category_id,
      restaurant_id: category.restaurant_id,
      category_name: category.category_name,
      description: category.description,
      display_order: category.display_order,
      is_available: category.is_available,
      item_count: itemCount,
      restaurant: category.restaurant ? {
        restaurant_id: category.restaurant.restaurant_id,
        restaurant_name: category.restaurant.restaurant_name,
        is_open: category.restaurant.is_open
      } : null
    };
  }

  /**
   * Get all items in a menu category
   * @param {string} categoryId - Menu category UUID
   * @param {Object} filters - Filter options
   * @returns {Object} Category items
   */
  async getItemsByCategory(categoryId, filters = {}) {
    const {
      is_vegetarian,
      min_price,
      max_price,
      sort_by = 'display_order', // display_order, price_low, price_high, rating
      page = 1,
      limit = 50
    } = filters;

    const offset = (page - 1) * limit;

    const whereConditions = {
      category_id: categoryId,
      is_available: true,
      deleted_at: null
    };

    if (is_vegetarian !== undefined) {
      whereConditions.is_vegetarian = is_vegetarian;
    }

    if (min_price) {
      whereConditions.price = { ...whereConditions.price, [Op.gte]: min_price };
    }
    if (max_price) {
      whereConditions.price = { ...whereConditions.price, [Op.lte]: max_price };
    }

    let order = [];
    switch (sort_by) {
      case 'price_low':
        order = [['price', 'ASC']];
        break;
      case 'price_high':
        order = [['price', 'DESC']];
        break;
      case 'rating':
        order = [['average_rating', 'DESC'], ['total_ratings', 'DESC']];
        break;
      case 'display_order':
      default:
        order = [['display_order', 'ASC'], ['item_name', 'ASC']];
        break;
    }

    const { count, rows } = await MenuItem.findAndCountAll({
      where: whereConditions,
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_id', 'restaurant_name', 'is_open', 'is_active']
        }
      ],
      order,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    return {
      category_id: categoryId,
      items: rows.map(item => this.formatMenuItem(item, false)),
      pagination: {
        current_page: parseInt(page),
        total_pages: Math.ceil(count / limit),
        total_count: count,
        limit: parseInt(limit)
      }
    };
  }

  /**
   * Bulk check availability of multiple menu items
   * @param {Array} itemIds - Array of menu item UUIDs
   * @returns {Object} Availability status for each item
   */
  async bulkCheckAvailability(itemIds) {
    const items = await MenuItem.findAll({
      where: {
        item_id: { [Op.in]: itemIds },
        deleted_at: null
      },
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_id', 'restaurant_name', 'is_open', 'is_active']
        }
      ],
      attributes: ['item_id', 'item_name', 'is_available', 'restaurant_id']
    });

    const availability = itemIds.map(itemId => {
      const item = items.find(i => i.item_id === itemId);

      if (!item) {
        return {
          item_id: itemId,
          is_available: false,
          reason: 'Item not found'
        };
      }

      const isRestaurantOpen = item.restaurant && item.restaurant.is_open && item.restaurant.is_active;

      return {
        item_id: item.item_id,
        item_name: item.item_name,
        restaurant_id: item.restaurant_id,
        restaurant_name: item.restaurant ? item.restaurant.restaurant_name : null,
        is_available: item.is_available && isRestaurantOpen,
        reason: !item.is_available ? 'Item unavailable' :
                !isRestaurantOpen ? 'Restaurant closed' :
                'Available'
      };
    });

    return {
      checked_count: itemIds.length,
      available_count: availability.filter(a => a.is_available).length,
      items: availability
    };
  }

  /**
   * Get reviews for a specific menu item
   * @param {string} itemId - Menu item UUID
   * @param {number} page - Page number
   * @param {number} limit - Items per page
   * @returns {Object} Reviews with pagination
   */
  async getItemReviews(itemId, page = 1, limit = 10) {
    // Note: This is a placeholder since we don't have item-specific reviews in the current schema
    // Reviews are at the restaurant/order level
    // This would require adding item_id to restaurant_reviews table or creating a separate menu_item_reviews table

    return {
      item_id: itemId,
      message: 'Item-specific reviews not implemented. Use restaurant reviews instead.',
      reviews: [],
      pagination: {
        current_page: parseInt(page),
        total_pages: 0,
        total_count: 0,
        limit: parseInt(limit)
      }
    };
  }

  /**
   * Format menu item for response
   * @param {Object} item - Sequelize menu item instance
   * @param {boolean} includeCustomizations - Include full customizations
   * @returns {Object} Formatted menu item
   */
  formatMenuItem(item, includeCustomizations = true) {
    const formatted = {
      item_id: item.item_id,
      restaurant_id: item.restaurant_id,
      category_id: item.category_id,
      item_name: item.item_name,
      description: item.description,
      price: parseFloat(item.price),
      discount_percentage: parseFloat(item.discount_percentage || 0),
      final_price: item.final_price ? parseFloat(item.final_price) : parseFloat(item.price),
      is_vegetarian: item.is_vegetarian,
      is_vegan: item.is_vegan,
      spice_level: item.spice_level,
      calories: item.calories,
      preparation_time_minutes: item.preparation_time_minutes,
      is_available: item.is_available,
      is_recommended: item.is_recommended,
      average_rating: parseFloat(item.average_rating || 0),
      total_ratings: item.total_ratings || 0,
      total_orders: item.total_orders || 0,
      item_image_url: item.item_image_url,
      tags: item.tags || []
    };

    // Add restaurant details if included
    if (item.restaurant) {
      formatted.restaurant = {
        restaurant_id: item.restaurant.restaurant_id,
        restaurant_name: item.restaurant.restaurant_name,
        average_rating: parseFloat(item.restaurant.average_rating || 0),
        is_open: item.restaurant.is_open
      };
    }

    // Add category details if included
    if (item.category) {
      formatted.category = {
        category_id: item.category.category_id,
        category_name: item.category.category_name,
        description: item.category.description
      };
    }

    // Add customizations if requested and available
    if (includeCustomizations && item.customizations && item.customizations.length > 0) {
      formatted.customizations = item.customizations.map(custom => ({
        customization_id: custom.customization_id,
        customization_name: custom.customization_name,
        customization_type: custom.customization_type,
        is_required: custom.is_required,
        min_selections: custom.min_selections,
        max_selections: custom.max_selections,
        options: custom.options ? custom.options.map(opt => ({
          option_id: opt.option_id,
          option_name: opt.option_name,
          price_adjustment: parseFloat(opt.price_adjustment || 0),
          is_default: opt.is_default,
          is_available: opt.is_available
        })) : []
      }));
    }

    return formatted;
  }

  /**
   * Calculate distance between two coordinates using Haversine formula
   * @param {number} lat1 - Latitude 1
   * @param {number} lon1 - Longitude 1
   * @param {number} lat2 - Latitude 2
   * @param {number} lon2 - Longitude 2
   * @returns {string} Distance in km (2 decimal places)
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance.toFixed(2);
  }

  /**
   * Convert degrees to radians
   */
  toRadians(degrees) {
    return degrees * (Math.PI / 180);
  }
}

module.exports = new MenuService();
