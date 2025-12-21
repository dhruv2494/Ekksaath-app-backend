const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const Coupon = sequelize.define('Coupon', {
  coupon_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  coupon_code: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    comment: 'e.g., WELCOME50, PIZZA10'
  },
  coupon_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: 'Display name for the coupon'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Detailed description of the offer'
  },
  discount_type: {
    type: DataTypes.ENUM('percentage', 'fixed_amount', 'free_delivery'),
    allowNull: false
  },
  discount_value: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '50 for "50%", 100 for "₹100 off"'
  },
  max_discount_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: 'Maximum discount cap for percentage-based coupons'
  },
  min_order_amount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
    comment: 'Minimum order value to use coupon'
  },
  applicable_to: {
    type: DataTypes.ENUM('all', 'specific_restaurants', 'specific_categories', 'first_order'),
    defaultValue: 'all'
  },
  restaurant_ids: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Array of restaurant UUIDs if applicable_to = specific_restaurants'
  },
  category_ids: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Array of category UUIDs if applicable_to = specific_categories'
  },
  usage_limit_total: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Total number of times coupon can be used globally (NULL = unlimited)'
  },
  usage_limit_per_user: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    comment: 'Number of times each user can use this coupon'
  },
  total_used: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Counter for total usage'
  },
  valid_from: {
    type: DataTypes.DATE,
    allowNull: false
  },
  valid_until: {
    type: DataTypes.DATE,
    allowNull: false
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  tableName: 'coupons',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['coupon_code']
    },
    {
      fields: ['is_active']
    },
    {
      fields: ['valid_from', 'valid_until']
    }
  ]
});

module.exports = Coupon;
