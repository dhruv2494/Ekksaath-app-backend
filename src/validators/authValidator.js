const { body, param, validationResult } = require('express-validator');
const { isValidOTPFormat } = require('../utils/otp');

/**
 * Authentication Validation Schemas
 * Using express-validator for request validation
 */

/**
 * Validate request and return errors if any
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      })),
      timestamp: new Date().toISOString()
    });
  }
  next();
};

/**
 * Send OTP Validation
 */
const sendOTPValidation = [
  body('phone')
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/).withMessage('Invalid Indian phone number format'),
  body('otp_type')
    .notEmpty().withMessage('OTP type is required')
    .isIn(['registration', 'login', 'password_reset', 'phone_verification'])
    .withMessage('Invalid OTP type'),
  body('email')
    .optional()
    .isEmail().withMessage('Invalid email format'),
  validate
];

/**
 * Verify OTP Validation
 */
const verifyOTPValidation = [
  body('phone')
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/).withMessage('Invalid Indian phone number format'),
  body('otp_code')
    .notEmpty().withMessage('OTP code is required')
    .isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
    .isNumeric().withMessage('OTP must contain only numbers'),
  body('otp_type')
    .notEmpty().withMessage('OTP type is required')
    .isIn(['registration', 'login', 'password_reset', 'phone_verification'])
    .withMessage('Invalid OTP type'),
  validate
];

/**
 * Register Validation
 */
const registerValidation = [
  body('phone')
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/).withMessage('Invalid Indian phone number format'),
  body('full_name')
    .notEmpty().withMessage('Full name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s]+$/).withMessage('Full name can only contain letters and spaces'),
  body('email')
    .optional()
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  body('otp_code')
    .notEmpty().withMessage('OTP code is required')
    .isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
    .isNumeric().withMessage('OTP must contain only numbers'),
  body('referral_code')
    .optional()
    .isLength({ min: 6, max: 10 }).withMessage('Invalid referral code format'),
  validate
];

/**
 * Login Validation
 */
const loginValidation = [
  body('login_id')
    .notEmpty().withMessage('Phone number or email is required'),
  body('password')
    .notEmpty().withMessage('Password is required'),
  validate
];

/**
 * Login with OTP Validation
 */
const loginWithOTPValidation = [
  body('phone')
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/).withMessage('Invalid Indian phone number format'),
  body('otp_code')
    .notEmpty().withMessage('OTP code is required')
    .isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
    .isNumeric().withMessage('OTP must contain only numbers'),
  validate
];

/**
 * Refresh Token Validation
 */
const refreshTokenValidation = [
  body('refresh_token')
    .notEmpty().withMessage('Refresh token is required'),
  validate
];

/**
 * Password Reset Request Validation
 */
const passwordResetRequestValidation = [
  body('phone')
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/).withMessage('Invalid Indian phone number format'),
  validate
];

/**
 * Password Reset Validation
 */
const passwordResetValidation = [
  body('phone')
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/).withMessage('Invalid Indian phone number format'),
  body('otp_code')
    .notEmpty().withMessage('OTP code is required')
    .isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
    .isNumeric().withMessage('OTP must contain only numbers'),
  body('new_password')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  validate
];

/**
 * Update Profile Validation
 */
const updateProfileValidation = [
  body('full_name')
    .optional()
    .isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s]+$/).withMessage('Full name can only contain letters and spaces'),
  body('email')
    .optional()
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),
  body('gender')
    .optional()
    .isIn(['male', 'female', 'other']).withMessage('Invalid gender value'),
  body('date_of_birth')
    .optional()
    .isISO8601().withMessage('Invalid date format'),
  validate
];

module.exports = {
  sendOTPValidation,
  verifyOTPValidation,
  registerValidation,
  loginValidation,
  loginWithOTPValidation,
  refreshTokenValidation,
  passwordResetRequestValidation,
  passwordResetValidation,
  updateProfileValidation
};
