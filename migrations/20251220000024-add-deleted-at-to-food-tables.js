'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tables = [
      'restaurant_timings',
      'delivery_zones',
      'restaurant_offers',
      'search_history'
    ];

    for (const table of tables) {
      // Check if column exists before adding
      const tableDescription = await queryInterface.describeTable(table);
      if (!tableDescription.deleted_at) {
        await queryInterface.addColumn(table, 'deleted_at', {
          type: Sequelize.DATE,
          allowNull: true
        });
      }
    }
  },

  down: async (queryInterface, Sequelize) => {
    const tables = [
      'restaurant_timings',
      'delivery_zones',
      'restaurant_offers',
      'search_history'
    ];

    for (const table of tables) {
      await queryInterface.removeColumn(table, 'deleted_at');
    }
  }
};
