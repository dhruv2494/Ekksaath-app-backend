# Restaurant APIs - Testing Guide

**Created:** 2025-12-20
**Status:** ✅ 10 Restaurant APIs Implemented & Ready
**Server:** http://localhost:3000

---

## 🎉 What's Implemented

### ✅ Restaurant APIs (10 endpoints)

1. **GET** `/api/food/categories` - Get all restaurant categories (Public)
2. **GET** `/api/food/restaurants/nearby` - Get nearby restaurants
3. **GET** `/api/food/restaurants/popular` - Get popular restaurants
4. **GET** `/api/food/restaurants/top-rated` - Get top-rated restaurants
5. **GET** `/api/food/restaurants/:id` - Get restaurant details
6. **GET** `/api/food/restaurants/:id/menu` - Get restaurant menu
7. **POST** `/api/food/restaurants/:id/check-availability` - Check delivery
8. **GET** `/api/food/restaurants/:id/reviews` - Get reviews (placeholder)
9. **GET** `/api/food/restaurants/:id/offers` - Get active offers
10. **GET** `/api/food/restaurants/:id/timings` - Get operating hours

---

## 🚀 Quick Start

### Step 1: Start the Server

```bash
# Start development server
npm run dev

# Server will start on http://localhost:3000
```

### Step 2: Health Check

```bash
# Check if server is running
curl http://localhost:3000/health

# Check Food Module health
curl http://localhost:3000/api/food/health
```

**Expected Response:**
```json
{
  "module": "food",
  "status": "OK",
  "message": "Food Module APIs are operational",
  "endpoints": {
    "restaurants": "GET /api/food/restaurants/nearby",
    "categories": "GET /api/food/categories",
    "menu": "GET /api/food/restaurants/:id/menu"
  }
}
```

### Step 3: Get Authentication Token

Most APIs require authentication. First, register and login to get a JWT token.

```bash
# Register new user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "phone_number": "+919876543210",
    "full_name": "Test User"
  }'

# Verify OTP
curl -X POST http://localhost:3000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "phone_number": "+919876543210",
    "otp": "123456"
  }'
```

**Save the `access_token` from the response!**

---

## 📋 API Testing

### 1. Get Restaurant Categories

**Endpoint:** `GET /api/food/categories`
**Authentication:** Not Required
**Purpose:** Get all available cuisine categories

**cURL:**
```bash
curl http://localhost:3000/api/food/categories
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "category_id": "uuid",
        "category_name": "Pizza",
        "category_slug": "pizza",
        "icon_url": "url",
        "display_order": 1,
        "restaurant_count": 0
      }
    ]
  }
}
```

**Note:** Categories will be empty until you add data. See "Adding Test Data" section below.

---

### 2. Get Nearby Restaurants

**Endpoint:** `GET /api/food/restaurants/nearby`
**Authentication:** Required
**Purpose:** Get restaurants near a location

**cURL:**
```bash
curl -X GET "http://localhost:3000/api/food/restaurants/nearby?latitude=28.6139&longitude=77.2090&radius_km=5&sort_by=rating&page=1&limit=20" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Query Parameters:**
- `latitude` (required): User's latitude
- `longitude` (required): User's longitude
- `radius_km` (optional): Search radius in km (default: 5)
- `cuisine_type` (optional): Filter by cuisine (comma-separated slugs)
- `is_vegetarian` (optional): Filter vegetarian restaurants
- `min_rating` (optional): Minimum rating (0-5)
- `sort_by` (optional): Sort by rating/distance/delivery_time/cost_for_two
- `page` (optional): Page number (default: 1)
- `limit` (optional): Results per page (default: 20)

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "restaurants": [
      {
        "restaurant_id": "uuid",
        "restaurant_name": "Pizza Palace",
        "restaurant_image_url": "url",
        "distance_km": "2.30",
        "average_rating": 4.5,
        "delivery_time_minutes": 30,
        "categories": ["Pizza", "Italian"],
        "active_offers": []
      }
    ],
    "pagination": {
      "current_page": 1,
      "total_pages": 1,
      "total_count": 5,
      "limit": 20
    }
  }
}
```

---

### 3. Get Restaurant Details

**Endpoint:** `GET /api/food/restaurants/:restaurant_id`
**Authentication:** Required
**Purpose:** Get complete details of a restaurant

**cURL:**
```bash
curl http://localhost:3000/api/food/restaurants/RESTAURANT_UUID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "restaurant_id": "uuid",
    "restaurant_name": "Pizza Palace",
    "description": "Best pizzas in town",
    "phone_number": "+919876543210",
    "address": "123 Main St",
    "average_rating": 4.5,
    "is_open": true,
    "is_accepting_orders": true,
    "timings": [...],
    "active_offers": [...],
    "delivery_zones": [...],
    "menu_preview": {
      "total_items": 45,
      "popular_items": [...]
    }
  }
}
```

---

### 4. Get Restaurant Menu

**Endpoint:** `GET /api/food/restaurants/:restaurant_id/menu`
**Authentication:** Required
**Purpose:** Get complete menu with categories and items

**cURL:**
```bash
curl "http://localhost:3000/api/food/restaurants/RESTAURANT_UUID/menu?is_vegetarian=true&sort_by=rating" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Query Parameters:**
- `category_id` (optional): Filter by menu category
- `is_vegetarian` (optional): Show only vegetarian items
- `search` (optional): Search items by name
- `sort_by` (optional): Sort by price_low/price_high/rating/popular

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "restaurant_id": "uuid",
    "restaurant_name": "Pizza Palace",
    "menu_categories": [
      {
        "category_id": "uuid",
        "category_name": "Pizzas",
        "description": "Our signature pizzas",
        "items": [
          {
            "item_id": "uuid",
            "item_name": "Margherita Pizza",
            "price": 299.00,
            "discount_percentage": 10.00,
            "final_price": 269.10,
            "is_vegetarian": true,
            "average_rating": 4.7,
            "customizations": [
              {
                "customization_name": "Size",
                "customization_type": "single_select",
                "is_required": true,
                "options": [
                  {
                    "option_name": "Regular (8 inch)",
                    "price_adjustment": 0.00,
                    "is_default": true
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
}
```

---

### 5. Check Delivery Availability

**Endpoint:** `POST /api/food/restaurants/:restaurant_id/check-availability`
**Authentication:** Required
**Purpose:** Check if restaurant delivers to user's location

**cURL:**
```bash
curl -X POST http://localhost:3000/api/food/restaurants/RESTAURANT_UUID/check-availability \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "latitude": 28.6139,
    "longitude": 77.2090,
    "pincode": "110001"
  }'
```

**Expected Response (Available):**
```json
{
  "success": true,
  "data": {
    "is_available": true,
    "delivery_fee": 20.00,
    "estimated_delivery_minutes": 30,
    "min_order_amount": 100.00,
    "zone_name": "Central Delhi",
    "message": "Delivery available to your location"
  }
}
```

**Expected Response (Not Available):**
```json
{
  "success": true,
  "data": {
    "is_available": false,
    "message": "Sorry, we don't deliver to your location yet"
  }
}
```

---

### 6. Get Popular Restaurants

**Endpoint:** `GET /api/food/restaurants/popular`
**Authentication:** Required
**Purpose:** Get popular restaurants sorted by rating

**cURL:**
```bash
curl "http://localhost:3000/api/food/restaurants/popular?latitude=28.6139&longitude=77.2090&limit=10" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### 7. Get Top-Rated Restaurants

**Endpoint:** `GET /api/food/restaurants/top-rated`
**Authentication:** Required
**Purpose:** Get restaurants with rating >= 4.0

**cURL:**
```bash
curl "http://localhost:3000/api/food/restaurants/top-rated?latitude=28.6139&longitude=77.2090&limit=10" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### 8-10. Other Restaurant APIs

**Get Restaurant Offers:**
```bash
curl http://localhost:3000/api/food/restaurants/RESTAURANT_UUID/offers \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Get Restaurant Timings:**
```bash
curl http://localhost:3000/api/food/restaurants/RESTAURANT_UUID/timings \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Get Restaurant Reviews:**
```bash
curl http://localhost:3000/api/food/restaurants/RESTAURANT_UUID/reviews \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## 🗄️ Adding Test Data

The database is empty initially. You need to add test data to see results.

### Option 1: Manual Insert (SQL)

```sql
-- Insert a restaurant category
INSERT INTO restaurant_categories (category_id, category_name, category_slug, display_order)
VALUES (UUID(), 'Pizza', 'pizza', 1);

-- Insert a test restaurant
INSERT INTO restaurants (
  restaurant_id, restaurant_name, phone_number, address, city, state, postal_code,
  latitude, longitude, is_open, is_accepting_orders, delivery_time_minutes,
  minimum_order_amount, delivery_fee, cost_for_two, average_rating, total_ratings
)
VALUES (
  UUID(), 'Pizza Palace', '+919876543210', '123 Main St', 'Delhi', 'Delhi', '110001',
  28.6139, 77.2090, true, true, 30, 100.00, 20.00, 500.00, 4.5, 150
);

-- Get the restaurant_id
SELECT restaurant_id, restaurant_name FROM restaurants;

-- Insert menu category
INSERT INTO menu_categories (category_id, restaurant_id, category_name, display_order)
VALUES (UUID(), 'YOUR_RESTAURANT_ID', 'Pizzas', 1);

-- Insert menu item
INSERT INTO menu_items (
  item_id, restaurant_id, category_id, item_name, description,
  price, is_vegetarian, is_available, average_rating, total_ratings
)
VALUES (
  UUID(), 'YOUR_RESTAURANT_ID', 'YOUR_CATEGORY_ID',
  'Margherita Pizza', 'Classic cheese pizza', 299.00, true, true, 4.7, 50
);
```

### Option 2: Create a Seed Script

Create `src/seeders/food-test-data.js`:

```javascript
const { Restaurant, RestaurantCategory, MenuCategory, MenuItem } = require('../models');

async function seedFoodData() {
  // Create restaurant category
  const category = await RestaurantCategory.create({
    category_name: 'Pizza',
    category_slug: 'pizza',
    display_order: 1
  });

  // Create restaurant
  const restaurant = await Restaurant.create({
    restaurant_name: 'Pizza Palace',
    phone_number: '+919876543210',
    address: '123 Main St, Connaught Place',
    city: 'Delhi',
    state: 'Delhi',
    postal_code: '110001',
    latitude: 28.6139,
    longitude: 77.2090,
    is_open: true,
    is_accepting_orders: true,
    delivery_time_minutes: 30,
    minimum_order_amount: 100,
    delivery_fee: 20,
    cost_for_two: 500,
    average_rating: 4.5,
    total_ratings: 150,
    description: 'Best pizzas in town'
  });

  // Create menu category
  const menuCategory = await MenuCategory.create({
    restaurant_id: restaurant.restaurant_id,
    category_name: 'Pizzas',
    display_order: 1
  });

  // Create menu items
  await MenuItem.create({
    restaurant_id: restaurant.restaurant_id,
    category_id: menuCategory.category_id,
    item_name: 'Margherita Pizza',
    description: 'Classic cheese pizza with tomato sauce',
    price: 299,
    is_vegetarian: true,
    is_available: true,
    average_rating: 4.7,
    total_ratings: 50
  });

  console.log('✓ Test data seeded successfully');
}

seedFoodData();
```

Run: `node src/seeders/food-test-data.js`

---

## 🐛 Common Issues & Solutions

### Issue 1: "No token provided"
**Solution:** Make sure to include the Authorization header:
```bash
-H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Issue 2: "Token expired"
**Solution:** Login again to get a new token:
```bash
curl -X POST http://localhost:3000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone_number": "+919876543210", "otp": "123456"}'
```

### Issue 3: "Latitude and longitude are required"
**Solution:** Include both query parameters:
```bash
?latitude=28.6139&longitude=77.2090
```

### Issue 4: Empty restaurants array
**Solution:** Add test data to the database (see "Adding Test Data" section)

### Issue 5: "Restaurant not found"
**Solution:** Use a valid restaurant UUID from your database:
```sql
SELECT restaurant_id FROM restaurants LIMIT 1;
```

---

## 📦 Postman Collection

### Import this JSON into Postman:

```json
{
  "info": {
    "name": "Ekksaath Food APIs",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Get Categories",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{base_url}}/api/food/categories",
          "host": ["{{base_url}}"],
          "path": ["api", "food", "categories"]
        }
      }
    },
    {
      "name": "Get Nearby Restaurants",
      "request": {
        "method": "GET",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{access_token}}"
          }
        ],
        "url": {
          "raw": "{{base_url}}/api/food/restaurants/nearby?latitude=28.6139&longitude=77.2090&radius_km=5",
          "host": ["{{base_url}}"],
          "path": ["api", "food", "restaurants", "nearby"],
          "query": [
            {"key": "latitude", "value": "28.6139"},
            {"key": "longitude", "value": "77.2090"},
            {"key": "radius_km", "value": "5"}
          ]
        }
      }
    }
  ],
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:3000"
    },
    {
      "key": "access_token",
      "value": "YOUR_TOKEN_HERE"
    }
  ]
}
```

---

## ✅ Testing Checklist

- [ ] Server starts without errors
- [ ] Health check returns OK
- [ ] Can register new user
- [ ] Can login and get JWT token
- [ ] Categories API works (even if empty)
- [ ] Nearby restaurants API requires auth
- [ ] Can get restaurant details
- [ ] Can get restaurant menu
- [ ] Check delivery availability works
- [ ] All endpoints return proper error messages

---

## 📊 Next Steps

### Immediate:
1. Add test data to database
2. Test all 10 Restaurant APIs
3. Verify response formats match documentation

### Next Phase:
1. Implement Menu APIs (10 endpoints)
2. Implement Cart APIs (8 endpoints)
3. Implement Order APIs (16 endpoints)

---

## 📞 Need Help?

**Check Logs:**
```bash
# View server logs
npm run dev

# Check for errors in response
curl -v http://localhost:3000/api/food/health
```

**Verify Database:**
```bash
# Check if tables exist
node verify-database.js

# Check migration status
npm run db:migrate:status
```

---

**Document Version:** 1.0
**Last Updated:** 2025-12-20
**Status:** ✅ 10 Restaurant APIs Ready for Testing
