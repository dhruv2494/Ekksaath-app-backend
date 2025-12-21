const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const MenuItem = sequelize.define('MenuItem', {
  item_id: {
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
  category_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'menu_categories',
      key: 'category_id'
    },
    onDelete: 'SET NULL'
  },
  item_name: {
    type: DataTypes.STRING(150),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  discount_percentage: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0.00,
    validate: {
      min: 0,
      max: 100
    }
  },
  final_price: {
    type: DataTypes.VIRTUAL,
    get() {
      const price = parseFloat(this.getDataValue('price'));
      const discount = parseFloat(this.getDataValue('discount_percentage'));
      return (price - (price * discount / 100)).toFixed(2);
    }
  },
  item_image_url: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  is_vegetarian: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_available: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  stock_quantity: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'NULL means unlimited stock'
  },
  preparation_time_minutes: {
    type: DataTypes.INTEGER,
    defaultValue: 15
  },
  calories: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  spice_level: {
    type: DataTypes.ENUM('mild', 'medium', 'hot', 'very_hot'),
    allowNull: true
  },
  item_type: {
    type: DataTypes.ENUM('food', 'beverage', 'dessert', 'combo'),
    defaultValue: 'food'
  },
  average_rating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0.00,
    validate: {
      min: 0,
      max: 5
    }
  },
  total_ratings: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  display_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0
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
  },
  deleted_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'menu_items',
  timestamps: true,
  paranoid: true,
  underscored: true,
  indexes: [
    {
      fields: ['restaurant_id']
    },
    {
      fields: ['category_id']
    },
    {
      fields: ['is_available']
    },
    {
      fields: ['is_vegetarian']
    },
    {
      fields: ['price']
    },
    {
      fields: ['average_rating']
    },
    {
      fields: ['is_active']
    }
  ]
});

module.exports = MenuItem;
