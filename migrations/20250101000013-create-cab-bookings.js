'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('cab_bookings', {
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
      driver_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'drivers',
          key: 'driver_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      vehicle_type_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'vehicle_types',
          key: 'type_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      pickup_latitude: {
        type: Sequelize.DECIMAL(10, 8),
        allowNull: false
      },
      pickup_longitude: {
        type: Sequelize.DECIMAL(11, 8),
        allowNull: false
      },
      pickup_address: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      dropoff_latitude: {
        type: Sequelize.DECIMAL(10, 8),
        allowNull: false
      },
      dropoff_longitude: {
        type: Sequelize.DECIMAL(11, 8),
        allowNull: false
      },
      dropoff_address: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      estimated_distance_km: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      actual_distance_km: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      estimated_duration_minutes: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      actual_duration_minutes: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      estimated_fare: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      final_fare: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      surge_multiplier: {
        type: Sequelize.DECIMAL(3, 2),
        defaultValue: 1.00
      },
      booking_status: {
        type: Sequelize.ENUM(
          'searching',
          'accepted',
          'driver_arrived',
          'started',
          'completed',
          'cancelled'
        ),
        defaultValue: 'searching'
      },
      payment_status: {
        type: Sequelize.ENUM('pending', 'paid', 'failed', 'refunded'),
        defaultValue: 'pending'
      },
      payment_method: {
        type: Sequelize.ENUM('wallet', 'card', 'upi', 'cash'),
        allowNull: true
      },
      otp_code: {
        type: Sequelize.STRING(6),
        allowNull: true
      },
      special_requests: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      cancelled_by: {
        type: Sequelize.ENUM('user', 'driver', 'admin'),
        allowNull: true
      },
      cancellation_reason: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      driver_rating: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      review_comment: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      started_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      completed_at: {
        type: Sequelize.DATE,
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
    await queryInterface.addIndex('cab_bookings', ['user_id']);
    await queryInterface.addIndex('cab_bookings', ['driver_id']);
    await queryInterface.addIndex('cab_bookings', ['booking_status']);
    await queryInterface.addIndex('cab_bookings', ['payment_status']);
    await queryInterface.addIndex('cab_bookings', ['created_at']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('cab_bookings');
  }
};
