# Ekksaath API Flow Guide

Complete guide showing the exact sequence of API calls for different user scenarios.

## Table of Contents

1. [New User Registration Flow](#1-new-user-registration-flow)
2. [Existing User Login (Password)](#2-existing-user-login-password)
3. [Existing User Login (OTP - Passwordless)](#3-existing-user-login-otp---passwordless)
4. [Forgot Password / Reset Password](#4-forgot-password--reset-password)
5. [Using Protected Endpoints](#5-using-protected-endpoints)
6. [Refresh Token Flow](#6-refresh-token-flow)
7. [Social Authentication (Google/Facebook)](#7-social-authentication-googlefacebook)
8. [Update User Profile](#8-update-user-profile)
9. [Logout Flow](#9-logout-flow)

---

## 1. New User Registration Flow

**Scenario:** A new user wants to create an account

### Step-by-Step:

#### Step 1: Send OTP to Phone Number
**API:** `POST /api/auth/send-otp`

**Request:**
```json
{
  "phone": "9876543210",
  "otp_type": "registration",
  "email": "john@example.com"
}
```

**Response:**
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

**What happens:**
- System generates a 6-digit OTP
- OTP is sent to the phone number via SMS (in development, it's logged to console)
- OTP is valid for 10 minutes
- User receives: `Your Ekksaath OTP is: 123456`

---

#### Step 2 (Optional): Verify OTP
**API:** `POST /api/auth/verify-otp`

**Request:**
```json
{
  "phone": "9876543210",
  "otp_code": "123456",
  "otp_type": "registration"
}
```

**Response:**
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

**Note:** This step is optional. You can skip this and directly call the register API which will verify the OTP automatically.

---

#### Step 3: Register User with Verified OTP
**API:** `POST /api/auth/register`

**Request:**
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

**Field Requirements:**
- `phone`: Required, 10 digits, starts with 6-9
- `full_name`: Required, 2-100 characters, letters and spaces only
- `email`: Optional, valid email format
- `password`: Required, min 8 chars, must have uppercase, lowercase, number, special char
- `otp_code`: Required, 6 digits
- `referral_code`: Optional, referral code from existing user

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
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

**What happens:**
- System verifies the OTP
- Creates new user account
- Password is hashed and stored securely
- User gets 50 signup bonus points
- If referral code is valid, referrer gets 100 points
- User receives access token (valid 7 days) and refresh token (valid 30 days)
- User is automatically logged in

---

#### Step 4: Store Tokens on Client
**Client-side action:**

```javascript
// Store tokens securely
localStorage.setItem('accessToken', response.data.accessToken);
localStorage.setItem('refreshToken', response.data.refreshToken);
localStorage.setItem('user', JSON.stringify(response.data.user));

// Redirect to home/dashboard
window.location.href = '/dashboard';
```

**Security Note:** In production, consider using httpOnly cookies or secure storage instead of localStorage.

---

## 2. Existing User Login (Password)

**Scenario:** User already has an account and wants to log in with password

### Step-by-Step:

#### Step 1: Login with Phone/Email and Password
**API:** `POST /api/auth/login`

**Request:**
```json
{
  "login_id": "9876543210",
  "password": "SecurePass@123"
}
```

**Note:** `login_id` can be either phone number OR email address

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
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

**What happens:**
- System finds user by phone or email
- Verifies password
- Updates last login timestamp
- Generates new tokens
- User is logged in

---

#### Step 2: Store Tokens
Same as registration flow - store tokens on client side.

---

## 3. Existing User Login (OTP - Passwordless)

**Scenario:** User wants to login without entering password (more secure, no password to remember)

### Step-by-Step:

#### Step 1: Send Login OTP
**API:** `POST /api/auth/send-otp`

**Request:**
```json
{
  "phone": "9876543210",
  "otp_type": "login"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "otp_id": "uuid",
    "phone": "9876543210",
    "expires_at": "2024-01-01T10:10:00.000Z"
  }
}
```

---

#### Step 2: Login with OTP
**API:** `POST /api/auth/login-otp`

**Request:**
```json
{
  "phone": "9876543210",
  "otp_code": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

**What happens:**
- System verifies OTP
- Finds existing user by phone
- Marks phone as verified
- Generates tokens
- User is logged in

---

## 4. Forgot Password / Reset Password

**Scenario:** User forgot their password and wants to reset it

### Step-by-Step:

#### Step 1: Request Password Reset OTP
**API:** `POST /api/auth/password-reset/request`

**Request:**
```json
{
  "phone": "9876543210"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password reset OTP sent successfully",
  "data": {
    "otp_id": "uuid",
    "phone": "9876543210",
    "expires_at": "2024-01-01T10:10:00.000Z"
  }
}
```

**What happens:**
- System verifies user exists
- Sends OTP to registered phone number
- User receives: `Your Ekksaath password reset OTP is: 123456`

---

#### Step 2: Reset Password with OTP
**API:** `POST /api/auth/password-reset/confirm`

**Request:**
```json
{
  "phone": "9876543210",
  "otp_code": "123456",
  "new_password": "NewSecurePass@123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password reset successfully",
  "data": {
    "success": true
  }
}
```

**What happens:**
- System verifies OTP
- Hashes new password
- Updates user's password
- Old password is no longer valid

---

#### Step 3: Login with New Password
Now user can login using the new password via `POST /api/auth/login`

---

## 5. Using Protected Endpoints

**Scenario:** User wants to access their profile or make authenticated requests

### Step-by-Step:

#### Step 1: Include Access Token in Header
Every protected endpoint requires the access token in the Authorization header.

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

---

#### Step 2: Call Protected Endpoint
**Example:** Get User Profile

**API:** `GET /api/auth/profile`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
      "phone": "9876543210",
      "full_name": "John Doe",
      "email": "john@example.com",
      "wallet_balance": 100.50,
      "loyalty_points": 150,
      ...
    }
  }
}
```

---

#### Step 3: Handle Token Expiration
If access token is expired (after 7 days):

**Error Response:**
```json
{
  "success": false,
  "message": "Token expired",
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**Solution:** Use refresh token to get new access token (see next section)

---

## 6. Refresh Token Flow

**Scenario:** Access token has expired, need to get a new one without logging in again

### Step-by-Step:

#### Step 1: Call Refresh Token Endpoint
**API:** `POST /api/auth/refresh-token`

**Request:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**What happens:**
- System verifies refresh token
- Generates new access token (valid 7 days)
- Returns new tokens
- User stays logged in without re-entering credentials

---

#### Step 2: Update Stored Tokens
```javascript
localStorage.setItem('accessToken', response.data.accessToken);
localStorage.setItem('refreshToken', response.data.refreshToken);

// Retry the failed request with new token
```

---

## 7. Social Authentication (Google/Facebook)

**Scenario:** User wants to sign up or login using Google or Facebook account

### Step-by-Step:

#### Step 1: Initiate Social Login
**Frontend Action:**

```javascript
// For Google
window.location.href = 'http://localhost:3000/api/auth/google';

// For Facebook
window.location.href = 'http://localhost:3000/api/auth/facebook';
```

**What happens:**
- User is redirected to Google/Facebook login page
- User enters credentials on Google/Facebook (not your app)
- User grants permissions

---

#### Step 2: OAuth Callback (Automatic)
After successful authentication:

**Redirect:** `http://localhost:3001/auth/callback?accessToken=xxx&refreshToken=xxx`

**Frontend Code:**
```javascript
// On callback page
const params = new URLSearchParams(window.location.search);
const accessToken = params.get('accessToken');
const refreshToken = params.get('refreshToken');

if (accessToken && refreshToken) {
  // Store tokens
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);

  // Redirect to dashboard
  window.location.href = '/dashboard';
}
```

**What happens:**
- Backend receives user data from Google/Facebook
- Backend checks if user exists (by Google/Facebook ID or email)
- If user exists: Links social account and logs in
- If new user: Creates account and logs in
- Backend generates JWT tokens
- Backend redirects to frontend with tokens

---

#### Step 3: Link Phone Number (Optional)
If user signed up via social auth, they might not have a phone number linked.

**API:** `POST /api/auth/link-phone`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request:**
```json
{
  "phone": "9876543210",
  "otp_code": "123456"
}
```

**Flow:**
1. First call `POST /api/auth/send-otp` with `otp_type: "phone_verification"`
2. Then call `POST /api/auth/link-phone` with phone and OTP

**Response:**
```json
{
  "success": true,
  "message": "Phone number linked successfully",
  "data": {
    "user": {
      "phone": "9876543210",
      "is_phone_verified": true,
      ...
    }
  }
}
```

---

## 8. Update User Profile

**Scenario:** User wants to update their profile information

### Step-by-Step:

#### Step 1: Call Update Profile Endpoint
**API:** `PUT /api/auth/profile`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request:**
```json
{
  "full_name": "John Updated Doe",
  "email": "newemail@example.com",
  "gender": "male",
  "date_of_birth": "1990-01-01"
}
```

**Allowed Fields:**
- `full_name`
- `email`
- `gender` (male, female, other)
- `date_of_birth`
- `profile_image_url`

**Response:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "full_name": "John Updated Doe",
      "email": "newemail@example.com",
      ...
    }
  }
}
```

---

## 9. Logout Flow

**Scenario:** User wants to logout

### Step-by-Step:

#### Step 1: Call Logout Endpoint (Optional)
**API:** `POST /api/auth/logout`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully",
  "data": {
    "success": true
  }
}
```

**Note:** This endpoint is optional for JWT-based auth. The main logout happens client-side.

---

#### Step 2: Clear Tokens from Client
```javascript
// Remove tokens
localStorage.removeItem('accessToken');
localStorage.removeItem('refreshToken');
localStorage.removeItem('user');

// Redirect to login
window.location.href = '/login';
```

**What happens:**
- Tokens are removed from client storage
- User cannot make authenticated requests anymore
- User is redirected to login page

---

## Complete User Journeys - Visual Flow

### Journey 1: New User Registration
```
User → Send OTP → Receive SMS → Enter OTP → Register → Store Tokens → Dashboard
      (Step 1)    (SMS)         (Step 3)    (Step 3)   (Client)      (Redirect)
```

### Journey 2: Login with Password
```
User → Enter Credentials → Login → Store Tokens → Dashboard
      (Phone + Password)  (Step 1) (Client)      (Redirect)
```

### Journey 3: Login with OTP
```
User → Request OTP → Receive SMS → Enter OTP → Login → Store Tokens → Dashboard
      (Step 1)      (SMS)         (Step 2)    (Step 2) (Client)      (Redirect)
```

### Journey 4: Forgot Password
```
User → Request Reset → Receive SMS → Enter OTP + New Password → Success → Login
      (Step 1)        (SMS)         (Step 2)                   (Done)    (Login)
```

### Journey 5: Using App
```
User → Make Request → Include Token → Get Response
      (Any action)  (Authorization)  (Success)

If Token Expired → Refresh Token → Update Tokens → Retry Request → Success
                  (Refresh API)   (Client)       (Retry)        (Done)
```

---

## Error Handling

### Common Error Responses:

**1. Invalid OTP:**
```json
{
  "success": false,
  "message": "Invalid OTP",
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**2. OTP Expired:**
```json
{
  "success": false,
  "message": "OTP has expired",
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**3. User Already Exists:**
```json
{
  "success": false,
  "message": "User with this phone or email already exists",
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**4. Invalid Credentials:**
```json
{
  "success": false,
  "message": "Invalid credentials",
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**5. Validation Error:**
```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "password",
      "message": "Password must contain at least one uppercase letter"
    }
  ],
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**6. Token Expired:**
```json
{
  "success": false,
  "message": "Token expired",
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

**7. Unauthorized:**
```json
{
  "success": false,
  "message": "No token provided",
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

---

## Best Practices

### 1. Token Management
```javascript
// Always check if token exists before making protected requests
function makeAuthRequest(url, options = {}) {
  const token = localStorage.getItem('accessToken');

  if (!token) {
    window.location.href = '/login';
    return;
  }

  return fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
}
```

### 2. Auto-Refresh on Token Expiry
```javascript
async function makeAuthRequest(url, options = {}) {
  let token = localStorage.getItem('accessToken');

  let response = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });

  // If token expired, refresh and retry
  if (response.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      token = localStorage.getItem('accessToken');
      response = await fetch(url, {
        ...options,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
    }
  }

  return response;
}

async function refreshAccessToken() {
  const refreshToken = localStorage.getItem('refreshToken');

  const response = await fetch('/api/auth/refresh-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken })
  });

  if (response.ok) {
    const data = await response.json();
    localStorage.setItem('accessToken', data.data.accessToken);
    localStorage.setItem('refreshToken', data.data.refreshToken);
    return true;
  }

  // Refresh failed, logout
  localStorage.clear();
  window.location.href = '/login';
  return false;
}
```

### 3. OTP Resend Timer
```javascript
let resendTimer = 60; // 60 seconds

function startResendTimer() {
  const interval = setInterval(() => {
    resendTimer--;

    if (resendTimer <= 0) {
      clearInterval(interval);
      // Enable resend button
      document.getElementById('resend-btn').disabled = false;
      resendTimer = 60;
    }
  }, 1000);
}

// On send OTP success
startResendTimer();
```

---

## Quick Reference Table

| Scenario | API Endpoint | Method | Auth Required |
|----------|--------------|--------|---------------|
| Send OTP | `/api/auth/send-otp` | POST | No |
| Verify OTP | `/api/auth/verify-otp` | POST | No |
| Register | `/api/auth/register` | POST | No |
| Login (Password) | `/api/auth/login` | POST | No |
| Login (OTP) | `/api/auth/login-otp` | POST | No |
| Refresh Token | `/api/auth/refresh-token` | POST | No |
| Password Reset Request | `/api/auth/password-reset/request` | POST | No |
| Password Reset Confirm | `/api/auth/password-reset/confirm` | POST | No |
| Get Profile | `/api/auth/profile` | GET | Yes |
| Update Profile | `/api/auth/profile` | PUT | Yes |
| Logout | `/api/auth/logout` | POST | Yes |
| Google Login | `/api/auth/google` | GET | No |
| Facebook Login | `/api/auth/facebook` | GET | No |
| Link Phone | `/api/auth/link-phone` | POST | Yes |

---

## Summary

**New User:** Send OTP → Register → Get Tokens → Use App

**Existing User (Password):** Login → Get Tokens → Use App

**Existing User (OTP):** Send OTP → Login with OTP → Get Tokens → Use App

**Forgot Password:** Request Reset → Reset with OTP → Login → Use App

**Using App:** Include Token in Header → Make Requests → If Expired, Refresh

**Logout:** Clear Tokens → Redirect to Login

---

This guide covers all authentication flows in the Ekksaath Super App. Share this with your team for implementation!
