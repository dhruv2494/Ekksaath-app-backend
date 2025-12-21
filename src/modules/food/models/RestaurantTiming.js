const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const RestaurantTiming = sequelize.define('RestaurantTiming', {
  timing_id: {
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
  day_of_week: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 0,
      max: 6
    },
    comment: '0=Sunday, 1=Monday, ..., 6=Saturday'
  },
  opening_time: {
    type: DataTypes.TIME,
    allowNull: false
  },
  closing_time: {
    type: DataTypes.TIME,
    allowNull: false
  },
  is_open: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Can mark specific days as closed (e.g., closed on Sundays)'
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
  tableName: 'restaurant_timings',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['restaurant_id', 'day_of_week'],
      name: 'unique_restaurant_day'
    },
    {
      fields: ['restaurant_id']
    }
  ]
});

module.exports = RestaurantTiming;
