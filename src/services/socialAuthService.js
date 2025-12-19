const { User } = require('../models');
const { generateTokens } = require('../utils/jwt');
const { Op } = require('sequelize');

/**
 * Social Authentication Service
 * Handles Google and Facebook OAuth authentication
 */

class SocialAuthService {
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
   * Handle Google OAuth callback
   * @param {Object} googleProfile - Google profile data
   * @returns {Promise<Object>} User and tokens
   */
  async handleGoogleAuth(googleProfile) {
    try {
      const { id: google_id, email, name, picture } = googleProfile;

      // Check if user exists with this Google ID
      let user = await User.findOne({
        where: { google_id }
      });

      // If not found by Google ID, check by email
      if (!user && email) {
        user = await User.findOne({
          where: { email }
        });

        // If found by email, link Google account
        if (user) {
          await user.update({
            google_id,
            is_email_verified: true,
            profile_image_url: picture || user.profile_image_url
          });
        }
      }

      // If user still not found, create new user
      if (!user) {
        const referralCode = await this.generateUniqueReferralCode();

        user = await User.create({
          google_id,
          email,
          full_name: name,
          profile_image_url: picture,
          is_email_verified: true,
          is_active: true,
          referral_code: referralCode,
          wallet_balance: 0.00,
          loyalty_points: parseInt(process.env.SIGNUP_BONUS_POINTS || 50),
          // Phone is not required for social auth, can be added later
          phone: null
        });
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
   * Handle Facebook OAuth callback
   * @param {Object} facebookProfile - Facebook profile data
   * @returns {Promise<Object>} User and tokens
   */
  async handleFacebookAuth(facebookProfile) {
    try {
      const { id: facebook_id, email, name, picture } = facebookProfile;
      const profilePicture = picture?.data?.url;

      // Check if user exists with this Facebook ID
      let user = await User.findOne({
        where: { facebook_id }
      });

      // If not found by Facebook ID, check by email
      if (!user && email) {
        user = await User.findOne({
          where: { email }
        });

        // If found by email, link Facebook account
        if (user) {
          await user.update({
            facebook_id,
            is_email_verified: true,
            profile_image_url: profilePicture || user.profile_image_url
          });
        }
      }

      // If user still not found, create new user
      if (!user) {
        const referralCode = await this.generateUniqueReferralCode();

        user = await User.create({
          facebook_id,
          email,
          full_name: name,
          profile_image_url: profilePicture,
          is_email_verified: email ? true : false,
          is_active: true,
          referral_code: referralCode,
          wallet_balance: 0.00,
          loyalty_points: parseInt(process.env.SIGNUP_BONUS_POINTS || 50),
          // Phone is not required for social auth, can be added later
          phone: null
        });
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
   * Link phone number to social auth account
   * @param {String} userId - User ID
   * @param {String} phone - Phone number
   * @param {String} otpCode - OTP code for verification
   * @returns {Promise<Object>} Updated user
   */
  async linkPhoneNumber(userId, phone, otpCode) {
    try {
      const otpService = require('./otpService');

      // Verify OTP
      const isOTPValid = await otpService.verifyOTP(phone, otpCode, 'phone_verification');
      if (!isOTPValid) {
        throw new Error('Invalid or expired OTP');
      }

      // Check if phone is already used
      const existingUser = await User.findOne({
        where: {
          phone,
          user_id: { [Op.ne]: userId }
        }
      });

      if (existingUser) {
        throw new Error('Phone number is already registered with another account');
      }

      // Update user
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      await user.update({
        phone,
        is_phone_verified: true
      });

      // Return updated user data
      const userData = user.toJSON();
      delete userData.password_hash;

      return userData;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new SocialAuthService();
