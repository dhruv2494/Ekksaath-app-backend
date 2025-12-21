const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const RestaurantCategory = sequelize.define('RestaurantCategory', {
  category_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  category_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  category_slug: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    comment: 'URL-friendly version of category name'
  },
  icon_url: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Icon image URL for category display'
  },
  display_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Order in which to display categories'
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
  tableName: 'restaurant_categories',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['category_slug']
    },
    {
      fields: ['is_active']
    },
    {
      fields: ['display_order']
    }
  ]
});

module.exports = RestaurantCategory;
