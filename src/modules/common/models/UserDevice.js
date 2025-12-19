const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const UserDevice = sequelize.define('UserDevice', {
  device_id: {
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
  device_type: {
    type: DataTypes.ENUM('android', 'ios', 'web'),
    allowNull: false
  },
  device_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  fcm_token: {
    type: DataTypes.STRING(500),
    unique: true,
    allowNull: true
  },
  device_fingerprint: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  app_version: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  os_version: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  last_active_at: {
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
  tableName: 'user_devices',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['fcm_token']
    },
    {
      fields: ['is_active']
    }
  ]
});

module.exports = UserDevice;
