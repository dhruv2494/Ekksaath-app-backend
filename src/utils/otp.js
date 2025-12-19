/**
 * OTP Generation and Validation Utilities
 */

/**
 * Generate 6-digit OTP
 * @returns {String} 6-digit OTP
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Generate OTP expiry time
 * @param {Number} minutes - Minutes until expiry
 * @returns {Date} Expiry date
 */
const generateOTPExpiry = (minutes = null) => {
  const expiryMinutes = minutes || parseInt(process.env.OTP_EXPIRY_MINUTES) || 10;
  return new Date(Date.now() + expiryMinutes * 60 * 1000);
};

/**
 * Check if OTP is expired
 * @param {Date} expiryDate - OTP expiry date
 * @returns {Boolean} True if expired
 */
const isOTPExpired = (expiryDate) => {
  return new Date() > new Date(expiryDate);
};

/**
 * Validate OTP format
 * @param {String} otp - OTP to validate
 * @returns {Boolean} True if valid format
 */
const isValidOTPFormat = (otp) => {
  return /^\d{6}$/.test(otp);
};

module.exports = {
  generateOTP,
  generateOTPExpiry,
  isOTPExpired,
  isValidOTPFormat
};
