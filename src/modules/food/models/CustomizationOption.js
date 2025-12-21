const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const CustomizationOption = sequelize.define('CustomizationOption', {
  option_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  customization_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'menu_item_customizations',
      key: 'customization_id'
    },
    onDelete: 'CASCADE'
  },
  option_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: 'e.g., "Large", "Extra Cheese", "No Onions"'
  },
  price_adjustment: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
    comment: 'Additional cost (+2.00) or discount (-1.00)'
  },
  is_default: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Pre-selected option'
  },
  is_available: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  display_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  tableName: 'customization_options',
  timestamps: false,
  underscored: true,
  indexes: [
    {
      fields: ['customization_id']
    },
    {
      fields: ['is_available']
    },
    {
      fields: ['display_order']
    }
  ]
});

module.exports = CustomizationOption;
