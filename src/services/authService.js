const { User } = require('../models');
const { hashPassword, comparePassword } = require('../utils/password');
const { generateTokens, verifyRefreshToken, generateAccessToken } = require('../utils/jwt');
const otpService = require('./otpService');
const { Op } = require('sequelize');

/**
 * Authentication Service
 * Handles user registration, login, password management
 */

class AuthService {
  /**
   * Generate unique referral code for user
   * @returns {Promise<String>} Unique referral code
   */
  async generateUniqueReferralCode() {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let referralCode;
    let isUnique = false;

    while (!isUnique) {
      referralCode = '';
      for (let i = 0; i < 8; i++) {
        referralCode += characters.charAt(Math.floor(Math.random() * characters.length));
      }

      // Check if code already exists
      const existingUser = await User.findOne({
        where: { referral_code: referralCode }
      });

      if (!existingUser) {
        isUnique = true;
      }
    }

    return referralCode;
  }

  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} User and tokens
   */
  async register(userData) {
    try {
      const { phone, full_name, email, password, otp_code, referral_code } = userData;

      // Verify OTP first
      const isOTPValid = await otpService.verifyOTP(phone, otp_code, 'registration');
      if (!isOTPValid) {
        throw new Error('Invalid or expired OTP');
      }

      // Check if user already exists
      const existingUser = await User.findOne({
        where: {
          [Op.or]: [
            { phone },
            ...(email ? [{ email }] : [])
          ]
        }
      });

      if (existingUser) {
        throw new Error('User with this phone or email already exists');
      }

      // Handle referral if provided
      let referredById = null;
      if (referral_code) {
        const referrer = await User.findOne({
          where: { referral_code }
        });

        if (referrer) {
          referredById = referrer.user_id;

          // Award referral bonus to referrer
          await referrer.update({
            loyalty_points: referrer.loyalty_points + parseInt(process.env.REFERRAL_POINTS || 100)
          });
        }
      }

      // Hash password
      const hashedPassword = await hashPassword(password);

      // Generate unique referral code for new user
      const newReferralCode = await this.generateUniqueReferralCode();

      // Create user
      const user = await User.create({
        phone,
        full_name,
        email,
        password_hash: hashedPassword,
        referral_code: newReferralCode,
        referred_by: referredById,
        is_phone_verified: true, // Already verified via OTP
        is_active: true,
        wallet_balance: 0.00,
        loyalty_points: parseInt(process.env.SIGNUP_BONUS_POINTS || 50)
      });

      // Generate tokens
      const tokens = generateTokens({
        user_id: user.user_id,
        phone: user.phone,
        email: user.email,
        role: 'user'
      });

      // Return user data (without password)
      const userResponse = user.toJSON();
      delete userResponse.password_hash;

      return {
        user: userResponse,
        ...tokens
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Login with phone/email and password
   * @param {String} loginId - Phone or email
   * @param {String} password - Password
   * @returns {Promise<Object>} User and tokens
   */
  async login(loginId, password) {
    try {
      // Find user by phone or email
      const user = await User.findOne({
        where: {
          [Op.or]: [
            { phone: loginId },
            { email: loginId }
          ]
        }
      });

      if (!user) {
        throw new Error('Invalid credentials');
      }

      // Check if user is active
      if (!user.is_active) {
        throw new Error('Your account has been deactivated. Please contact support.');
      }

      // Compare password
      const isPasswordValid = await comparePassword(password, user.password_hash);
      if (!isPasswordValid) {
        throw new Error('Invalid credentials');
      }

      // Update last login
      await user.update({
        last_login_at: new Date()
      });

      // Generate tokens
      const tokens = generateTokens({
        user_id: user.user_id,
        phone: user.phone,
        email: user.email,
        role: user.role || 'user'
      });

      // Return user data (without password)
      const userData = user.toJSON();
      delete userData.password_hash;

      return {
        user: userData,
        ...tokens
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Login with OTP (passwordless)
   * @param {String} phone - Phone number
   * @param {String} otpCode - OTP code
   * @returns {Promise<Object>} User and tokens
   */
  async loginWithOTP(phone, otpCode) {
    try {
      // Verify OTP
      const isOTPValid = await otpService.verifyOTP(phone, otpCode, 'login');
      if (!isOTPValid) {
        throw new Error('Invalid or expired OTP');
      }

      // Find user
      const user = await User.findOne({
        where: { phone }
      });

      if (!user) {
        throw new Error('User not found. Please register first.');
      }

      // Check if user is active
      if (!user.is_active) {
        throw new Error('Your account has been deactivated. Please contact support.');
      }

      // Update last login and phone verification status
      await user.update({
        last_login_at: new Date(),
        is_phone_verified: true
      });

      // Generate tokens
      const tokens = generateTokens({
        user_id: user.user_id,
        phone: user.phone,
        email: user.email,
        role: user.role || 'user'
      });

      // Return user data (without password)
      const userData = user.toJSON();
      delete userData.password_hash;

      return {
        user: userData,
        ...tokens
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Refresh access token
   * @param {String} refreshToken - Refresh token
   * @returns {Promise<Object>} New tokens
   */
  async refreshAccessToken(refreshToken) {
    try {
      // Verify refresh token
      const decoded = verifyRefreshToken(refreshToken);

      // Find user
      const user = await User.findByPk(decoded.user_id);

      if (!user) {
        throw new Error('User not found');
      }

      if (!user.is_active) {
        throw new Error('User account is inactive');
      }

      // Generate new access token
      const newAccessToken = generateAccessToken({
        user_id: user.user_id,
        phone: user.phone,
        email: user.email,
        role: user.role || 'user'
      });

      return {
        accessToken: newAccessToken,
        refreshToken // Can optionally rotate refresh token here
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Request password reset OTP
   * @param {String} phone - Phone number
   * @returns {Promise<Object>} OTP info
   */
  async requestPasswordReset(phone) {
    try {
      // Check if user exists
      const user = await User.findOne({
        where: { phone }
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Send OTP
      const otpResult = await otpService.sendOTP(phone, 'password_reset', user.email);

      return otpResult;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Reset password with OTP
   * @param {String} phone - Phone number
   * @param {String} otpCode - OTP code
   * @param {String} newPassword - New password
   * @returns {Promise<Boolean>} Success status
   */
  async resetPassword(phone, otpCode, newPassword) {
    try {
      // Verify OTP
      const isOTPValid = await otpService.verifyOTP(phone, otpCode, 'password_reset');
      if (!isOTPValid) {
        throw new Error('Invalid or expired OTP');
      }

      // Find user
      const user = await User.findOne({
        where: { phone }
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Hash new password
      const hashedPassword = await hashPassword(newPassword);

      // Update password
      await user.update({
        password_hash: hashedPassword
      });

      return true;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update user profile
   * @param {String} userId - User ID
   * @param {Object} updateData - Profile data to update
   * @returns {Promise<Object>} Updated user
   */
  async updateProfile(userId, updateData) {
    try {
      const user = await User.findByPk(userId);

      if (!user) {
        throw new Error('User not found');
      }

      // Only allow specific fields to be updated
      const allowedFields = ['full_name', 'email', 'gender', 'date_of_birth', 'profile_image_url'];
      const filteredData = {};

      allowedFields.forEach(field => {
        if (updateData[field] !== undefined) {
          filteredData[field] = updateData[field];
        }
      });

      // Update user
      await user.update(filteredData);

      // Return updated user data (without password)
      const userData = user.toJSON();
      delete userData.password_hash;

      return userData;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get user profile
   * @param {String} userId - User ID
   * @returns {Promise<Object>} User profile
   */
  async getProfile(userId) {
    try {
      const user = await User.findByPk(userId);

      if (!user) {
        throw new Error('User not found');
      }

      // Return user data (without password)
      const userData = user.toJSON();
      delete userData.password_hash;

      return userData;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new AuthService();
