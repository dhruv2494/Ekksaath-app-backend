const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const DeliveryZone = sequelize.define('DeliveryZone', {
  zone_id: {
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
  zone_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: 'e.g., "Downtown", "Zone 1", "5km radius"'
  },
  city: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  pincodes: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Array of pincodes covered in this zone'
  },
  delivery_fee: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Delivery charge for this zone'
  },
  min_order_amount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
    comment: 'Minimum order value for delivery in this zone'
  },
  estimated_delivery_minutes: {
    type: DataTypes.INTEGER,
    defaultValue: 30,
    comment: 'Estimated delivery time for this zone'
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
  tableName: 'delivery_zones',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['restaurant_id']
    },
    {
      fields: ['city']
    },
    {
      fields: ['is_active']
    }
  ]
});

module.exports = DeliveryZone;
