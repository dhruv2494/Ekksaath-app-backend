'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('drivers', {
      driver_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      full_name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      email: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      phone: {
        type: Sequelize.STRING(15),
        allowNull: false,
        unique: true
      },
      password_hash: {
        type: Sequelize.STRING(255),
        allowNull: false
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
      vehicle_make: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      vehicle_model: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      vehicle_number: {
        type: Sequelize.STRING(20),
        allowNull: false,
        unique: true
      },
      vehicle_color: {
        type: Sequelize.STRING(30),
        allowNull: true
      },
      license_number: {
        type: Sequelize.STRING(50),
        allowNull: false
      },
      current_latitude: {
        type: Sequelize.DECIMAL(10, 8),
        allowNull: true
      },
      current_longitude: {
        type: Sequelize.DECIMAL(11, 8),
        allowNull: true
      },
      is_online: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      is_verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      is_on_ride: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      average_rating: {
        type: Sequelize.DECIMAL(3, 2),
        defaultValue: 0.00
      },
      total_ratings: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      total_rides: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      wallet_balance: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.00
      },
      profile_picture_url: {
        type: Sequelize.TEXT,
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
    await queryInterface.addIndex('drivers', ['phone']);
    await queryInterface.addIndex('drivers', ['vehicle_number']);
    await queryInterface.addIndex('drivers', ['is_online']);
    await queryInterface.addIndex('drivers', ['is_active']);
    await queryInterface.addIndex('drivers', ['is_on_ride']);
    await queryInterface.addIndex('drivers', ['current_latitude', 'current_longitude']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('drivers');
  }
};
