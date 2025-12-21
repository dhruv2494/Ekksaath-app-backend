'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('restaurant_reviews', {
      review_id: {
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
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'user_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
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
      food_rating: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      delivery_rating: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      review_title: {
        type: Sequelize.STRING(150),
        allowNull: true
      },
      review_text: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      likes_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      is_verified_purchase: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      restaurant_response: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      restaurant_response_at: {
        type: Sequelize.DATE,
        allowNull: true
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

    await queryInterface.addIndex('restaurant_reviews', ['order_id', 'user_id'], {
      unique: true,
      name: 'idx_restaurant_reviews_unique_order_user'
    });
    await queryInterface.addIndex('restaurant_reviews', ['restaurant_id'], {
      name: 'idx_restaurant_reviews_restaurant'
    });
    await queryInterface.addIndex('restaurant_reviews', ['user_id'], {
      name: 'idx_restaurant_reviews_user'
    });
    await queryInterface.addIndex('restaurant_reviews', ['food_rating'], {
      name: 'idx_restaurant_reviews_food_rating'
    });
    await queryInterface.addIndex('restaurant_reviews', ['created_at'], {
      name: 'idx_restaurant_reviews_created'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('restaurant_reviews');
  }
};
