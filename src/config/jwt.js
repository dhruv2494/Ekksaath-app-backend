require('dotenv').config();

module.exports = {
  secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
  expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-key-change-this',
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',

  // Token types
  types: {
    ACCESS: 'access',
    REFRESH: 'refresh',
    RESET_PASSWORD: 'reset_password',
    VERIFY_EMAIL: 'verify_email'
  },

  // Issuer
  issuer: 'ekksaath-api',

  // Audience
  audience: 'ekksaath-app'
};
