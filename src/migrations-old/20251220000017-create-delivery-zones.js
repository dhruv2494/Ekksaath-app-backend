'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('delivery_zones', {
      zone_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      restaurant_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'restaurants',
          key: 'restaurant_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      zone_name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      city: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      pincodes: {
        type: Sequelize.JSON,
        allowNull: true
      },
      delivery_fee: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      min_order_amount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.00
      },
      estimated_delivery_minutes: {
        type: Sequelize.INTEGER,
        defaultValue: 30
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

    await queryInterface.addIndex('delivery_zones', ['restaurant_id'], {
      name: 'idx_delivery_zones_restaurant'
    });
    await queryInterface.addIndex('delivery_zones', ['city'], {
      name: 'idx_delivery_zones_city'
    });
    await queryInterface.addIndex('delivery_zones', ['is_active'], {
      name: 'idx_delivery_zones_active'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('delivery_zones');
  }
};
