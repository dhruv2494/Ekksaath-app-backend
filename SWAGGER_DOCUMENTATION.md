# Swagger API Documentation Guide

This guide explains how to use and extend the Swagger/OpenAPI documentation for the Ekksaath Super App API.

## Table of Contents

1. [Accessing the Documentation](#accessing-the-documentation)
2. [Documentation Structure](#documentation-structure)
3. [How to Add New API Documentation](#how-to-add-new-api-documentation)
4. [Best Practices](#best-practices)
5. [Testing APIs from Swagger UI](#testing-apis-from-swagger-ui)
6. [Exporting Documentation](#exporting-documentation)

---

## Accessing the Documentation

### Development

Once your server is running, access the documentation at:

```
http://localhost:3000/api/docs
```

### Swagger JSON

Get the raw OpenAPI specification:

```
http://localhost:3000/api/docs.json
```

### Starting the Server

```bash
npm run dev
```

Then open your browser and navigate to `http://localhost:3000/api/docs`

---

## Documentation Structure

The Swagger documentation is organized as follows:

```
src/docs/swagger/
├── config.js                    # Main Swagger configuration
├── schemas/
│   └── common.js               # Reusable schemas (User, Payment, etc.)
└── modules/
    ├── auth.js                 # Authentication API documentation
    ├── food.js                 # Food module documentation
    └── other-modules.js        # Other module placeholders
```

### Key Files

**1. config.js**
- Main Swagger configuration
- Server URLs (dev, staging, production)
- Global security schemes
- Common response definitions

**2. schemas/common.js**
- Reusable schemas for all modules
- User, Payment, Address, etc.
- Standard response formats

**3. modules/*.js**
- Module-specific API documentation
- Request/response schemas
- Endpoint definitions

---

## How to Add New API Documentation

### Step 1: Create a Schema (if needed)

Add reusable schemas in `src/docs/swagger/schemas/common.js` or create module-specific schemas.

**Example: Add a Restaurant schema**

```javascript
/**
 * @swagger
 * components:
 *   schemas:
 *     Restaurant:
 *       type: object
 *       properties:
 *         restaurant_id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *           example: Delicious Bites
 *         cuisine_types:
 *           type: array
 *           items:
 *             type: string
 *           example: ["Indian", "Chinese"]
 *         rating:
 *           type: number
 *           format: float
 *           example: 4.5
 *         is_open:
 *           type: boolean
 *           example: true
 */
```

### Step 2: Document API Endpoint

Add endpoint documentation in the appropriate module file (e.g., `src/docs/swagger/modules/food.js`).

**Example: Document "Get Restaurants" endpoint**

```javascript
/**
 * @swagger
 * /api/food/restaurants:
 *   get:
 *     tags:
 *       - Food
 *     summary: Get list of restaurants
 *     description: Browse restaurants in your area with filters
 *     parameters:
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *         description: Filter by city name
 *       - in: query
 *         name: cuisine
 *         schema:
 *           type: string
 *         description: Filter by cuisine type
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Items per page
 *     responses:
 *       200:
 *         description: List of restaurants retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Restaurants retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     restaurants:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Restaurant'
 *                     meta:
 *                       $ref: '#/components/schemas/PaginationMeta'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */
```

### Step 3: Document Request Body (for POST/PUT)

**Example: Create Order endpoint**

```javascript
/**
 * @swagger
 * components:
 *   schemas:
 *     CreateOrderRequest:
 *       type: object
 *       required:
 *         - restaurant_id
 *         - items
 *         - delivery_address_id
 *       properties:
 *         restaurant_id:
 *           type: string
 *           format: uuid
 *         items:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               food_item_id:
 *                 type: string
 *                 format: uuid
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *               customization:
 *                 type: object
 *         delivery_address_id:
 *           type: string
 *           format: uuid
 *         special_instructions:
 *           type: string
 */

/**
 * @swagger
 * /api/food/orders:
 *   post:
 *     tags:
 *       - Food
 *     summary: Create a new food order
 *     description: Place an order from a restaurant
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrderRequest'
 *     responses:
 *       201:
 *         description: Order created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     order:
 *                       $ref: '#/components/schemas/FoodOrder'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
```

### Step 4: Document Protected Endpoints

For endpoints that require authentication, add the security section:

```javascript
/**
 * @swagger
 * /api/auth/profile:
 *   get:
 *     tags:
 *       - Authentication
 *     summary: Get user profile
 *     security:
 *       - BearerAuth: []    # This makes it require JWT token
 *     responses:
 *       200:
 *         description: Success
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
```

---

## Best Practices

### 1. Use References

Reuse schemas with `$ref` instead of duplicating:

```javascript
// ✅ Good
schema:
  $ref: '#/components/schemas/User'

// ❌ Bad - Duplicating schema
schema:
  type: object
  properties:
    user_id: ...
    phone: ...
```

### 2. Tag Organization

Always use appropriate tags to group related endpoints:

```javascript
tags:
  - Authentication    // For auth endpoints
  - Food             // For food module
  - Cab              // For cab module
```

### 3. Detailed Descriptions

Provide clear descriptions for endpoints:

```javascript
/**
 * @swagger
 * /api/food/orders/{orderId}/track:
 *   get:
 *     summary: Track food order
 *     description: |
 *       Get real-time tracking information for a food order.
 *
 *       **Features:**
 *       - Live delivery partner location
 *       - Estimated delivery time
 *       - Order status updates
 *       - Contact delivery partner
 */
```

### 4. Example Values

Always provide example values:

```javascript
properties:
  phone:
    type: string
    example: "9876543210"    # Good
  email:
    type: string
    format: email
    example: "user@example.com"    # Good
```

### 5. Required Fields

Mark required fields clearly:

```javascript
CreateOrderRequest:
  type: object
  required:
    - restaurant_id
    - items
  properties:
    restaurant_id: ...
    items: ...
    special_instructions: ...  # Optional
```

### 6. Error Responses

Document all possible error responses:

```javascript
responses:
  200:
    description: Success
  400:
    $ref: '#/components/responses/ValidationError'
  401:
    $ref: '#/components/responses/UnauthorizedError'
  404:
    $ref: '#/components/responses/NotFoundError'
  500:
    $ref: '#/components/responses/ServerError'
```

---

## Testing APIs from Swagger UI

### 1. For Public Endpoints

Simply click "Try it out", fill in parameters, and click "Execute".

### 2. For Protected Endpoints

**Step 1: Get Access Token**

1. Use `/api/auth/login` or `/api/auth/register`
2. Copy the `accessToken` from the response

**Step 2: Authorize**

1. Click the green "Authorize" button at the top
2. Enter: `Bearer <your_access_token>`
3. Click "Authorize"

**Step 3: Test Protected Endpoints**

Now you can test any protected endpoint (marked with 🔒 icon).

### Example Flow

```bash
# 1. Login
POST /api/auth/login
{
  "login_id": "9876543210",
  "password": "Test@12345"
}

# 2. Copy accessToken from response

# 3. Click "Authorize" and paste:
Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# 4. Now test:
GET /api/auth/profile
```

---

## Exporting Documentation

### 1. Export as JSON

Download the OpenAPI specification:

```bash
curl http://localhost:3000/api/docs.json > openapi.json
```

### 2. Generate Client SDKs

Use the OpenAPI spec to generate client libraries:

```bash
# Install OpenAPI Generator
npm install -g @openapitools/openapi-generator-cli

# Generate JavaScript client
openapi-generator-cli generate -i openapi.json -g javascript -o ./clients/js

# Generate Python client
openapi-generator-cli generate -i openapi.json -g python -o ./clients/python
```

### 3. Import to Postman

1. Download JSON from `/api/docs.json`
2. Open Postman
3. Import > Upload File > Select `openapi.json`
4. All endpoints will be imported with examples

### 4. Use with ReDoc

For a different documentation style:

```bash
npm install redoc-cli
npx redoc-cli serve openapi.json
```

---

## Module-Specific Documentation

### Food Module

File: `src/docs/swagger/modules/food.js`

Document:
- Browse restaurants
- View menu
- Place orders
- Track delivery
- Rate and review

### Cab Module

File: `src/docs/swagger/modules/cab.js`

Document:
- Search available cabs
- Book ride
- Track driver
- Complete trip
- Rate driver

### Doctor Module

File: `src/docs/swagger/modules/doctor.js`

Document:
- Search doctors
- Book appointment
- Video consultation
- Prescriptions
- Medical records

---

## Common Issues

### Issue: Swagger UI not loading

**Solution:**
- Check if Swagger packages are installed: `npm install swagger-ui-express swagger-jsdoc`
- Ensure helmet CSP is configured correctly in `app.js`

### Issue: Endpoint not appearing

**Solution:**
- Check if file is in correct location (`src/docs/swagger/modules/`)
- Verify file path is included in `config.js` `apis` array
- Restart server after adding new documentation

### Issue: Schema reference not found

**Solution:**
- Ensure schema is defined in `components.schemas`
- Check spelling and path of `$ref`
- Schema must be defined before being referenced

### Issue: Authentication not working in Swagger UI

**Solution:**
- Click "Authorize" button
- Enter token as: `Bearer <token>` (with space after Bearer)
- Token must be valid and not expired

---

## Advanced Features

### 1. Custom Examples

```javascript
responses:
  200:
    content:
      application/json:
        schema:
          $ref: '#/components/schemas/Restaurant'
        examples:
          restaurant1:
            summary: Italian Restaurant
            value:
              restaurant_id: "123"
              name: "Pizza Paradise"
              cuisine_types: ["Italian"]
          restaurant2:
            summary: Indian Restaurant
            value:
              restaurant_id: "456"
              name: "Spice Garden"
              cuisine_types: ["Indian", "Mughlai"]
```

### 2. Enum Values

```javascript
order_status:
  type: string
  enum:
    - pending
    - confirmed
    - preparing
    - out_for_delivery
    - delivered
    - cancelled
  example: confirmed
```

### 3. Nested Objects

```javascript
address:
  type: object
  properties:
    location:
      type: object
      properties:
        latitude:
          type: number
        longitude:
          type: number
```

---

## Next Steps

1. **Document remaining modules**: Food, Cab, Doctor, Lab, etc.
2. **Add more examples**: Provide multiple examples for complex requests
3. **Test all endpoints**: Ensure documentation matches actual API behavior
4. **Keep updated**: Update docs whenever API changes
5. **Add response examples**: Include real response examples

---

## Support

For questions about API documentation:
- Check existing documentation at `/api/docs`
- Review OpenAPI 3.0 specification: https://swagger.io/specification/
- Consult swagger-jsdoc docs: https://github.com/Surnet/swagger-jsdoc

---

## Summary

✅ Swagger documentation is set up at `/api/docs`
✅ Authentication module fully documented
✅ Common schemas defined
✅ Ready to document other modules
✅ Testing interface available in Swagger UI

Start documenting your modules as you build them!
