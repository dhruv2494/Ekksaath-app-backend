'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('restaurant_offers', {
      offer_id: {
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
      offer_title: {
        type: Sequelize.STRING(150),
        allowNull: false
      },
      offer_description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      offer_type: {
        type: Sequelize.ENUM('percentage_off', 'flat_discount', 'free_item', 'buy_x_get_y'),
        allowNull: false
      },
      discount_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      min_order_amount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.00
      },
      applicable_items: {
        type: Sequelize.JSON,
        allowNull: true
      },
      banner_image_url: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      valid_from: {
        type: Sequelize.DATE,
        allowNull: false
      },
      valid_until: {
        type: Sequelize.DATE,
        allowNull: false
      },
      is_active: {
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
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
        allowNull: false
      }
    });

    await queryInterface.addIndex('restaurant_offers', ['restaurant_id'], {
      name: 'idx_restaurant_offers_restaurant'
    });
    await queryInterface.addIndex('restaurant_offers', ['is_active'], {
      name: 'idx_restaurant_offers_active'
    });
    await queryInterface.addIndex('restaurant_offers', ['valid_from', 'valid_until'], {
      name: 'idx_restaurant_offers_validity'
    });
    await queryInterface.addIndex('restaurant_offers', ['display_order'], {
      name: 'idx_restaurant_offers_order'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('restaurant_offers');
  }
};
