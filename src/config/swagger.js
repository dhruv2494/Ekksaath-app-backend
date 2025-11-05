const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Ekksaath Super App API',
      version: '1.0.0',
      description: 'Complete API documentation for Ekksaath Super App - Food, Cab, Doctor, Lab, Medicine, Hotel, Home Services',
      contact: {
        name: 'API Support',
        email: 'support@ekksaath.com'
      }
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 5000}`,
        description: 'Development server'
      },
      {
        url: 'https://api.ekksaath.com',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              example: 'Error message'
            }
          }
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            phoneNumber: { type: 'string' },
            email: { type: 'string' },
            role: { 
              type: 'string',
              enum: ['user', 'vendor', 'driver', 'doctor', 'lab', 'pharmacy', 'hotel', 'service_provider', 'admin']
            },
            profile: {
              type: 'object',
              properties: {
                firstName: { type: 'string' },
                lastName: { type: 'string' },
                avatar: { type: 'string' }
              }
            },
            wallet: {
              type: 'object',
              properties: {
                balance: { type: 'number' },
                loyaltyPoints: { type: 'number' }
              }
            }
          }
        }
      }
    },
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Food', description: 'Food delivery module' },
      { name: 'Cab', description: 'Cab booking module' },
      { name: 'Doctor', description: 'Doctor appointment module' },
      { name: 'Lab', description: 'Lab test booking module' },
      { name: 'Medicine', description: 'Medicine delivery module' },
      { name: 'Hotel', description: 'Hotel booking module' },
      { name: 'Home Services', description: 'Home services module' },
      { name: 'Travel', description: 'Travel booking module' },
      { name: 'Admin', description: 'Admin panel endpoints' }
    ]
  },
  apis: ['./src/modules/*/routes.js', './src/modules/*/controllers/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;