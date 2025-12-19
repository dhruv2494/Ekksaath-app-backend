'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('restaurants', {
      restaurant_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      owner_name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      restaurant_name: {
        type: Sequelize.STRING(150),
        allowNull: false
      },
      email: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      phone: {
        type: Sequelize.STRING(15),
        allowNull: false
      },
      password_hash: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      city: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      pincode: {
        type: Sequelize.STRING(10),
        allowNull: false
      },
      latitude: {
        type: Sequelize.DECIMAL(10, 8),
        allowNull: false
      },
      longitude: {
        type: Sequelize.DECIMAL(11, 8),
        allowNull: false
      },
      cuisine_types: {
        type: Sequelize.JSON,
        defaultValue: '[]',
        comment: 'Array of cuisine types stored as JSON'
      },
      average_rating: {
        type: Sequelize.DECIMAL(3, 2),
        defaultValue: 0.00
      },
      total_ratings: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      commission_rate: {
        type: Sequelize.DECIMAL(5, 2),
        defaultValue: 15.00
      },
      is_verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      is_open: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      opening_time: {
        type: Sequelize.TIME,
        allowNull: true
      },
      closing_time: {
        type: Sequelize.TIME,
        allowNull: true
      },
      min_order_amount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.00
      },
      delivery_radius_km: {
        type: Sequelize.DECIMAL(5, 2),
        defaultValue: 5.00
      },
      avg_preparation_time_minutes: {
        type: Sequelize.INTEGER,
        defaultValue: 30
      },
      restaurant_image_url: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      fssai_license: {
        type: Sequelize.STRING(50),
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
    await queryInterface.addIndex('restaurants', ['city']);
    await queryInterface.addIndex('restaurants', ['pincode']);
    await queryInterface.addIndex('restaurants', ['is_active']);
    await queryInterface.addIndex('restaurants', ['is_open']);
    await queryInterface.addIndex('restaurants', ['latitude', 'longitude']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('restaurants');
  }
};
