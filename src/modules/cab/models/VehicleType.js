const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const VehicleType = sequelize.define('VehicleType', {
  type_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  vehicle_type: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false,
    comment: 'bike, auto, car, xl'
  },
  display_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  base_fare: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  per_km_rate: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  per_minute_rate: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  min_fare: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  cancellation_fee: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00
  },
  surge_multiplier: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 1.00,
    comment: 'Multiplier for surge pricing'
  },
  capacity: {
    type: DataTypes.INTEGER,
    defaultValue: 4,
    comment: 'Number of passengers'
  },
  icon_url: {
    type: DataTypes.TEXT,
    allowNull: true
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
  tableName: 'vehicle_types',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['vehicle_type']
    },
    {
      fields: ['is_active']
    }
  ]
});

module.exports = VehicleType;
