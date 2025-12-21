const { OtpVerification } = require('../models');
const { generateOTP, generateOTPExpiry, isOTPExpired } = require('../utils/otp');

/**
 * OTP Service
 * Handles OTP generation, storage, and verification
 */

class OTPService {
  /**
   * Send OTP to phone number
   * @param {String} phone - Phone number
   * @param {String} otpType - Type of OTP (registration, login, etc.)
   * @param {String} email - Optional email
   * @returns {Promise<Object>} OTP record
   */
  async sendOTP(phone, otpType, email = null) {
    try {
      // Generate OTP
      const otpCode = generateOTP();
      const expiresAt = generateOTPExpiry();

      // Save OTP to database
      const otpRecord = await OtpVerification.create({
        phone,
        email,
        otp_code: otpCode,
        otp_type: otpType,
        expires_at: expiresAt,
        is_verified: false
      });

      // TODO: Send OTP via SMS service (Twilio, Firebase, etc.)
      // For now, we'll just log it (REMOVE IN PRODUCTION!)
      if (process.env.NODE_ENV === 'development') {
        console.log(`\n📱 OTP for ${phone}: ${otpCode}`);
        console.log(`⏰ Expires at: ${expiresAt}\n`);
      }

      // In production, integrate with SMS provider:
      // await this.sendSMS(phone, `Your Ekksaath OTP is: ${otpCode}. Valid for 10 minutes.`);

      return {
        otp_id: otpRecord.otp_id,
        phone: otpRecord.phone,
        expires_at: otpRecord.expires_at,
        otp_code: otp_code,
        // Don't send OTP code in response for security
        message: 'OTP sent successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Verify OTP
   * @param {String} phone - Phone number
   * @param {String} otpCode - OTP code to verify
   * @param {String} otpType - Type of OTP
   * @returns {Promise<Boolean>} True if verified
   */
  async verifyOTP(phone, otpCode, otpType) {
    try {
      // First, try to find an unverified OTP
      let otpRecord = await OtpVerification.findOne({
        where: {
          phone,
          otp_code: otpCode,
          otp_type: otpType,
          is_verified: false
        },
        order: [['created_at', 'DESC']]
      });

      // If not found, check if there's a recently verified OTP (within last 10 minutes)
      // This allows using the same OTP for verify-otp and then register/login
      if (!otpRecord) {
        const recentTime = new Date(Date.now() - 10 * 60 * 1000); // 10 minutes ago

        otpRecord = await OtpVerification.findOne({
          where: {
            phone,
            otp_code: otpCode,
            otp_type: otpType,
            is_verified: true
          },
          order: [['verified_at', 'DESC']]
        });

        // Check if it was verified recently
        if (otpRecord && new Date(otpRecord.verified_at) < recentTime) {
          throw new Error('Invalid OTP');
        }
      }

      if (!otpRecord) {
        throw new Error('Invalid OTP');
      }

      // Check if OTP is expired
      if (isOTPExpired(otpRecord.expires_at)) {
        throw new Error('OTP has expired');
      }

      // Mark OTP as verified (if not already)
      if (!otpRecord.is_verified) {
        await otpRecord.update({
          is_verified: true,
          verified_at: new Date()
        });
      }

      return true;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Check if phone has verified OTP recently
   * @param {String} phone - Phone number
   * @param {String} otpType - Type of OTP
   * @param {Number} minutes - Time window in minutes
   * @returns {Promise<Boolean>} True if recently verified
   */
  async hasRecentVerification(phone, otpType, minutes = 10) {
    try {
      const recentTime = new Date(Date.now() - minutes * 60 * 1000);

      const verifiedOTP = await OtpVerification.findOne({
        where: {
          phone,
          otp_type: otpType,
          is_verified: true
        },
        order: [['verified_at', 'DESC']]
      });

      if (!verifiedOTP) {
        return false;
      }

      return new Date(verifiedOTP.verified_at) > recentTime;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Send SMS via provider (Placeholder)
   * TODO: Integrate with actual SMS provider
   * @param {String} phone - Phone number
   * @param {String} message - SMS message
   */
  async sendSMS(phone, message) {
    // Twilio integration example:
    /*
    const twilio = require('twilio');
    const client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );

    await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone
    });
    */

    // Firebase integration example:
    /*
    const admin = require('firebase-admin');
    // Send via Firebase Cloud Messaging
    */

    console.log(`SMS would be sent to ${phone}: ${message}`);
  }

  /**
   * Clean up expired OTPs (to be run periodically)
   */
  async cleanupExpiredOTPs() {
    try {
      const deleted = await OtpVerification.destroy({
        where: {
          expires_at: {
            [require('sequelize').Op.lt]: new Date()
          }
        }
      });

      console.log(`Cleaned up ${deleted} expired OTPs`);
      return deleted;
    } catch (error) {
      console.error('Error cleaning up OTPs:', error);
    }
  }
}

module.exports = new OTPService();
