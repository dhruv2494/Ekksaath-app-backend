const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const CouponUsage = sequelize.define('CouponUsage', {
  usage_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  coupon_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'coupons',
      key: 'coupon_id'
    },
    onDelete: 'CASCADE'
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'user_id'
    },
    onDelete: 'CASCADE'
  },
  order_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'food_orders',
      key: 'order_id'
    },
    onDelete: 'CASCADE'
  },
  discount_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Actual discount amount applied to this order'
  },
  used_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  tableName: 'coupon_usage',
  timestamps: false,
  underscored: true,
  indexes: [
    {
      fields: ['coupon_id']
    },
    {
      fields: ['user_id']
    },
    {
      fields: ['order_id']
    },
    {
      fields: ['used_at']
    }
  ]
});

module.exports = CouponUsage;
