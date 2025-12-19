const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const TravelBooking = sequelize.define('TravelBooking', {
  booking_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'user_id'
    }
  },
  booking_type: {
    type: DataTypes.ENUM('bus', 'train', 'flight'),
    allowNull: false
  },
  travel_date: {
    type: DataTypes.DATE,
    allowNull: false
  },
  from_location: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  to_location: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  passenger_details: {
    type: DataTypes.JSON,
    allowNull: false,
    comment: 'Array of passenger information'
  },
  total_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  booking_status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'cancelled', 'completed'),
    defaultValue: 'pending'
  },
  payment_status: {
    type: DataTypes.ENUM('pending', 'paid', 'failed', 'refunded'),
    defaultValue: 'pending'
  },
  pnr_number: {
    type: DataTypes.STRING(50),
    allowNull: true,
    unique: true
  },
  api_provider: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Third-party API provider name'
  },
  api_booking_id: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  api_response: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Store full API response for reference'
  },
  cancellation_reason: {
    type: DataTypes.TEXT
  },
  refund_amount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'travel_bookings',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['booking_type']
    },
    {
      fields: ['booking_status']
    },
    {
      fields: ['pnr_number']
    }
  ]
});

module.exports = TravelBooking;
