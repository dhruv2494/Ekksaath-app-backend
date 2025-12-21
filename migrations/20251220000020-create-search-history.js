'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('search_history', {
      search_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'user_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      search_query: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      search_type: {
        type: Sequelize.ENUM('restaurant', 'cuisine', 'dish'),
        defaultValue: 'restaurant'
      },
      result_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      clicked_result_id: {
        type: Sequelize.UUID,
        allowNull: true
      },
      clicked_result_type: {
        type: Sequelize.ENUM('restaurant', 'menu_item'),
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false
      }
    });

    await queryInterface.addIndex('search_history', ['user_id'], {
      name: 'idx_search_history_user'
    });
    await queryInterface.addIndex('search_history', ['search_query'], {
      name: 'idx_search_history_query'
    });
    await queryInterface.addIndex('search_history', ['created_at'], {
      name: 'idx_search_history_created'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('search_history');
  }
};
