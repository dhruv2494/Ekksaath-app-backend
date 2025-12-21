const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const Favorite = sequelize.define('Favorite', {
  favorite_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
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
  favorite_type: {
    type: DataTypes.ENUM('restaurant', 'menu_item'),
    allowNull: false,
    comment: 'Type of favorite - restaurant or specific menu item'
  },
  restaurant_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'restaurants',
      key: 'restaurant_id'
    },
    onDelete: 'CASCADE',
    comment: 'Set when favoriting a restaurant'
  },
  item_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'menu_items',
      key: 'item_id'
    },
    onDelete: 'CASCADE',
    comment: 'Set when favoriting a specific menu item'
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  tableName: 'favorites',
  timestamps: false,
  underscored: true,
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['restaurant_id']
    },
    {
      fields: ['item_id']
    },
    {
      unique: true,
      fields: ['user_id', 'favorite_type', 'restaurant_id', 'item_id'],
      name: 'unique_favorite'
    }
  ]
});

module.exports = Favorite;
