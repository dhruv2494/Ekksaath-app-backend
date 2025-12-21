'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('review_images', {
      image_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      review_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'restaurant_reviews',
          key: 'review_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      image_url: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      display_order: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      uploaded_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false
      }
    });

    await queryInterface.addIndex('review_images', ['review_id'], {
      name: 'idx_review_images_review'
    });
    await queryInterface.addIndex('review_images', ['display_order'], {
      name: 'idx_review_images_order'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('review_images');
  }
};
