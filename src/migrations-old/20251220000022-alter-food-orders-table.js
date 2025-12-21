'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add new columns to food_orders table
    await queryInterface.addColumn('food_orders', 'tip_amount', {
      type: Sequelize.DECIMAL(10, 2),
      defaultValue: 0.00,
      comment: 'Tip amount for delivery partner'
    });

    await queryInterface.addColumn('food_orders', 'platform_fee', {
      type: Sequelize.DECIMAL(10, 2),
      defaultValue: 0.00,
      comment: 'Platform service fee'
    });

    await queryInterface.addColumn('food_orders', 'coupon_code', {
      type: Sequelize.STRING(50),
      allowNull: true,
      comment: 'Applied coupon code'
    });

    await queryInterface.addColumn('food_orders', 'delivery_instructions_type', {
      type: Sequelize.ENUM('hand_to_me', 'leave_at_door', 'meet_at_door'),
      defaultValue: 'hand_to_me',
      comment: 'How to deliver the order'
    });

    await queryInterface.addColumn('food_orders', 'delivery_instructions_voice_url', {
      type: Sequelize.TEXT,
      allowNull: true,
      comment: 'Voice instructions URL'
    });

    await queryInterface.addColumn('food_orders', 'cutlery_required', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      comment: 'Whether user requested cutlery'
    });

    await queryInterface.addColumn('food_orders', 'scheduled_delivery_time', {
      type: Sequelize.DATE,
      allowNull: true,
      comment: 'For "Schedule for later" orders'
    });

    await queryInterface.addColumn('food_orders', 'order_for_someone_else_name', {
      type: Sequelize.STRING(100),
      allowNull: true,
      comment: 'If ordering for someone else'
    });

    await queryInterface.addColumn('food_orders', 'order_for_someone_else_phone', {
      type: Sequelize.STRING(15),
      allowNull: true,
      comment: 'Phone number of recipient if ordering for someone else'
    });

    // Add indexes for new columns
    await queryInterface.addIndex('food_orders', ['coupon_code'], {
      name: 'idx_food_orders_coupon'
    });
    await queryInterface.addIndex('food_orders', ['scheduled_delivery_time'], {
      name: 'idx_food_orders_scheduled_time'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove indexes first
    await queryInterface.removeIndex('food_orders', 'idx_food_orders_coupon');
    await queryInterface.removeIndex('food_orders', 'idx_food_orders_scheduled_time');

    // Remove columns
    await queryInterface.removeColumn('food_orders', 'tip_amount');
    await queryInterface.removeColumn('food_orders', 'platform_fee');
    await queryInterface.removeColumn('food_orders', 'coupon_code');
    await queryInterface.removeColumn('food_orders', 'delivery_instructions_type');
    await queryInterface.removeColumn('food_orders', 'delivery_instructions_voice_url');
    await queryInterface.removeColumn('food_orders', 'cutlery_required');
    await queryInterface.removeColumn('food_orders', 'scheduled_delivery_time');
    await queryInterface.removeColumn('food_orders', 'order_for_someone_else_name');
    await queryInterface.removeColumn('food_orders', 'order_for_someone_else_phone');
  }
};
