require('dotenv').config();

module.exports = {
  // Application
  app: {
    name: process.env.APP_NAME || 'Ekksaath',
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT, 10) || 3000,
    url: process.env.APP_URL || 'http://localhost:3000'
  },

  // File Upload
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 10485760, // 10MB default
    uploadPath: process.env.UPLOAD_PATH || './uploads',
    allowedImageTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'],
    allowedDocTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
  },

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000, // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100
  },

  // Security
  security: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS, 10) || 10,
    otpExpiryMinutes: parseInt(process.env.OTP_EXPIRY_MINUTES, 10) || 10,
    passwordResetTokenExpiry: parseInt(process.env.PASSWORD_RESET_TOKEN_EXPIRY, 10) || 3600000 // 1 hour
  },

  // Commission Rates (in percentage)
  commissionRates: {
    food: parseFloat(process.env.FOOD_COMMISSION_RATE) || 15,
    cab: parseFloat(process.env.CAB_COMMISSION_RATE) || 10,
    doctor: parseFloat(process.env.DOCTOR_COMMISSION_RATE) || 15,
    lab: parseFloat(process.env.LAB_COMMISSION_RATE) || 20,
    pharmacy: parseFloat(process.env.PHARMACY_COMMISSION_RATE) || 10,
    hotel: parseFloat(process.env.HOTEL_COMMISSION_RATE) || 15,
    homeService: parseFloat(process.env.HOME_SERVICE_COMMISSION_RATE) || 20
  },

  // Module Feature Flags
  features: {
    food: process.env.ENABLE_FOOD_MODULE === 'true',
    cab: process.env.ENABLE_CAB_MODULE === 'true',
    doctor: process.env.ENABLE_DOCTOR_MODULE === 'true',
    lab: process.env.ENABLE_LAB_MODULE === 'true',
    medicine: process.env.ENABLE_MEDICINE_MODULE === 'true',
    travel: process.env.ENABLE_TRAVEL_MODULE === 'true',
    hotel: process.env.ENABLE_HOTEL_MODULE === 'true',
    homeService: process.env.ENABLE_HOME_SERVICE_MODULE === 'true'
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    filePath: process.env.LOG_FILE_PATH || './logs'
  },

  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true
  },

  // Socket.io
  socket: {
    corsOrigin: process.env.SOCKET_CORS_ORIGIN || 'http://localhost:3001'
  },

  // Service Radius (in km)
  serviceRadius: {
    food: 5, // Food delivery within 5km
    homeService: 10,
    lab: 15
  },

  // Delivery Time Estimates (minutes per km)
  deliveryTime: {
    food: 10, // 10 minutes per km for food
    medicine: 15
  }
};
