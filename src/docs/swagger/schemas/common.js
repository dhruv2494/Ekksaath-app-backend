/**
 * @swagger
 * components:
 *   schemas:
 *     SuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Operation successful
 *         data:
 *           type: object
 *         timestamp:
 *           type: string
 *           format: date-time
 *           example: 2024-01-01T10:00:00.000Z
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Error description
 *         timestamp:
 *           type: string
 *           format: date-time
 *           example: 2024-01-01T10:00:00.000Z
 *
 *     ValidationErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Validation Error
 *         errors:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               field:
 *                 type: string
 *                 example: email
 *               message:
 *                 type: string
 *                 example: Invalid email format
 *         timestamp:
 *           type: string
 *           format: date-time
 *
 *     User:
 *       type: object
 *       properties:
 *         user_id:
 *           type: string
 *           format: uuid
 *           example: 550e8400-e29b-41d4-a716-446655440000
 *         phone:
 *           type: string
 *           example: "9876543210"
 *           description: 10-digit Indian phone number
 *         email:
 *           type: string
 *           format: email
 *           example: user@example.com
 *         full_name:
 *           type: string
 *           example: John Doe
 *         gender:
 *           type: string
 *           enum: [male, female, other]
 *           example: male
 *         date_of_birth:
 *           type: string
 *           format: date
 *           example: 1990-01-01
 *         profile_image_url:
 *           type: string
 *           format: uri
 *           example: https://example.com/profile.jpg
 *         wallet_balance:
 *           type: number
 *           format: decimal
 *           example: 100.50
 *         loyalty_points:
 *           type: integer
 *           example: 150
 *         referral_code:
 *           type: string
 *           example: ABC12345
 *         is_phone_verified:
 *           type: boolean
 *           example: true
 *         is_email_verified:
 *           type: boolean
 *           example: true
 *         is_active:
 *           type: boolean
 *           example: true
 *         last_login_at:
 *           type: string
 *           format: date-time
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *
 *     AuthTokens:
 *       type: object
 *       properties:
 *         accessToken:
 *           type: string
 *           example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *           description: JWT access token (expires in 7 days)
 *         refreshToken:
 *           type: string
 *           example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *           description: JWT refresh token (expires in 30 days)
 *
 *     OTPResponse:
 *       type: object
 *       properties:
 *         otp_id:
 *           type: string
 *           format: uuid
 *         phone:
 *           type: string
 *           example: "9876543210"
 *         expires_at:
 *           type: string
 *           format: date-time
 *         message:
 *           type: string
 *           example: OTP sent successfully
 *
 *     Address:
 *       type: object
 *       properties:
 *         address_id:
 *           type: string
 *           format: uuid
 *         user_id:
 *           type: string
 *           format: uuid
 *         address_type:
 *           type: string
 *           enum: [home, work, other]
 *           example: home
 *         house_no:
 *           type: string
 *           example: "123"
 *         street:
 *           type: string
 *           example: Main Street
 *         landmark:
 *           type: string
 *           example: Near Park
 *         city:
 *           type: string
 *           example: Mumbai
 *         state:
 *           type: string
 *           example: Maharashtra
 *         pincode:
 *           type: string
 *           example: "400001"
 *         latitude:
 *           type: number
 *           format: decimal
 *           example: 19.0760
 *         longitude:
 *           type: number
 *           format: decimal
 *           example: 72.8777
 *         is_default:
 *           type: boolean
 *           example: true
 *
 *     Payment:
 *       type: object
 *       properties:
 *         payment_id:
 *           type: string
 *           format: uuid
 *         user_id:
 *           type: string
 *           format: uuid
 *         reference_type:
 *           type: string
 *           enum: [food_order, cab_booking, doctor_appointment, lab_booking, medicine_order, travel_booking, hotel_booking, home_service_booking]
 *         reference_id:
 *           type: string
 *           format: uuid
 *         amount:
 *           type: number
 *           format: decimal
 *           example: 500.00
 *         payment_method:
 *           type: string
 *           enum: [wallet, upi, card, net_banking, cod, emi]
 *         payment_status:
 *           type: string
 *           enum: [pending, processing, completed, failed, refunded]
 *         gateway_transaction_id:
 *           type: string
 *         gateway_response:
 *           type: object
 *         paid_at:
 *           type: string
 *           format: date-time
 *
 *     PaginationMeta:
 *       type: object
 *       properties:
 *         total:
 *           type: integer
 *           example: 100
 *         page:
 *           type: integer
 *           example: 1
 *         limit:
 *           type: integer
 *           example: 10
 *         totalPages:
 *           type: integer
 *           example: 10
 *
 *     Location:
 *       type: object
 *       properties:
 *         latitude:
 *           type: number
 *           format: decimal
 *           example: 19.0760
 *         longitude:
 *           type: number
 *           format: decimal
 *           example: 72.8777
 *         address:
 *           type: string
 *           example: "123 Main St, Mumbai, Maharashtra 400001"
 */

module.exports = {};
