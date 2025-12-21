const { sequelize } = require('../config/sequelize');

// Import Common/Core Models
const User = require('../modules/common/models/User');
const UserAddress = require('../modules/common/models/UserAddress');
const UserDevice = require('../modules/common/models/UserDevice');
const City = require('../modules/common/models/City');
const OtpVerification = require('../modules/common/models/OtpVerification');
const WalletTransaction = require('../modules/common/models/WalletTransaction');
const Payment = require('../modules/common/models/Payment');

// Import Food Module Models - Core
const Restaurant = require('../modules/food/models/Restaurant');
const FoodOrder = require('../modules/food/models/FoodOrder');
const DeliveryPartner = require('../modules/food/models/DeliveryPartner');

// Import Food Module Models - Menu System
const RestaurantCategory = require('../modules/food/models/RestaurantCategory');
const RestaurantCategoryMapping = require('../modules/food/models/RestaurantCategoryMapping');
const MenuCategory = require('../modules/food/models/MenuCategory');
const MenuItem = require('../modules/food/models/MenuItem');
const MenuItemCustomization = require('../modules/food/models/MenuItemCustomization');
const CustomizationOption = require('../modules/food/models/CustomizationOption');

// Import Food Module Models - Cart & Orders
const Cart = require('../modules/food/models/Cart');
const CartItem = require('../modules/food/models/CartItem');
const FoodOrderItem = require('../modules/food/models/FoodOrderItem');

// Import Food Module Models - Coupons & Offers
const Coupon = require('../modules/food/models/Coupon');
const CouponUsage = require('../modules/food/models/CouponUsage');
const RestaurantOffer = require('../modules/food/models/RestaurantOffer');

// Import Food Module Models - Reviews
const RestaurantReview = require('../modules/food/models/RestaurantReview');
const ReviewImage = require('../modules/food/models/ReviewImage');
const ReviewLike = require('../modules/food/models/ReviewLike');

// Import Food Module Models - Advanced Features
const RestaurantTiming = require('../modules/food/models/RestaurantTiming');
const DeliveryZone = require('../modules/food/models/DeliveryZone');
const DeliveryPartnerLocation = require('../modules/food/models/DeliveryPartnerLocation');
const Favorite = require('../modules/food/models/Favorite');
const SearchHistory = require('../modules/food/models/SearchHistory');

// Import Cab Module Models
const VehicleType = require('../modules/cab/models/VehicleType');
const Driver = require('../modules/cab/models/Driver');
const CabBooking = require('../modules/cab/models/CabBooking');

// Import Doctor Module Models
// TEMPORARILY DISABLED: Missing doctor_specializations table dependency
// const Doctor = require('../modules/doctor/models/Doctor');

// Import Lab Module Models
// TEMPORARILY DISABLED: Missing dependencies
// const Lab = require('../modules/lab/models/Lab');

// Import Medicine Module Models
// TEMPORARILY DISABLED: Missing dependencies
// const Pharmacy = require('../modules/medicine/models/Pharmacy');

// Import Travel Module Models
const TravelBooking = require('../modules/travel/models/TravelBooking');

// Import Hotel Module Models
// TEMPORARILY DISABLED: Missing dependencies
// const Hotel = require('../modules/hotel/models/Hotel');

// Import Home Service Module Models
// TEMPORARILY DISABLED: Missing dependencies
// const ServiceProvider = require('../modules/homeService/models/ServiceProvider');

/**
 * Define Model Associations
 * This section defines the relationships between models
 */
const defineAssociations = () => {
  // User Associations
  User.hasMany(UserAddress, { foreignKey: 'user_id', as: 'addresses' });
  User.hasMany(UserDevice, { foreignKey: 'user_id', as: 'devices' });
  User.hasMany(WalletTransaction, { foreignKey: 'user_id', as: 'walletTransactions' });
  User.hasMany(Payment, { foreignKey: 'user_id', as: 'payments' });
  User.hasMany(FoodOrder, { foreignKey: 'user_id', as: 'foodOrders' });
  User.hasMany(CabBooking, { foreignKey: 'user_id', as: 'cabBookings' });
  User.hasMany(TravelBooking, { foreignKey: 'user_id', as: 'travelBookings' });

  // UserAddress Associations
  UserAddress.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

  // UserDevice Associations
  UserDevice.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

  // WalletTransaction Associations
  WalletTransaction.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

  // Payment Associations
  Payment.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

  // ====================
  // FOOD MODULE ASSOCIATIONS
  // ====================

  // Restaurant Associations
  Restaurant.hasMany(MenuCategory, { foreignKey: 'restaurant_id', as: 'menuCategories' });
  Restaurant.hasMany(MenuItem, { foreignKey: 'restaurant_id', as: 'menuItems' });
  Restaurant.hasMany(RestaurantTiming, { foreignKey: 'restaurant_id', as: 'timings' });
  Restaurant.hasMany(DeliveryZone, { foreignKey: 'restaurant_id', as: 'deliveryZones' });
  Restaurant.hasMany(RestaurantOffer, { foreignKey: 'restaurant_id', as: 'offers' });
  Restaurant.hasMany(RestaurantReview, { foreignKey: 'restaurant_id', as: 'reviews' });
  Restaurant.hasMany(FoodOrder, { foreignKey: 'restaurant_id', as: 'orders' });
  Restaurant.hasMany(Cart, { foreignKey: 'restaurant_id', as: 'carts' });
  Restaurant.hasMany(Favorite, { foreignKey: 'restaurant_id', as: 'favorites' });
  Restaurant.belongsToMany(RestaurantCategory, {
    through: RestaurantCategoryMapping,
    foreignKey: 'restaurant_id',
    otherKey: 'category_id',
    as: 'categories'
  });

  // Restaurant Category Associations
  RestaurantCategory.belongsToMany(Restaurant, {
    through: RestaurantCategoryMapping,
    foreignKey: 'category_id',
    otherKey: 'restaurant_id',
    as: 'restaurants'
  });

  // Menu Category Associations
  MenuCategory.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });
  MenuCategory.hasMany(MenuItem, { foreignKey: 'category_id', as: 'menuItems' });

  // Menu Item Associations
  MenuItem.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });
  MenuItem.belongsTo(MenuCategory, { foreignKey: 'category_id', as: 'category' });
  MenuItem.hasMany(MenuItemCustomization, { foreignKey: 'item_id', as: 'customizations' });
  MenuItem.hasMany(CartItem, { foreignKey: 'item_id', as: 'cartItems' });
  MenuItem.hasMany(FoodOrderItem, { foreignKey: 'item_id', as: 'orderItems' });
  MenuItem.hasMany(Favorite, { foreignKey: 'item_id', as: 'favorites' });

  // Menu Item Customization Associations
  MenuItemCustomization.belongsTo(MenuItem, { foreignKey: 'item_id', as: 'menuItem' });
  MenuItemCustomization.hasMany(CustomizationOption, { foreignKey: 'customization_id', as: 'options' });

  // Customization Option Associations
  CustomizationOption.belongsTo(MenuItemCustomization, { foreignKey: 'customization_id', as: 'customization' });

  // Cart Associations
  Cart.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  Cart.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });
  Cart.hasMany(CartItem, { foreignKey: 'cart_id', as: 'items' });

  // Cart Item Associations
  CartItem.belongsTo(Cart, { foreignKey: 'cart_id', as: 'cart' });
  CartItem.belongsTo(MenuItem, { foreignKey: 'item_id', as: 'menuItem' });

  // Food Order Associations
  FoodOrder.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  FoodOrder.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });
  FoodOrder.belongsTo(DeliveryPartner, { foreignKey: 'delivery_partner_id', as: 'deliveryPartner' });
  FoodOrder.hasMany(FoodOrderItem, { foreignKey: 'order_id', as: 'items' });
  FoodOrder.hasOne(RestaurantReview, { foreignKey: 'order_id', as: 'review' });
  FoodOrder.hasMany(CouponUsage, { foreignKey: 'order_id', as: 'couponUsages' });
  FoodOrder.hasMany(DeliveryPartnerLocation, { foreignKey: 'order_id', as: 'deliveryLocations' });

  // Food Order Item Associations
  FoodOrderItem.belongsTo(FoodOrder, { foreignKey: 'order_id', as: 'order' });
  FoodOrderItem.belongsTo(MenuItem, { foreignKey: 'item_id', as: 'menuItem' });

  // Delivery Partner Associations
  DeliveryPartner.hasMany(FoodOrder, { foreignKey: 'delivery_partner_id', as: 'deliveries' });
  DeliveryPartner.hasMany(DeliveryPartnerLocation, { foreignKey: 'partner_id', as: 'locations' });

  // Delivery Partner Location Associations
  DeliveryPartnerLocation.belongsTo(DeliveryPartner, { foreignKey: 'partner_id', as: 'partner' });
  DeliveryPartnerLocation.belongsTo(FoodOrder, { foreignKey: 'order_id', as: 'order' });

  // Coupon Associations
  Coupon.hasMany(CouponUsage, { foreignKey: 'coupon_id', as: 'usages' });

  // Coupon Usage Associations
  CouponUsage.belongsTo(Coupon, { foreignKey: 'coupon_id', as: 'coupon' });
  CouponUsage.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  CouponUsage.belongsTo(FoodOrder, { foreignKey: 'order_id', as: 'order' });

  // Restaurant Offer Associations
  RestaurantOffer.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });

  // Restaurant Review Associations
  RestaurantReview.belongsTo(FoodOrder, { foreignKey: 'order_id', as: 'order' });
  RestaurantReview.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  RestaurantReview.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });
  RestaurantReview.hasMany(ReviewImage, { foreignKey: 'review_id', as: 'images' });
  RestaurantReview.belongsToMany(User, {
    through: ReviewLike,
    foreignKey: 'review_id',
    otherKey: 'user_id',
    as: 'likedByUsers'
  });

  // Review Image Associations
  ReviewImage.belongsTo(RestaurantReview, { foreignKey: 'review_id', as: 'review' });

  // Review Like Associations
  ReviewLike.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  ReviewLike.belongsTo(RestaurantReview, { foreignKey: 'review_id', as: 'review' });

  // Restaurant Timing Associations
  RestaurantTiming.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });

  // Delivery Zone Associations
  DeliveryZone.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });

  // Favorite Associations
  Favorite.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  Favorite.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });
  Favorite.belongsTo(MenuItem, { foreignKey: 'item_id', as: 'menuItem' });

  // Search History Associations
  SearchHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

  // User Associations (Food Module)
  User.hasMany(Cart, { foreignKey: 'user_id', as: 'carts' });
  User.hasMany(RestaurantReview, { foreignKey: 'user_id', as: 'restaurantReviews' });
  User.hasMany(CouponUsage, { foreignKey: 'user_id', as: 'couponUsages' });
  User.hasMany(Favorite, { foreignKey: 'user_id', as: 'favorites' });
  User.hasMany(SearchHistory, { foreignKey: 'user_id', as: 'searchHistory' });
  User.belongsToMany(RestaurantReview, {
    through: ReviewLike,
    foreignKey: 'user_id',
    otherKey: 'review_id',
    as: 'likedReviews'
  });

  // Cab Module Associations
  Driver.belongsTo(VehicleType, { foreignKey: 'vehicle_type_id', as: 'vehicleType' });

  CabBooking.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  CabBooking.belongsTo(Driver, { foreignKey: 'driver_id', as: 'driver' });
  CabBooking.belongsTo(VehicleType, { foreignKey: 'vehicle_type_id', as: 'vehicleType' });

  Driver.hasMany(CabBooking, { foreignKey: 'driver_id', as: 'bookings' });
  VehicleType.hasMany(CabBooking, { foreignKey: 'vehicle_type_id', as: 'bookings' });
  VehicleType.hasMany(Driver, { foreignKey: 'vehicle_type_id', as: 'drivers' });

  // Travel Module Associations
  TravelBooking.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

  // Note: Additional associations will be added as more models are created
  // Doctor, Lab, Medicine, Hotel, and HomeService associations will follow similar patterns
};

// Define all associations
defineAssociations();

/**
 * Database synchronization and initialization
 */
const initializeDatabase = async () => {
  try {
    // Test the connection
    await sequelize.authenticate();
    console.log('✓ Database connection established successfully.');

    // Sync all models with database
    // In production, use migrations instead of sync
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: false });
      console.log('✓ All models synchronized with database.');
    }

    return true;
  } catch (error) {
    console.error('✗ Unable to connect to database:', error);
    throw error;
  }
};

/**
 * Export all models and utilities
 */
module.exports = {
  // Sequelize instance
  sequelize,

  // Common Models
  User,
  UserAddress,
  UserDevice,
  City,
  OtpVerification,
  WalletTransaction,
  Payment,

  // Food Module - Core
  Restaurant,
  FoodOrder,
  DeliveryPartner,

  // Food Module - Menu System
  RestaurantCategory,
  RestaurantCategoryMapping,
  MenuCategory,
  MenuItem,
  MenuItemCustomization,
  CustomizationOption,

  // Food Module - Cart & Orders
  Cart,
  CartItem,
  FoodOrderItem,

  // Food Module - Coupons & Offers
  Coupon,
  CouponUsage,
  RestaurantOffer,

  // Food Module - Reviews
  RestaurantReview,
  ReviewImage,
  ReviewLike,

  // Food Module - Advanced Features
  RestaurantTiming,
  DeliveryZone,
  DeliveryPartnerLocation,
  Favorite,
  SearchHistory,

  // Cab Module
  VehicleType,
  Driver,
  CabBooking,

  // Doctor Module
  // Doctor, // TEMPORARILY DISABLED

  // Lab Module
  // Lab, // TEMPORARILY DISABLED

  // Medicine Module
  // Pharmacy, // TEMPORARILY DISABLED

  // Travel Module
  TravelBooking,

  // Hotel Module
  // Hotel, // TEMPORARILY DISABLED

  // Home Service Module
  // ServiceProvider, // TEMPORARILY DISABLED

  // Utilities
  initializeDatabase
};
