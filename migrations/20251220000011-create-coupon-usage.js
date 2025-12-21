'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('coupon_usage', {
      usage_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      coupon_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'coupons',
          key: 'coupon_id'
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
      discount_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      used_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false
      }
    });

    await queryInterface.addIndex('coupon_usage', ['coupon_id'], {
      name: 'idx_coupon_usage_coupon'
    });
    await queryInterface.addIndex('coupon_usage', ['user_id'], {
      name: 'idx_coupon_usage_user'
    });
    await queryInterface.addIndex('coupon_usage', ['order_id'], {
      name: 'idx_coupon_usage_order'
    });
    await queryInterface.addIndex('coupon_usage', ['used_at'], {
      name: 'idx_coupon_usage_date'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('coupon_usage');
  }
};
