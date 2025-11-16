# Authentication Endpoints Documentation

## Available Endpoints (Without OTP)

### 1. **POST /api/v1/auth/signup** - Register User/Vendor/Driver/Lab/Hotel
Register a new user with email and password (no OTP required)

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "Password@123",
  "role": "user",
  "businessName": "My Restaurant",  // Optional - for vendor, lab, hotel, pharmacy
  "licenseNumber": "LIC123456",       // Optional - for driver, doctor, lab, pharmacy
  "specialization": "Cardiology",     // Optional - for doctor
  "serviceType": "electrician"         // Optional - for service_provider
}
```

**Valid Roles:**
- user
- vendor
- driver
- doctor
- lab
- hotel
- service_provider
- pharmacy
- admin

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "xxx",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "9876543210",
      "role": "user",
      "isEmailVerified": false,
      "isPhoneVerified": false
    },
    "token": "jwt_token_here"
  }
}
```

---

### 2. **POST /api/v1/auth/login** - User Login
Login with email and password

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "Password@123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "xxx",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "9876543210",
      "role": "user"
    },
    "token": "jwt_token_here"
  }
}
```

---

### 3. **POST /api/v1/auth/reset-password** - Password Reset
Reset user password with email and new password

**Request Body:**
```json
{
  "email": "john@example.com",
  "newPassword": "NewPassword@123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

---

### 4. **GET /api/v1/auth/logout** - User Logout
Logout the current user (requires authentication token)

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### 5. **GET /api/v1/auth/profile** - Get User Profile
Get current user profile (requires authentication token)

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "_id": "xxx",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "role": "user",
    "isEmailVerified": false,
    "isPhoneVerified": false,
    "profile": {
      "avatar": null,
      "address": {}
    },
    "wallet": {
      "balance": 0,
      "currency": "INR"
    }
  }
}
```

---

### 6. **PUT /api/v1/auth/profile** - Update User Profile
Update current user profile (requires authentication token)

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "name": "John Updated",
  "phone": "9876543210",
  "profile": {
    "avatar": "https://example.com/avatar.jpg",
    "dateOfBirth": "1990-01-01",
    "gender": "male"
  }
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "_id": "xxx",
    "name": "John Updated",
    "email": "john@example.com",
    "phone": "9876543210",
    "role": "user"
  }
}
```

---

## Validation Rules

### Password Requirements
- Minimum 6 characters

### Phone Number
- Must be 10 digits starting with 6-9

### Email
- Must be valid email format

### Role-Specific Fields
- **vendor, lab, hotel, pharmacy**: Requires `businessName`
- **driver, doctor, lab, pharmacy**: Requires `licenseNumber`
- **doctor**: Requires `specialization`
- **service_provider**: Requires `serviceType`

---

## Error Responses

**400 Bad Request - Validation Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email address"
    }
  ]
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "error": "Invalid email or password"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "error": "User not found"
}
```

---

## Testing with cURL

### Signup
```bash
curl -X POST http://localhost:3000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "password": "Password@123",
    "role": "user"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Password@123"
  }'
```

### Reset Password
```bash
curl -X POST http://localhost:3000/api/v1/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "newPassword": "NewPassword@123"
  }'
```

### Get Profile
```bash
curl -X GET http://localhost:3000/api/v1/auth/profile \
  -H "Authorization: Bearer <jwt_token>"
```

### Logout
```bash
curl -X GET http://localhost:3000/api/v1/auth/logout \
  -H "Authorization: Bearer <jwt_token>"
```

---

## Notes

- **OTP Implementation**: Currently disabled/commented out. Will be implemented later.
- **JWT Token**: Valid for 30 days (configurable via JWT_EXPIRE in .env)
- **Database**: MongoDB (ensure it's running before starting the server)
- **Port**: Default 3000 (configurable via PORT in .env)
