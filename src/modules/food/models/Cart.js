const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const Cart = sequelize.define('Cart', {
  cart_id: {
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
    },
    onDelete: 'CASCADE'
  },
  restaurant_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'restaurants',
      key: 'restaurant_id'
    },
    onDelete: 'CASCADE',
    comment: 'Cart is tied to one restaurant - cannot mix items from different restaurants'
  },
  session_id: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'For guest users (if implemented)'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'User can have only ONE active cart at a time'
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Cart expires after 24 hours of inactivity'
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
  tableName: 'carts',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['restaurant_id']
    },
    {
      fields: ['is_active']
    },
    {
      unique: true,
      fields: ['user_id', 'is_active'],
      where: {
        is_active: true
      },
      name: 'unique_active_cart_per_user'
    }
  ]
});

module.exports = Cart;
