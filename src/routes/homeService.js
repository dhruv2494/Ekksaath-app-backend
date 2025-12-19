const express = require('express');
const router = express.Router();

/**
 * Home Service Module Routes
 * On-demand home services (electrician, plumber, etc.)
 */

// Health check
router.get('/health', (req, res) => {
  res.json({ module: 'home-service', status: 'OK' });
});

// TODO: Add route implementations
// - GET /categories - Get service categories
// - GET /services - Get services by category
// - GET /providers - Search service providers
// - GET /providers/:id - Get provider details
// - POST /bookings - Book service
// - GET /bookings/:id - Get booking details
// - PUT /bookings/:id/cancel - Cancel booking
// - GET /bookings - Get booking history
// - POST /bookings/:id/rate - Rate provider
// - POST /bookings/:id/sos - Trigger SOS

// Service provider routes (admin-appointed only)
// - POST /providers/login
// - GET /providers/bookings
// - PUT /providers/bookings/:id/accept
// - PUT /providers/location - Update location

module.exports = router;
