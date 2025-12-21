const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const RestaurantCategoryMapping = sequelize.define('RestaurantCategoryMapping', {
  restaurant_id: {
    type: DataTypes.UUID,
    allowNull: false,
    primaryKey: true,
    references: {
      model: 'restaurants',
      key: 'restaurant_id'
    },
    onDelete: 'CASCADE'
  },
  category_id: {
    type: DataTypes.UUID,
    allowNull: false,
    primaryKey: true,
    references: {
      model: 'restaurant_categories',
      key: 'category_id'
    },
    onDelete: 'CASCADE'
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  tableName: 'restaurant_category_mapping',
  timestamps: false,
  underscored: true,
  indexes: [
    {
      fields: ['restaurant_id']
    },
    {
      fields: ['category_id']
    }
  ]
});

module.exports = RestaurantCategoryMapping;
