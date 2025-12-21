const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const RestaurantReview = sequelize.define('RestaurantReview', {
  review_id: {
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
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'user_id'
    },
    onDelete: 'CASCADE'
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
  food_rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    },
    comment: 'Food quality rating (1-5 stars)'
  },
  delivery_rating: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1,
      max: 5
    },
    comment: 'Delivery service rating (1-5 stars)'
  },
  overall_rating: {
    type: DataTypes.VIRTUAL,
    get() {
      const foodRating = this.getDataValue('food_rating');
      const deliveryRating = this.getDataValue('delivery_rating');
      if (deliveryRating) {
        return ((foodRating + deliveryRating) / 2.0).toFixed(2);
      }
      return foodRating.toFixed(2);
    }
  },
  review_title: {
    type: DataTypes.STRING(150),
    allowNull: true
  },
  review_text: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  likes_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  is_verified_purchase: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Review is from actual order'
  },
  restaurant_response: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Restaurant owner can respond to reviews'
  },
  restaurant_response_at: {
    type: DataTypes.DATE,
    allowNull: true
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
  tableName: 'restaurant_reviews',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['order_id', 'user_id'],
      name: 'unique_review_per_order'
    },
    {
      fields: ['restaurant_id']
    },
    {
      fields: ['user_id']
    },
    {
      fields: ['food_rating']
    },
    {
      fields: ['created_at']
    }
  ]
});

module.exports = RestaurantReview;
