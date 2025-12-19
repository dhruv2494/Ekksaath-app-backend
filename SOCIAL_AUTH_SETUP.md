# Social Authentication Setup Guide

This guide explains how to set up Google and Facebook OAuth authentication for the Ekksaath Super App.

## Prerequisites

1. Node.js backend with authentication system already set up
2. Access to Google Cloud Console
3. Access to Facebook Developer Portal

## Installation

First, install the required packages:

```bash
npm install passport passport-google-oauth20 passport-facebook
```

## Google OAuth Setup

### 1. Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to **APIs & Services** > **Credentials**
4. Click **Create Credentials** > **OAuth 2.0 Client ID**
5. Configure the OAuth consent screen:
   - User Type: External (for public apps)
   - App name: Ekksaath
   - User support email: your-email@example.com
   - Developer contact: your-email@example.com
   - Add scopes: `email`, `profile`
6. Create OAuth 2.0 Client ID:
   - Application type: **Web application**
   - Name: Ekksaath Web App
   - Authorized JavaScript origins:
     - `http://localhost:3000` (development)
     - `https://yourdomain.com` (production)
   - Authorized redirect URIs:
     - `http://localhost:3000/api/auth/google/callback` (development)
     - `https://yourdomain.com/api/auth/google/callback` (production)

### 2. Add Credentials to .env

Copy the Client ID and Client Secret and add to your `.env` file:

```env
GOOGLE_CLIENT_ID=your-actual-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-actual-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback
```

## Facebook OAuth Setup

### 1. Create Facebook App

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Click **My Apps** > **Create App**
3. Choose app type: **Consumer**
4. Add app details:
   - App name: Ekksaath
   - Contact email: your-email@example.com
5. After creation, go to **Settings** > **Basic**
6. Copy **App ID** and **App Secret**

### 2. Configure Facebook Login

1. In the left sidebar, click **Add Product**
2. Find **Facebook Login** and click **Set Up**
3. Choose platform: **Web**
4. Enter Site URL: `http://localhost:3000`
5. Go to **Facebook Login** > **Settings**
6. Add Valid OAuth Redirect URIs:
   - `http://localhost:3000/api/auth/facebook/callback` (development)
   - `https://yourdomain.com/api/auth/facebook/callback` (production)
7. Save changes

### 3. Add Credentials to .env

Add the App ID and App Secret to your `.env` file:

```env
FACEBOOK_APP_ID=your-actual-app-id
FACEBOOK_APP_SECRET=your-actual-app-secret
FACEBOOK_CALLBACK_URL=http://localhost:3000/api/auth/facebook/callback
```

## Frontend URL Configuration

Set your frontend URL in `.env` for OAuth redirects after authentication:

```env
FRONTEND_URL=http://localhost:3001
```

After successful authentication, users will be redirected to:
- Success: `http://localhost:3001/auth/callback?accessToken=xxx&refreshToken=xxx`
- Error: `http://localhost:3001/auth/error?message=xxx`

## Testing Social Authentication

### Test Google Login

1. Start your backend server: `npm run dev`
2. Navigate to: `http://localhost:3000/api/auth/google`
3. You'll be redirected to Google's login page
4. After authentication, you'll be redirected back with tokens

### Test Facebook Login

1. Navigate to: `http://localhost:3000/api/auth/facebook`
2. You'll be redirected to Facebook's login page
3. After authentication, you'll be redirected back with tokens

## Authentication Flow

### Google/Facebook Login Flow

```
1. User clicks "Login with Google/Facebook" on frontend
   ↓
2. Frontend redirects to: /api/auth/google or /api/auth/facebook
   ↓
3. User authenticates with Google/Facebook
   ↓
4. Google/Facebook redirects to callback URL with auth code
   ↓
5. Backend exchanges code for profile data
   ↓
6. Backend finds or creates user account
   ↓
7. Backend generates JWT tokens
   ↓
8. Backend redirects to frontend with tokens in URL
   ↓
9. Frontend extracts tokens and stores them
   ↓
10. User is logged in
```

### Linking Phone Number

If a user signs up via social auth, they can later link a phone number:

```
POST /api/auth/link-phone
Headers: Authorization: Bearer <access_token>
Body: {
  "phone": "9876543210",
  "otp_code": "123456"
}
```

**Flow:**
1. User sends OTP to their phone: `POST /api/auth/send-otp`
2. User receives OTP via SMS
3. User submits phone and OTP to link-phone endpoint
4. Phone number is verified and linked to account

## Frontend Implementation Example

### React Example

```javascript
// Login with Google button
const handleGoogleLogin = () => {
  window.location.href = 'http://localhost:3000/api/auth/google';
};

// Login with Facebook button
const handleFacebookLogin = () => {
  window.location.href = 'http://localhost:3000/api/auth/facebook';
};

// Handle OAuth callback
useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const accessToken = params.get('accessToken');
  const refreshToken = params.get('refreshToken');

  if (accessToken && refreshToken) {
    // Store tokens
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);

    // Redirect to dashboard
    navigate('/dashboard');
  }
}, []);
```

### Flutter Example

```dart
// Login with Google button
void handleGoogleLogin() async {
  final url = Uri.parse('http://localhost:3000/api/auth/google');
  if (await canLaunchUrl(url)) {
    await launchUrl(url, mode: LaunchMode.externalApplication);
  }
}

// Handle deep link callback
void handleDeepLink(Uri uri) {
  final accessToken = uri.queryParameters['accessToken'];
  final refreshToken = uri.queryParameters['refreshToken'];

  if (accessToken != null && refreshToken != null) {
    // Store tokens
    SharedPreferences.setString('accessToken', accessToken);
    SharedPreferences.setString('refreshToken', refreshToken);

    // Navigate to home
    Navigator.pushReplacementNamed(context, '/home');
  }
}
```

## Security Considerations

1. **HTTPS in Production**: Always use HTTPS URLs in production for OAuth callbacks
2. **Environment Variables**: Never commit actual credentials to version control
3. **Token Security**: Store JWT tokens securely (HttpOnly cookies or secure storage)
4. **Scope Limitation**: Only request necessary OAuth scopes (email, profile)
5. **CSRF Protection**: Implement state parameter validation if needed

## Troubleshooting

### Google OAuth Issues

**Error: redirect_uri_mismatch**
- Solution: Ensure the callback URL in Google Console exactly matches your backend URL

**Error: Access blocked: Authorization Error**
- Solution: Verify your app is not in production mode or add test users in OAuth consent screen

### Facebook OAuth Issues

**Error: URL Blocked**
- Solution: Add the callback URL to Valid OAuth Redirect URIs in Facebook Login settings

**Error: App Not Set Up**
- Solution: Ensure Facebook Login product is added and configured in your app

### Common Issues

**Passport not found**
- Solution: Run `npm install passport passport-google-oauth20 passport-facebook`

**Tokens not being generated**
- Solution: Check JWT_SECRET and JWT_REFRESH_SECRET in .env file

**User not created**
- Solution: Check database connection and User model configuration

## Production Checklist

Before deploying to production:

- [ ] Update callback URLs with production domain
- [ ] Set NODE_ENV=production
- [ ] Use HTTPS for all OAuth URLs
- [ ] Configure Google OAuth consent screen for production
- [ ] Submit Facebook app for review (if needed)
- [ ] Set proper CORS origins
- [ ] Configure frontend URL correctly
- [ ] Test authentication flow end-to-end
- [ ] Implement proper error handling
- [ ] Set up monitoring and logging

## Additional Features

### Account Merging

If a user:
1. Signs up with email/password (phone: 9876543210)
2. Later logs in with Google (same phone or email)

The system will:
- Link the Google account to existing user
- Update email verification status
- Keep all existing data (wallet, orders, etc.)

### Multiple Social Accounts

Users can link multiple social accounts to one Ekksaath account:
- Google ID
- Facebook ID
- Phone number
- Email/password

All linked to a single user profile.

## Support

For issues or questions:
- Check console logs for detailed error messages
- Verify all environment variables are set correctly
- Ensure database migrations are up to date
- Review Passport.js documentation: https://www.passportjs.org/
