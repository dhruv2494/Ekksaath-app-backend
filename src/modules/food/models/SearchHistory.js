const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const SearchHistory = sequelize.define('SearchHistory', {
  search_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'user_id'
    },
    onDelete: 'CASCADE',
    comment: 'NULL for guest/anonymous searches'
  },
  search_query: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'The search term entered by user'
  },
  search_type: {
    type: DataTypes.ENUM('restaurant', 'cuisine', 'dish'),
    defaultValue: 'restaurant',
    comment: 'What type of search was performed'
  },
  result_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Number of results found'
  },
  clicked_result_id: {
    type: DataTypes.UUID,
    allowNull: true,
    comment: 'restaurant_id or item_id that user clicked'
  },
  clicked_result_type: {
    type: DataTypes.ENUM('restaurant', 'menu_item'),
    allowNull: true
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  tableName: 'search_history',
  timestamps: false,
  underscored: true,
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['search_query']
    },
    {
      fields: ['created_at']
    }
  ]
});

module.exports = SearchHistory;
