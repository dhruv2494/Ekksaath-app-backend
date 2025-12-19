'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('otp_verifications', {
      otp_id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      phone: {
        type: Sequelize.STRING(15),
        allowNull: false
      },
      email: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      otp_code: {
        type: Sequelize.STRING(6),
        allowNull: false
      },
      otp_type: {
        type: Sequelize.ENUM('registration', 'login', 'password_reset', 'phone_verification'),
        allowNull: false
      },
      is_verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      expires_at: {
        type: Sequelize.DATE,
        allowNull: false
      },
      verified_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // Add indexes
    await queryInterface.addIndex('otp_verifications', ['phone']);
    await queryInterface.addIndex('otp_verifications', ['email']);
    await queryInterface.addIndex('otp_verifications', ['expires_at']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('otp_verifications');
  }
};
