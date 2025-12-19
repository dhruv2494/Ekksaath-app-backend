const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;

/**
 * Passport Configuration for Social Authentication
 *
 * SETUP INSTRUCTIONS:
 * 1. Install required packages: npm install passport passport-google-oauth20 passport-facebook
 * 2. Add credentials to .env file
 * 3. Uncomment the strategies below when you have the credentials
 */

/**
 * Google OAuth Strategy
 *
 * To get credentials:
 * 1. Go to https://console.cloud.google.com/
 * 2. Create a new project or select existing
 * 3. Enable Google+ API
 * 4. Go to Credentials > Create Credentials > OAuth 2.0 Client ID
 * 5. Add authorized redirect URIs:
 *    - http://localhost:3000/api/auth/google/callback (for development)
 *    - https://yourdomain.com/api/auth/google/callback (for production)
 * 6. Copy Client ID and Client Secret to .env
 */

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback',
        scope: ['profile', 'email']
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Profile data from Google
          const googleProfile = {
            id: profile.id,
            email: profile.emails?.[0]?.value,
            name: profile.displayName,
            picture: profile.photos?.[0]?.value,
            accessToken,
            refreshToken
          };

          return done(null, googleProfile);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
  console.log('✓ Google OAuth strategy initialized');
} else {
  console.log('⚠ Google OAuth credentials not found. Social login with Google is disabled.');
  console.log('  Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env to enable.');
}

/**
 * Facebook OAuth Strategy
 *
 * To get credentials:
 * 1. Go to https://developers.facebook.com/
 * 2. Create a new app or select existing
 * 3. Add Facebook Login product
 * 4. Go to Settings > Basic
 * 5. Copy App ID and App Secret to .env
 * 6. In Facebook Login settings, add OAuth Redirect URIs:
 *    - http://localhost:3000/api/auth/facebook/callback (for development)
 *    - https://yourdomain.com/api/auth/facebook/callback (for production)
 */

if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
  passport.use(
    new FacebookStrategy(
      {
        clientID: process.env.FACEBOOK_APP_ID,
        clientSecret: process.env.FACEBOOK_APP_SECRET,
        callbackURL: process.env.FACEBOOK_CALLBACK_URL || '/api/auth/facebook/callback',
        profileFields: ['id', 'emails', 'name', 'displayName', 'picture.type(large)']
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Profile data from Facebook
          const facebookProfile = {
            id: profile.id,
            email: profile.emails?.[0]?.value,
            name: profile.displayName || `${profile.name?.givenName} ${profile.name?.familyName}`,
            picture: profile.photos?.[0]?.value,
            accessToken,
            refreshToken
          };

          return done(null, facebookProfile);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
  console.log('✓ Facebook OAuth strategy initialized');
} else {
  console.log('⚠ Facebook OAuth credentials not found. Social login with Facebook is disabled.');
  console.log('  Add FACEBOOK_APP_ID and FACEBOOK_APP_SECRET to .env to enable.');
}

/**
 * Serialize user for session (not used with JWT, but required by Passport)
 */
passport.serializeUser((user, done) => {
  done(null, user);
});

/**
 * Deserialize user from session (not used with JWT, but required by Passport)
 */
passport.deserializeUser((user, done) => {
  done(null, user);
});

module.exports = passport;
