'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add new columns to restaurants table
    await queryInterface.addColumn('restaurants', 'banner_image_url', {
      type: Sequelize.TEXT,
      allowNull: true,
      comment: 'Header banner image for restaurant page'
    });

    await queryInterface.addColumn('restaurants', 'logo_url', {
      type: Sequelize.TEXT,
      allowNull: true,
      comment: 'Restaurant logo (separate from restaurant_image_url)'
    });

    await queryInterface.addColumn('restaurants', 'description', {
      type: Sequelize.TEXT,
      allowNull: true,
      comment: 'Restaurant description'
    });

    await queryInterface.addColumn('restaurants', 'is_accepting_orders', {
      type: Sequelize.BOOLEAN,
      defaultValue: true,
      comment: 'Whether restaurant is currently accepting orders (separate from is_open)'
    });

    await queryInterface.addColumn('restaurants', 'trust_score', {
      type: Sequelize.DECIMAL(3, 2),
      defaultValue: 0.00,
      comment: '0-5 rating for trust badges'
    });

    await queryInterface.addColumn('restaurants', 'on_time_preparation_percentage', {
      type: Sequelize.DECIMAL(5, 2),
      defaultValue: 0.00,
      comment: 'Percentage of orders prepared on time'
    });

    await queryInterface.addColumn('restaurants', 'low_plastic_packaging', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      comment: 'Trust badge - uses low plastic packaging'
    });

    await queryInterface.addColumn('restaurants', 'total_orders_completed', {
      type: Sequelize.INTEGER,
      defaultValue: 0,
      comment: 'Total number of successfully completed orders'
    });

    await queryInterface.addColumn('restaurants', 'complaints_count', {
      type: Sequelize.INTEGER,
      defaultValue: 0,
      comment: 'Number of complaints received'
    });

    // Add indexes for new columns
    await queryInterface.addIndex('restaurants', ['is_accepting_orders'], {
      name: 'idx_restaurants_accepting_orders'
    });
    await queryInterface.addIndex('restaurants', ['trust_score'], {
      name: 'idx_restaurants_trust_score'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove indexes first
    await queryInterface.removeIndex('restaurants', 'idx_restaurants_accepting_orders');
    await queryInterface.removeIndex('restaurants', 'idx_restaurants_trust_score');

    // Remove columns
    await queryInterface.removeColumn('restaurants', 'banner_image_url');
    await queryInterface.removeColumn('restaurants', 'logo_url');
    await queryInterface.removeColumn('restaurants', 'description');
    await queryInterface.removeColumn('restaurants', 'is_accepting_orders');
    await queryInterface.removeColumn('restaurants', 'trust_score');
    await queryInterface.removeColumn('restaurants', 'on_time_preparation_percentage');
    await queryInterface.removeColumn('restaurants', 'low_plastic_packaging');
    await queryInterface.removeColumn('restaurants', 'total_orders_completed');
    await queryInterface.removeColumn('restaurants', 'complaints_count');
  }
};
