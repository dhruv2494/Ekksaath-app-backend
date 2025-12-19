const express = require('express');
const router = express.Router();

/**
 * Common/Core Routes
 * Includes: Auth, Users, Wallet, Payments, Notifications, etc.
 */

// Health check for common module
router.get('/health', (req, res) => {
  res.json({ module: 'common', status: 'OK' });
});

// TODO: Add route implementations
// - POST /auth/register
// - POST /auth/login
// - POST /auth/send-otp
// - POST /auth/verify-otp
// - GET /users/:id
// - PUT /users/:id
// - GET /wallet/balance
// - POST /wallet/add-money
// - GET /payments/history
// - GET /notifications
// - POST /addresses
// - GET /addresses
// - PUT /addresses/:id
// - DELETE /addresses/:id

module.exports = router;
