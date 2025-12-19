/**
 * @swagger
 * components:
 *   schemas:
 *     SendOTPRequest:
 *       type: object
 *       required:
 *         - phone
 *         - otp_type
 *       properties:
 *         phone:
 *           type: string
 *           pattern: '^[6-9]\d{9}$'
 *           example: "9876543210"
 *           description: 10-digit Indian phone number
 *         otp_type:
 *           type: string
 *           enum: [registration, login, password_reset, phone_verification]
 *           example: registration
 *         email:
 *           type: string
 *           format: email
 *           example: user@example.com
 *
 *     VerifyOTPRequest:
 *       type: object
 *       required:
 *         - phone
 *         - otp_code
 *         - otp_type
 *       properties:
 *         phone:
 *           type: string
 *           example: "9876543210"
 *         otp_code:
 *           type: string
 *           example: "123456"
 *           description: 6-digit OTP code
 *         otp_type:
 *           type: string
 *           enum: [registration, login, password_reset, phone_verification]
 *
 *     RegisterRequest:
 *       type: object
 *       required:
 *         - phone
 *         - full_name
 *         - password
 *         - otp_code
 *       properties:
 *         phone:
 *           type: string
 *           pattern: '^[6-9]\d{9}$'
 *           example: "9876543210"
 *         full_name:
 *           type: string
 *           minLength: 2
 *           maxLength: 100
 *           example: John Doe
 *         email:
 *           type: string
 *           format: email
 *           example: john@example.com
 *         password:
 *           type: string
 *           minLength: 8
 *           example: SecurePass@123
 *           description: Must contain uppercase, lowercase, number, and special character
 *         otp_code:
 *           type: string
 *           example: "123456"
 *         referral_code:
 *           type: string
 *           example: ABC12345
 *
 *     LoginRequest:
 *       type: object
 *       required:
 *         - login_id
 *         - password
 *       properties:
 *         login_id:
 *           type: string
 *           example: "9876543210"
 *           description: Phone number or email
 *         password:
 *           type: string
 *           example: SecurePass@123
 *
 *     LoginOTPRequest:
 *       type: object
 *       required:
 *         - phone
 *         - otp_code
 *       properties:
 *         phone:
 *           type: string
 *           example: "9876543210"
 *         otp_code:
 *           type: string
 *           example: "123456"
 *
 *     RefreshTokenRequest:
 *       type: object
 *       required:
 *         - refresh_token
 *       properties:
 *         refresh_token:
 *           type: string
 *           example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *
 *     PasswordResetRequest:
 *       type: object
 *       required:
 *         - phone
 *       properties:
 *         phone:
 *           type: string
 *           example: "9876543210"
 *
 *     PasswordResetConfirm:
 *       type: object
 *       required:
 *         - phone
 *         - otp_code
 *         - new_password
 *       properties:
 *         phone:
 *           type: string
 *           example: "9876543210"
 *         otp_code:
 *           type: string
 *           example: "123456"
 *         new_password:
 *           type: string
 *           minLength: 8
 *           example: NewSecurePass@123
 *
 *     UpdateProfileRequest:
 *       type: object
 *       properties:
 *         full_name:
 *           type: string
 *           example: John Updated Doe
 *         email:
 *           type: string
 *           format: email
 *           example: newemail@example.com
 *         gender:
 *           type: string
 *           enum: [male, female, other]
 *           example: male
 *         date_of_birth:
 *           type: string
 *           format: date
 *           example: 1990-01-01
 *
 *     LinkPhoneRequest:
 *       type: object
 *       required:
 *         - phone
 *         - otp_code
 *       properties:
 *         phone:
 *           type: string
 *           example: "9876543210"
 *         otp_code:
 *           type: string
 *           example: "123456"
 *
 *     AuthResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Login successful
 *         data:
 *           type: object
 *           properties:
 *             user:
 *               $ref: '#/components/schemas/User'
 *             accessToken:
 *               type: string
 *             refreshToken:
 *               type: string
 *         timestamp:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/auth/send-otp:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Send OTP to phone number
 *     description: Send a 6-digit OTP to the specified phone number for verification. OTP is valid for 10 minutes.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SendOTPRequest'
 *     responses:
 *       200:
 *         description: OTP sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: OTP sent successfully
 *                 data:
 *                   $ref: '#/components/schemas/OTPResponse'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/auth/verify-otp:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Verify OTP code
 *     description: Verify the OTP code sent to the phone number
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VerifyOTPRequest'
 *     responses:
 *       200:
 *         description: OTP verified successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: OTP verified successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     verified:
 *                       type: boolean
 *                       example: true
 *       400:
 *         description: Invalid or expired OTP
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Register new user
 *     description: |
 *       Register a new user account with phone verification.
 *
 *       **Process:**
 *       1. Send OTP to phone number first
 *       2. Verify OTP
 *       3. Complete registration with verified OTP
 *
 *       **Benefits:**
 *       - Signup bonus: 50 loyalty points
 *       - Referral bonus: 100 points for referrer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: Registration successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Login with password
 *     description: Authenticate user with phone/email and password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /api/auth/login-otp:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Login with OTP (Passwordless)
 *     description: |
 *       Authenticate user using OTP without password.
 *
 *       **Process:**
 *       1. Send OTP with type "login"
 *       2. Login using phone and OTP code
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginOTPRequest'
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Invalid or expired OTP
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /api/auth/refresh-token:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Refresh access token
 *     description: Get a new access token using refresh token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshTokenRequest'
 *     responses:
 *       200:
 *         description: Token refreshed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Token refreshed successfully
 *                 data:
 *                   $ref: '#/components/schemas/AuthTokens'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */

/**
 * @swagger
 * /api/auth/password-reset/request:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Request password reset OTP
 *     description: Send OTP to phone number for password reset
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PasswordResetRequest'
 *     responses:
 *       200:
 *         description: Password reset OTP sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/OTPResponse'
 *       400:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /api/auth/password-reset/confirm:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Reset password with OTP
 *     description: Reset user password using verified OTP
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PasswordResetConfirm'
 *     responses:
 *       200:
 *         description: Password reset successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Password reset successfully
 *       400:
 *         description: Invalid OTP or password
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /api/auth/profile:
 *   get:
 *     tags:
 *       - Authentication
 *     summary: Get current user profile
 *     description: Retrieve the authenticated user's profile information
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Profile retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *
 *   put:
 *     tags:
 *       - Authentication
 *     summary: Update user profile
 *     description: Update the authenticated user's profile information
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProfileRequest'
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Profile updated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Logout user
 *     description: |
 *       Logout the authenticated user.
 *
 *       **Note:** With JWT-based authentication, logout is primarily client-side.
 *       Remove tokens from client storage after calling this endpoint.
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Logged out successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Logged out successfully
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */

/**
 * @swagger
 * /api/auth/google:
 *   get:
 *     tags:
 *       - Authentication
 *     summary: Login with Google
 *     description: |
 *       Initiate Google OAuth login flow.
 *
 *       **Flow:**
 *       1. Redirect user to this endpoint
 *       2. User authenticates with Google
 *       3. Google redirects back to callback URL
 *       4. Backend processes authentication
 *       5. User is redirected to frontend with tokens
 *
 *       **Redirect URL:** `{FRONTEND_URL}/auth/callback?accessToken={token}&refreshToken={token}`
 *     responses:
 *       302:
 *         description: Redirect to Google authentication
 */

/**
 * @swagger
 * /api/auth/facebook:
 *   get:
 *     tags:
 *       - Authentication
 *     summary: Login with Facebook
 *     description: |
 *       Initiate Facebook OAuth login flow.
 *
 *       **Flow:**
 *       1. Redirect user to this endpoint
 *       2. User authenticates with Facebook
 *       3. Facebook redirects back to callback URL
 *       4. Backend processes authentication
 *       5. User is redirected to frontend with tokens
 *
 *       **Redirect URL:** `{FRONTEND_URL}/auth/callback?accessToken={token}&refreshToken={token}`
 *     responses:
 *       302:
 *         description: Redirect to Facebook authentication
 */

/**
 * @swagger
 * /api/auth/link-phone:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Link phone number to social auth account
 *     description: |
 *       Link a phone number to an account created via social authentication.
 *
 *       **Process:**
 *       1. Send OTP to phone with type "phone_verification"
 *       2. Call this endpoint with phone and OTP
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LinkPhoneRequest'
 *     responses:
 *       200:
 *         description: Phone number linked successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Phone number linked successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *       400:
 *         description: Invalid OTP or phone already registered
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */

module.exports = {};
