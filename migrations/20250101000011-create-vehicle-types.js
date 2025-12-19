'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vehicle_types', {
      type_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      vehicle_type: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
        comment: 'bike, auto, car, xl'
      },
      display_name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      base_fare: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      per_km_rate: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      per_minute_rate: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      min_fare: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      cancellation_fee: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.00
      },
      surge_multiplier: {
        type: Sequelize.DECIMAL(3, 2),
        defaultValue: 1.00,
        comment: 'Multiplier for surge pricing'
      },
      capacity: {
        type: Sequelize.INTEGER,
        defaultValue: 4,
        comment: 'Number of passengers'
      },
      icon_url: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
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
    await queryInterface.addIndex('vehicle_types', ['vehicle_type']);
    await queryInterface.addIndex('vehicle_types', ['is_active']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vehicle_types');
  }
};
