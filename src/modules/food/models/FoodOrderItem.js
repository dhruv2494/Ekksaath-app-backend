const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const FoodOrderItem = sequelize.define('FoodOrderItem', {
  order_item_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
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
  item_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'menu_items',
      key: 'item_id'
    },
    onDelete: 'SET NULL',
    comment: 'Can be NULL if item is deleted after order'
  },
  item_name: {
    type: DataTypes.STRING(150),
    allowNull: false,
    comment: 'Store item name for historical accuracy even if item is deleted'
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  item_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Price at time of order'
  },
  customizations: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Array of customization details with names and prices'
  },
  customization_total: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00
  },
  item_total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '(item_price + customization_total) * quantity'
  },
  special_instructions: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  tableName: 'food_order_items',
  timestamps: false,
  underscored: true,
  indexes: [
    {
      fields: ['order_id']
    },
    {
      fields: ['item_id']
    }
  ]
});

module.exports = FoodOrderItem;
