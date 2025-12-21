# Vendor Dashboard API Guide

This guide provides complete documentation for Restaurant Vendor/Owner APIs in the Ekksaath Food Module.

## Overview

The Vendor Dashboard APIs allow restaurant owners to manage their restaurant profile, menu items, orders, and view analytics. All vendor endpoints require authentication and vendor authorization.

**Base URL:** `/api/food/vendor`

**Authentication:** Bearer Token (JWT)

**Authorization:** User must be a restaurant owner (have a restaurant associated with their account)

## API Endpoints Summary

### 1. Dashboard & Profile Management (4 endpoints)
- `GET /dashboard` - Get dashboard overview
- `GET /profile` - Get restaurant profile
- `PUT /profile` - Update restaurant profile
- `PATCH /status` - Toggle restaurant open/close

### 2. Menu Management (5 endpoints)
- `GET /menu` - Get vendor's menu items
- `POST /menu/items` - Add new menu item
- `PUT /menu/items/:itemId` - Update menu item
- `DELETE /menu/items/:itemId` - Delete menu item
- `PATCH /menu/items/:itemId/availability` - Toggle item availability

### 3. Order Management (5 endpoints)
- `GET /orders` - Get all orders with filters
- `GET /orders/:orderId` - Get order details
- `PATCH /orders/:orderId/status` - Update order status
- `POST /orders/:orderId/accept` - Accept pending order
- `POST /orders/:orderId/reject` - Reject pending order

### 4. Analytics (1 endpoint)
- `GET /analytics` - Get sales analytics and reports

---

## Detailed API Documentation

### Dashboard & Profile Management

#### 1. Get Dashboard Overview
```http
GET /api/food/vendor/dashboard
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "restaurant": {
      "restaurant_id": "uuid",
      "restaurant_name": "Pizza Palace",
      "is_open": true,
      "average_rating": "4.5",
      "total_reviews": 125
    },
    "today": {
      "orders_count": 45,
      "revenue": "12500.00",
      "pending_orders": 3,
      "active_orders": 8
    },
    "menu": {
      "total_items": 50,
      "unavailable_items": 5,
      "available_items": 45
    }
  }
}
```

**Use Case:** Display key metrics on vendor dashboard homepage

---

#### 2. Get Restaurant Profile
```http
GET /api/food/vendor/profile
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "restaurant_id": "uuid",
    "restaurant_name": "Pizza Palace",
    "description": "Authentic Italian pizzas",
    "phone": "+919876543210",
    "email": "contact@pizzapalace.com",
    "minimum_order_amount": "100.00",
    "delivery_time_minutes": 30,
    "cuisine_types": ["Pizza", "Italian"],
    "is_pure_veg": false,
    "is_open": true,
    "timings": [...],
    "deliveryZones": [...]
  }
}
```

**Use Case:** Display and edit restaurant information

---

#### 3. Update Restaurant Profile
```http
PUT /api/food/vendor/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "restaurant_name": "Pizza Palace Deluxe",
  "description": "Premium Italian pizzas with fresh ingredients",
  "minimum_order_amount": 150.00,
  "delivery_time_minutes": 35,
  "cuisine_types": ["Pizza", "Italian", "Fast Food"]
}
```

**Allowed Fields:**
- `restaurant_name`
- `description`
- `phone`
- `email`
- `minimum_order_amount`
- `delivery_time_minutes`
- `restaurant_image_url`
- `cuisine_types`
- `is_pure_veg`

**Response:**
```json
{
  "success": true,
  "message": "Restaurant profile updated successfully",
  "data": { /* updated restaurant */ }
}
```

---

#### 4. Toggle Restaurant Status
```http
PATCH /api/food/vendor/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "is_open": false
}
```

**Response:**
```json
{
  "success": true,
  "message": "Restaurant is now closed",
  "data": { /* updated restaurant */ }
}
```

**Real-time Event:** Emits `restaurant:status:change` via Socket.io

**Use Case:** Quick toggle to open/close restaurant for accepting orders

---

### Menu Management

#### 5. Get Vendor's Menu
```http
GET /api/food/vendor/menu?is_available=true&category_id=uuid
Authorization: Bearer {token}
```

**Query Parameters:**
- `is_available` (boolean) - Filter by availability
- `is_vegetarian` (boolean) - Filter vegetarian items
- `category_id` (uuid) - Filter by category

**Response:**
```json
{
  "success": true,
  "data": {
    "Pizzas": [
      {
        "item_id": "uuid",
        "item_name": "Margherita Pizza",
        "price": "299.00",
        "is_available": true,
        "category": {...}
      }
    ],
    "Beverages": [...]
  }
}
```

**Note:** Items are grouped by category name

---

#### 6. Add New Menu Item
```http
POST /api/food/vendor/menu/items
Authorization: Bearer {token}
Content-Type: application/json

{
  "item_name": "Margherita Pizza",
  "description": "Classic pizza with tomato sauce and mozzarella",
  "price": 299.00,
  "discount_percentage": 10.00,
  "category_id": "uuid",
  "is_vegetarian": true,
  "is_available": true,
  "item_image_url": "https://example.com/pizza.jpg",
  "preparation_time_minutes": 20
}
```

**Required Fields:**
- `item_name`
- `price`
- `category_id`

**Response:**
```json
{
  "success": true,
  "message": "Menu item added successfully",
  "data": { /* created menu item */ }
}
```

---

#### 7. Update Menu Item
```http
PUT /api/food/vendor/menu/items/{itemId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "price": 349.00,
  "discount_percentage": 15.00,
  "description": "Updated description"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Menu item updated successfully",
  "data": { /* updated menu item */ }
}
```

---

#### 8. Delete Menu Item
```http
DELETE /api/food/vendor/menu/items/{itemId}
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "message": "Menu item deleted successfully"
}
```

---

#### 9. Toggle Item Availability
```http
PATCH /api/food/vendor/menu/items/{itemId}/availability
Authorization: Bearer {token}
Content-Type: application/json

{
  "is_available": false
}
```

**Response:**
```json
{
  "success": true,
  "message": "Item is now unavailable",
  "data": { /* updated menu item */ }
}
```

**Use Case:** Quickly mark items as out of stock without deleting them

---

### Order Management

#### 10. Get Vendor's Orders
```http
GET /api/food/vendor/orders?status=pending&page=1&limit=20
Authorization: Bearer {token}
```

**Query Parameters:**
- `page` (integer, default: 1)
- `limit` (integer, default: 20)
- `status` (enum: pending, confirmed, preparing, ready, out_for_delivery, delivered, cancelled)
- `payment_status` (enum: pending, paid, failed)
- `start_date` (date: YYYY-MM-DD)
- `end_date` (date: YYYY-MM-DD)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "order_id": "uuid",
      "order_status": "pending",
      "payment_status": "paid",
      "total_amount": "450.00",
      "created_at": "2024-01-15T10:30:00Z",
      "items": [...]
    }
  ],
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 20,
    "total_pages": 8
  }
}
```

---

#### 11. Get Order Details
```http
GET /api/food/vendor/orders/{orderId}
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "order_id": "uuid",
    "order_status": "confirmed",
    "payment_status": "paid",
    "payment_method": "upi",
    "delivery_address": "123 Main St, Delhi",
    "total_amount": "450.00",
    "items": [
      {
        "item_name": "Margherita Pizza",
        "quantity": 2,
        "unit_price": "299.00",
        "item_total": "598.00"
      }
    ],
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

---

#### 12. Update Order Status
```http
PATCH /api/food/vendor/orders/{orderId}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "preparing"
}
```

**Valid Status Transitions:**
- `pending` → `confirmed` or `cancelled`
- `confirmed` → `preparing` or `cancelled`
- `preparing` → `ready` or `cancelled`
- `ready` → `out_for_delivery`
- `out_for_delivery` → `delivered`

**Response:**
```json
{
  "success": true,
  "message": "Order status updated successfully",
  "data": { /* updated order */ }
}
```

**Real-time Event:** Emits `order:status:change` to customer via Socket.io

**Error Response (Invalid Transition):**
```json
{
  "success": false,
  "message": "Cannot change status from preparing to pending"
}
```

---

#### 13. Accept Order
```http
POST /api/food/vendor/orders/{orderId}/accept
Authorization: Bearer {token}
Content-Type: application/json

{
  "preparation_time": 25
}
```

**Parameters:**
- `preparation_time` (integer, optional) - Estimated prep time in minutes

**Response:**
```json
{
  "success": true,
  "message": "Order accepted successfully",
  "data": {
    "order_id": "uuid",
    "order_status": "confirmed",
    "estimated_delivery_time": "2024-01-15T11:00:00Z"
  }
}
```

**Real-time Event:** Notifies customer that restaurant accepted the order

**Use Case:** Accept pending orders from dashboard

---

#### 14. Reject Order
```http
POST /api/food/vendor/orders/{orderId}/reject
Authorization: Bearer {token}
Content-Type: application/json

{
  "reason": "Item out of stock"
}
```

**Required:**
- `reason` (string) - Rejection reason

**Response:**
```json
{
  "success": true,
  "message": "Order rejected successfully",
  "data": { /* cancelled order */ }
}
```

**Side Effects:**
- Order status changed to `cancelled`
- Automatic refund initiated if payment was made
- Customer notified via Socket.io with rejection reason

**Common Rejection Reasons:**
- "Item out of stock"
- "Restaurant too busy"
- "Unable to deliver to location"
- "Technical issues"

---

### Analytics

#### 15. Get Analytics
```http
GET /api/food/vendor/analytics?start_date=2024-01-01&end_date=2024-12-31
Authorization: Bearer {token}
```

**Query Parameters:**
- `start_date` (date, optional) - Start date (YYYY-MM-DD)
- `end_date` (date, optional) - End date (YYYY-MM-DD)

**Response:**
```json
{
  "success": true,
  "data": {
    "period": {
      "start_date": "2024-01-01",
      "end_date": "2024-12-31"
    },
    "summary": {
      "total_orders": 1250,
      "completed_orders": 1100,
      "cancelled_orders": 150,
      "cancellation_rate": "12.00%",
      "total_revenue": "375000.00",
      "average_order_value": "300.00"
    },
    "popular_items": [
      {
        "item_name": "Margherita Pizza",
        "quantity_sold": 450,
        "revenue": 134550.00
      },
      {
        "item_name": "Pepperoni Pizza",
        "quantity_sold": 380,
        "revenue": 126540.00
      }
    ]
  }
}
```

**Use Case:** Generate sales reports and identify best-selling items

---

## Middleware & Authorization

### Authentication Flow
1. User logs in and receives JWT token
2. Token included in `Authorization: Bearer {token}` header
3. `authenticate` middleware verifies token and attaches user to request
4. `vendorMiddleware` checks if user owns a restaurant
5. If authorized, request proceeds to controller

### Vendor Middleware
The vendor middleware (`src/middleware/vendor.js`) performs the following checks:
- Verifies user is authenticated
- Checks if user has a restaurant (owner_id matches user_id)
- Attaches restaurant object to request for easy access
- Returns 403 error if user is not a vendor

```javascript
// Example: Restaurant is automatically available in controllers
req.restaurant.restaurant_id; // Available after middleware
```

---

## Error Responses

### 401 Unauthorized
```json
{
  "success": false,
  "message": "No token provided",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Cause:** Missing or invalid authentication token

---

### 403 Forbidden
```json
{
  "success": false,
  "message": "Access denied. No restaurant associated with this account.",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Cause:** User is not a restaurant owner/vendor

---

### 404 Not Found
```json
{
  "success": false,
  "message": "Menu item not found",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Cause:** Resource doesn't exist or doesn't belong to vendor's restaurant

---

### 400 Bad Request
```json
{
  "success": false,
  "message": "Missing required fields: item_name, price",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Cause:** Invalid or missing request data

---

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error message",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Cause:** Server-side error

---

## Real-time Events (Socket.io)

The Vendor APIs emit several real-time events to keep users updated:

### 1. Order Status Change
```javascript
// Event: 'order:status:change'
{
  order_id: 'uuid',
  status: 'preparing',
  message: 'Your food is being prepared',
  updated_at: '2024-01-15T10:30:00Z'
}
```

### 2. Restaurant Status Change
```javascript
// Event: 'restaurant:status:change'
{
  restaurant_id: 'uuid',
  is_open: false,
  message: 'Restaurant is now closed'
}
```

### 3. New Paid Order Notification
```javascript
// Event: 'order:paid' (to restaurant)
{
  order_id: 'uuid',
  message: 'New paid order received'
}
```

---

## Testing the APIs

### Using cURL

**Test Dashboard (with auth):**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/food/vendor/dashboard
```

**Test Without Auth (should return 401):**
```bash
curl http://localhost:3000/api/food/vendor/dashboard
```

**Accept Order:**
```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"preparation_time": 25}' \
  http://localhost:3000/api/food/vendor/orders/ORDER_ID/accept
```

### Using Swagger UI

1. Navigate to `http://localhost:3000/api/docs`
2. Find "Vendor Dashboard" tag
3. Click "Authorize" and enter your Bearer token
4. Try out any vendor endpoint

---

## Common Workflows

### 1. Daily Operations Flow
```
1. Vendor logs in
2. GET /vendor/dashboard → View today's metrics
3. GET /vendor/orders?status=pending → Check new orders
4. POST /vendor/orders/{id}/accept → Accept orders
5. PATCH /vendor/orders/{id}/status → Update to "preparing"
6. PATCH /vendor/orders/{id}/status → Update to "ready"
```

### 2. Menu Management Flow
```
1. GET /vendor/menu → View current menu
2. POST /vendor/menu/items → Add new item
3. PUT /vendor/menu/items/{id} → Update prices/details
4. PATCH /vendor/menu/items/{id}/availability → Mark items unavailable
```

### 3. End of Day Flow
```
1. GET /vendor/analytics?start_date=today → View daily report
2. PATCH /vendor/status → Close restaurant
```

---

## Best Practices

1. **Order Processing:**
   - Accept/reject orders within 2-3 minutes
   - Update status regularly to keep customers informed
   - Always provide clear rejection reasons

2. **Menu Management:**
   - Use availability toggle instead of deleting items
   - Keep item images and descriptions updated
   - Set realistic preparation times

3. **Status Updates:**
   - Follow proper status transition flow
   - Don't skip status steps (e.g., pending → delivered)
   - Update status as soon as action is completed

4. **Error Handling:**
   - Check response status codes
   - Handle 401/403 by refreshing tokens or redirecting to login
   - Show user-friendly error messages

5. **Real-time Updates:**
   - Subscribe to Socket.io events for live order notifications
   - Update UI immediately when status changes
   - Show push notifications for new orders

---

## Database Schema Notes

- **owner_id:** Links restaurant to user account
- **UUIDs:** All IDs use UUID v4 format
- **Timestamps:** All dates in ISO 8601 format (UTC)
- **Decimal Fields:** Prices and amounts stored as DECIMAL(10,2)
- **Soft Deletes:** Some tables support soft deletion with deleted_at field

---

## Support & Documentation

- **Swagger UI:** `http://localhost:3000/api/docs`
- **Main Documentation:** `DATABASE_DOCUMENTATION.md`
- **Socket.io Guide:** `SOCKET_IO_CLIENT_GUIDE.md`
- **Session Management:** `SESSION.md`

---

## Version History

- **v1.0.0** (2024-01-15) - Initial vendor dashboard APIs
  - Dashboard overview
  - Profile management
  - Menu CRUD operations
  - Order management with status tracking
  - Analytics and reporting
