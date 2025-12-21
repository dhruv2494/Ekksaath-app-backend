'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('food_order_items', {
      order_item_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      order_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'food_orders',
          key: 'order_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      item_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'menu_items',
          key: 'item_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      item_name: {
        type: Sequelize.STRING(150),
        allowNull: false
      },
      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      item_price: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      customizations: {
        type: Sequelize.JSON,
        allowNull: true
      },
      customization_total: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.00
      },
      item_total: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      special_instructions: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false
      }
    });

    await queryInterface.addIndex('food_order_items', ['order_id'], {
      name: 'idx_food_order_items_order'
    });
    await queryInterface.addIndex('food_order_items', ['item_id'], {
      name: 'idx_food_order_items_item'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('food_order_items');
  }
};
