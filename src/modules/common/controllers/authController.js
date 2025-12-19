const authService = require('../../../services/authService');
const otpService = require('../../../services/otpService');
const socialAuthService = require('../../../services/socialAuthService');
const { successResponse, errorResponse } = require('../../../utils/response');

/**
 * Authentication Controllers
 * Handle HTTP requests for authentication endpoints
 */

/**
 * Send OTP
 * POST /api/auth/send-otp
 */
const sendOTP = async (req, res) => {
  try {
    const { phone, otp_type, email } = req.body;

    const result = await otpService.sendOTP(phone, otp_type, email);

    return successResponse(
      res,
      result,
      'OTP sent successfully',
      200
    );
  } catch (error) {
    console.error('Send OTP Error:', error);
    return errorResponse(
      res,
      error.message || 'Failed to send OTP',
      500
    );
  }
};

/**
 * Verify OTP
 * POST /api/auth/verify-otp
 */
const verifyOTP = async (req, res) => {
  try {
    const { phone, otp_code, otp_type } = req.body;

    await otpService.verifyOTP(phone, otp_code, otp_type);

    return successResponse(
      res,
      { verified: true },
      'OTP verified successfully',
      200
    );
  } catch (error) {
    console.error('Verify OTP Error:', error);
    return errorResponse(
      res,
      error.message || 'Failed to verify OTP',
      400
    );
  }
};

/**
 * Register new user
 * POST /api/auth/register
 */
const register = async (req, res) => {
  try {
    const { phone, full_name, email, password, otp_code, referral_code } = req.body;

    const result = await authService.register({
      phone,
      full_name,
      email,
      password,
      otp_code,
      referral_code
    });

    return successResponse(
      res,
      result,
      'Registration successful',
      201
    );
  } catch (error) {
    console.error('Registration Error:', error);
    return errorResponse(
      res,
      error.message || 'Registration failed',
      400
    );
  }
};

/**
 * Login with password
 * POST /api/auth/login
 */
const login = async (req, res) => {
  try {
    const { login_id, password } = req.body;

    const result = await authService.login(login_id, password);

    return successResponse(
      res,
      result,
      'Login successful',
      200
    );
  } catch (error) {
    console.error('Login Error:', error);
    return errorResponse(
      res,
      error.message || 'Login failed',
      401
    );
  }
};

/**
 * Login with OTP (passwordless)
 * POST /api/auth/login-otp
 */
const loginWithOTP = async (req, res) => {
  try {
    const { phone, otp_code } = req.body;

    const result = await authService.loginWithOTP(phone, otp_code);

    return successResponse(
      res,
      result,
      'Login successful',
      200
    );
  } catch (error) {
    console.error('Login with OTP Error:', error);
    return errorResponse(
      res,
      error.message || 'Login failed',
      401
    );
  }
};

/**
 * Refresh access token
 * POST /api/auth/refresh-token
 */
const refreshToken = async (req, res) => {
  try {
    const { refresh_token } = req.body;

    const result = await authService.refreshAccessToken(refresh_token);

    return successResponse(
      res,
      result,
      'Token refreshed successfully',
      200
    );
  } catch (error) {
    console.error('Refresh Token Error:', error);
    return errorResponse(
      res,
      error.message || 'Failed to refresh token',
      401
    );
  }
};

/**
 * Request password reset
 * POST /api/auth/password-reset/request
 */
const requestPasswordReset = async (req, res) => {
  try {
    const { phone } = req.body;

    const result = await authService.requestPasswordReset(phone);

    return successResponse(
      res,
      result,
      'Password reset OTP sent successfully',
      200
    );
  } catch (error) {
    console.error('Password Reset Request Error:', error);
    return errorResponse(
      res,
      error.message || 'Failed to send password reset OTP',
      400
    );
  }
};

/**
 * Reset password
 * POST /api/auth/password-reset/confirm
 */
const resetPassword = async (req, res) => {
  try {
    const { phone, otp_code, new_password } = req.body;

    await authService.resetPassword(phone, otp_code, new_password);

    return successResponse(
      res,
      { success: true },
      'Password reset successfully',
      200
    );
  } catch (error) {
    console.error('Password Reset Error:', error);
    return errorResponse(
      res,
      error.message || 'Failed to reset password',
      400
    );
  }
};

/**
 * Get current user profile
 * GET /api/auth/profile
 * (Protected route)
 */
const getProfile = async (req, res) => {
  try {
    const userId = req.userId; // Set by authenticate middleware

    const user = await authService.getProfile(userId);

    return successResponse(
      res,
      { user },
      'Profile retrieved successfully',
      200
    );
  } catch (error) {
    console.error('Get Profile Error:', error);
    return errorResponse(
      res,
      error.message || 'Failed to retrieve profile',
      400
    );
  }
};

/**
 * Update user profile
 * PUT /api/auth/profile
 * (Protected route)
 */
const updateProfile = async (req, res) => {
  try {
    const userId = req.userId; // Set by authenticate middleware
    const updateData = req.body;

    const user = await authService.updateProfile(userId, updateData);

    return successResponse(
      res,
      { user },
      'Profile updated successfully',
      200
    );
  } catch (error) {
    console.error('Update Profile Error:', error);
    return errorResponse(
      res,
      error.message || 'Failed to update profile',
      400
    );
  }
};

/**
 * Logout (optional - client-side token removal)
 * POST /api/auth/logout
 * (Protected route)
 */
const logout = async (req, res) => {
  try {
    // In JWT-based auth, logout is typically handled client-side
    // by removing the token. However, you can implement token blacklisting
    // if needed for enhanced security.

    // TODO: Implement token blacklisting with Redis if required
    // await redisClient.set(`blacklist_${token}`, '1', 'EX', tokenExpiry);

    return successResponse(
      res,
      { success: true },
      'Logged out successfully',
      200
    );
  } catch (error) {
    console.error('Logout Error:', error);
    return errorResponse(
      res,
      error.message || 'Logout failed',
      400
    );
  }
};

/**
 * Google OAuth Callback Handler
 * GET /api/auth/google/callback
 */
const googleCallback = async (req, res) => {
  try {
    // req.user is set by Passport after successful authentication
    const googleProfile = req.user;

    if (!googleProfile) {
      return errorResponse(res, 'Google authentication failed', 401);
    }

    const result = await socialAuthService.handleGoogleAuth(googleProfile);

    // Redirect to frontend with tokens
    const redirectUrl = `${process.env.FRONTEND_URL}/auth/callback?accessToken=${result.accessToken}&refreshToken=${result.refreshToken}`;

    return res.redirect(redirectUrl);
  } catch (error) {
    console.error('Google Callback Error:', error);
    const errorUrl = `${process.env.FRONTEND_URL}/auth/error?message=${encodeURIComponent(error.message)}`;
    return res.redirect(errorUrl);
  }
};

/**
 * Facebook OAuth Callback Handler
 * GET /api/auth/facebook/callback
 */
const facebookCallback = async (req, res) => {
  try {
    // req.user is set by Passport after successful authentication
    const facebookProfile = req.user;

    if (!facebookProfile) {
      return errorResponse(res, 'Facebook authentication failed', 401);
    }

    const result = await socialAuthService.handleFacebookAuth(facebookProfile);

    // Redirect to frontend with tokens
    const redirectUrl = `${process.env.FRONTEND_URL}/auth/callback?accessToken=${result.accessToken}&refreshToken=${result.refreshToken}`;

    return res.redirect(redirectUrl);
  } catch (error) {
    console.error('Facebook Callback Error:', error);
    const errorUrl = `${process.env.FRONTEND_URL}/auth/error?message=${encodeURIComponent(error.message)}`;
    return res.redirect(errorUrl);
  }
};

/**
 * Link phone number to social auth account
 * POST /api/auth/link-phone
 * (Protected route)
 */
const linkPhoneNumber = async (req, res) => {
  try {
    const userId = req.userId;
    const { phone, otp_code } = req.body;

    const user = await socialAuthService.linkPhoneNumber(userId, phone, otp_code);

    return successResponse(
      res,
      { user },
      'Phone number linked successfully',
      200
    );
  } catch (error) {
    console.error('Link Phone Error:', error);
    return errorResponse(
      res,
      error.message || 'Failed to link phone number',
      400
    );
  }
};

module.exports = {
  sendOTP,
  verifyOTP,
  register,
  login,
  loginWithOTP,
  refreshToken,
  requestPasswordReset,
  resetPassword,
  getProfile,
  updateProfile,
  logout,
  googleCallback,
  facebookCallback,
  linkPhoneNumber
};
