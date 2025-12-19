const { sequelize } = require('../config/sequelize');

// Import Common/Core Models
const User = require('../modules/common/models/User');
const UserAddress = require('../modules/common/models/UserAddress');
const UserDevice = require('../modules/common/models/UserDevice');
const City = require('../modules/common/models/City');
const OtpVerification = require('../modules/common/models/OtpVerification');
const WalletTransaction = require('../modules/common/models/WalletTransaction');
const Payment = require('../modules/common/models/Payment');

// Import Food Module Models
const Restaurant = require('../modules/food/models/Restaurant');
const FoodOrder = require('../modules/food/models/FoodOrder');
const DeliveryPartner = require('../modules/food/models/DeliveryPartner');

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

  // Food Module Associations
  FoodOrder.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  FoodOrder.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });
  FoodOrder.belongsTo(DeliveryPartner, { foreignKey: 'delivery_partner_id', as: 'deliveryPartner' });

  Restaurant.hasMany(FoodOrder, { foreignKey: 'restaurant_id', as: 'orders' });
  DeliveryPartner.hasMany(FoodOrder, { foreignKey: 'delivery_partner_id', as: 'deliveries' });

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

  // Food Module
  Restaurant,
  FoodOrder,
  DeliveryPartner,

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
