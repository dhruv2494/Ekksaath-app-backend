'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('menu_categories', {
      category_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      restaurant_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'restaurants',
          key: 'restaurant_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      category_name: {
        type: Sequelize.STRING(100),
        allowNull: false,
        comment: 'e.g., "Top Recommendations", "Hot Burger Combo", "Fried Chicken"'
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      display_order: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        comment: 'Order in which to display menu categories'
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
        allowNull: false
      }
    });

    // Add indexes
    await queryInterface.addIndex('menu_categories', ['restaurant_id'], {
      name: 'idx_menu_categories_restaurant'
    });
    await queryInterface.addIndex('menu_categories', ['is_active'], {
      name: 'idx_menu_categories_active'
    });
    await queryInterface.addIndex('menu_categories', ['display_order'], {
      name: 'idx_menu_categories_order'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('menu_categories');
  }
};
