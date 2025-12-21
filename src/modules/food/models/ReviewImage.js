const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const ReviewImage = sequelize.define('ReviewImage', {
  image_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  review_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'restaurant_reviews',
      key: 'review_id'
    },
    onDelete: 'CASCADE'
  },
  image_url: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: 'URL of the uploaded review image'
  },
  display_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Order in which to display images (max 5 per review)'
  },
  uploaded_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  tableName: 'review_images',
  timestamps: false,
  underscored: true,
  indexes: [
    {
      fields: ['review_id']
    },
    {
      fields: ['display_order']
    }
  ]
});

module.exports = ReviewImage;
