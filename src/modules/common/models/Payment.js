const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const Payment = sequelize.define('Payment', {
  payment_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  payable_type: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: 'food_order, cab_booking, doctor_appointment, etc.'
  },
  payable_id: {
    type: DataTypes.UUID,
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
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  payment_method: {
    type: DataTypes.ENUM('wallet', 'card', 'upi', 'netbanking', 'cod', 'mixed'),
    allowNull: false
  },
  payment_status: {
    type: DataTypes.ENUM('pending', 'processing', 'success', 'failed', 'refunded'),
    defaultValue: 'pending'
  },
  transaction_id: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Gateway transaction ID'
  },
  gateway_name: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'razorpay, paytm, etc.'
  },
  gateway_response: {
    type: DataTypes.JSON,
    allowNull: true
  },
  refund_amount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00
  },
  refund_reason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  paid_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  refunded_at: {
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
  tableName: 'payments',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['payable_type', 'payable_id']
    },
    {
      fields: ['user_id']
    },
    {
      fields: ['payment_status']
    },
    {
      fields: ['transaction_id']
    }
  ]
});

module.exports = Payment;
