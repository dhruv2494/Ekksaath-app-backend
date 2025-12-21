const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/sequelize');

const MenuItemCustomization = sequelize.define('MenuItemCustomization', {
  customization_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  item_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'menu_items',
      key: 'item_id'
    },
    onDelete: 'CASCADE'
  },
  customization_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: 'e.g., "Size", "Toppings", "Cheese Level"'
  },
  customization_type: {
    type: DataTypes.ENUM('single_select', 'multi_select', 'quantity'),
    defaultValue: 'single_select',
    comment: 'single_select: radio, multi_select: checkbox, quantity: number input'
  },
  is_required: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Whether customer must select this customization'
  },
  min_selections: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Minimum number of options to select (for multi_select)'
  },
  max_selections: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Maximum number of options to select (NULL = unlimited for multi_select)'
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
  tableName: 'menu_item_customizations',
  timestamps: false,
  underscored: true,
  indexes: [
    {
      fields: ['item_id']
    },
    {
      fields: ['display_order']
    }
  ]
});

module.exports = MenuItemCustomization;
