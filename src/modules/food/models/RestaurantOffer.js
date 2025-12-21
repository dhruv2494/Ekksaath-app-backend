const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const RestaurantOffer = sequelize.define('RestaurantOffer', {
  offer_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  restaurant_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'restaurants',
      key: 'restaurant_id'
    },
    onDelete: 'CASCADE'
  },
  offer_title: {
    type: DataTypes.STRING(150),
    allowNull: false,
    comment: 'e.g., "Flat $40 Off above $100"'
  },
  offer_description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  offer_type: {
    type: DataTypes.ENUM('percentage_off', 'flat_discount', 'free_item', 'buy_x_get_y'),
    allowNull: false
  },
  discount_value: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: 'Discount amount or percentage'
  },
  min_order_amount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00
  },
  applicable_items: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Array of menu_item UUIDs if offer applies to specific items only'
  },
  banner_image_url: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Promotional banner for the offer'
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
  display_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Order to display multiple offers'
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
  tableName: 'restaurant_offers',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['restaurant_id']
    },
    {
      fields: ['is_active']
    },
    {
      fields: ['valid_from', 'valid_until']
    },
    {
      fields: ['display_order']
    }
  ]
});

module.exports = RestaurantOffer;
