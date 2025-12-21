const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const ReviewLike = sequelize.define('ReviewLike', {
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    primaryKey: true,
    references: {
      model: 'users',
      key: 'user_id'
    },
    onDelete: 'CASCADE'
  },
  review_id: {
    type: DataTypes.UUID,
    allowNull: false,
    primaryKey: true,
    references: {
      model: 'restaurant_reviews',
      key: 'review_id'
    },
    onDelete: 'CASCADE'
  },
  liked_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  tableName: 'review_likes',
  timestamps: false,
  underscored: true,
  indexes: [
    {
      fields: ['review_id']
    },
    {
      fields: ['user_id']
    }
  ]
});

module.exports = ReviewLike;
