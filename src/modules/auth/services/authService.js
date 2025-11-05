const User = require('../models/User');
const Wallet = require('../models/Wallet');
const { generateToken, generateRefreshToken } = require('../../../shared/utils/jwt');
const { generateOTP, generateReferralCode } = require('../../../shared/utils/otp');
const { sendOTPSMS, sendWelcomeSMS } = require('../../../shared/utils/sms');
const { otpHelper, sessionHelper } = require('../../../config/redis');

class AuthService {
  /**
   * Send OTP for signup/login
   */
  async sendOTP(phone) {
    try {
      // Check if can resend (rate limiting)
      const canResend = await otpHelper.canResendOTP(phone, 60);
      if (!canResend) {
        throw new Error('Please wait 60 seconds before requesting another OTP');
      }

      // Generate OTP
      const otp = generateOTP();
      
      // Store OTP in Redis
      await otpHelper.setOTP(phone, otp, 10);
      
      // Send OTP via SMS
      await sendOTPSMS(phone, otp);
      
      return {
        success: true,
        message: 'OTP sent successfully',
        phone: phone,
        expiresIn: '10 minutes',
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Verify OTP and signup/login
   */
  async verifyOTP(phone, otp, role = 'user', deviceToken = null) {
    try {
      // Get stored OTP
      const storedOTP = await otpHelper.getOTP(phone);
      
      if (!storedOTP) {
        throw new Error('OTP expired or not found');
      }

      // Check attempts
      const attempts = await otpHelper.getAttempts(phone);
      if (attempts >= 3) {
        await otpHelper.deleteOTP(phone);
        throw new Error('Maximum OTP attempts exceeded. Please request a new OTP');
      }

      // Verify OTP
      if (storedOTP !== otp) {
        await otpHelper.incrementAttempts(phone);
        throw new Error('Invalid OTP');
      }

      // Delete OTP after successful verification
      await otpHelper.deleteOTP(phone);

      // Check if user exists
      let user = await User.findOne({ where: { phone } });
      
      if (!user) {
        // Create new user
        const referralCode = generateReferralCode();
        
        user = await User.create({
          phone,
          role,
          is_verified: true,
          referral_code: referralCode,
          device_token: deviceToken,
          last_login: new Date(),
        });

        // Create wallet for user
        await Wallet.create({
          user_id: user.id,
        });

        // Send welcome SMS
        try {
          await sendWelcomeSMS(phone, user.full_name || 'User');
        } catch (error) {
          console.error('Failed to send welcome SMS:', error.message);
        }
      } else {
        // Update last login and device token
        await user.update({
          last_login: new Date(),
          device_token: deviceToken,
          is_verified: true,
        });
      }

      // Generate tokens
      const accessToken = generateToken({
        id: user.id,
        phone: user.phone,
        role: user.role,
      });

      const refreshToken = generateRefreshToken({
        id: user.id,
      });

      // Store tokens in Redis
      await sessionHelper.setSession(user.id, accessToken, 7);
      await sessionHelper.setRefreshToken(user.id, refreshToken, 30);

      return {
        success: true,
        message: user.createdAt.getTime() === user.updatedAt.getTime() ? 'Registration successful' : 'Login successful',
        user: {
          id: user.id,
          phone: user.phone,
          email: user.email,
          full_name: user.full_name,
          profile_image: user.profile_image,
          role: user.role,
          is_verified: user.is_verified,
          referral_code: user.referral_code,
        },
        tokens: {
          accessToken,
          refreshToken,
        },
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Google OAuth signup/login
   */
  async googleAuth(idToken, role = 'user', deviceToken = null) {
    try {
      // In production, verify the Google ID token with Google API
      // For now, we'll accept it as is (implement proper verification)
      
      // Decode token payload (implement proper Google token verification)
      const googleData = {
        id: 'google_user_id', // Get from verified token
        email: 'user@gmail.com', // Get from verified token
        name: 'Google User', // Get from verified token
        picture: 'https://...', // Get from verified token
      };

      // Check if user exists with this Google ID
      let user = await User.findOne({ where: { google_id: googleData.id } });

      if (!user) {
        // Check if email already exists
        user = await User.findOne({ where: { email: googleData.email } });
        
        if (user) {
          // Link Google account
          await user.update({ google_id: googleData.id });
        } else {
          // Create new user
          const referralCode = generateReferralCode();
          
          user = await User.create({
            email: googleData.email,
            full_name: googleData.name,
            profile_image: googleData.picture,
            google_id: googleData.id,
            role,
            is_verified: true,
            referral_code: referralCode,
            device_token: deviceToken,
            last_login: new Date(),
          });

          // Create wallet
          await Wallet.create({ user_id: user.id });
        }
      } else {
        // Update last login
        await user.update({
          last_login: new Date(),
          device_token: deviceToken,
        });
      }

      // Generate tokens
      const accessToken = generateToken({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      const refreshToken = generateRefreshToken({ id: user.id });

      // Store tokens
      await sessionHelper.setSession(user.id, accessToken, 7);
      await sessionHelper.setRefreshToken(user.id, refreshToken, 30);

      return {
        success: true,
        message: 'Google authentication successful',
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          profile_image: user.profile_image,
          role: user.role,
        },
        tokens: {
          accessToken,
          refreshToken,
        },
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Logout user
   */
  async logout(userId) {
    try {
      await sessionHelper.deleteSession(userId);
      return {
        success: true,
        message: 'Logged out successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get user profile
   */
  async getProfile(userId) {
    try {
      const user = await User.findByPk(userId, {
        attributes: { exclude: ['password'] },
      });

      if (!user) {
        throw new Error('User not found');
      }

      const wallet = await Wallet.findOne({ where: { user_id: userId } });

      return {
        success: true,
        user: {
          ...user.toJSON(),
          wallet: wallet ? {
            balance: wallet.balance,
            loyalty_points: wallet.loyalty_points,
          } : null,
        },
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(userId, updates) {
    try {
      const user = await User.findByPk(userId);
      
      if (!user) {
        throw new Error('User not found');
      }

      await user.update(updates);

      return {
        success: true,
        message: 'Profile updated successfully',
        user: user.toJSON(),
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new AuthService();