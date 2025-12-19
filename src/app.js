const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();

const { initializeDatabase } = require('./models');
const swaggerSpec = require('./docs/swagger/config');

// Import routes
const authRoutes = require('./modules/common/routes/auth');
const commonRoutes = require('./routes/common');
const foodRoutes = require('./routes/food');
const cabRoutes = require('./routes/cab');
const doctorRoutes = require('./routes/doctor');
const labRoutes = require('./routes/lab');
const medicineRoutes = require('./routes/medicine');
const travelRoutes = require('./routes/travel');
const hotelRoutes = require('./routes/hotel');
const homeServiceRoutes = require('./routes/homeService');

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const notFoundHandler = require('./middleware/notFoundHandler');

// Create Express app
const app = express();

/**
 * Security Middleware
 */
// Helmet helps secure Express apps by setting various HTTP headers
// Configure helmet to allow Swagger UI
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"]
    }
  }
}));

// Enable CORS
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*',
  credentials: true
}));

/**
 * Request Parsing Middleware
 */
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/**
 * Logging Middleware
 */
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

/**
 * Performance Middleware
 */
app.use(compression());

/**
 * Rate Limiting
 */
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false
});

// Apply rate limiting to all API routes
app.use('/api/', limiter);

/**
 * Health Check Endpoint
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

/**
 * API Documentation (Swagger)
 */
const swaggerOptions = {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Ekksaath API Documentation',
  customfavIcon: '/favicon.ico'
};

app.use('/api/docs', swaggerUi.serve);
app.get('/api/docs', swaggerUi.setup(swaggerSpec, swaggerOptions));

// Swagger JSON endpoint
app.get('/api/docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

/**
 * API Routes
 */
app.use('/api/auth', authRoutes);
app.use('/api/common', commonRoutes);
app.use('/api/food', foodRoutes);
app.use('/api/cab', cabRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/lab', labRoutes);
app.use('/api/medicine', medicineRoutes);
app.use('/api/travel', travelRoutes);
app.use('/api/hotel', hotelRoutes);
app.use('/api/home-service', homeServiceRoutes);

/**
 * Welcome Route
 */
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Ekksaath Super App API',
    version: '1.0.0',
    documentation: '/api/docs',
    modules: [
      'food',
      'cab',
      'doctor',
      'lab',
      'medicine',
      'travel',
      'hotel',
      'home-service'
    ]
  });
});

/**
 * Error Handling Middleware
 * Must be defined after all routes
 */
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Initialize Database Connection
 */
const initApp = async () => {
  try {
    await initializeDatabase();
    console.log('✓ Application initialized successfully');
    return app;
  } catch (error) {
    console.error('✗ Application initialization failed:', error);
    throw error;
  }
};

module.exports = { app, initApp };
