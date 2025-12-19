# Authentication API Testing Guide

Complete guide for testing all authentication endpoints in the Ekksaath Super App.

## Base URL

```
Development: http://localhost:3000
Production: https://api.ekksaath.com
```

All authentication endpoints are prefixed with `/api/auth`

## Table of Contents

1. [Send OTP](#1-send-otp)
2. [Verify OTP](#2-verify-otp)
3. [Register User](#3-register-user)
4. [Login with Password](#4-login-with-password)
5. [Login with OTP](#5-login-with-otp)
6. [Refresh Token](#6-refresh-token)
7. [Request Password Reset](#7-request-password-reset)
8. [Reset Password](#8-reset-password)
9. [Get Profile](#9-get-profile)
10. [Update Profile](#10-update-profile)
11. [Logout](#11-logout)
12. [Google OAuth](#12-google-oauth)
13. [Facebook OAuth](#13-facebook-oauth)
14. [Link Phone Number](#14-link-phone-number)

---

## 1. Send OTP

Send OTP to a phone number for verification.

**Endpoint:** `POST /api/auth/send-otp`

**Request Body:**
```json
{
  "phone": "9876543210",
  "otp_type": "registration",
  "email": "user@example.com"
}
```

**Parameters:**
- `phone` (required): Indian phone number (10 digits, starting with 6-9)
- `otp_type` (required): Type of OTP - `registration`, `login`, `password_reset`, `phone_verification`
- `email` (optional): Email address

**Success Response (200):**
```json
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "otp_id": "uuid",
    "phone": "9876543210",
    "expires_at": "2024-01-01T10:10:00.000Z",
    "message": "OTP sent successfully"
  },
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**Development Note:** In development mode, OTP is logged to console:
```
📱 OTP for 9876543210: 123456
⏰ Expires at: 2024-01-01T10:10:00.000Z
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "9876543210",
    "otp_type": "registration",
    "email": "user@example.com"
  }'
```

---

## 2. Verify OTP

Verify an OTP code.

**Endpoint:** `POST /api/auth/verify-otp`

**Request Body:**
```json
{
  "phone": "9876543210",
  "otp_code": "123456",
  "otp_type": "registration"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "data": {
    "verified": true
  },
  "timestamp": "2024-01-01T10:05:00.000Z"
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Invalid OTP",
  "timestamp": "2024-01-01T10:05:00.000Z"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "9876543210",
    "otp_code": "123456",
    "otp_type": "registration"
  }'
```

---

## 3. Register User

Register a new user account.

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "phone": "9876543210",
  "full_name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass@123",
  "otp_code": "123456",
  "referral_code": "ABC12345"
}
```

**Parameters:**
- `phone` (required): Indian phone number
- `full_name` (required): Full name (2-100 characters, letters and spaces only)
- `email` (optional): Valid email address
- `password` (required): Min 8 chars, must contain uppercase, lowercase, number, and special character
- `otp_code` (required): OTP received on phone (must be verified first)
- `referral_code` (optional): Referral code from existing user

**Success Response (201):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "user_id": "uuid",
      "phone": "9876543210",
      "full_name": "John Doe",
      "email": "john@example.com",
      "referral_code": "NEWCODE1",
      "wallet_balance": 0.00,
      "loyalty_points": 50,
      "is_phone_verified": true,
      "is_active": true,
      "created_at": "2024-01-01T10:00:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**Validation Errors (400):**
```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "password",
      "message": "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
    }
  ],
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "9876543210",
    "full_name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass@123",
    "otp_code": "123456"
  }'
```

---

## 4. Login with Password

Login using phone/email and password.

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "login_id": "9876543210",
  "password": "SecurePass@123"
}
```

**Parameters:**
- `login_id` (required): Phone number or email
- `password` (required): User password

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "user_id": "uuid",
      "phone": "9876543210",
      "full_name": "John Doe",
      "email": "john@example.com",
      "wallet_balance": 100.50,
      "loyalty_points": 150,
      "last_login_at": "2024-01-01T10:00:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid credentials",
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "login_id": "9876543210",
    "password": "SecurePass@123"
  }'
```

---

## 5. Login with OTP

Passwordless login using OTP.

**Endpoint:** `POST /api/auth/login-otp`

**Flow:**
1. Send OTP: `POST /api/auth/send-otp` with `otp_type: "login"`
2. Login with OTP: `POST /api/auth/login-otp`

**Request Body:**
```json
{
  "phone": "9876543210",
  "otp_code": "123456"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "accessToken": "...",
    "refreshToken": "..."
  },
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**cURL Example:**
```bash
# Step 1: Send OTP
curl -X POST http://localhost:3000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "9876543210", "otp_type": "login"}'

# Step 2: Login with OTP
curl -X POST http://localhost:3000/api/auth/login-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "9876543210", "otp_code": "123456"}'
```

---

## 6. Refresh Token

Get a new access token using refresh token.

**Endpoint:** `POST /api/auth/refresh-token`

**Request Body:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{"refresh_token": "YOUR_REFRESH_TOKEN"}'
```

---

## 7. Request Password Reset

Request OTP for password reset.

**Endpoint:** `POST /api/auth/password-reset/request`

**Request Body:**
```json
{
  "phone": "9876543210"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Password reset OTP sent successfully",
  "data": {
    "otp_id": "uuid",
    "phone": "9876543210",
    "expires_at": "2024-01-01T10:10:00.000Z",
    "message": "OTP sent successfully"
  },
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/auth/password-reset/request \
  -H "Content-Type: application/json" \
  -d '{"phone": "9876543210"}'
```

---

## 8. Reset Password

Reset password using OTP.

**Endpoint:** `POST /api/auth/password-reset/confirm`

**Request Body:**
```json
{
  "phone": "9876543210",
  "otp_code": "123456",
  "new_password": "NewSecurePass@123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Password reset successfully",
  "data": {
    "success": true
  },
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/auth/password-reset/confirm \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "9876543210",
    "otp_code": "123456",
    "new_password": "NewSecurePass@123"
  }'
```

---

## 9. Get Profile

Get current user profile (Protected route).

**Endpoint:** `GET /api/auth/profile`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "user_id": "uuid",
      "phone": "9876543210",
      "full_name": "John Doe",
      "email": "john@example.com",
      "gender": "male",
      "date_of_birth": "1990-01-01",
      "profile_image_url": "https://...",
      "wallet_balance": 100.50,
      "loyalty_points": 150,
      "referral_code": "ABC12345",
      "is_phone_verified": true,
      "is_email_verified": true,
      "last_login_at": "2024-01-01T10:00:00.000Z"
    }
  },
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**cURL Example:**
```bash
curl -X GET http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## 10. Update Profile

Update user profile (Protected route).

**Endpoint:** `PUT /api/auth/profile`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "full_name": "John Updated Doe",
  "email": "newemail@example.com",
  "gender": "male",
  "date_of_birth": "1990-01-01"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "user_id": "uuid",
      "full_name": "John Updated Doe",
      "email": "newemail@example.com",
      ...
    }
  },
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**cURL Example:**
```bash
curl -X PUT http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "John Updated Doe",
    "email": "newemail@example.com"
  }'
```

---

## 11. Logout

Logout user (Protected route).

**Endpoint:** `POST /api/auth/logout`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully",
  "data": {
    "success": true
  },
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**Note:** With JWT, logout is primarily client-side. Remove tokens from storage.

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## 12. Google OAuth

Login with Google account.

**Initiate Login:** `GET /api/auth/google`

**Flow:**
1. User clicks "Login with Google"
2. Redirect to: `http://localhost:3000/api/auth/google`
3. Google authentication page opens
4. User authenticates
5. Redirected to: `http://localhost:3001/auth/callback?accessToken=xxx&refreshToken=xxx`

**Browser Example:**
```
http://localhost:3000/api/auth/google
```

---

## 13. Facebook OAuth

Login with Facebook account.

**Initiate Login:** `GET /api/auth/facebook`

**Flow:**
1. User clicks "Login with Facebook"
2. Redirect to: `http://localhost:3000/api/auth/facebook`
3. Facebook authentication page opens
4. User authenticates
5. Redirected to: `http://localhost:3001/auth/callback?accessToken=xxx&refreshToken=xxx`

**Browser Example:**
```
http://localhost:3000/api/auth/facebook
```

---

## 14. Link Phone Number

Link phone number to social auth account (Protected route).

**Endpoint:** `POST /api/auth/link-phone`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "phone": "9876543210",
  "otp_code": "123456"
}
```

**Flow:**
1. Send OTP to phone: `POST /api/auth/send-otp` with `otp_type: "phone_verification"`
2. Link phone: `POST /api/auth/link-phone`

**Success Response (200):**
```json
{
  "success": true,
  "message": "Phone number linked successfully",
  "data": {
    "user": {
      "user_id": "uuid",
      "phone": "9876543210",
      "is_phone_verified": true,
      ...
    }
  },
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/auth/link-phone \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "9876543210",
    "otp_code": "123456"
  }'
```

---

## Postman Collection

Import this JSON into Postman for easy testing:

```json
{
  "info": {
    "name": "Ekksaath Auth API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Send OTP",
      "request": {
        "method": "POST",
        "header": [],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"phone\": \"9876543210\",\n  \"otp_type\": \"registration\"\n}",
          "options": { "raw": { "language": "json" } }
        },
        "url": { "raw": "{{base_url}}/api/auth/send-otp" }
      }
    }
  ],
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:3000"
    }
  ]
}
```

---

## Testing Workflow

### Complete Registration Flow

```bash
# 1. Send OTP for registration
curl -X POST http://localhost:3000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "9876543210", "otp_type": "registration"}'

# 2. Check console for OTP (in development)
# OTP: 123456

# 3. Register user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "9876543210",
    "full_name": "Test User",
    "email": "test@example.com",
    "password": "Test@12345",
    "otp_code": "123456"
  }'

# 4. Save the access token from response
# accessToken: eyJhbGci...
```

### Complete Login Flow

```bash
# 1. Login with password
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "login_id": "9876543210",
    "password": "Test@12345"
  }'

# 2. Get profile with token
curl -X GET http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created (Registration) |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized / Invalid Credentials |
| 403 | Forbidden / Account Inactive |
| 404 | Not Found |
| 429 | Too Many Requests (Rate Limited) |
| 500 | Internal Server Error |

---

## Rate Limiting

All API endpoints are rate-limited:
- **Window:** 15 minutes
- **Max Requests:** 100 per IP

If exceeded:
```json
{
  "message": "Too many requests from this IP, please try again later."
}
```

---

## Notes

1. **Development Mode:** OTP is logged to console instead of SMS
2. **Token Expiry:**
   - Access Token: 7 days
   - Refresh Token: 30 days
3. **Phone Format:** Indian numbers only (10 digits, starting with 6-9)
4. **Password Strength:** Enforced on registration and password reset
5. **Social Auth:** Requires passport packages and OAuth credentials

---

## Next Steps

After testing authentication:
1. Test food module endpoints
2. Test cab booking endpoints
3. Implement file upload for profile images
4. Set up SMS provider for production
5. Configure social auth credentials
