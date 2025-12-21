'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('customization_options', {
      option_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      customization_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'menu_item_customizations',
          key: 'customization_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      option_name: {
        type: Sequelize.STRING(100),
        allowNull: false,
        comment: 'e.g., "Large", "Extra Cheese", "No Onions"'
      },
      price_adjustment: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.00,
        comment: 'Additional cost (+2.00) or discount (-1.00)'
      },
      is_default: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        comment: 'Pre-selected option'
      },
      is_available: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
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
    await queryInterface.addIndex('customization_options', ['customization_id'], {
      name: 'idx_customization_options_customization'
    });
    await queryInterface.addIndex('customization_options', ['is_available'], {
      name: 'idx_customization_options_available'
    });
    await queryInterface.addIndex('customization_options', ['display_order'], {
      name: 'idx_customization_options_order'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('customization_options');
  }
};
