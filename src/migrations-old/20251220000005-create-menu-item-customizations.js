'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('menu_item_customizations', {
      customization_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      item_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'menu_items',
          key: 'item_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      customization_name: {
        type: Sequelize.STRING(100),
        allowNull: false,
        comment: 'e.g., "Size", "Toppings", "Cheese Level"'
      },
      customization_type: {
        type: Sequelize.ENUM('single_select', 'multi_select', 'quantity'),
        defaultValue: 'single_select',
        comment: 'single_select: radio, multi_select: checkbox, quantity: number input'
      },
      is_required: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        comment: 'Whether customer must select this customization'
      },
      min_selections: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        comment: 'Minimum number of options to select (for multi_select)'
      },
      max_selections: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'Maximum number of options to select (NULL = unlimited for multi_select)'
      },
      display_order: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false
      }
    });

    // Add indexes
    await queryInterface.addIndex('menu_item_customizations', ['item_id'], {
      name: 'idx_menu_customizations_item'
    });
    await queryInterface.addIndex('menu_item_customizations', ['display_order'], {
      name: 'idx_menu_customizations_order'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('menu_item_customizations');
  }
};
