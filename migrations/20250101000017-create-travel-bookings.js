'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('travel_bookings', {
      booking_id: {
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
      booking_type: {
        type: Sequelize.ENUM('bus', 'train', 'flight'),
        allowNull: false
      },
      travel_date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      from_location: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      to_location: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      passenger_details: {
        type: Sequelize.JSON,
        allowNull: false,
        comment: 'Array of passenger information'
      },
      total_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      booking_status: {
        type: Sequelize.ENUM('pending', 'confirmed', 'cancelled', 'completed'),
        defaultValue: 'pending'
      },
      payment_status: {
        type: Sequelize.ENUM('pending', 'paid', 'failed', 'refunded'),
        defaultValue: 'pending'
      },
      pnr_number: {
        type: Sequelize.STRING(50),
        allowNull: true,
        unique: true
      },
      api_provider: {
        type: Sequelize.STRING(50),
        allowNull: true,
        comment: 'Third-party API provider name'
      },
      api_booking_id: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      api_response: {
        type: Sequelize.JSON,
        allowNull: true,
        comment: 'Store full API response for reference'
      },
      cancellation_reason: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      refund_amount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.00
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
      }
    });

    // Add indexes
    await queryInterface.addIndex('travel_bookings', ['user_id']);
    await queryInterface.addIndex('travel_bookings', ['booking_type']);
    await queryInterface.addIndex('travel_bookings', ['booking_status']);
    await queryInterface.addIndex('travel_bookings', ['pnr_number']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('travel_bookings');
  }
};
