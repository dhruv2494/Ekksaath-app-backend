# Food Module - Complete API Documentation

**Created:** 2025-12-20
**Status:** API Specification Complete
**Total APIs:** 68 endpoints

---

## Table of Contents

1. [Authentication Flow](#authentication-flow)
2. [Restaurant APIs (14 endpoints)](#restaurant-apis)
3. [Menu APIs (10 endpoints)](#menu-apis)
4. [Cart APIs (8 endpoints)](#cart-apis)
5. [Order APIs (16 endpoints)](#order-apis)
6. [Coupon APIs (6 endpoints)](#coupon-apis)
7. [Review APIs (8 endpoints)](#review-apis)
8. [Favorite APIs (3 endpoints)](#favorite-apis)
9. [Search APIs (3 endpoints)](#search-apis)
10. [Error Codes](#error-codes)
11. [API Flow Diagrams](#api-flow-diagrams)

---

## Authentication Flow

All Food Module APIs (except public restaurant/menu listing) require JWT authentication.

### Headers Required:
```javascript
{
  "Authorization": "Bearer {jwt_token}",
  "Content-Type": "application/json"
}
```

### Authentication Process:
1. User registers/logs in via Auth APIs (already implemented)
2. Backend returns JWT token
3. Client stores token
4. Client sends token in Authorization header for all protected routes
5. Backend validates token using existing auth middleware

**Middleware:** `src/middleware/auth.js` (already exists)

---

## Restaurant APIs

### 1. Get Nearby Restaurants

**Endpoint:** `GET /api/food/restaurants/nearby`
**Authentication:** Required
**Description:** Get all restaurants near user's location with filters

**Query Parameters:**
```javascript
{
  latitude: Number (required),
  longitude: Number (required),
  radius_km: Number (optional, default: 5),
  cuisine_type: String (optional, comma-separated category slugs),
  is_vegetarian: Boolean (optional),
  min_rating: Number (optional, 0-5),
  sort_by: String (optional, values: 'rating', 'distance', 'delivery_time', 'cost_for_two'),
  page: Number (optional, default: 1),
  limit: Number (optional, default: 20)
}
```

**Request Example:**
```
GET /api/food/restaurants/nearby?latitude=28.6139&longitude=77.2090&radius_km=5&cuisine_type=pizza,burger&sort_by=rating&page=1&limit=20
```

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "restaurants": [
      {
        "restaurant_id": "uuid",
        "restaurant_name": "Pizza Palace",
        "restaurant_image_url": "url",
        "banner_image_url": "url",
        "logo_url": "url",
        "description": "Best pizzas in town",
        "address": "123 Main St",
        "city": "Delhi",
        "latitude": 28.6139,
        "longitude": 77.2090,
        "average_rating": 4.5,
        "total_ratings": 1500,
        "distance_km": 2.3,
        "delivery_time_minutes": 30,
        "minimum_order_amount": 100.00,
        "delivery_fee": 20.00,
        "cost_for_two": 500.00,
        "is_open": true,
        "is_accepting_orders": true,
        "trust_score": 4.8,
        "on_time_preparation_percentage": 95.5,
        "low_plastic_packaging": true,
        "total_orders_completed": 5000,
        "categories": ["Pizza", "Italian", "Fast Food"],
        "active_offers": [
          {
            "offer_id": "uuid",
            "offer_title": "50% off on orders above ₹500",
            "offer_type": "percentage_off",
            "discount_value": 50.00
          }
        ]
      }
    ],
    "pagination": {
      "current_page": 1,
      "total_pages": 5,
      "total_count": 95,
      "limit": 20
    }
  }
}
```

**Response 400:**
```javascript
{
  "success": false,
  "message": "Latitude and longitude are required"
}
```

---

### 2. Get Restaurant Details

**Endpoint:** `GET /api/food/restaurants/:restaurant_id`
**Authentication:** Required
**Description:** Get complete details of a specific restaurant

**Path Parameters:**
- `restaurant_id`: UUID (required)

**Request Example:**
```
GET /api/food/restaurants/123e4567-e89b-12d3-a456-426614174000
```

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "restaurant_id": "uuid",
    "restaurant_name": "Pizza Palace",
    "restaurant_image_url": "url",
    "banner_image_url": "url",
    "logo_url": "url",
    "description": "Best pizzas in town with authentic Italian recipes",
    "phone_number": "+919876543210",
    "email": "contact@pizzapalace.com",
    "address": "123 Main St, Connaught Place",
    "city": "Delhi",
    "state": "Delhi",
    "postal_code": "110001",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "average_rating": 4.5,
    "total_ratings": 1500,
    "delivery_time_minutes": 30,
    "minimum_order_amount": 100.00,
    "delivery_fee": 20.00,
    "cost_for_two": 500.00,
    "is_open": true,
    "is_accepting_orders": true,
    "trust_score": 4.8,
    "on_time_preparation_percentage": 95.5,
    "low_plastic_packaging": true,
    "total_orders_completed": 5000,
    "complaints_count": 5,
    "categories": ["Pizza", "Italian", "Fast Food", "Beverages"],
    "timings": [
      {
        "day_of_week": 1,
        "day_name": "Monday",
        "opening_time": "10:00:00",
        "closing_time": "23:00:00",
        "is_open": true
      }
    ],
    "active_offers": [...],
    "delivery_zones": [
      {
        "zone_name": "Central Delhi",
        "pincodes": ["110001", "110002"],
        "delivery_fee": 20.00,
        "min_order_amount": 100.00,
        "estimated_delivery_minutes": 30
      }
    ],
    "menu_preview": {
      "total_items": 45,
      "popular_items": [...]
    }
  }
}
```

**Response 404:**
```javascript
{
  "success": false,
  "message": "Restaurant not found"
}
```

---

### 3. Get Restaurant Menu

**Endpoint:** `GET /api/food/restaurants/:restaurant_id/menu`
**Authentication:** Required
**Description:** Get complete menu with categories and items

**Path Parameters:**
- `restaurant_id`: UUID (required)

**Query Parameters:**
```javascript
{
  category_id: String (optional, UUID),
  is_vegetarian: Boolean (optional),
  search: String (optional, item name search),
  sort_by: String (optional, values: 'price_low', 'price_high', 'rating', 'popular')
}
```

**Request Example:**
```
GET /api/food/restaurants/123e4567-e89b-12d3-a456-426614174000/menu?is_vegetarian=true&sort_by=rating
```

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "restaurant_id": "uuid",
    "restaurant_name": "Pizza Palace",
    "menu_categories": [
      {
        "category_id": "uuid",
        "category_name": "Top Recommendations",
        "description": "Our best sellers",
        "display_order": 1,
        "items": [
          {
            "item_id": "uuid",
            "item_name": "Margherita Pizza",
            "description": "Classic cheese pizza with tomato sauce",
            "price": 299.00,
            "discount_percentage": 10.00,
            "final_price": 269.10,
            "item_image_url": "url",
            "is_vegetarian": true,
            "is_available": true,
            "stock_quantity": null,
            "preparation_time_minutes": 20,
            "calories": 250,
            "spice_level": "mild",
            "item_type": "food",
            "average_rating": 4.7,
            "total_ratings": 350,
            "customizations": [
              {
                "customization_id": "uuid",
                "customization_name": "Size",
                "customization_type": "single_select",
                "is_required": true,
                "options": [
                  {
                    "option_id": "uuid",
                    "option_name": "Regular (8 inch)",
                    "price_adjustment": 0.00,
                    "is_default": true,
                    "is_available": true
                  },
                  {
                    "option_id": "uuid",
                    "option_name": "Medium (10 inch)",
                    "price_adjustment": 100.00,
                    "is_default": false,
                    "is_available": true
                  },
                  {
                    "option_id": "uuid",
                    "option_name": "Large (12 inch)",
                    "price_adjustment": 200.00,
                    "is_default": false,
                    "is_available": true
                  }
                ]
              },
              {
                "customization_id": "uuid",
                "customization_name": "Toppings",
                "customization_type": "multi_select",
                "is_required": false,
                "min_selections": 0,
                "max_selections": 5,
                "options": [
                  {
                    "option_id": "uuid",
                    "option_name": "Extra Cheese",
                    "price_adjustment": 30.00,
                    "is_default": false,
                    "is_available": true
                  },
                  {
                    "option_id": "uuid",
                    "option_name": "Mushrooms",
                    "price_adjustment": 25.00,
                    "is_default": false,
                    "is_available": true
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

### 4. Get Restaurant Categories

**Endpoint:** `GET /api/food/categories`
**Authentication:** Optional
**Description:** Get all restaurant cuisine categories

**Query Parameters:**
```javascript
{
  is_active: Boolean (optional, default: true)
}
```

**Response 200:**
```javascript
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
        "restaurant_count": 45
      },
      {
        "category_id": "uuid",
        "category_name": "Burger",
        "category_slug": "burger",
        "icon_url": "url",
        "display_order": 2,
        "restaurant_count": 38
      }
    ]
  }
}
```

---

### 5. Check Restaurant Availability

**Endpoint:** `POST /api/food/restaurants/:restaurant_id/check-availability`
**Authentication:** Required
**Description:** Check if restaurant can deliver to user's location

**Path Parameters:**
- `restaurant_id`: UUID (required)

**Request Body:**
```javascript
{
  "latitude": 28.6139,
  "longitude": 77.2090,
  "pincode": "110001"
}
```

**Response 200:**
```javascript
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

**Response 200 (Not Available):**
```javascript
{
  "success": true,
  "data": {
    "is_available": false,
    "message": "Sorry, we don't deliver to your location yet"
  }
}
```

---

### 6-14. Additional Restaurant APIs

**6. GET /api/food/restaurants/:restaurant_id/reviews** - Get all reviews
**7. GET /api/food/restaurants/:restaurant_id/offers** - Get active offers
**8. GET /api/food/restaurants/:restaurant_id/timings** - Get operating hours
**9. GET /api/food/restaurants/popular** - Get popular restaurants
**10. GET /api/food/restaurants/top-rated** - Get top-rated restaurants
**11. POST /api/food/restaurants/filter** - Advanced filter search
**12. GET /api/food/restaurants/:restaurant_id/similar** - Get similar restaurants
**13. GET /api/food/restaurants/new** - Get newly added restaurants
**14. GET /api/food/restaurants/offers** - Get all restaurants with active offers

---

## Menu APIs

### 1. Get Menu Item Details

**Endpoint:** `GET /api/food/menu-items/:item_id`
**Authentication:** Required
**Description:** Get complete details of a menu item

**Path Parameters:**
- `item_id`: UUID (required)

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "item_id": "uuid",
    "restaurant_id": "uuid",
    "restaurant_name": "Pizza Palace",
    "category_id": "uuid",
    "category_name": "Pizzas",
    "item_name": "Margherita Pizza",
    "description": "Classic cheese pizza",
    "price": 299.00,
    "discount_percentage": 10.00,
    "final_price": 269.10,
    "item_image_url": "url",
    "is_vegetarian": true,
    "is_available": true,
    "stock_quantity": null,
    "preparation_time_minutes": 20,
    "calories": 250,
    "spice_level": "mild",
    "item_type": "food",
    "average_rating": 4.7,
    "total_ratings": 350,
    "customizations": [...],
    "similar_items": [...]
  }
}
```

---

### 2. Search Menu Items

**Endpoint:** `GET /api/food/menu-items/search`
**Authentication:** Required
**Description:** Search for menu items across all restaurants

**Query Parameters:**
```javascript
{
  query: String (required, min 2 characters),
  latitude: Number (optional),
  longitude: Number (optional),
  is_vegetarian: Boolean (optional),
  min_price: Number (optional),
  max_price: Number (optional),
  sort_by: String (optional, values: 'relevance', 'price_low', 'price_high', 'rating'),
  page: Number (optional, default: 1),
  limit: Number (optional, default: 20)
}
```

**Request Example:**
```
GET /api/food/menu-items/search?query=pizza&is_vegetarian=true&sort_by=rating&page=1&limit=20
```

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "items": [
      {
        "item_id": "uuid",
        "item_name": "Margherita Pizza",
        "restaurant_id": "uuid",
        "restaurant_name": "Pizza Palace",
        "price": 299.00,
        "final_price": 269.10,
        "item_image_url": "url",
        "average_rating": 4.7,
        "is_vegetarian": true,
        "is_available": true,
        "distance_km": 2.3,
        "delivery_time_minutes": 30
      }
    ],
    "pagination": {...}
  }
}
```

---

### 3-10. Additional Menu APIs

**3. GET /api/food/menu-items/popular** - Get popular items
**4. GET /api/food/menu-items/top-rated** - Get top-rated items
**5. GET /api/food/menu-items/new** - Get newly added items
**6. GET /api/food/menu-items/deals** - Get items with discounts
**7. GET /api/food/menu-categories/:category_id** - Get category details
**8. GET /api/food/menu-categories/:category_id/items** - Get items by category
**9. POST /api/food/menu-items/bulk-check** - Check availability of multiple items
**10. GET /api/food/menu-items/:item_id/reviews** - Get item-specific reviews

---

## Cart APIs

### 1. Get User Cart

**Endpoint:** `GET /api/food/cart`
**Authentication:** Required
**Description:** Get user's active cart with items

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "cart_id": "uuid",
    "user_id": "uuid",
    "restaurant_id": "uuid",
    "restaurant_name": "Pizza Palace",
    "is_active": true,
    "expires_at": "2025-12-21T10:30:00Z",
    "items": [
      {
        "cart_item_id": "uuid",
        "item_id": "uuid",
        "item_name": "Margherita Pizza",
        "item_image_url": "url",
        "quantity": 2,
        "item_price": 299.00,
        "customizations": [
          {
            "customization_name": "Size",
            "option_name": "Medium (10 inch)",
            "price_adjustment": 100.00
          },
          {
            "customization_name": "Toppings",
            "option_name": "Extra Cheese",
            "price_adjustment": 30.00
          }
        ],
        "customization_total": 130.00,
        "item_total": 858.00,
        "special_instructions": "Extra crispy please"
      }
    ],
    "cart_summary": {
      "items_count": 3,
      "subtotal": 1500.00,
      "delivery_fee": 20.00,
      "platform_fee": 5.00,
      "gst": 75.00,
      "discount": 150.00,
      "total": 1450.00
    },
    "delivery_info": {
      "estimated_time_minutes": 30,
      "min_order_amount": 100.00,
      "can_order": true
    }
  }
}
```

**Response 200 (Empty Cart):**
```javascript
{
  "success": true,
  "data": {
    "cart_id": null,
    "items": [],
    "cart_summary": {
      "items_count": 0,
      "total": 0
    }
  }
}
```

---

### 2. Add Item to Cart

**Endpoint:** `POST /api/food/cart/items`
**Authentication:** Required
**Description:** Add a menu item to cart

**Request Body:**
```javascript
{
  "item_id": "uuid",
  "restaurant_id": "uuid",
  "quantity": 2,
  "customizations": [
    {
      "customization_id": "uuid",
      "option_ids": ["uuid1", "uuid2"]
    }
  ],
  "special_instructions": "Extra crispy please"
}
```

**Response 201:**
```javascript
{
  "success": true,
  "message": "Item added to cart",
  "data": {
    "cart_item_id": "uuid",
    "cart_id": "uuid",
    "item_id": "uuid",
    "quantity": 2,
    "item_total": 858.00
  }
}
```

**Response 400 (Different Restaurant):**
```javascript
{
  "success": false,
  "message": "You already have items from another restaurant. Clear cart to add items from this restaurant.",
  "data": {
    "current_restaurant": {
      "restaurant_id": "uuid",
      "restaurant_name": "Pizza Palace"
    },
    "requested_restaurant": {
      "restaurant_id": "uuid",
      "restaurant_name": "Burger King"
    }
  }
}
```

**Response 400 (Item Not Available):**
```javascript
{
  "success": false,
  "message": "This item is currently not available"
}
```

**Response 400 (Stock Unavailable):**
```javascript
{
  "success": false,
  "message": "Only 3 items available in stock. You requested 5."
}
```

---

### 3. Update Cart Item

**Endpoint:** `PUT /api/food/cart/items/:cart_item_id`
**Authentication:** Required
**Description:** Update cart item quantity or customizations

**Path Parameters:**
- `cart_item_id`: UUID (required)

**Request Body:**
```javascript
{
  "quantity": 3,
  "customizations": [...],
  "special_instructions": "Updated instructions"
}
```

**Response 200:**
```javascript
{
  "success": true,
  "message": "Cart item updated",
  "data": {
    "cart_item_id": "uuid",
    "quantity": 3,
    "item_total": 1287.00
  }
}
```

---

### 4. Remove Cart Item

**Endpoint:** `DELETE /api/food/cart/items/:cart_item_id`
**Authentication:** Required
**Description:** Remove an item from cart

**Response 200:**
```javascript
{
  "success": true,
  "message": "Item removed from cart"
}
```

---

### 5. Clear Cart

**Endpoint:** `DELETE /api/food/cart`
**Authentication:** Required
**Description:** Clear all items from cart

**Response 200:**
```javascript
{
  "success": true,
  "message": "Cart cleared successfully"
}
```

---

### 6. Apply Coupon to Cart

**Endpoint:** `POST /api/food/cart/apply-coupon`
**Authentication:** Required
**Description:** Apply a coupon code to the cart

**Request Body:**
```javascript
{
  "coupon_code": "WELCOME50"
}
```

**Response 200:**
```javascript
{
  "success": true,
  "message": "Coupon applied successfully",
  "data": {
    "coupon_code": "WELCOME50",
    "discount_type": "percentage",
    "discount_value": 50.00,
    "discount_amount": 750.00,
    "max_discount_amount": 100.00,
    "final_discount": 100.00,
    "cart_summary": {
      "subtotal": 1500.00,
      "discount": 100.00,
      "delivery_fee": 20.00,
      "platform_fee": 5.00,
      "gst": 71.25,
      "total": 1496.25
    }
  }
}
```

**Response 400:**
```javascript
{
  "success": false,
  "message": "Invalid or expired coupon code"
}
```

**Response 400:**
```javascript
{
  "success": false,
  "message": "Minimum order amount of ₹500 required for this coupon"
}
```

---

### 7. Remove Coupon

**Endpoint:** `DELETE /api/food/cart/coupon`
**Authentication:** Required
**Description:** Remove applied coupon from cart

**Response 200:**
```javascript
{
  "success": true,
  "message": "Coupon removed",
  "data": {
    "cart_summary": {...}
  }
}
```

---

### 8. Validate Cart Before Checkout

**Endpoint:** `POST /api/food/cart/validate`
**Authentication:** Required
**Description:** Validate cart items availability and pricing before checkout

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "is_valid": true,
    "messages": [],
    "cart_summary": {...}
  }
}
```

**Response 200 (Invalid):**
```javascript
{
  "success": true,
  "data": {
    "is_valid": false,
    "messages": [
      "Margherita Pizza is no longer available",
      "Price of Burger increased from ₹150 to ₹180"
    ],
    "invalid_items": ["uuid1", "uuid2"],
    "price_changes": [
      {
        "item_id": "uuid",
        "old_price": 150.00,
        "new_price": 180.00
      }
    ]
  }
}
```

---

## Order APIs

### 1. Create Order (Checkout)

**Endpoint:** `POST /api/food/orders`
**Authentication:** Required
**Description:** Create a food order from cart

**Request Body:**
```javascript
{
  "delivery_address_id": "uuid",
  "delivery_instructions_type": "hand_to_me",
  "delivery_instructions_voice_url": "url (optional)",
  "scheduled_delivery_time": "2025-12-21T18:00:00Z (optional)",
  "cutlery_required": false,
  "order_for_someone_else": {
    "name": "John Doe (optional)",
    "phone": "+919876543210 (optional)"
  },
  "payment_method": "online",
  "coupon_code": "WELCOME50 (optional)",
  "tip_amount": 20.00
}
```

**Response 201:**
```javascript
{
  "success": true,
  "message": "Order placed successfully",
  "data": {
    "order_id": "uuid",
    "order_number": "FD2025122012345",
    "restaurant_id": "uuid",
    "restaurant_name": "Pizza Palace",
    "user_id": "uuid",
    "delivery_address": {
      "address_line1": "123 Main St",
      "city": "Delhi",
      "postal_code": "110001"
    },
    "order_status": "pending",
    "payment_status": "pending",
    "items": [...],
    "order_summary": {
      "subtotal": 1500.00,
      "delivery_fee": 20.00,
      "platform_fee": 5.00,
      "gst": 75.00,
      "discount": 100.00,
      "tip_amount": 20.00,
      "total_amount": 1520.00
    },
    "estimated_delivery_time": "2025-12-20T19:30:00Z",
    "payment_details": {
      "payment_id": "uuid",
      "razorpay_order_id": "order_xyz123",
      "amount": 1520.00,
      "currency": "INR"
    }
  }
}
```

**Response 400:**
```javascript
{
  "success": false,
  "message": "Cart is empty. Add items to proceed."
}
```

**Response 400:**
```javascript
{
  "success": false,
  "message": "Order amount ₹80 is less than minimum order amount ₹100"
}
```

---

### 2. Get User Orders

**Endpoint:** `GET /api/food/orders`
**Authentication:** Required
**Description:** Get all orders of the authenticated user

**Query Parameters:**
```javascript
{
  status: String (optional, values: 'pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'),
  page: Number (optional, default: 1),
  limit: Number (optional, default: 10)
}
```

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "orders": [
      {
        "order_id": "uuid",
        "order_number": "FD2025122012345",
        "restaurant_id": "uuid",
        "restaurant_name": "Pizza Palace",
        "restaurant_image_url": "url",
        "order_status": "out_for_delivery",
        "payment_status": "completed",
        "total_amount": 1520.00,
        "items_count": 3,
        "items_preview": [
          {
            "item_name": "Margherita Pizza",
            "quantity": 2
          }
        ],
        "estimated_delivery_time": "2025-12-20T19:30:00Z",
        "created_at": "2025-12-20T18:00:00Z",
        "can_cancel": true,
        "can_review": false,
        "can_reorder": true
      }
    ],
    "pagination": {...}
  }
}
```

---

### 3. Get Order Details

**Endpoint:** `GET /api/food/orders/:order_id`
**Authentication:** Required
**Description:** Get complete details of a specific order

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "order_id": "uuid",
    "order_number": "FD2025122012345",
    "restaurant": {
      "restaurant_id": "uuid",
      "restaurant_name": "Pizza Palace",
      "restaurant_image_url": "url",
      "phone_number": "+919876543210",
      "address": "123 Restaurant St"
    },
    "user_id": "uuid",
    "delivery_address": {
      "address_line1": "123 Main St",
      "address_line2": "Apt 4B",
      "landmark": "Near Metro Station",
      "city": "Delhi",
      "state": "Delhi",
      "postal_code": "110001",
      "latitude": 28.6139,
      "longitude": 77.2090
    },
    "delivery_partner": {
      "partner_id": "uuid",
      "partner_name": "Rahul Kumar",
      "phone_number": "+919876543211",
      "vehicle_number": "DL-01-AB-1234",
      "current_location": {
        "latitude": 28.6150,
        "longitude": 77.2100
      }
    },
    "order_status": "out_for_delivery",
    "payment_method": "online",
    "payment_status": "completed",
    "items": [
      {
        "order_item_id": "uuid",
        "item_id": "uuid",
        "item_name": "Margherita Pizza",
        "quantity": 2,
        "item_price": 299.00,
        "customizations": [...],
        "customization_total": 130.00,
        "item_total": 858.00
      }
    ],
    "order_summary": {
      "subtotal": 1500.00,
      "delivery_fee": 20.00,
      "platform_fee": 5.00,
      "gst": 75.00,
      "discount": 100.00,
      "coupon_code": "WELCOME50",
      "tip_amount": 20.00,
      "total_amount": 1520.00
    },
    "delivery_instructions_type": "hand_to_me",
    "cutlery_required": false,
    "scheduled_delivery_time": null,
    "estimated_delivery_time": "2025-12-20T19:30:00Z",
    "order_timeline": [
      {
        "status": "pending",
        "timestamp": "2025-12-20T18:00:00Z",
        "message": "Order placed"
      },
      {
        "status": "confirmed",
        "timestamp": "2025-12-20T18:02:00Z",
        "message": "Order confirmed by restaurant"
      },
      {
        "status": "preparing",
        "timestamp": "2025-12-20T18:05:00Z",
        "message": "Preparing your order"
      },
      {
        "status": "out_for_delivery",
        "timestamp": "2025-12-20T18:25:00Z",
        "message": "Out for delivery"
      }
    ],
    "otp_for_pickup": "1234",
    "otp_for_delivery": "5678",
    "can_cancel": true,
    "can_review": false,
    "can_track": true,
    "can_reorder": true,
    "created_at": "2025-12-20T18:00:00Z",
    "updated_at": "2025-12-20T18:25:00Z"
  }
}
```

---

### 4. Track Order (Real-time)

**Endpoint:** `GET /api/food/orders/:order_id/track`
**Authentication:** Required
**Description:** Get real-time tracking information

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "order_id": "uuid",
    "order_status": "out_for_delivery",
    "delivery_partner": {
      "partner_id": "uuid",
      "partner_name": "Rahul Kumar",
      "phone_number": "+919876543211",
      "vehicle_number": "DL-01-AB-1234",
      "current_location": {
        "latitude": 28.6150,
        "longitude": 77.2100,
        "updated_at": "2025-12-20T18:27:30Z"
      }
    },
    "restaurant_location": {
      "latitude": 28.6139,
      "longitude": 77.2090
    },
    "delivery_location": {
      "latitude": 28.6200,
      "longitude": 77.2150
    },
    "estimated_delivery_time": "2025-12-20T19:30:00Z",
    "distance_remaining_km": 1.5,
    "socket_event": "order_tracking",
    "socket_channel": "order_uuid"
  }
}
```

**Note:** Real-time updates via Socket.io on channel `order_{order_id}`

---

### 5. Cancel Order

**Endpoint:** `POST /api/food/orders/:order_id/cancel`
**Authentication:** Required
**Description:** Cancel an order

**Request Body:**
```javascript
{
  "cancellation_reason": "Changed my mind"
}
```

**Response 200:**
```javascript
{
  "success": true,
  "message": "Order cancelled successfully",
  "data": {
    "order_id": "uuid",
    "order_status": "cancelled",
    "refund_amount": 1520.00,
    "refund_method": "wallet",
    "refund_timeline": "Refund will be processed in 3-5 business days"
  }
}
```

**Response 400:**
```javascript
{
  "success": false,
  "message": "Cannot cancel order. Food is being prepared."
}
```

---

### 6. Reorder

**Endpoint:** `POST /api/food/orders/:order_id/reorder`
**Authentication:** Required
**Description:** Add all items from a previous order to cart

**Response 200:**
```javascript
{
  "success": true,
  "message": "Items added to cart",
  "data": {
    "cart_id": "uuid",
    "items_added": 3,
    "unavailable_items": [
      {
        "item_name": "Coca Cola 500ml",
        "reason": "Item discontinued"
      }
    ]
  }
}
```

---

### 7. Verify Delivery OTP

**Endpoint:** `POST /api/food/orders/:order_id/verify-delivery`
**Authentication:** Required (User)
**Description:** Verify delivery OTP to confirm order delivery

**Request Body:**
```javascript
{
  "otp": "5678"
}
```

**Response 200:**
```javascript
{
  "success": true,
  "message": "Order delivered successfully",
  "data": {
    "order_id": "uuid",
    "order_status": "delivered",
    "delivered_at": "2025-12-20T19:25:00Z"
  }
}
```

---

### 8-16. Additional Order APIs

**8. GET /api/food/orders/:order_id/invoice** - Download invoice PDF
**9. POST /api/food/orders/:order_id/help** - Raise support ticket
**10. GET /api/food/orders/:order_id/receipt** - Get digital receipt
**11. POST /api/food/orders/:order_id/tip** - Add tip after delivery
**12. GET /api/food/orders/active** - Get currently active orders
**13. GET /api/food/orders/history** - Get order history
**14. GET /api/food/orders/stats** - Get user order statistics
**15. POST /api/food/orders/:order_id/feedback** - Submit order feedback
**16. GET /api/food/orders/:order_id/timeline** - Get detailed order timeline

---

## Coupon APIs

### 1. Get Available Coupons

**Endpoint:** `GET /api/food/coupons/available`
**Authentication:** Required
**Description:** Get all available coupons for the user

**Query Parameters:**
```javascript
{
  restaurant_id: String (optional, UUID),
  cart_value: Number (optional)
}
```

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "coupons": [
      {
        "coupon_id": "uuid",
        "coupon_code": "WELCOME50",
        "coupon_name": "Welcome Offer",
        "description": "Get 50% off on your first order",
        "discount_type": "percentage",
        "discount_value": 50.00,
        "max_discount_amount": 100.00,
        "min_order_amount": 500.00,
        "applicable_to": "first_order",
        "valid_until": "2025-12-31T23:59:59Z",
        "is_applicable": true,
        "usage_remaining": 1,
        "estimated_discount": 100.00
      },
      {
        "coupon_id": "uuid",
        "coupon_code": "PIZZA10",
        "coupon_name": "Pizza Lovers",
        "description": "Flat ₹100 off on pizza orders",
        "discount_type": "fixed_amount",
        "discount_value": 100.00,
        "min_order_amount": 300.00,
        "applicable_to": "specific_categories",
        "valid_until": "2025-12-25T23:59:59Z",
        "is_applicable": false,
        "reason": "Not applicable to selected restaurant",
        "usage_remaining": 3
      }
    ]
  }
}
```

---

### 2. Validate Coupon

**Endpoint:** `POST /api/food/coupons/validate`
**Authentication:** Required
**Description:** Validate a coupon code before applying

**Request Body:**
```javascript
{
  "coupon_code": "WELCOME50",
  "restaurant_id": "uuid",
  "cart_value": 1500.00
}
```

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "is_valid": true,
    "coupon_id": "uuid",
    "coupon_code": "WELCOME50",
    "discount_type": "percentage",
    "discount_value": 50.00,
    "max_discount_amount": 100.00,
    "calculated_discount": 100.00,
    "final_amount": 1400.00
  }
}
```

**Response 400:**
```javascript
{
  "success": false,
  "message": "Coupon not valid for this restaurant"
}
```

---

### 3-6. Additional Coupon APIs

**3. GET /api/food/coupons/:coupon_code/details** - Get coupon details
**4. GET /api/food/coupons/restaurant/:restaurant_id** - Get restaurant-specific coupons
**5. GET /api/food/coupons/my-coupons** - Get user's coupon usage history
**6. POST /api/food/coupons/auto-apply** - Auto-apply best coupon

---

## Review APIs

### 1. Create Review

**Endpoint:** `POST /api/food/reviews`
**Authentication:** Required
**Description:** Create a review for a completed order

**Request Body (Multipart/Form-Data):**
```javascript
{
  "order_id": "uuid",
  "restaurant_id": "uuid",
  "food_rating": 5,
  "delivery_rating": 4,
  "review_title": "Amazing pizza!",
  "review_text": "Best pizza I've ever had. Highly recommend!",
  "images": [File, File, File] // Max 5 images
}
```

**Response 201:**
```javascript
{
  "success": true,
  "message": "Review submitted successfully",
  "data": {
    "review_id": "uuid",
    "order_id": "uuid",
    "restaurant_id": "uuid",
    "food_rating": 5,
    "delivery_rating": 4,
    "overall_rating": 4.5,
    "review_title": "Amazing pizza!",
    "review_text": "Best pizza I've ever had...",
    "images": [
      {
        "image_id": "uuid",
        "image_url": "url"
      }
    ],
    "created_at": "2025-12-20T20:00:00Z"
  }
}
```

**Response 400:**
```javascript
{
  "success": false,
  "message": "You have already reviewed this order"
}
```

**Response 400:**
```javascript
{
  "success": false,
  "message": "You can only review completed orders"
}
```

---

### 2. Get Restaurant Reviews

**Endpoint:** `GET /api/food/restaurants/:restaurant_id/reviews`
**Authentication:** Optional
**Description:** Get all reviews for a restaurant

**Query Parameters:**
```javascript
{
  rating_filter: Number (optional, 1-5),
  sort_by: String (optional, values: 'recent', 'helpful', 'rating_high', 'rating_low'),
  with_images: Boolean (optional),
  page: Number (optional, default: 1),
  limit: Number (optional, default: 10)
}
```

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "restaurant_id": "uuid",
    "average_rating": 4.5,
    "total_reviews": 1500,
    "rating_distribution": {
      "5_star": 800,
      "4_star": 450,
      "3_star": 150,
      "2_star": 50,
      "1_star": 50
    },
    "reviews": [
      {
        "review_id": "uuid",
        "user": {
          "user_id": "uuid",
          "full_name": "John Doe",
          "profile_image_url": "url"
        },
        "food_rating": 5,
        "delivery_rating": 4,
        "overall_rating": 4.5,
        "review_title": "Amazing pizza!",
        "review_text": "Best pizza I've ever had...",
        "images": [
          {
            "image_id": "uuid",
            "image_url": "url"
          }
        ],
        "likes_count": 25,
        "is_liked_by_user": false,
        "is_verified_purchase": true,
        "restaurant_response": "Thank you for your feedback!",
        "restaurant_response_at": "2025-12-20T21:00:00Z",
        "created_at": "2025-12-20T20:00:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

---

### 3. Like/Unlike Review

**Endpoint:** `POST /api/food/reviews/:review_id/like`
**Authentication:** Required
**Description:** Like or unlike a review

**Response 200:**
```javascript
{
  "success": true,
  "message": "Review liked",
  "data": {
    "review_id": "uuid",
    "likes_count": 26,
    "is_liked": true
  }
}
```

---

### 4. Update Review

**Endpoint:** `PUT /api/food/reviews/:review_id`
**Authentication:** Required
**Description:** Update user's own review

**Request Body:**
```javascript
{
  "food_rating": 5,
  "delivery_rating": 5,
  "review_title": "Updated title",
  "review_text": "Updated review text"
}
```

**Response 200:**
```javascript
{
  "success": true,
  "message": "Review updated successfully",
  "data": {...}
}
```

---

### 5-8. Additional Review APIs

**5. DELETE /api/food/reviews/:review_id** - Delete own review
**6. GET /api/food/reviews/my-reviews** - Get user's all reviews
**7. POST /api/food/reviews/:review_id/report** - Report inappropriate review
**8. GET /api/food/reviews/:review_id/helpful** - Mark review as helpful

---

## Favorite APIs

### 1. Add to Favorites

**Endpoint:** `POST /api/food/favorites`
**Authentication:** Required
**Description:** Add restaurant or menu item to favorites

**Request Body:**
```javascript
{
  "favorite_type": "restaurant", // or "menu_item"
  "restaurant_id": "uuid",
  "item_id": null // if favorite_type is "menu_item", provide item_id
}
```

**Response 201:**
```javascript
{
  "success": true,
  "message": "Added to favorites",
  "data": {
    "favorite_id": "uuid",
    "favorite_type": "restaurant",
    "restaurant_id": "uuid"
  }
}
```

---

### 2. Get User Favorites

**Endpoint:** `GET /api/food/favorites`
**Authentication:** Required
**Description:** Get all favorites of the user

**Query Parameters:**
```javascript
{
  favorite_type: String (optional, values: 'restaurant', 'menu_item')
}
```

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "favorites": [
      {
        "favorite_id": "uuid",
        "favorite_type": "restaurant",
        "restaurant": {
          "restaurant_id": "uuid",
          "restaurant_name": "Pizza Palace",
          "restaurant_image_url": "url",
          "average_rating": 4.5,
          "delivery_time_minutes": 30,
          "is_open": true
        },
        "created_at": "2025-12-20T10:00:00Z"
      }
    ]
  }
}
```

---

### 3. Remove from Favorites

**Endpoint:** `DELETE /api/food/favorites/:favorite_id`
**Authentication:** Required
**Description:** Remove from favorites

**Response 200:**
```javascript
{
  "success": true,
  "message": "Removed from favorites"
}
```

---

## Search APIs

### 1. Global Search

**Endpoint:** `GET /api/food/search`
**Authentication:** Required
**Description:** Search across restaurants, menu items, and cuisines

**Query Parameters:**
```javascript
{
  query: String (required, min 2 characters),
  latitude: Number (required),
  longitude: Number (required),
  search_type: String (optional, values: 'all', 'restaurants', 'dishes', 'cuisines'),
  page: Number (optional, default: 1),
  limit: Number (optional, default: 20)
}
```

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "restaurants": [
      {
        "restaurant_id": "uuid",
        "restaurant_name": "Pizza Palace",
        "match_type": "name",
        ...
      }
    ],
    "menu_items": [
      {
        "item_id": "uuid",
        "item_name": "Margherita Pizza",
        "restaurant_name": "Pizza Palace",
        "match_type": "item_name",
        ...
      }
    ],
    "cuisines": [
      {
        "category_id": "uuid",
        "category_name": "Pizza",
        "restaurant_count": 45
      }
    ],
    "total_results": 58
  }
}
```

---

### 2. Get Search Suggestions

**Endpoint:** `GET /api/food/search/suggestions`
**Authentication:** Optional
**Description:** Get autocomplete search suggestions

**Query Parameters:**
```javascript
{
  query: String (required, min 2 characters),
  limit: Number (optional, default: 10)
}
```

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "suggestions": [
      {
        "type": "restaurant",
        "text": "Pizza Palace",
        "restaurant_id": "uuid"
      },
      {
        "type": "dish",
        "text": "Margherita Pizza",
        "item_id": "uuid"
      },
      {
        "type": "cuisine",
        "text": "Pizza",
        "category_id": "uuid"
      }
    ]
  }
}
```

---

### 3. Get Search History

**Endpoint:** `GET /api/food/search/history`
**Authentication:** Required
**Description:** Get user's search history

**Response 200:**
```javascript
{
  "success": true,
  "data": {
    "history": [
      {
        "search_id": "uuid",
        "search_query": "pizza",
        "search_type": "dish",
        "created_at": "2025-12-20T10:00:00Z"
      }
    ]
  }
}
```

---

## Error Codes

### Standard HTTP Status Codes:

**200 OK** - Request successful
**201 Created** - Resource created successfully
**400 Bad Request** - Invalid request parameters
**401 Unauthorized** - Authentication required or invalid token
**403 Forbidden** - User doesn't have permission
**404 Not Found** - Resource not found
**409 Conflict** - Resource conflict (e.g., duplicate entry)
**422 Unprocessable Entity** - Validation failed
**429 Too Many Requests** - Rate limit exceeded
**500 Internal Server Error** - Server error

### Custom Error Response Format:

```javascript
{
  "success": false,
  "message": "Error description",
  "error_code": "CUSTOM_ERROR_CODE",
  "errors": [ // Optional, for validation errors
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### Food Module Specific Error Codes:

- `CART_EMPTY` - Cart is empty
- `CART_RESTAURANT_MISMATCH` - Items from different restaurant
- `ITEM_NOT_AVAILABLE` - Menu item not available
- `ITEM_OUT_OF_STOCK` - Menu item out of stock
- `COUPON_INVALID` - Invalid or expired coupon
- `COUPON_NOT_APPLICABLE` - Coupon not applicable
- `MIN_ORDER_NOT_MET` - Minimum order amount not met
- `RESTAURANT_CLOSED` - Restaurant is closed
- `DELIVERY_NOT_AVAILABLE` - Delivery not available to location
- `ORDER_NOT_CANCELLABLE` - Order cannot be cancelled
- `ALREADY_REVIEWED` - Order already reviewed
- `OTP_INVALID` - Invalid OTP
- `PAYMENT_FAILED` - Payment transaction failed

---

## API Flow Diagrams

### 1. Complete Food Ordering Flow

```
User Opens App
    ↓
┌─────────────────────────────────────┐
│ GET /api/auth/profile (if needed)  │
│ - Verify authentication             │
│ - Get user location                 │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ GET /api/food/categories            │
│ - Display cuisine categories        │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ GET /api/food/restaurants/nearby    │
│ - Show nearby restaurants           │
│ - Apply filters if needed           │
└─────────────────────────────────────┘
    ↓
User Selects Restaurant
    ↓
┌─────────────────────────────────────┐
│ GET /api/food/restaurants/:id       │
│ - Show restaurant details           │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ GET /api/food/restaurants/:id/menu  │
│ - Display full menu with categories │
│ - Show customization options        │
└─────────────────────────────────────┘
    ↓
User Adds Items to Cart
    ↓
┌─────────────────────────────────────┐
│ POST /api/food/cart/items           │
│ - Add item with customizations      │
│ - Validate restaurant match         │
│ - Check item availability           │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ GET /api/food/cart                  │
│ - Show updated cart                 │
│ - Display cart summary              │
└─────────────────────────────────────┘
    ↓
User Proceeds to Checkout
    ↓
┌─────────────────────────────────────┐
│ GET /api/food/coupons/available     │
│ - Show applicable coupons           │
└─────────────────────────────────────┘
    ↓
(Optional) User Applies Coupon
    ↓
┌─────────────────────────────────────┐
│ POST /api/food/cart/apply-coupon    │
│ - Validate coupon                   │
│ - Calculate discount                │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ POST /api/food/cart/validate        │
│ - Final validation before checkout  │
│ - Check prices and availability     │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ POST /api/food/orders                │
│ - Create order                      │
│ - Process payment                   │
│ - Generate OTPs                     │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ GET /api/food/orders/:id            │
│ - Show order confirmation           │
│ - Display order timeline            │
└─────────────────────────────────────┘
    ↓
Real-time Tracking (Socket.io)
    ↓
┌─────────────────────────────────────┐
│ Socket Event: order_tracking        │
│ - Listen on channel: order_{id}     │
│ - Receive status updates            │
│ - Get delivery partner location     │
└─────────────────────────────────────┘
    ↓
Order Delivered
    ↓
┌─────────────────────────────────────┐
│ POST /api/food/orders/:id/verify    │
│ - Verify delivery OTP               │
│ - Mark order as delivered           │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ POST /api/food/reviews               │
│ - Submit review and rating          │
│ - Upload food photos (optional)     │
└─────────────────────────────────────┘
```

### 2. Cart Management Flow

```
Add Item to Cart
    ↓
POST /api/food/cart/items
    ↓
Check if cart exists
    ↓
    NO → Create new cart
    ↓
    YES → Check restaurant match
           ↓
           Different restaurant?
           ↓
           YES → Return error 400
           ↓
           NO → Check item availability
                ↓
                Available?
                ↓
                YES → Add to cart
                ↓
                NO → Return error 400

Update Cart Item
    ↓
PUT /api/food/cart/items/:id
    ↓
Validate ownership
    ↓
Update quantity/customizations
    ↓
Recalculate totals
    ↓
Return updated cart

Remove Cart Item
    ↓
DELETE /api/food/cart/items/:id
    ↓
Validate ownership
    ↓
Remove item
    ↓
If cart empty → Delete cart
    ↓
Return success
```

### 3. Order Status Flow

```
pending
    ↓
confirmed (Restaurant confirms)
    ↓
preparing (Food being prepared)
    ↓
ready_for_pickup (Delivery partner assigned)
    ↓
picked_up (Delivery partner picks up - OTP verified)
    ↓
out_for_delivery (On the way)
    ↓
delivered (OTP verified by user)

OR

cancelled (At any stage before preparing)
```

### 4. Payment Flow

```
User Creates Order
    ↓
POST /api/food/orders
    ↓
Generate Razorpay Order
    ↓
Return payment details to client
    ↓
Client initiates payment
    ↓
Razorpay Payment Gateway
    ↓
Payment Success?
    ↓
    YES → Webhook: /api/payments/webhook
          ↓
          Update payment status: completed
          ↓
          Update order status: pending
          ↓
          Notify restaurant
          ↓
          Clear user cart
    ↓
    NO → Payment status: failed
          ↓
          Order status: cancelled
          ↓
          Notify user
```

---

## Socket.io Events

### Client → Server Events:

**1. join_order_tracking**
```javascript
socket.emit('join_order_tracking', {
  order_id: 'uuid'
});
```

**2. leave_order_tracking**
```javascript
socket.emit('leave_order_tracking', {
  order_id: 'uuid'
});
```

### Server → Client Events:

**1. order_status_updated**
```javascript
socket.on('order_status_updated', (data) => {
  // data = {
  //   order_id: 'uuid',
  //   order_status: 'confirmed',
  //   timestamp: '2025-12-20T18:05:00Z',
  //   message: 'Order confirmed by restaurant'
  // }
});
```

**2. delivery_partner_location**
```javascript
socket.on('delivery_partner_location', (data) => {
  // data = {
  //   order_id: 'uuid',
  //   partner_location: {
  //     latitude: 28.6150,
  //     longitude: 77.2100,
  //     updated_at: '2025-12-20T18:27:30Z'
  //   },
  //   distance_remaining_km: 1.5,
  //   estimated_time_minutes: 5
  // }
});
```

**3. order_delivered**
```javascript
socket.on('order_delivered', (data) => {
  // data = {
  //   order_id: 'uuid',
  //   delivered_at: '2025-12-20T19:25:00Z'
  // }
});
```

---

## Rate Limiting

All APIs are rate-limited to prevent abuse:

- **General APIs:** 100 requests per 15 minutes per IP
- **Search APIs:** 50 requests per 15 minutes per user
- **OTP APIs:** 3 requests per 10 minutes per phone number
- **Order Creation:** 10 orders per hour per user

Rate limit headers in response:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640012400
```

---

## Caching Strategy

### Redis Caching:

**1. Restaurant Listings** (TTL: 5 minutes)
- Key: `restaurants:nearby:{lat}:{lng}:{filters}`
- Invalidate on: Restaurant update

**2. Restaurant Menu** (TTL: 10 minutes)
- Key: `restaurant:menu:{restaurant_id}`
- Invalidate on: Menu item update

**3. Coupon List** (TTL: 1 hour)
- Key: `coupons:available:{user_id}`
- Invalidate on: Coupon update

**4. Restaurant Details** (TTL: 30 minutes)
- Key: `restaurant:details:{restaurant_id}`
- Invalidate on: Restaurant update

---

## API Security

### 1. Authentication
- JWT tokens with 7-day expiry
- Refresh tokens for extended sessions
- Token blacklisting on logout

### 2. Input Validation
- Express-validator for all inputs
- SQL injection prevention (Sequelize ORM)
- XSS prevention (sanitize inputs)

### 3. File Upload Security
- Max file size: 5MB per image
- Allowed formats: JPG, PNG, WEBP
- Virus scanning on upload
- Secure URLs with expiry

### 4. Rate Limiting
- IP-based and user-based limits
- Progressive delays on abuse

### 5. HTTPS Only
- All production APIs over HTTPS
- Secure cookies (httpOnly, secure flags)

---

**END OF API DOCUMENTATION**

**Total Endpoints:** 68
**Ready for Implementation:** Yes
**Next Steps:** Create routes, controllers, and services

---

**Document Version:** 1.0
**Last Updated:** 2025-12-20
**Author:** AI Assistant
