require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('./../src/models');

const {
  Restaurant,
  RestaurantCategory,
  RestaurantCategoryMapping,
  MenuCategory,
  MenuItem,
  MenuItemCustomization,
  CustomizationOption,
  RestaurantTiming,
  DeliveryZone,
  RestaurantOffer
} = db;

/**
 * Seed Food Module Test Data
 * Creates realistic test data for restaurants, menus, and related entities
 */
async function seedFoodData() {
  try {
    console.log('🌱 Starting Food Module seed...\n');

    // 1. Create Restaurant Categories
    console.log('📁 Creating restaurant categories...');
    const categories = await createRestaurantCategories();
    console.log(`✓ Created ${categories.length} categories\n`);

    // 2. Create Restaurants
    console.log('🏪 Creating restaurants...');
    const restaurants = await createRestaurants();
    console.log(`✓ Created ${restaurants.length} restaurants\n`);

    // 3. Map restaurants to categories
    console.log('🔗 Mapping restaurants to categories...');
    await mapRestaurantsToCategories(restaurants, categories);
    console.log('✓ Mappings created\n');

    // 4. Create Restaurant Timings
    console.log('🕐 Creating restaurant timings...');
    await createRestaurantTimings(restaurants);
    console.log('✓ Timings created\n');

    // 5. Create Delivery Zones
    console.log('📍 Creating delivery zones...');
    await createDeliveryZones(restaurants);
    console.log('✓ Delivery zones created\n');

    // 6. Create Restaurant Offers
    console.log('🎁 Creating restaurant offers...');
    await createRestaurantOffers(restaurants);
    console.log('✓ Offers created\n');

    // 7. Create Menu Categories
    console.log('📋 Creating menu categories...');
    const menuCategories = await createMenuCategories(restaurants);
    console.log(`✓ Created ${menuCategories.length} menu categories\n`);

    // 8. Create Menu Items
    console.log('🍕 Creating menu items...');
    const menuItems = await createMenuItems(menuCategories);
    console.log(`✓ Created ${menuItems.length} menu items\n`);

    // 9. Create Menu Item Customizations
    console.log('⚙️ Creating customizations...');
    await createCustomizations(menuItems);
    console.log('✓ Customizations created\n');

    console.log('═══════════════════════════════════════════════');
    console.log('✅ Seed completed successfully!');
    console.log('═══════════════════════════════════════════════');
    console.log(`📊 Summary:`);
    console.log(`   - Categories: ${categories.length}`);
    console.log(`   - Restaurants: ${restaurants.length}`);
    console.log(`   - Menu Categories: ${menuCategories.length}`);
    console.log(`   - Menu Items: ${menuItems.length}`);
    console.log('═══════════════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
}

/**
 * Create restaurant categories
 */
async function createRestaurantCategories() {
  const categoriesData = [
    { category_name: 'Pizza', category_slug: 'pizza', display_order: 1 },
    { category_name: 'Burger', category_slug: 'burger', display_order: 2 },
    { category_name: 'Chinese', category_slug: 'chinese', display_order: 3 },
    { category_name: 'North Indian', category_slug: 'north-indian', display_order: 4 },
    { category_name: 'South Indian', category_slug: 'south-indian', display_order: 5 },
    { category_name: 'Italian', category_slug: 'italian', display_order: 6 },
    { category_name: 'Fast Food', category_slug: 'fast-food', display_order: 7 },
    { category_name: 'Desserts', category_slug: 'desserts', display_order: 8 }
  ];

  const categories = [];
  for (const data of categoriesData) {
    const [category, created] = await RestaurantCategory.findOrCreate({
      where: { category_slug: data.category_slug },
      defaults: data
    });
    categories.push(category);
    if (created) {
      console.log(`   ✓ Created category: ${category.category_name}`);
    } else {
      console.log(`   ⟳ Category already exists: ${category.category_name}`);
    }
  }

  return categories;
}

/**
 * Create sample restaurants
 */
async function createRestaurants() {
  // Generate password hash for all restaurants (password: "restaurant123")
  const password_hash = await bcrypt.hash('restaurant123', 10);

  const restaurantsData = [
    {
      owner_name: 'Rahul Sharma',
      restaurant_name: 'Pizza Palace',
      phone: '+919876543210',
      password_hash: password_hash,
      email: 'contact@pizzapalace.com',
      address: '123 MG Road, Connaught Place, Delhi',
      city: 'Delhi',
      pincode: '110001',
      latitude: 28.6139,
      longitude: 77.2090,
      cuisine_types: ['Pizza', 'Italian'],
      is_open: true,
      is_verified: true,
      is_active: true,
      minimum_order_amount: 100,
      delivery_radius_km: 5.0,
      avg_preparation_time_minutes: 30,
      average_rating: 4.5,
      total_ratings: 1250,
      commission_rate: 15.00,
      fssai_license: 'FSSAI12345678901'
    },
    {
      owner_name: 'Amit Kumar',
      restaurant_name: 'Burger Junction',
      phone: '+919876543211',
      password_hash: password_hash,
      email: 'hello@burgerjunction.com',
      address: '456 Nehru Place, Delhi',
      city: 'Delhi',
      pincode: '110019',
      latitude: 28.5494,
      longitude: 77.2501,
      cuisine_types: ['Burger', 'Fast Food'],
      is_open: true,
      is_verified: true,
      is_active: true,
      minimum_order_amount: 150,
      delivery_radius_km: 4.5,
      avg_preparation_time_minutes: 25,
      average_rating: 4.3,
      total_ratings: 890,
      commission_rate: 15.00,
      fssai_license: 'FSSAI12345678902'
    },
    {
      owner_name: 'Suresh Iyer',
      restaurant_name: 'Dosa Corner',
      phone: '+919876543212',
      password_hash: password_hash,
      email: 'info@dosacorner.com',
      address: '789 Saket Market, Delhi',
      city: 'Delhi',
      pincode: '110017',
      latitude: 28.5244,
      longitude: 77.2066,
      cuisine_types: ['South Indian'],
      is_open: true,
      is_verified: true,
      is_active: true,
      minimum_order_amount: 100,
      delivery_radius_km: 6.0,
      avg_preparation_time_minutes: 35,
      average_rating: 4.6,
      total_ratings: 2100,
      commission_rate: 12.00,
      fssai_license: 'FSSAI12345678903'
    },
    {
      owner_name: 'Priya Singh',
      restaurant_name: 'Tandoor House',
      phone: '+919876543213',
      password_hash: password_hash,
      email: 'contact@tandoorhouse.com',
      address: '321 Karol Bagh, Delhi',
      city: 'Delhi',
      pincode: '110005',
      latitude: 28.6519,
      longitude: 77.1909,
      cuisine_types: ['North Indian'],
      is_open: true,
      is_verified: true,
      is_active: true,
      minimum_order_amount: 200,
      delivery_radius_km: 5.5,
      avg_preparation_time_minutes: 40,
      average_rating: 4.7,
      total_ratings: 1800,
      commission_rate: 14.00,
      fssai_license: 'FSSAI12345678904'
    },
    {
      owner_name: 'David Wong',
      restaurant_name: 'Wok Express',
      phone: '+919876543214',
      password_hash: password_hash,
      email: 'orders@wokexpress.com',
      address: '654 Lajpat Nagar, Delhi',
      city: 'Delhi',
      pincode: '110024',
      latitude: 28.5677,
      longitude: 77.2433,
      cuisine_types: ['Chinese'],
      is_open: true,
      is_verified: true,
      is_active: true,
      minimum_order_amount: 150,
      delivery_radius_km: 4.0,
      avg_preparation_time_minutes: 30,
      average_rating: 4.2,
      total_ratings: 650,
      commission_rate: 15.00,
      fssai_license: 'FSSAI12345678905'
    }
  ];

  const restaurants = [];
  for (const data of restaurantsData) {
    const [restaurant, created] = await Restaurant.findOrCreate({
      where: { phone: data.phone },
      defaults: data
    });
    restaurants.push(restaurant);
    if (created) {
      console.log(`   ✓ Created restaurant: ${restaurant.restaurant_name}`);
    } else {
      console.log(`   ⟳ Restaurant already exists: ${restaurant.restaurant_name}`);
    }
  }

  return restaurants;
}

/**
 * Map restaurants to categories
 */
async function mapRestaurantsToCategories(restaurants, categories) {
  const mappings = {
    'Pizza Palace': ['pizza', 'italian', 'fast-food'],
    'Burger Junction': ['burger', 'fast-food'],
    'Dosa Corner': ['south-indian'],
    'Tandoor House': ['north-indian'],
    'Wok Express': ['chinese', 'fast-food']
  };

  for (const restaurant of restaurants) {
    const categorySlugs = mappings[restaurant.restaurant_name];
    if (categorySlugs) {
      for (const slug of categorySlugs) {
        const category = categories.find(c => c.category_slug === slug);
        if (category) {
          const [mapping, created] = await RestaurantCategoryMapping.findOrCreate({
            where: {
              restaurant_id: restaurant.restaurant_id,
              category_id: category.category_id
            },
            defaults: {
              restaurant_id: restaurant.restaurant_id,
              category_id: category.category_id
            }
          });
          if (!created) {
            console.log(`   ⟳ Mapping already exists: ${restaurant.restaurant_name} -> ${category.category_name}`);
          }
        }
      }
    }
  }
}

/**
 * Create restaurant timings
 */
async function createRestaurantTimings(restaurants) {
  for (const restaurant of restaurants) {
    // Create timings for all 7 days (0 = Sunday, 6 = Saturday)
    for (let day = 0; day < 7; day++) {
      await RestaurantTiming.findOrCreate({
        where: {
          restaurant_id: restaurant.restaurant_id,
          day_of_week: day
        },
        defaults: {
          restaurant_id: restaurant.restaurant_id,
          day_of_week: day,
          opening_time: '10:00:00',
          closing_time: '23:00:00',
          is_open: true
        }
      });
    }
  }
}

/**
 * Create delivery zones
 */
async function createDeliveryZones(restaurants) {
  for (const restaurant of restaurants) {
    // Create 2 delivery zones per restaurant
    await DeliveryZone.create({
      restaurant_id: restaurant.restaurant_id,
      zone_name: 'Zone 1 - Central',
      city: restaurant.city,
      pincodes: ['110001', '110002', '110003'],
      delivery_fee: 20.00,
      min_order_amount: restaurant.minimum_order_amount,
      estimated_delivery_minutes: restaurant.avg_preparation_time_minutes
    });

    await DeliveryZone.create({
      restaurant_id: restaurant.restaurant_id,
      zone_name: 'Zone 2 - Extended',
      city: restaurant.city,
      pincodes: ['110005', '110019', '110017', '110024'],
      delivery_fee: 30.00,
      min_order_amount: restaurant.minimum_order_amount + 50,
      estimated_delivery_minutes: restaurant.avg_preparation_time_minutes + 15
    });
  }
}

/**
 * Create restaurant offers
 */
async function createRestaurantOffers(restaurants) {
  const offerTemplates = [
    {
      offer_title: '50% Off on First Order',
      offer_description: 'Get 50% discount on your first order',
      offer_type: 'percentage_off',
      discount_value: 50,
      min_order_amount: 200
    },
    {
      offer_title: 'Flat ₹100 Off',
      offer_description: 'Flat ₹100 off on orders above ₹500',
      offer_type: 'flat_discount',
      discount_value: 100,
      min_order_amount: 500
    },
    {
      offer_title: 'Free Delivery',
      offer_description: 'Free delivery on all orders',
      offer_type: 'free_item',
      discount_value: 0,
      min_order_amount: 300
    }
  ];

  // Add 1-2 offers per restaurant
  for (let i = 0; i < restaurants.length; i++) {
    const restaurant = restaurants[i];
    const offer = offerTemplates[i % offerTemplates.length];

    await RestaurantOffer.create({
      restaurant_id: restaurant.restaurant_id,
      ...offer,
      valid_from: new Date(),
      valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      is_active: true,
      display_order: 1
    });
  }
}

/**
 * Create menu categories
 */
async function createMenuCategories(restaurants) {
  const menuCategoriesMap = {
    'Pizza Palace': [
      { category_name: 'Top Recommendations', display_order: 1 },
      { category_name: 'Classic Pizzas', display_order: 2 },
      { category_name: 'Specialty Pizzas', display_order: 3 },
      { category_name: 'Sides & Starters', display_order: 4 },
      { category_name: 'Beverages', display_order: 5 }
    ],
    'Burger Junction': [
      { category_name: 'Best Sellers', display_order: 1 },
      { category_name: 'Veg Burgers', display_order: 2 },
      { category_name: 'Chicken Burgers', display_order: 3 },
      { category_name: 'Sides', display_order: 4 },
      { category_name: 'Drinks', display_order: 5 }
    ],
    'Dosa Corner': [
      { category_name: 'Popular', display_order: 1 },
      { category_name: 'Dosas', display_order: 2 },
      { category_name: 'Idli & Vada', display_order: 3 },
      { category_name: 'Uttapam', display_order: 4 },
      { category_name: 'Beverages', display_order: 5 }
    ],
    'Tandoor House': [
      { category_name: 'Chef Specials', display_order: 1 },
      { category_name: 'Tandoori', display_order: 2 },
      { category_name: 'Curries', display_order: 3 },
      { category_name: 'Breads', display_order: 4 },
      { category_name: 'Rice & Biryani', display_order: 5 }
    ],
    'Wok Express': [
      { category_name: 'Must Try', display_order: 1 },
      { category_name: 'Noodles', display_order: 2 },
      { category_name: 'Fried Rice', display_order: 3 },
      { category_name: 'Starters', display_order: 4 },
      { category_name: 'Drinks', display_order: 5 }
    ]
  };

  const allMenuCategories = [];

  for (const restaurant of restaurants) {
    const categories = menuCategoriesMap[restaurant.restaurant_name];
    if (categories) {
      for (const catData of categories) {
        const menuCategory = await MenuCategory.create({
          restaurant_id: restaurant.restaurant_id,
          ...catData
        });
        allMenuCategories.push(menuCategory);
      }
    }
  }

  return allMenuCategories;
}

/**
 * Create menu items
 */
async function createMenuItems(menuCategories) {
  const allMenuItems = [];

  for (const category of menuCategories) {
    const restaurant = await Restaurant.findByPk(category.restaurant_id);
    let items = [];

    // Generate items based on category name
    if (category.category_name.includes('Pizza')) {
      items = [
        {
          item_name: 'Margherita Pizza',
          description: 'Classic cheese pizza with tomato sauce',
          price: 299,
          discount_percentage: 10,
          is_vegetarian: true,
          calories: 250,
          spice_level: 'mild',
          average_rating: 4.7,
          total_ratings: 350
        },
        {
          item_name: 'Pepperoni Pizza',
          description: 'Loaded with pepperoni and cheese',
          price: 399,
          discount_percentage: 0,
          is_vegetarian: false,
          calories: 350,
          spice_level: 'medium',
          average_rating: 4.6,
          total_ratings: 280
        },
        {
          item_name: 'Veggie Supreme',
          description: 'Fresh vegetables with herbs',
          price: 349,
          discount_percentage: 15,
          is_vegetarian: true,
          calories: 280,
          spice_level: 'mild',
          average_rating: 4.5,
          total_ratings: 200
        }
      ];
    } else if (category.category_name.includes('Burger')) {
      items = [
        {
          item_name: 'Classic Veg Burger',
          description: 'Crispy veg patty with fresh vegetables',
          price: 129,
          discount_percentage: 0,
          is_vegetarian: true,
          calories: 400,
          spice_level: 'mild',
          average_rating: 4.3,
          total_ratings: 180
        },
        {
          item_name: 'Chicken Burger',
          description: 'Grilled chicken patty with cheese',
          price: 179,
          discount_percentage: 10,
          is_vegetarian: false,
          calories: 500,
          spice_level: 'medium',
          average_rating: 4.5,
          total_ratings: 220
        }
      ];
    } else if (category.category_name.includes('Dosa')) {
      items = [
        {
          item_name: 'Masala Dosa',
          description: 'Crispy dosa with potato filling',
          price: 99,
          discount_percentage: 0,
          is_vegetarian: true,
          calories: 200,
          spice_level: 'medium',
          average_rating: 4.8,
          total_ratings: 450
        },
        {
          item_name: 'Cheese Dosa',
          description: 'Dosa loaded with cheese',
          price: 149,
          discount_percentage: 0,
          is_vegetarian: true,
          calories: 300,
          spice_level: 'mild',
          average_rating: 4.6,
          total_ratings: 280
        }
      ];
    } else if (category.category_name.includes('Beverage') || category.category_name.includes('Drink')) {
      items = [
        {
          item_name: 'Coca Cola',
          description: '500ml bottle',
          price: 40,
          discount_percentage: 0,
          is_vegetarian: true,
          item_type: 'beverage',
          average_rating: 4.0,
          total_ratings: 100
        },
        {
          item_name: 'Fresh Lime Soda',
          description: 'Refreshing lime soda',
          price: 60,
          discount_percentage: 0,
          is_vegetarian: true,
          item_type: 'beverage',
          average_rating: 4.2,
          total_ratings: 80
        }
      ];
    } else {
      // Default items for other categories
      items = [
        {
          item_name: `${category.category_name} Special`,
          description: `Our special ${category.category_name.toLowerCase()} dish`,
          price: 199,
          discount_percentage: 0,
          is_vegetarian: true,
          average_rating: 4.4,
          total_ratings: 150
        }
      ];
    }

    // Create items
    for (const itemData of items) {
      const menuItem = await MenuItem.create({
        restaurant_id: restaurant.restaurant_id,
        category_id: category.category_id,
        is_available: true,
        preparation_time_minutes: 15,
        item_type: itemData.item_type || 'food',
        ...itemData
      });
      allMenuItems.push(menuItem);
    }
  }

  return allMenuItems;
}

/**
 * Create customizations for menu items
 */
async function createCustomizations(menuItems) {
  for (const item of menuItems) {
    // Add size customization for pizzas and burgers
    if (item.item_name.toLowerCase().includes('pizza') || item.item_name.toLowerCase().includes('burger')) {
      const sizeCustomization = await MenuItemCustomization.create({
        item_id: item.item_id,
        customization_name: 'Size',
        customization_type: 'single_select',
        is_required: true,
        display_order: 1
      });

      // Add size options
      await CustomizationOption.create({
        customization_id: sizeCustomization.customization_id,
        option_name: 'Regular',
        price_adjustment: 0,
        is_default: true,
        display_order: 1
      });

      await CustomizationOption.create({
        customization_id: sizeCustomization.customization_id,
        option_name: 'Medium',
        price_adjustment: 100,
        is_default: false,
        display_order: 2
      });

      await CustomizationOption.create({
        customization_id: sizeCustomization.customization_id,
        option_name: 'Large',
        price_adjustment: 200,
        is_default: false,
        display_order: 3
      });

      // Add toppings for pizzas
      if (item.item_name.toLowerCase().includes('pizza')) {
        const toppingsCustomization = await MenuItemCustomization.create({
          item_id: item.item_id,
          customization_name: 'Extra Toppings',
          customization_type: 'multi_select',
          is_required: false,
          min_selections: 0,
          max_selections: 5,
          display_order: 2
        });

        const toppings = [
          { option_name: 'Extra Cheese', price_adjustment: 30 },
          { option_name: 'Mushrooms', price_adjustment: 25 },
          { option_name: 'Olives', price_adjustment: 20 },
          { option_name: 'Jalapenos', price_adjustment: 15 },
          { option_name: 'Onions', price_adjustment: 10 }
        ];

        for (let i = 0; i < toppings.length; i++) {
          await CustomizationOption.create({
            customization_id: toppingsCustomization.customization_id,
            ...toppings[i],
            display_order: i + 1
          });
        }
      }
    }

    // Add spice level for non-beverage items
    if (item.item_type === 'food' && item.spice_level) {
      const spiceCustomization = await MenuItemCustomization.create({
        item_id: item.item_id,
        customization_name: 'Spice Level',
        customization_type: 'single_select',
        is_required: false,
        display_order: 3
      });

      const spiceLevels = ['Mild', 'Medium', 'Hot', 'Extra Hot'];
      for (let i = 0; i < spiceLevels.length; i++) {
        await CustomizationOption.create({
          customization_id: spiceCustomization.customization_id,
          option_name: spiceLevels[i],
          price_adjustment: 0,
          is_default: i === 1, // Medium as default
          display_order: i + 1
        });
      }
    }
  }
}

// Export for Sequelize CLI
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await seedFoodData();
  },

  down: async (queryInterface, Sequelize) => {
    // Remove all seeded data in reverse order
    const { Restaurant, RestaurantCategory, User, DeliveryPartner } = db;

    await queryInterface.bulkDelete('food_order_items', null, {});
    await queryInterface.bulkDelete('food_orders', null, {});
    await queryInterface.bulkDelete('customization_options', null, {});
    await queryInterface.bulkDelete('menu_item_customizations', null, {});
    await queryInterface.bulkDelete('menu_items', null, {});
    await queryInterface.bulkDelete('menu_categories', null, {});
    await queryInterface.bulkDelete('restaurant_offers', null, {});
    await queryInterface.bulkDelete('delivery_zones', null, {});
    await queryInterface.bulkDelete('restaurant_timings', null, {});
    await queryInterface.bulkDelete('restaurant_category_mapping', null, {});
    await queryInterface.bulkDelete('restaurants', null, {});
    await queryInterface.bulkDelete('restaurant_categories', null, {});
    await queryInterface.bulkDelete('delivery_partners', null, {});
    await queryInterface.bulkDelete('users', null, {});
  }
};
