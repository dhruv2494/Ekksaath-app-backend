const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../../../middleware/authenticate');
const {
  sendOTPValidation,
  verifyOTPValidation,
  registerValidation,
  loginValidation,
  loginWithOTPValidation,
  refreshTokenValidation,
  passwordResetRequestValidation,
  passwordResetValidation,
  updateProfileValidation
} = require('../../../validators/authValidator');

// Import passport only if available (will be installed when social auth is needed)
let passport;
try {
  passport = require('../../../config/passport');
} catch (error) {
  console.log('⚠ Passport not configured. Social authentication routes will be disabled.');
  console.log('  Run: npm install passport passport-google-oauth20 passport-facebook');
}

/**
 * Authentication Routes
 * Base path: /api/auth
 */

/**
 * @route   POST /api/auth/send-otp
 * @desc    Send OTP to phone number
 * @access  Public
 */
router.post('/send-otp', sendOTPValidation, authController.sendOTP);

/**
 * @route   POST /api/auth/verify-otp
 * @desc    Verify OTP
 * @access  Public
 */
router.post('/verify-otp', verifyOTPValidation, authController.verifyOTP);

/**
 * @route   POST /api/auth/register
 * @desc    Register new user
 * @access  Public
 */
router.post('/register', registerValidation, authController.register);

/**
 * @route   POST /api/auth/login
 * @desc    Login with phone/email and password
 * @access  Public
 */
router.post('/login', loginValidation, authController.login);

/**
 * @route   POST /api/auth/login-otp
 * @desc    Login with OTP (passwordless)
 * @access  Public
 */
router.post('/login-otp', loginWithOTPValidation, authController.loginWithOTP);

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh-token', refreshTokenValidation, authController.refreshToken);

/**
 * @route   POST /api/auth/password-reset/request
 * @desc    Request password reset OTP
 * @access  Public
 */
router.post('/password-reset/request', passwordResetRequestValidation, authController.requestPasswordReset);

/**
 * @route   POST /api/auth/password-reset/confirm
 * @desc    Reset password with OTP
 * @access  Public
 */
router.post('/password-reset/confirm', passwordResetValidation, authController.resetPassword);

/**
 * @route   GET /api/auth/profile
 * @desc    Get current user profile
 * @access  Protected
 */
router.get('/profile', authenticate, authController.getProfile);

/**
 * @route   PUT /api/auth/profile
 * @desc    Update user profile
 * @access  Protected
 */
router.put('/profile', authenticate, updateProfileValidation, authController.updateProfile);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Protected
 */
router.post('/logout', authenticate, authController.logout);

/**
 * Social Authentication Routes
 * Only enabled if Passport is configured
 */
if (passport) {
  /**
   * @route   GET /api/auth/google
   * @desc    Initiate Google OAuth login
   * @access  Public
   */
  router.get(
    '/google',
    passport.authenticate('google', { session: false })
  );

  /**
   * @route   GET /api/auth/google/callback
   * @desc    Google OAuth callback
   * @access  Public
   */
  router.get(
    '/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: '/auth/error' }),
    authController.googleCallback
  );

  /**
   * @route   GET /api/auth/facebook
   * @desc    Initiate Facebook OAuth login
   * @access  Public
   */
  router.get(
    '/facebook',
    passport.authenticate('facebook', { session: false, scope: ['email'] })
  );

  /**
   * @route   GET /api/auth/facebook/callback
   * @desc    Facebook OAuth callback
   * @access  Public
   */
  router.get(
    '/facebook/callback',
    passport.authenticate('facebook', { session: false, failureRedirect: '/auth/error' }),
    authController.facebookCallback
  );

  /**
   * @route   POST /api/auth/link-phone
   * @desc    Link phone number to social auth account
   * @access  Protected
   */
  router.post('/link-phone', authenticate, authController.linkPhoneNumber);
}

module.exports = router;
