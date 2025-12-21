'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('review_likes', {
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        references: {
          model: 'users',
          key: 'user_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      review_id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        references: {
          model: 'restaurant_reviews',
          key: 'review_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      liked_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false
      }
    });

    await queryInterface.addIndex('review_likes', ['review_id'], {
      name: 'idx_review_likes_review'
    });
    await queryInterface.addIndex('review_likes', ['user_id'], {
      name: 'idx_review_likes_user'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('review_likes');
  }
};
