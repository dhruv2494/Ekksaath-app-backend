'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('coupons', {
      coupon_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      coupon_code: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true
      },
      coupon_name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      discount_type: {
        type: Sequelize.ENUM('percentage', 'fixed_amount', 'free_delivery'),
        allowNull: false
      },
      discount_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      max_discount_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      min_order_amount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.00
      },
      applicable_to: {
        type: Sequelize.ENUM('all', 'specific_restaurants', 'specific_categories', 'first_order'),
        defaultValue: 'all'
      },
      restaurant_ids: {
        type: Sequelize.JSON,
        allowNull: true
      },
      category_ids: {
        type: Sequelize.JSON,
        allowNull: true
      },
      usage_limit_total: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      usage_limit_per_user: {
        type: Sequelize.INTEGER,
        defaultValue: 1
      },
      total_used: {
        type: Sequelize.INTEGER,
        defaultValue: 0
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

    await queryInterface.addIndex('coupons', ['coupon_code'], {
      unique: true,
      name: 'idx_coupons_code_unique'
    });
    await queryInterface.addIndex('coupons', ['is_active'], {
      name: 'idx_coupons_active'
    });
    await queryInterface.addIndex('coupons', ['valid_from', 'valid_until'], {
      name: 'idx_coupons_validity'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('coupons');
  }
};
