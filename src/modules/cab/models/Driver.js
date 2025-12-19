const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const Driver = sequelize.define('Driver', {
  driver_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  full_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: true,
    validate: {
      isEmail: true
    }
  },
  phone: {
    type: DataTypes.STRING(15),
    allowNull: false,
    unique: true,
    validate: {
      is: /^[+]?[0-9]{10,15}$/
    }
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  vehicle_type_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'vehicle_types',
      key: 'type_id'
    }
  },
  vehicle_make: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  vehicle_model: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  vehicle_number: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  vehicle_color: {
    type: DataTypes.STRING(30),
    allowNull: true
  },
  license_number: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  current_latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: true
  },
  current_longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: true
  },
  is_online: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_on_ride: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  average_rating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0.00,
    validate: {
      min: 0,
      max: 5
    }
  },
  total_ratings: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  total_rides: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  wallet_balance: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00
  },
  profile_picture_url: {
    type: DataTypes.TEXT,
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
  },
  deleted_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'drivers',
  timestamps: true,
  paranoid: true,
  underscored: true,
  indexes: [
    {
      fields: ['phone']
    },
    {
      fields: ['vehicle_number']
    },
    {
      fields: ['is_online']
    },
    {
      fields: ['is_active']
    },
    {
      fields: ['is_on_ride']
    },
    {
      fields: ['current_latitude', 'current_longitude']
    }
  ]
});

// Hide password in JSON responses
Driver.prototype.toJSON = function() {
  const values = { ...this.get() };
  delete values.password_hash;
  return values;
};

module.exports = Driver;
