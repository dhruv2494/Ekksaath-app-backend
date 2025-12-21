'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('menu_items', {
      item_id: {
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
      category_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'menu_categories',
          key: 'category_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      item_name: {
        type: Sequelize.STRING(150),
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      price: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      discount_percentage: {
        type: Sequelize.DECIMAL(5, 2),
        defaultValue: 0.00
      },
      item_image_url: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      is_vegetarian: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      is_available: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      stock_quantity: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'NULL means unlimited stock'
      },
      preparation_time_minutes: {
        type: Sequelize.INTEGER,
        defaultValue: 15
      },
      calories: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      spice_level: {
        type: Sequelize.ENUM('mild', 'medium', 'hot', 'very_hot'),
        allowNull: true
      },
      item_type: {
        type: Sequelize.ENUM('food', 'beverage', 'dessert', 'combo'),
        defaultValue: 'food'
      },
      average_rating: {
        type: Sequelize.DECIMAL(3, 2),
        defaultValue: 0.00
      },
      total_ratings: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      display_order: {
        type: Sequelize.INTEGER,
        defaultValue: 0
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
      },
      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });

    // Add indexes
    await queryInterface.addIndex('menu_items', ['restaurant_id'], {
      name: 'idx_menu_items_restaurant'
    });
    await queryInterface.addIndex('menu_items', ['category_id'], {
      name: 'idx_menu_items_category'
    });
    await queryInterface.addIndex('menu_items', ['is_available'], {
      name: 'idx_menu_items_available'
    });
    await queryInterface.addIndex('menu_items', ['is_vegetarian'], {
      name: 'idx_menu_items_vegetarian'
    });
    await queryInterface.addIndex('menu_items', ['price'], {
      name: 'idx_menu_items_price'
    });
    await queryInterface.addIndex('menu_items', ['average_rating'], {
      name: 'idx_menu_items_rating'
    });
    await queryInterface.addIndex('menu_items', ['is_active'], {
      name: 'idx_menu_items_active'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('menu_items');
  }
};
