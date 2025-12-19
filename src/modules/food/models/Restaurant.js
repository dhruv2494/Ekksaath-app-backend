const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const Restaurant = sequelize.define('Restaurant', {
  restaurant_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  owner_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  restaurant_name: {
    type: DataTypes.STRING(150),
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
    validate: {
      is: /^[+]?[0-9]{10,15}$/
    }
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  city: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  pincode: {
    type: DataTypes.STRING(10),
    allowNull: false
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: false
  },
  longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: false
  },
  cuisine_types: {
    type: DataTypes.JSON,
    defaultValue: [],
    comment: 'Array of cuisine types stored as JSON'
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
  commission_rate: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 15.00,
    validate: {
      min: 0,
      max: 100
    }
  },
  is_verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_open: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  opening_time: {
    type: DataTypes.TIME,
    allowNull: true
  },
  closing_time: {
    type: DataTypes.TIME,
    allowNull: true
  },
  min_order_amount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00
  },
  delivery_radius_km: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 5.00
  },
  avg_preparation_time_minutes: {
    type: DataTypes.INTEGER,
    defaultValue: 30
  },
  restaurant_image_url: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  fssai_license: {
    type: DataTypes.STRING(50),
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
  tableName: 'restaurants',
  timestamps: true,
  paranoid: true,
  underscored: true,
  indexes: [
    {
      fields: ['city']
    },
    {
      fields: ['pincode']
    },
    {
      fields: ['is_active']
    },
    {
      fields: ['is_open']
    },
    {
      fields: ['latitude', 'longitude']
    }
  ]
});

// Hide password in JSON responses
Restaurant.prototype.toJSON = function() {
  const values = { ...this.get() };
  delete values.password_hash;
  return values;
};

module.exports = Restaurant;
