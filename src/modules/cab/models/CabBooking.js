const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const CabBooking = sequelize.define('CabBooking', {
  booking_id: {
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
    }
  },
  driver_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'drivers',
      key: 'driver_id'
    }
  },
  vehicle_type_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'vehicle_types',
      key: 'type_id'
    }
  },
  pickup_latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: false
  },
  pickup_longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: false
  },
  pickup_address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  dropoff_latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: false
  },
  dropoff_longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: false
  },
  dropoff_address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  estimated_distance_km: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  actual_distance_km: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  estimated_duration_minutes: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  actual_duration_minutes: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  estimated_fare: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  final_fare: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  surge_multiplier: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 1.00
  },
  booking_status: {
    type: DataTypes.ENUM(
      'searching',
      'accepted',
      'driver_arrived',
      'started',
      'completed',
      'cancelled'
    ),
    defaultValue: 'searching'
  },
  payment_status: {
    type: DataTypes.ENUM('pending', 'paid', 'failed', 'refunded'),
    defaultValue: 'pending'
  },
  payment_method: {
    type: DataTypes.ENUM('wallet', 'card', 'upi', 'cash'),
    allowNull: true
  },
  otp_code: {
    type: DataTypes.STRING(6),
    allowNull: true
  },
  special_requests: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  cancelled_by: {
    type: DataTypes.ENUM('user', 'driver', 'admin'),
    allowNull: true
  },
  cancellation_reason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  driver_rating: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1,
      max: 5
    }
  },
  review_comment: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  started_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  completed_at: {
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
  tableName: 'cab_bookings',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['driver_id']
    },
    {
      fields: ['booking_status']
    },
    {
      fields: ['payment_status']
    },
    {
      fields: ['created_at']
    }
  ]
});

module.exports = CabBooking;
