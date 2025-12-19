const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const ServiceProvider = sequelize.define('ServiceProvider', {
  provider_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  full_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(100)
  },
  phone: {
    type: DataTypes.STRING(15),
    allowNull: false,
    unique: true
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  service_category_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'service_categories',
      key: 'category_id'
    }
  },
  city: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  service_areas: {
    type: DataTypes.JSON,
    defaultValue: [],
    comment: 'Array of service areas stored as JSON'
  },
  base_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  experience_years: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  police_verification_done: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'MANDATORY per business rules'
  },
  police_verification_doc_url: {
    type: DataTypes.TEXT
  },
  current_latitude: {
    type: DataTypes.DECIMAL(10, 8)
  },
  current_longitude: {
    type: DataTypes.DECIMAL(11, 8)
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
  average_rating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0.00
  },
  total_ratings: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  total_bookings: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  profile_picture_url: {
    type: DataTypes.TEXT
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  deleted_at: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'service_providers',
  timestamps: true,
  paranoid: true,
  underscored: true
});

ServiceProvider.prototype.toJSON = function() {
  const values = { ...this.get() };
  delete values.password_hash;
  return values;
};

module.exports = ServiceProvider;
