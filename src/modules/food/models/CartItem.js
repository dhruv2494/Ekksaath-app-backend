const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const CartItem = sequelize.define('CartItem', {
  cart_item_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  cart_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'carts',
      key: 'cart_id'
    },
    onDelete: 'CASCADE'
  },
  item_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'menu_items',
      key: 'item_id'
    },
    onDelete: 'CASCADE'
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    validate: {
      min: 1
    }
  },
  item_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Price at time of adding to cart (for price history)'
  },
  customizations: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Array of {customization_id, customization_name, option_id, option_name, price_adjustment}'
  },
  customization_total: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
    comment: 'Sum of all customization price adjustments'
  },
  item_total: {
    type: DataTypes.VIRTUAL,
    get() {
      const itemPrice = parseFloat(this.getDataValue('item_price'));
      const customizationTotal = parseFloat(this.getDataValue('customization_total'));
      const quantity = parseInt(this.getDataValue('quantity'));
      return ((itemPrice + customizationTotal) * quantity).toFixed(2);
    }
  },
  special_instructions: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'e.g., "No onions please", "Extra spicy"'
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
  tableName: 'cart_items',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['cart_id']
    },
    {
      fields: ['item_id']
    }
  ]
});

module.exports = CartItem;
