const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const OtpVerification = sequelize.define('OtpVerification', {
  otp_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  phone: {
    type: DataTypes.STRING(15),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  otp_code: {
    type: DataTypes.STRING(6),
    allowNull: false
  },
  otp_type: {
    type: DataTypes.ENUM('registration', 'login', 'password_reset', 'phone_verification'),
    allowNull: false
  },
  is_verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: false
  },
  verified_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  tableName: 'otp_verifications',
  timestamps: false,
  underscored: true,
  indexes: [
    {
      fields: ['phone']
    },
    {
      fields: ['email']
    },
    {
      fields: ['expires_at']
    }
  ]
});

module.exports = OtpVerification;
