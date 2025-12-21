const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const DeliveryPartnerLocation = sequelize.define('DeliveryPartnerLocation', {
  location_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  partner_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'delivery_partners',
      key: 'partner_id'
    },
    onDelete: 'CASCADE'
  },
  order_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'food_orders',
      key: 'order_id'
    },
    onDelete: 'SET NULL',
    comment: 'Link to active order if delivering'
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: false
  },
  longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: false
  },
  accuracy_meters: {
    type: DataTypes.DECIMAL(6, 2),
    allowNull: true,
    comment: 'GPS accuracy in meters'
  },
  speed_kmph: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    comment: 'Current speed in km/h'
  },
  bearing_degrees: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    comment: 'Direction of travel in degrees (0-360)'
  },
  recorded_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false,
    comment: 'Timestamp of GPS reading'
  }
}, {
  tableName: 'delivery_partner_locations',
  timestamps: false,
  underscored: true,
  indexes: [
    {
      fields: ['partner_id']
    },
    {
      fields: ['order_id']
    },
    {
      fields: ['recorded_at']
    },
    {
      fields: ['latitude', 'longitude']
    }
  ]
});

module.exports = DeliveryPartnerLocation;
