# API Quick Reference - Ekksaath

Quick visual guide for common API flows.

## 🆕 New User Registration

```
┌─────────────────────────────────────────────────────────────┐
│                    NEW USER REGISTRATION                     │
└─────────────────────────────────────────────────────────────┘

Step 1: Send OTP
POST /api/auth/send-otp
{
  "phone": "9876543210",
  "otp_type": "registration"
}
          ↓
     OTP sent via SMS
     (Check console in dev mode)
          ↓
Step 2: Register with OTP
POST /api/auth/register
{
  "phone": "9876543210",
  "full_name": "John Doe",
  "email": "john@example.com",
  "password": "Test@12345",
  "otp_code": "123456"
}
          ↓
Response: { user, accessToken, refreshToken }
          ↓
Step 3: Store tokens → Redirect to Dashboard
```

## 🔐 Login with Password

```
┌─────────────────────────────────────────────────────────────┐
│                    LOGIN WITH PASSWORD                       │
└─────────────────────────────────────────────────────────────┘

POST /api/auth/login
{
  "login_id": "9876543210",  // phone or email
  "password": "Test@12345"
}
          ↓
Response: { user, accessToken, refreshToken }
          ↓
Store tokens → Dashboard
```

## 📱 Login with OTP (Passwordless)

```
┌─────────────────────────────────────────────────────────────┐
│                    LOGIN WITH OTP                            │
└─────────────────────────────────────────────────────────────┘

Step 1: Request OTP
POST /api/auth/send-otp
{
  "phone": "9876543210",
  "otp_type": "login"
}
          ↓
     OTP sent via SMS
          ↓
Step 2: Login with OTP
POST /api/auth/login-otp
{
  "phone": "9876543210",
  "otp_code": "123456"
}
          ↓
Response: { user, accessToken, refreshToken }
          ↓
Store tokens → Dashboard
```

## 🔑 Forgot Password

```
┌─────────────────────────────────────────────────────────────┐
│                    PASSWORD RESET                            │
└─────────────────────────────────────────────────────────────┘

Step 1: Request Reset OTP
POST /api/auth/password-reset/request
{
  "phone": "9876543210"
}
          ↓
     OTP sent via SMS
          ↓
Step 2: Reset Password
POST /api/auth/password-reset/confirm
{
  "phone": "9876543210",
  "otp_code": "123456",
  "new_password": "NewPass@123"
}
          ↓
Password updated → Can login with new password
```

## 🛡️ Using Protected Endpoints

```
┌─────────────────────────────────────────────────────────────┐
│                 PROTECTED ENDPOINT ACCESS                    │
└─────────────────────────────────────────────────────────────┘

GET /api/auth/profile

Headers:
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

          ↓
If token valid: Success response
If token expired: 401 error → Use refresh token
```

## 🔄 Refresh Token

```
┌─────────────────────────────────────────────────────────────┐
│                    REFRESH TOKEN                             │
└─────────────────────────────────────────────────────────────┘

When access token expires (after 7 days):

POST /api/auth/refresh-token
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
          ↓
Response: { accessToken, refreshToken }
          ↓
Update stored tokens → Retry failed request
```

## 🌐 Social Login (Google/Facebook)

```
┌─────────────────────────────────────────────────────────────┐
│                    SOCIAL LOGIN                              │
└─────────────────────────────────────────────────────────────┘

Step 1: Redirect to OAuth
window.location.href = '/api/auth/google'
          ↓
User authenticates on Google
          ↓
Step 2: OAuth Callback (automatic)
Redirected to: /auth/callback?accessToken=xxx&refreshToken=xxx
          ↓
Extract tokens from URL → Store → Dashboard

Optional: Link phone number
POST /api/auth/link-phone
Headers: Authorization: Bearer <token>
{
  "phone": "9876543210",
  "otp_code": "123456"
}
```

## 📝 Update Profile

```
┌─────────────────────────────────────────────────────────────┐
│                    UPDATE PROFILE                            │
└─────────────────────────────────────────────────────────────┘

PUT /api/auth/profile
Headers: Authorization: Bearer <token>
{
  "full_name": "Updated Name",
  "email": "new@example.com",
  "gender": "male",
  "date_of_birth": "1990-01-01"
}
          ↓
Response: { user: {...updated data...} }
```

## 🚪 Logout

```
┌─────────────────────────────────────────────────────────────┐
│                         LOGOUT                               │
└─────────────────────────────────────────────────────────────┘

Step 1 (Optional): Call logout API
POST /api/auth/logout
Headers: Authorization: Bearer <token>

Step 2: Clear tokens client-side
localStorage.removeItem('accessToken')
localStorage.removeItem('refreshToken')
          ↓
Redirect to login page
```

## 📊 Token Lifecycle

```
Registration/Login
       ↓
Get Tokens (Access: 7d, Refresh: 30d)
       ↓
Use Access Token for requests
       ↓
Token expires after 7 days
       ↓
Use Refresh Token to get new Access Token
       ↓
Refresh Token expires after 30 days
       ↓
User must login again
```

## ⚡ Quick Command Reference

### All Endpoints

| Action | Endpoint | Auth |
|--------|----------|------|
| Send OTP | `POST /api/auth/send-otp` | No |
| Verify OTP | `POST /api/auth/verify-otp` | No |
| Register | `POST /api/auth/register` | No |
| Login | `POST /api/auth/login` | No |
| Login OTP | `POST /api/auth/login-otp` | No |
| Refresh | `POST /api/auth/refresh-token` | No |
| Reset Request | `POST /api/auth/password-reset/request` | No |
| Reset Confirm | `POST /api/auth/password-reset/confirm` | No |
| Get Profile | `GET /api/auth/profile` | Yes |
| Update Profile | `PUT /api/auth/profile` | Yes |
| Logout | `POST /api/auth/logout` | Yes |
| Google OAuth | `GET /api/auth/google` | No |
| Facebook OAuth | `GET /api/auth/facebook` | No |
| Link Phone | `POST /api/auth/link-phone` | Yes |

### Testing in Swagger

1. Open: `http://localhost:3000/api/docs`
2. Click endpoint → "Try it out"
3. Fill in request body
4. Click "Execute"
5. For protected endpoints:
   - First login/register
   - Copy `accessToken` from response
   - Click green "Authorize" button
   - Enter: `Bearer <token>`
   - Now test protected endpoints

### Client-Side Code Example

```javascript
// Registration Flow
async function registerUser(userData) {
  // Step 1: Send OTP
  await fetch('/api/auth/send-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phone: userData.phone,
      otp_type: 'registration'
    })
  });

  // User enters OTP

  // Step 2: Register
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });

  const data = await response.json();

  // Step 3: Store tokens
  localStorage.setItem('accessToken', data.data.accessToken);
  localStorage.setItem('refreshToken', data.data.refreshToken);

  // Redirect to dashboard
  window.location.href = '/dashboard';
}

// Protected Request
async function getProfile() {
  const token = localStorage.getItem('accessToken');

  const response = await fetch('/api/auth/profile', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  return await response.json();
}

// Auto-refresh on token expiry
async function makeRequest(url, options = {}) {
  let token = localStorage.getItem('accessToken');

  let response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`
    }
  });

  // If token expired, refresh and retry
  if (response.status === 401) {
    const refreshToken = localStorage.getItem('refreshToken');

    const refreshResponse = await fetch('/api/auth/refresh-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken })
    });

    if (refreshResponse.ok) {
      const data = await refreshResponse.json();
      localStorage.setItem('accessToken', data.data.accessToken);
      token = data.data.accessToken;

      // Retry original request
      response = await fetch(url, {
        ...options,
        headers: {
          ...options.headers,
          'Authorization': `Bearer ${token}`
        }
      });
    }
  }

  return response;
}
```

## 🎯 Common Scenarios

### Scenario 1: Mobile App First Launch
```
User opens app → Registration screen
Enter phone → Send OTP → Enter OTP + details → Register
Store tokens → Navigate to home screen
```

### Scenario 2: Existing User Opens App
```
Check if tokens exist in storage
  ↓ YES → Validate token → Go to home
  ↓ NO → Show login screen
```

### Scenario 3: User Makes Order (Protected)
```
User clicks "Place Order"
  ↓ Check token
  ↓ YES → Make order API call
  ↓ NO → Redirect to login
```

### Scenario 4: Session Expired
```
User tries action → 401 error
  ↓ Refresh token automatically
  ↓ Success → Retry action
  ↓ Fail → Logout → Login screen
```

---

## 📱 OTP Notes

- OTP is 6 digits
- Valid for 10 minutes
- In development: Logged to console
- In production: Sent via SMS (Twilio/Firebase)
- Rate limit: Max 3 OTPs per 10 minutes per phone

## 🔒 Security Notes

- Passwords must be 8+ chars with uppercase, lowercase, number, special char
- Access tokens expire in 7 days
- Refresh tokens expire in 30 days
- All passwords are hashed with bcrypt
- Always use HTTPS in production
- Never log tokens or passwords

---

**Need detailed explanations?** Check `API_FLOW_GUIDE.md`

**API Documentation:** `http://localhost:3000/api/docs`
