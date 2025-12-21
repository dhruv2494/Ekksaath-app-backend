const { Op } = require('sequelize');
const db = require('../../../models');
const { Restaurant, RestaurantCategory, MenuCategory, MenuItem, RestaurantTiming, DeliveryZone, RestaurantOffer, RestaurantReview } = db;

/**
 * Restaurant Service
 * Handles all business logic for restaurant operations
 */
class RestaurantService {
  /**
   * Get nearby restaurants with filters and sorting
   */
  async getNearbyRestaurants(params) {
    const {
      latitude,
      longitude,
      radius_km = 5,
      cuisine_type,
      is_vegetarian,
      min_rating,
      sort_by = 'distance',
      page = 1,
      limit = 20
    } = params;

    // Calculate bounding box for initial filtering
    const latDelta = radius_km / 111; // 1 degree latitude ≈ 111 km
    const lngDelta = radius_km / (111 * Math.cos(latitude * Math.PI / 180));

    // Build where clause
    const whereClause = {
      latitude: {
        [Op.between]: [latitude - latDelta, latitude + latDelta]
      },
      longitude: {
        [Op.between]: [longitude - lngDelta, longitude + lngDelta]
      },
      is_active: true
    };

    if (min_rating) {
      whereClause.average_rating = {
        [Op.gte]: min_rating
      };
    }

    // Build include clause
    const includeClause = [
      {
        model: RestaurantCategory,
        as: 'categories',
        attributes: ['category_id', 'category_name', 'category_slug'],
        through: { attributes: [] }
      },
      {
        model: RestaurantOffer,
        as: 'offers',
        where: {
          is_active: true,
          valid_from: { [Op.lte]: new Date() },
          valid_until: { [Op.gte]: new Date() }
        },
        required: false,
        attributes: ['offer_id', 'offer_title', 'offer_type', 'discount_value']
      }
    ];

    // Filter by cuisine type
    if (cuisine_type) {
      const cuisineSlugs = cuisine_type.split(',');
      includeClause[0].where = {
        category_slug: {
          [Op.in]: cuisineSlugs
        }
      };
      includeClause[0].required = true;
    }

    // Fetch restaurants
    const { count, rows: restaurants } = await Restaurant.findAndCountAll({
      where: whereClause,
      include: includeClause,
      attributes: {
        include: [
          // Calculate distance using Haversine formula
          [
            db.sequelize.literal(`
              6371 * acos(
                cos(radians(${latitude})) *
                cos(radians(latitude)) *
                cos(radians(longitude) - radians(${longitude})) +
                sin(radians(${latitude})) *
                sin(radians(latitude))
              )
            `),
            'distance_km'
          ]
        ]
      },
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      subQuery: false,
      distinct: true
    });

    // Filter by distance (more precise than bounding box)
    let filteredRestaurants = restaurants.filter(r => {
      const distance = parseFloat(r.getDataValue('distance_km'));
      return distance <= radius_km;
    });

    // Filter by vegetarian if requested
    if (is_vegetarian) {
      // This would require checking menu items, for now just return all
      // In production, you'd need to check if restaurant has vegetarian items
    }

    // Sort restaurants
    filteredRestaurants = this.sortRestaurants(filteredRestaurants, sort_by);

    // Format response
    const formattedRestaurants = filteredRestaurants.map(restaurant => ({
      restaurant_id: restaurant.restaurant_id,
      restaurant_name: restaurant.restaurant_name,
      restaurant_image_url: restaurant.restaurant_image_url,
      banner_image_url: restaurant.banner_image_url,
      logo_url: restaurant.logo_url,
      description: restaurant.description,
      address: restaurant.address,
      city: restaurant.city,
      latitude: restaurant.latitude,
      longitude: restaurant.longitude,
      average_rating: parseFloat(restaurant.average_rating) || 0,
      total_ratings: restaurant.total_ratings || 0,
      distance_km: parseFloat(restaurant.getDataValue('distance_km')).toFixed(2),
      delivery_time_minutes: restaurant.delivery_time_minutes,
      minimum_order_amount: parseFloat(restaurant.minimum_order_amount),
      delivery_fee: parseFloat(restaurant.delivery_fee),
      cost_for_two: parseFloat(restaurant.cost_for_two),
      is_open: restaurant.is_open,
      is_accepting_orders: restaurant.is_accepting_orders,
      trust_score: parseFloat(restaurant.trust_score) || 0,
      on_time_preparation_percentage: parseFloat(restaurant.on_time_preparation_percentage) || 0,
      low_plastic_packaging: restaurant.low_plastic_packaging,
      total_orders_completed: restaurant.total_orders_completed || 0,
      categories: restaurant.categories?.map(cat => cat.category_name) || [],
      active_offers: restaurant.offers?.map(offer => ({
        offer_id: offer.offer_id,
        offer_title: offer.offer_title,
        offer_type: offer.offer_type,
        discount_value: parseFloat(offer.discount_value)
      })) || []
    }));

    return {
      restaurants: formattedRestaurants,
      pagination: {
        current_page: parseInt(page),
        total_pages: Math.ceil(count / parseInt(limit)),
        total_count: count,
        limit: parseInt(limit)
      }
    };
  }

  /**
   * Sort restaurants based on criteria
   */
  sortRestaurants(restaurants, sortBy) {
    switch (sortBy) {
      case 'rating':
        return restaurants.sort((a, b) => b.average_rating - a.average_rating);
      case 'distance':
        return restaurants.sort((a, b) =>
          parseFloat(a.getDataValue('distance_km')) - parseFloat(b.getDataValue('distance_km'))
        );
      case 'delivery_time':
        return restaurants.sort((a, b) => a.delivery_time_minutes - b.delivery_time_minutes);
      case 'cost_for_two':
        return restaurants.sort((a, b) => a.cost_for_two - b.cost_for_two);
      default:
        return restaurants;
    }
  }

  /**
   * Get restaurant details by ID
   */
  async getRestaurantById(restaurantId) {
    const restaurant = await Restaurant.findByPk(restaurantId, {
      include: [
        {
          model: RestaurantCategory,
          as: 'categories',
          attributes: ['category_id', 'category_name', 'category_slug'],
          through: { attributes: [] }
        },
        {
          model: RestaurantTiming,
          as: 'timings',
          attributes: ['timing_id', 'day_of_week', 'opening_time', 'closing_time', 'is_open']
        },
        {
          model: RestaurantOffer,
          as: 'offers',
          where: {
            is_active: true,
            valid_from: { [Op.lte]: new Date() },
            valid_until: { [Op.gte]: new Date() }
          },
          required: false,
          attributes: ['offer_id', 'offer_title', 'offer_description', 'offer_type', 'discount_value', 'min_order_amount']
        },
        {
          model: DeliveryZone,
          as: 'deliveryZones',
          attributes: ['zone_id', 'zone_name', 'pincodes', 'delivery_fee', 'min_order_amount', 'estimated_delivery_minutes']
        }
      ]
    });

    if (!restaurant) {
      return null;
    }

    // Get menu preview (popular items)
    const menuItemsCount = await MenuItem.count({
      where: { restaurant_id: restaurantId, is_active: true, is_available: true }
    });

    const popularItems = await MenuItem.findAll({
      where: { restaurant_id: restaurantId, is_active: true, is_available: true },
      order: [['average_rating', 'DESC'], ['total_ratings', 'DESC']],
      limit: 5,
      attributes: ['item_id', 'item_name', 'item_image_url', 'price', 'average_rating']
    });

    // Format timings with day names
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const formattedTimings = restaurant.timings?.map(timing => ({
      day_of_week: timing.day_of_week,
      day_name: dayNames[timing.day_of_week],
      opening_time: timing.opening_time,
      closing_time: timing.closing_time,
      is_open: timing.is_open
    })) || [];

    return {
      restaurant_id: restaurant.restaurant_id,
      restaurant_name: restaurant.restaurant_name,
      restaurant_image_url: restaurant.restaurant_image_url,
      banner_image_url: restaurant.banner_image_url,
      logo_url: restaurant.logo_url,
      description: restaurant.description,
      phone_number: restaurant.phone_number,
      email: restaurant.email,
      address: restaurant.address,
      city: restaurant.city,
      state: restaurant.state,
      postal_code: restaurant.postal_code,
      latitude: restaurant.latitude,
      longitude: restaurant.longitude,
      average_rating: parseFloat(restaurant.average_rating) || 0,
      total_ratings: restaurant.total_ratings || 0,
      delivery_time_minutes: restaurant.delivery_time_minutes,
      minimum_order_amount: parseFloat(restaurant.minimum_order_amount),
      delivery_fee: parseFloat(restaurant.delivery_fee),
      cost_for_two: parseFloat(restaurant.cost_for_two),
      is_open: restaurant.is_open,
      is_accepting_orders: restaurant.is_accepting_orders,
      trust_score: parseFloat(restaurant.trust_score) || 0,
      on_time_preparation_percentage: parseFloat(restaurant.on_time_preparation_percentage) || 0,
      low_plastic_packaging: restaurant.low_plastic_packaging,
      total_orders_completed: restaurant.total_orders_completed || 0,
      complaints_count: restaurant.complaints_count || 0,
      categories: restaurant.categories?.map(cat => cat.category_name) || [],
      timings: formattedTimings,
      active_offers: restaurant.offers?.map(offer => ({
        offer_id: offer.offer_id,
        offer_title: offer.offer_title,
        offer_description: offer.offer_description,
        offer_type: offer.offer_type,
        discount_value: parseFloat(offer.discount_value),
        min_order_amount: parseFloat(offer.min_order_amount)
      })) || [],
      delivery_zones: restaurant.deliveryZones?.map(zone => ({
        zone_id: zone.zone_id,
        zone_name: zone.zone_name,
        pincodes: zone.pincodes,
        delivery_fee: parseFloat(zone.delivery_fee),
        min_order_amount: parseFloat(zone.min_order_amount),
        estimated_delivery_minutes: zone.estimated_delivery_minutes
      })) || [],
      menu_preview: {
        total_items: menuItemsCount,
        popular_items: popularItems.map(item => ({
          item_id: item.item_id,
          item_name: item.item_name,
          item_image_url: item.item_image_url,
          price: parseFloat(item.price),
          average_rating: parseFloat(item.average_rating) || 0
        }))
      }
    };
  }

  /**
   * Get restaurant menu with categories and items
   */
  async getRestaurantMenu(restaurantId, filters = {}) {
    const { category_id, is_vegetarian, search, sort_by } = filters;

    // Verify restaurant exists
    const restaurant = await Restaurant.findByPk(restaurantId, {
      attributes: ['restaurant_id', 'restaurant_name']
    });

    if (!restaurant) {
      return null;
    }

    // Build where clause for menu items
    const itemWhere = {
      restaurant_id: restaurantId,
      is_active: true
    };

    if (is_vegetarian !== undefined) {
      itemWhere.is_vegetarian = is_vegetarian === 'true' || is_vegetarian === true;
    }

    if (search) {
      itemWhere.item_name = {
        [Op.like]: `%${search}%`
      };
    }

    // Build order clause
    let orderClause = [['display_order', 'ASC']];
    if (sort_by === 'price_low') {
      orderClause = [['price', 'ASC']];
    } else if (sort_by === 'price_high') {
      orderClause = [['price', 'DESC']];
    } else if (sort_by === 'rating') {
      orderClause = [['average_rating', 'DESC']];
    } else if (sort_by === 'popular') {
      orderClause = [['total_ratings', 'DESC']];
    }

    // Get menu categories with items
    const categoryWhere = { restaurant_id: restaurantId, is_active: true };
    if (category_id) {
      categoryWhere.category_id = category_id;
    }

    const menuCategories = await MenuCategory.findAll({
      where: categoryWhere,
      include: [
        {
          model: MenuItem,
          as: 'menuItems',
          where: itemWhere,
          required: false,
          include: [
            {
              model: db.MenuItemCustomization,
              as: 'customizations',
              include: [
                {
                  model: db.CustomizationOption,
                  as: 'options',
                  where: { is_available: true },
                  required: false
                }
              ]
            }
          ],
          order: orderClause
        }
      ],
      order: [['display_order', 'ASC']]
    });

    // Format response
    const formattedCategories = menuCategories.map(category => ({
      category_id: category.category_id,
      category_name: category.category_name,
      description: category.description,
      display_order: category.display_order,
      items: category.menuItems?.map(item => this.formatMenuItem(item)) || []
    })).filter(category => category.items.length > 0);

    return {
      restaurant_id: restaurant.restaurant_id,
      restaurant_name: restaurant.restaurant_name,
      menu_categories: formattedCategories
    };
  }

  /**
   * Format menu item with customizations
   */
  formatMenuItem(item) {
    const price = parseFloat(item.price);
    const discount = parseFloat(item.discount_percentage) || 0;
    const finalPrice = price - (price * discount / 100);

    return {
      item_id: item.item_id,
      item_name: item.item_name,
      description: item.description,
      price: price,
      discount_percentage: discount,
      final_price: parseFloat(finalPrice.toFixed(2)),
      item_image_url: item.item_image_url,
      is_vegetarian: item.is_vegetarian,
      is_available: item.is_available,
      stock_quantity: item.stock_quantity,
      preparation_time_minutes: item.preparation_time_minutes,
      calories: item.calories,
      spice_level: item.spice_level,
      item_type: item.item_type,
      average_rating: parseFloat(item.average_rating) || 0,
      total_ratings: item.total_ratings || 0,
      customizations: item.customizations?.map(custom => ({
        customization_id: custom.customization_id,
        customization_name: custom.customization_name,
        customization_type: custom.customization_type,
        is_required: custom.is_required,
        min_selections: custom.min_selections,
        max_selections: custom.max_selections,
        options: custom.options?.map(option => ({
          option_id: option.option_id,
          option_name: option.option_name,
          price_adjustment: parseFloat(option.price_adjustment),
          is_default: option.is_default,
          is_available: option.is_available
        })) || []
      })) || []
    };
  }

  /**
   * Get all restaurant categories
   */
  async getCategories(isActive = true) {
    const whereClause = {};
    if (isActive !== undefined) {
      whereClause.is_active = isActive;
    }

    const categories = await RestaurantCategory.findAll({
      where: whereClause,
      attributes: [
        'category_id',
        'category_name',
        'category_slug',
        'icon_url',
        'display_order',
        [
          db.sequelize.literal(`(
            SELECT COUNT(DISTINCT rcm.restaurant_id)
            FROM restaurant_category_mapping rcm
            WHERE rcm.category_id = RestaurantCategory.category_id
          )`),
          'restaurant_count'
        ]
      ],
      order: [['display_order', 'ASC']]
    });

    return categories.map(cat => ({
      category_id: cat.category_id,
      category_name: cat.category_name,
      category_slug: cat.category_slug,
      icon_url: cat.icon_url,
      display_order: cat.display_order,
      restaurant_count: parseInt(cat.getDataValue('restaurant_count')) || 0
    }));
  }

  /**
   * Search restaurants by name, cuisine, or category
   */
  async searchRestaurants(params) {
    const {
      search,
      latitude,
      longitude,
      cuisine_type,
      is_vegetarian,
      min_rating,
      sort_by = 'relevance',
      page = 1,
      limit = 20
    } = params;

    if (!search || search.trim().length === 0) {
      return {
        restaurants: [],
        pagination: {
          total: 0,
          page: parseInt(page),
          limit: parseInt(limit),
          total_pages: 0
        }
      };
    }

    const offset = (page - 1) * limit;
    const searchTerm = `%${search.trim()}%`;

    // Build where clause
    const whereClause = {
      [Op.or]: [
        { restaurant_name: { [Op.like]: searchTerm } },
        { description: { [Op.like]: searchTerm } },
        { cuisine_types: { [Op.like]: searchTerm } }
      ],
      is_active: true,
      is_accepting_orders: true
    };

    if (min_rating) {
      whereClause.average_rating = { [Op.gte]: min_rating };
    }

    if (is_vegetarian === 'true' || is_vegetarian === true) {
      whereClause.is_pure_veg = true;
    }

    // Build include clause
    const includeClause = [];

    if (cuisine_type) {
      includeClause.push({
        model: RestaurantCategory,
        as: 'categories',
        where: {
          category_name: { [Op.like]: `%${cuisine_type}%` }
        },
        required: true,
        through: { attributes: [] }
      });
    } else {
      includeClause.push({
        model: RestaurantCategory,
        as: 'categories',
        required: false,
        through: { attributes: [] }
      });
    }

    // Build order clause
    let orderClause = [];
    if (sort_by === 'rating') {
      orderClause = [['average_rating', 'DESC']];
    } else if (sort_by === 'delivery_time') {
      orderClause = [['delivery_time_minutes', 'ASC']];
    } else if (sort_by === 'cost_low') {
      orderClause = [['cost_for_two', 'ASC']];
    } else if (sort_by === 'cost_high') {
      orderClause = [['cost_for_two', 'DESC']];
    } else {
      // Default: relevance (by rating and total ratings)
      orderClause = [
        ['average_rating', 'DESC'],
        ['total_ratings', 'DESC']
      ];
    }

    // Find restaurants
    const { count, rows: restaurants } = await Restaurant.findAndCountAll({
      where: whereClause,
      include: includeClause,
      order: orderClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      distinct: true
    });

    // Calculate distance if lat/lng provided
    const formattedRestaurants = restaurants.map(restaurant => {
      let distance = null;
      if (latitude && longitude) {
        distance = this.calculateDistance(
          latitude,
          longitude,
          restaurant.latitude,
          restaurant.longitude
        );
      }

      return {
        restaurant_id: restaurant.restaurant_id,
        restaurant_name: restaurant.restaurant_name,
        restaurant_image_url: restaurant.restaurant_image_url,
        cuisine_types: restaurant.cuisine_types,
        average_rating: parseFloat(restaurant.average_rating) || 0,
        total_ratings: restaurant.total_ratings || 0,
        delivery_time_minutes: restaurant.delivery_time_minutes,
        minimum_order_amount: parseFloat(restaurant.minimum_order_amount),
        delivery_fee: parseFloat(restaurant.delivery_fee),
        cost_for_two: parseFloat(restaurant.cost_for_two),
        is_open: restaurant.is_open,
        is_accepting_orders: restaurant.is_accepting_orders,
        distance_km: distance,
        categories: restaurant.categories?.map(cat => cat.category_name) || []
      };
    });

    return {
      restaurants: formattedRestaurants,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        total_pages: Math.ceil(count / limit)
      }
    };
  }

  /**
   * Check if restaurant can deliver to location
   */
  async checkDeliveryAvailability(restaurantId, location) {
    const { latitude, longitude, pincode } = location;

    const restaurant = await Restaurant.findByPk(restaurantId, {
      include: [
        {
          model: DeliveryZone,
          as: 'deliveryZones',
          where: { is_active: true },
          required: false
        }
      ]
    });

    if (!restaurant) {
      return { is_available: false, message: 'Restaurant not found' };
    }

    if (!restaurant.is_open || !restaurant.is_accepting_orders) {
      return { is_available: false, message: 'Restaurant is currently not accepting orders' };
    }

    // Check delivery zones
    let matchedZone = null;

    if (pincode && restaurant.deliveryZones) {
      matchedZone = restaurant.deliveryZones.find(zone =>
        zone.pincodes && zone.pincodes.includes(pincode)
      );
    }

    if (!matchedZone && latitude && longitude) {
      // Calculate distance if no pincode match
      const distance = this.calculateDistance(
        latitude,
        longitude,
        restaurant.latitude,
        restaurant.longitude
      );

      // Check if within any delivery zone's max distance (assume 10km if not specified)
      if (distance <= 10) {
        matchedZone = restaurant.deliveryZones?.[0]; // Use first zone as default
      }
    }

    if (matchedZone) {
      return {
        is_available: true,
        delivery_fee: parseFloat(matchedZone.delivery_fee),
        estimated_delivery_minutes: matchedZone.estimated_delivery_minutes,
        min_order_amount: parseFloat(matchedZone.min_order_amount),
        zone_name: matchedZone.zone_name,
        message: 'Delivery available to your location'
      };
    }

    return {
      is_available: false,
      message: "Sorry, we don't deliver to your location yet"
    };
  }

  /**
   * Calculate distance between two coordinates (Haversine formula)
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Convert degrees to radians
   */
  toRad(degrees) {
    return degrees * (Math.PI / 180);
  }
}

module.exports = new RestaurantService();
