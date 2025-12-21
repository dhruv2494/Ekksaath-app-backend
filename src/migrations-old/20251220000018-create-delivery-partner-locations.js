'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('delivery_partner_locations', {
      location_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      partner_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'delivery_partners',
          key: 'partner_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      order_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'food_orders',
          key: 'order_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      latitude: {
        type: Sequelize.DECIMAL(10, 8),
        allowNull: false
      },
      longitude: {
        type: Sequelize.DECIMAL(11, 8),
        allowNull: false
      },
      accuracy_meters: {
        type: Sequelize.DECIMAL(6, 2),
        allowNull: true
      },
      speed_kmph: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true
      },
      bearing_degrees: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true
      },
      recorded_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false
      }
    });

    await queryInterface.addIndex('delivery_partner_locations', ['partner_id'], {
      name: 'idx_delivery_locations_partner'
    });
    await queryInterface.addIndex('delivery_partner_locations', ['order_id'], {
      name: 'idx_delivery_locations_order'
    });
    await queryInterface.addIndex('delivery_partner_locations', ['recorded_at'], {
      name: 'idx_delivery_locations_time'
    });
    await queryInterface.addIndex('delivery_partner_locations', ['latitude', 'longitude'], {
      name: 'idx_delivery_locations_coords'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('delivery_partner_locations');
  }
};
