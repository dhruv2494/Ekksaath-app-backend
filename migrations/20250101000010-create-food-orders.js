'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('food_orders', {
      order_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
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
        onDelete: 'NO ACTION'
      },
      delivery_partner_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'delivery_partners',
          key: 'partner_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      order_items: {
        type: Sequelize.JSON,
        allowNull: false,
        comment: 'Array of items with name, quantity, price, customizations'
      },
      subtotal: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      delivery_fee: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.00
      },
      tax_amount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.00
      },
      discount_amount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.00
      },
      total_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      delivery_address: {
        type: Sequelize.JSON,
        allowNull: false
      },
      order_status: {
        type: Sequelize.ENUM(
          'pending',
          'confirmed',
          'preparing',
          'ready_for_pickup',
          'out_for_delivery',
          'delivered',
          'cancelled'
        ),
        defaultValue: 'pending'
      },
      payment_status: {
        type: Sequelize.ENUM('pending', 'paid', 'failed', 'refunded'),
        defaultValue: 'pending'
      },
      special_instructions: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      estimated_delivery_time: {
        type: Sequelize.DATE,
        allowNull: true
      },
      actual_delivery_time: {
        type: Sequelize.DATE,
        allowNull: true
      },
      cancelled_by: {
        type: Sequelize.ENUM('user', 'restaurant', 'admin'),
        allowNull: true
      },
      cancellation_reason: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      restaurant_rating: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      delivery_rating: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      review_comment: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      otp_code: {
        type: Sequelize.STRING(6),
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      },
      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });

    // Add indexes
    await queryInterface.addIndex('food_orders', ['user_id']);
    await queryInterface.addIndex('food_orders', ['restaurant_id']);
    await queryInterface.addIndex('food_orders', ['delivery_partner_id']);
    await queryInterface.addIndex('food_orders', ['order_status']);
    await queryInterface.addIndex('food_orders', ['payment_status']);
    await queryInterface.addIndex('food_orders', ['created_at']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('food_orders');
  }
};
