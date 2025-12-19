const swaggerJsdoc = require('swagger-jsdoc');

/**
 * Swagger Configuration
 * OpenAPI 3.0 specification for Ekksaath Super App API
 */

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Ekksaath Super App API',
    version: '1.0.0',
    description: `
# Ekksaath Super App - Comprehensive API Documentation

Ekksaath is a multi-service super app platform combining 9 major service modules into one unified ecosystem.

## Modules

1. **Authentication** - User registration, login, OTP verification, social auth
2. **Food Delivery** - Restaurant browsing, food ordering, delivery tracking
3. **Cab Booking** - Ride-hailing service with real-time tracking
4. **Doctor Booking** - Medical appointments and e-prescriptions
5. **Lab Tests** - Home sample collection and lab bookings
6. **Medicine Delivery** - Prescription-based pharmacy delivery
7. **Travel** - Bus, Train, Flight bookings
8. **Hotel Booking** - Hotel and homestay reservations
9. **Home Services** - On-demand services (electrician, plumber, etc.)

## Authentication

Most endpoints require JWT authentication. Include the access token in the Authorization header:

\`\`\`
Authorization: Bearer <access_token>
\`\`\`

## Rate Limiting

API requests are rate-limited:
- **Window:** 15 minutes
- **Max Requests:** 100 per IP address

## Response Format

All API responses follow a standardized format:

**Success Response:**
\`\`\`json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "timestamp": "2024-01-01T10:00:00.000Z"
}
\`\`\`

**Error Response:**
\`\`\`json
{
  "success": false,
  "message": "Error description",
  "errors": [ ... ],
  "timestamp": "2024-01-01T10:00:00.000Z"
}
\`\`\`

## Environment

- **Base URL (Dev):** http://localhost:3000
- **Base URL (Prod):** https://api.ekksaath.com

## Support

For issues or questions, contact: support@ekksaath.com
    `,
    contact: {
      name: 'Ekksaath Support',
      email: 'support@ekksaath.com',
      url: 'https://ekksaath.com'
    },
    license: {
      name: 'Proprietary',
      url: 'https://ekksaath.com/license'
    }
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development Server'
    },
    {
      url: 'https://api-staging.ekksaath.com',
      description: 'Staging Server'
    },
    {
      url: 'https://api.ekksaath.com',
      description: 'Production Server'
    }
  ],
  tags: [
    {
      name: 'Authentication',
      description: 'User authentication, registration, and profile management'
    },
    {
      name: 'Food',
      description: 'Food delivery and restaurant management'
    },
    {
      name: 'Cab',
      description: 'Ride-hailing and cab booking services'
    },
    {
      name: 'Doctor',
      description: 'Doctor appointments and consultations'
    },
    {
      name: 'Lab',
      description: 'Lab test bookings and sample collection'
    },
    {
      name: 'Medicine',
      description: 'Pharmacy and medicine delivery'
    },
    {
      name: 'Travel',
      description: 'Bus, train, and flight bookings'
    },
    {
      name: 'Hotel',
      description: 'Hotel and accommodation bookings'
    },
    {
      name: 'Home Services',
      description: 'On-demand home services'
    },
    {
      name: 'Common',
      description: 'Common utilities and shared resources'
    }
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT Authorization header using the Bearer scheme. Example: "Authorization: Bearer {token}"'
      }
    },
    responses: {
      UnauthorizedError: {
        description: 'Access token is missing or invalid',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                success: { type: 'boolean', example: false },
                message: { type: 'string', example: 'No token provided' },
                timestamp: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      },
      ValidationError: {
        description: 'Validation error',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                success: { type: 'boolean', example: false },
                message: { type: 'string', example: 'Validation Error' },
                errors: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      field: { type: 'string', example: 'email' },
                      message: { type: 'string', example: 'Invalid email format' }
                    }
                  }
                },
                timestamp: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      },
      NotFoundError: {
        description: 'Resource not found',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                success: { type: 'boolean', example: false },
                message: { type: 'string', example: 'Resource not found' },
                timestamp: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      },
      ServerError: {
        description: 'Internal server error',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                success: { type: 'boolean', example: false },
                message: { type: 'string', example: 'Internal server error' },
                timestamp: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      },
      RateLimitError: {
        description: 'Too many requests',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                message: { type: 'string', example: 'Too many requests from this IP, please try again later.' }
              }
            }
          }
        }
      }
    }
  },
  security: []
};

const options = {
  swaggerDefinition,
  // Path to the API docs
  apis: [
    './src/docs/swagger/modules/**/*.js',
    './src/docs/swagger/schemas/**/*.js',
    './src/modules/**/routes/**/*.js'
  ]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
