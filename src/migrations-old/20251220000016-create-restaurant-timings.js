'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('restaurant_timings', {
      timing_id: {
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
      day_of_week: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      opening_time: {
        type: Sequelize.TIME,
        allowNull: false
      },
      closing_time: {
        type: Sequelize.TIME,
        allowNull: false
      },
      is_open: {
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

    await queryInterface.addIndex('restaurant_timings', ['restaurant_id', 'day_of_week'], {
      unique: true,
      name: 'idx_restaurant_timings_unique_rest_day'
    });
    await queryInterface.addIndex('restaurant_timings', ['restaurant_id'], {
      name: 'idx_restaurant_timings_restaurant'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('restaurant_timings');
  }
};
