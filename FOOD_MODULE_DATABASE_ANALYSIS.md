# Food Module - Database Analysis

## Executive Summary

**Existing Tables:** 3 (restaurants, food_orders, delivery_partners)
**Missing Tables:** 18
**Tables Needing Updates:** 2
**Total Migrations Needed:** 20

---

## 1. Existing Tables Analysis

### ✅ Table: `restaurants`
**Status:** EXISTS - Needs Minor Updates

**Current Fields:**
- restaurant_id (UUID, PK)
- owner_name
- restaurant_name
- email, phone
- password_hash
- address, city, pincode
- latitude, longitude
- cuisine_types (JSON array)
- average_rating, total_ratings
- commission_rate
- is_verified, is_open, is_active
- opening_time, closing_time
- min_order_amount
- delivery_radius_km
- avg_preparation_time_minutes
- restaurant_image_url
- fssai_license
- timestamps

**Missing Fields (from Figma analysis):**
```sql
ALTER TABLE restaurants ADD COLUMN:
- banner_image_url TEXT (header banner image)
- logo_url TEXT (separate logo from restaurant_image_url)
- description TEXT (restaurant description)
- is_accepting_orders BOOLEAN DEFAULT true (separate from is_open)
- trust_score DECIMAL(3,2) (0-5 rating for trust badges)
- on_time_preparation_percentage DECIMAL(5,2) (% of on-time orders)
- low_plastic_packaging BOOLEAN DEFAULT false
- total_orders_completed INTEGER DEFAULT 0
- complaints_count INTEGER DEFAULT 0
```

### ✅ Table: `food_orders`
**Status:** EXISTS - Needs Updates

**Current Fields:**
- order_id (UUID, PK)
- user_id (FK → users)
- restaurant_id (FK → restaurants)
- delivery_partner_id (FK → delivery_partners)
- order_items (JSON - NEEDS TO BE SEPARATE TABLE)
- subtotal, delivery_fee, tax_amount, discount_amount, total_amount
- delivery_address (JSON)
- order_status (ENUM)
- payment_status (ENUM)
- special_instructions
- estimated_delivery_time, actual_delivery_time
- cancelled_by, cancellation_reason
- restaurant_rating, delivery_rating, review_comment
- otp_code
- timestamps

**Missing Fields:**
```sql
ALTER TABLE food_orders ADD COLUMN:
- tip_amount DECIMAL(10,2) DEFAULT 0.00
- platform_fee DECIMAL(10,2) DEFAULT 0.00
- coupon_code VARCHAR(50)
- delivery_instructions_type ENUM('hand_to_me', 'leave_at_door', 'meet_at_door') DEFAULT 'hand_to_me'
- delivery_instructions_voice_url TEXT
- cutlery_required BOOLEAN DEFAULT false
- scheduled_delivery_time DATETIME (for "Schedule for later")
- order_for_someone_else_name VARCHAR(100)
- order_for_someone_else_phone VARCHAR(15)
```

**Required Change:**
- ❌ Remove `order_items JSON` field
- ✅ Create separate `food_order_items` table

### ✅ Table: `delivery_partners`
**Status:** EXISTS - Good as is

**No changes needed** - This table is well structured for current requirements.

---

## 2. Missing Tables (Need to Create)

### ❌ Table: `restaurant_categories`
**Purpose:** Master list of cuisine types (Fast Food, Pizza, Chinese, etc.)

```sql
CREATE TABLE restaurant_categories (
  category_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_name VARCHAR(50) UNIQUE NOT NULL,
  category_slug VARCHAR(50) UNIQUE NOT NULL,
  icon_url TEXT,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Junction table for many-to-many relationship
CREATE TABLE restaurant_category_mapping (
  restaurant_id UUID REFERENCES restaurants(restaurant_id) ON DELETE CASCADE,
  category_id UUID REFERENCES restaurant_categories(category_id) ON DELETE CASCADE,
  PRIMARY KEY (restaurant_id, category_id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Example Data:**
- Pizza, Burger, Fast Food, Chinese, Indian, Italian, Mexican, etc.
- Icons for category display in UI

---

### ❌ Table: `menu_categories`
**Purpose:** Organize menu items (Top Recommendations, Hot Burger Combo, Fried Chicken)

```sql
CREATE TABLE menu_categories (
  category_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(restaurant_id) ON DELETE CASCADE,
  category_name VARCHAR(100) NOT NULL,
  description TEXT,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_restaurant_id (restaurant_id),
  INDEX idx_display_order (display_order)
);
```

**Example Data:**
- Burger King → "Top Recommendations", "Hot Burger Combo", "Fried Chicken"
- Each category groups related menu items

---

### ❌ Table: `menu_items`
**Purpose:** Individual food items with pricing and availability

```sql
CREATE TABLE menu_items (
  item_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(restaurant_id) ON DELETE CASCADE,
  category_id UUID REFERENCES menu_categories(category_id) ON DELETE SET NULL,
  item_name VARCHAR(150) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  discount_percentage DECIMAL(5,2) DEFAULT 0.00,
  final_price DECIMAL(10,2) GENERATED ALWAYS AS (price - (price * discount_percentage / 100)) STORED,
  item_image_url TEXT,
  is_vegetarian BOOLEAN DEFAULT false,
  is_available BOOLEAN DEFAULT true,
  stock_quantity INTEGER, -- NULL means unlimited
  preparation_time_minutes INTEGER DEFAULT 15,
  calories INTEGER,
  spice_level ENUM('mild', 'medium', 'hot', 'very_hot'),
  item_type ENUM('food', 'beverage', 'dessert', 'combo') DEFAULT 'food',
  average_rating DECIMAL(3,2) DEFAULT 0.00,
  total_ratings INTEGER DEFAULT 0,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP, -- Soft delete

  INDEX idx_restaurant_id (restaurant_id),
  INDEX idx_category_id (category_id),
  INDEX idx_is_available (is_available),
  INDEX idx_is_vegetarian (is_vegetarian),
  INDEX idx_final_price (final_price),
  INDEX idx_average_rating (average_rating)
);
```

**Example Data:**
- "Combo Spicy Tender Meal" - $15.99
- "Extreme cheese whopper JR" - $5.99
- "Chicken BBQ" - $10.15

---

### ❌ Table: `menu_item_customizations`
**Purpose:** Define customization types (Size, Toppings, Extras, etc.)

```sql
CREATE TABLE menu_item_customizations (
  customization_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_id UUID NOT NULL REFERENCES menu_items(item_id) ON DELETE CASCADE,
  customization_name VARCHAR(100) NOT NULL, -- "Size", "Toppings", "Cheese Level"
  customization_type ENUM('single_select', 'multi_select', 'quantity') DEFAULT 'single_select',
  is_required BOOLEAN DEFAULT false,
  min_selections INTEGER DEFAULT 0,
  max_selections INTEGER, -- NULL means unlimited for multi_select
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_item_id (item_id)
);
```

**Example:**
- Burger → Size (single_select, required) → Small/Medium/Large
- Burger → Toppings (multi_select, optional, max 5) → Cheese, Lettuce, Tomato...

---

### ❌ Table: `customization_options`
**Purpose:** Individual customization choices with pricing

```sql
CREATE TABLE customization_options (
  option_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customization_id UUID NOT NULL REFERENCES menu_item_customizations(customization_id) ON DELETE CASCADE,
  option_name VARCHAR(100) NOT NULL, -- "Large", "Extra Cheese", "No Onions"
  price_adjustment DECIMAL(10,2) DEFAULT 0.00, -- Additional cost (+2.00) or discount (-1.00)
  is_default BOOLEAN DEFAULT false,
  is_available BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_customization_id (customization_id)
);
```

**Example:**
- Size customization → "Small" (+0.00), "Medium" (+2.00), "Large" (+4.00)
- Toppings → "Extra Cheese" (+1.50), "Bacon" (+2.00)

---

### ❌ Table: `carts`
**Purpose:** User shopping carts (session-based or persistent)

```sql
CREATE TABLE carts (
  cart_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  restaurant_id UUID REFERENCES restaurants(restaurant_id) ON DELETE CASCADE,
  session_id VARCHAR(100), -- For guest users
  is_active BOOLEAN DEFAULT true,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  UNIQUE KEY unique_active_cart (user_id, is_active),
  INDEX idx_user_id (user_id),
  INDEX idx_restaurant_id (restaurant_id)
);
```

**Business Rule:**
- User can have only ONE active cart at a time
- Cart expires after 24 hours of inactivity
- Cart tied to one restaurant (can't mix items from multiple restaurants)

---

### ❌ Table: `cart_items`
**Purpose:** Items in user's cart with customizations

```sql
CREATE TABLE cart_items (
  cart_item_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cart_id UUID NOT NULL REFERENCES carts(cart_id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES menu_items(item_id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  item_price DECIMAL(10,2) NOT NULL, -- Price at time of adding
  customizations JSON, -- Array of {customization_id, option_id, option_name, price_adjustment}
  customization_total DECIMAL(10,2) DEFAULT 0.00,
  item_total DECIMAL(10,2) GENERATED ALWAYS AS ((item_price + customization_total) * quantity) STORED,
  special_instructions TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_cart_id (cart_id),
  INDEX idx_item_id (item_id)
);
```

**Example Data:**
```json
{
  "cart_item_id": "...",
  "quantity": 2,
  "item_price": 10.15,
  "customizations": [
    {
      "customization_id": "size-custom-id",
      "customization_name": "Size",
      "option_id": "large-option-id",
      "option_name": "Large",
      "price_adjustment": 2.00
    },
    {
      "customization_id": "toppings-custom-id",
      "customization_name": "Toppings",
      "option_id": "cheese-option-id",
      "option_name": "Extra Cheese",
      "price_adjustment": 1.50
    }
  ],
  "customization_total": 3.50,
  "special_instructions": "No onions please"
}
```

---

### ❌ Table: `food_order_items`
**Purpose:** Replace JSON `order_items` field in `food_orders` table

```sql
CREATE TABLE food_order_items (
  order_item_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES food_orders(order_id) ON DELETE CASCADE,
  item_id UUID REFERENCES menu_items(item_id) ON DELETE SET NULL, -- Can be NULL if item deleted
  item_name VARCHAR(150) NOT NULL, -- Store name for historical accuracy
  quantity INTEGER NOT NULL,
  item_price DECIMAL(10,2) NOT NULL, -- Price at time of order
  customizations JSON, -- Same structure as cart_items
  customization_total DECIMAL(10,2) DEFAULT 0.00,
  item_total DECIMAL(10,2) NOT NULL,
  special_instructions TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_order_id (order_id),
  INDEX idx_item_id (item_id)
);
```

**Why separate table instead of JSON:**
- Better querying (can find popular items, generate reports)
- Referential integrity
- Easier to update individual items
- Better indexing

---

### ❌ Table: `coupons`
**Purpose:** Promotional codes and offers

```sql
CREATE TABLE coupons (
  coupon_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  coupon_code VARCHAR(50) UNIQUE NOT NULL,
  coupon_name VARCHAR(100) NOT NULL,
  description TEXT,
  discount_type ENUM('percentage', 'fixed_amount', 'free_delivery') NOT NULL,
  discount_value DECIMAL(10,2) NOT NULL, -- 50 for "50%", 100 for "₹100 off"
  max_discount_amount DECIMAL(10,2), -- Cap for percentage discounts
  min_order_amount DECIMAL(10,2) DEFAULT 0.00,
  applicable_to ENUM('all', 'specific_restaurants', 'specific_categories', 'first_order') DEFAULT 'all',
  restaurant_ids JSON, -- Array of restaurant UUIDs if specific
  category_ids JSON, -- Array of category UUIDs if specific
  usage_limit_total INTEGER, -- NULL means unlimited
  usage_limit_per_user INTEGER DEFAULT 1,
  total_used INTEGER DEFAULT 0,
  valid_from DATETIME NOT NULL,
  valid_until DATETIME NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_coupon_code (coupon_code),
  INDEX idx_is_active (is_active),
  INDEX idx_valid_dates (valid_from, valid_until)
);
```

**Example Data:**
- WELCOME50: 50% off first order, max ₹200
- PIZZA10: 10% off on pizza orders
- WEEKENDS: ₹50 off on orders above ₹250

---

### ❌ Table: `coupon_usage`
**Purpose:** Track coupon redemptions

```sql
CREATE TABLE coupon_usage (
  usage_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  coupon_id UUID NOT NULL REFERENCES coupons(coupon_id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES food_orders(order_id) ON DELETE CASCADE,
  discount_amount DECIMAL(10,2) NOT NULL,
  used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_coupon_id (coupon_id),
  INDEX idx_user_id (user_id),
  INDEX idx_order_id (order_id)
);
```

**Business Rules:**
- Prevent user from using same coupon multiple times (if usage_limit_per_user = 1)
- Track total usage to enforce usage_limit_total

---

### ❌ Table: `restaurant_reviews`
**Purpose:** Customer reviews and ratings for restaurants/orders

```sql
CREATE TABLE restaurant_reviews (
  review_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES food_orders(order_id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  restaurant_id UUID NOT NULL REFERENCES restaurants(restaurant_id) ON DELETE CASCADE,
  food_rating INTEGER NOT NULL CHECK (food_rating BETWEEN 1 AND 5),
  delivery_rating INTEGER CHECK (delivery_rating BETWEEN 1 AND 5),
  overall_rating DECIMAL(3,2) GENERATED ALWAYS AS ((food_rating + COALESCE(delivery_rating, 0)) / 2.0) STORED,
  review_title VARCHAR(150),
  review_text TEXT,
  likes_count INTEGER DEFAULT 0,
  is_verified_purchase BOOLEAN DEFAULT true,
  restaurant_response TEXT,
  restaurant_response_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  UNIQUE KEY unique_review_per_order (order_id, user_id),
  INDEX idx_restaurant_id (restaurant_id),
  INDEX idx_user_id (user_id),
  INDEX idx_overall_rating (overall_rating),
  INDEX idx_created_at (created_at)
);
```

**Example Data:**
- Eleanor Summers: 5★ - "What can I say it's fast food..."
- Victoria Champain: 5★ - "Food, as always, is good both upstairs..." (with images)

---

### ❌ Table: `review_images`
**Purpose:** Photos attached to reviews

```sql
CREATE TABLE review_images (
  image_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID NOT NULL REFERENCES restaurant_reviews(review_id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_review_id (review_id)
);
```

**Business Rule:**
- Maximum 5 images per review (enforced in API)

---

### ❌ Table: `review_likes`
**Purpose:** Track who liked which review

```sql
CREATE TABLE review_likes (
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  review_id UUID NOT NULL REFERENCES restaurant_reviews(review_id) ON DELETE CASCADE,
  liked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (user_id, review_id),
  INDEX idx_review_id (review_id)
);
```

---

### ❌ Table: `restaurant_timings`
**Purpose:** Day-wise operating hours (more flexible than opening_time/closing_time)

```sql
CREATE TABLE restaurant_timings (
  timing_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(restaurant_id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday, 6=Saturday
  opening_time TIME NOT NULL,
  closing_time TIME NOT NULL,
  is_open BOOLEAN DEFAULT true, -- Can mark specific days as closed
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  UNIQUE KEY unique_restaurant_day (restaurant_id, day_of_week),
  INDEX idx_restaurant_id (restaurant_id)
);
```

**Example:**
- Monday: 9:00 AM - 11:00 PM
- Tuesday: 9:00 AM - 11:00 PM
- Sunday: Closed (is_open = false)

---

### ❌ Table: `delivery_zones`
**Purpose:** Define delivery coverage areas with charges

```sql
CREATE TABLE delivery_zones (
  zone_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(restaurant_id) ON DELETE CASCADE,
  zone_name VARCHAR(100) NOT NULL,
  city VARCHAR(100) NOT NULL,
  pincodes JSON, -- Array of pincodes covered
  delivery_fee DECIMAL(10,2) NOT NULL,
  min_order_amount DECIMAL(10,2) DEFAULT 0.00,
  estimated_delivery_minutes INTEGER DEFAULT 30,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_restaurant_id (restaurant_id),
  INDEX idx_city (city)
);
```

**Example:**
- Burger King → Zone 1 (Downtown) → Pincodes: [90011, 90012] → Fee: ₹0 → Min Order: ₹100
- Burger King → Zone 2 (Suburbs) → Pincodes: [90020, 90021] → Fee: ₹40 → Min Order: ₹200

---

### ❌ Table: `delivery_partner_locations`
**Purpose:** Real-time GPS tracking history

```sql
CREATE TABLE delivery_partner_locations (
  location_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  partner_id UUID NOT NULL REFERENCES delivery_partners(partner_id) ON DELETE CASCADE,
  order_id UUID REFERENCES food_orders(order_id) ON DELETE SET NULL,
  latitude DECIMAL(10,8) NOT NULL,
  longitude DECIMAL(11,8) NOT NULL,
  accuracy_meters DECIMAL(6,2),
  speed_kmph DECIMAL(5,2),
  bearing_degrees DECIMAL(5,2), -- Direction of travel
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_partner_id (partner_id),
  INDEX idx_order_id (order_id),
  INDEX idx_recorded_at (recorded_at)
);
```

**Usage:**
- Socket.io broadcasts location updates every 5-10 seconds
- Stored in DB for historical tracking and analytics
- Old records cleaned up after 7 days

---

### ❌ Table: `restaurant_offers`
**Purpose:** Special restaurant-specific offers (not coupon codes)

```sql
CREATE TABLE restaurant_offers (
  offer_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(restaurant_id) ON DELETE CASCADE,
  offer_title VARCHAR(150) NOT NULL,
  offer_description TEXT,
  offer_type ENUM('percentage_off', 'flat_discount', 'free_item', 'buy_x_get_y') NOT NULL,
  discount_value DECIMAL(10,2),
  min_order_amount DECIMAL(10,2) DEFAULT 0.00,
  applicable_items JSON, -- Array of item_ids if specific items
  banner_image_url TEXT,
  valid_from DATETIME NOT NULL,
  valid_until DATETIME NOT NULL,
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_restaurant_id (restaurant_id),
  INDEX idx_is_active (is_active)
);
```

**Example:**
- "Flat $40 Off above $100"
- "Buy 2 Get 1 Free on all burgers"

---

### ❌ Table: `favorites`
**Purpose:** User's favorite restaurants and dishes

```sql
CREATE TABLE favorites (
  favorite_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  favorite_type ENUM('restaurant', 'menu_item') NOT NULL,
  restaurant_id UUID REFERENCES restaurants(restaurant_id) ON DELETE CASCADE,
  item_id UUID REFERENCES menu_items(item_id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_user_id (user_id),
  INDEX idx_restaurant_id (restaurant_id),
  INDEX idx_item_id (item_id),
  UNIQUE KEY unique_favorite (user_id, favorite_type, restaurant_id, item_id)
);
```

**Business Rules:**
- If favorite_type = 'restaurant', item_id is NULL
- If favorite_type = 'menu_item', both restaurant_id and item_id are set

---

### ❌ Table: `search_history`
**Purpose:** Track user searches for autocomplete and analytics

```sql
CREATE TABLE search_history (
  search_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
  search_query VARCHAR(255) NOT NULL,
  search_type ENUM('restaurant', 'cuisine', 'dish') DEFAULT 'restaurant',
  result_count INTEGER DEFAULT 0,
  clicked_result_id UUID, -- restaurant_id or item_id
  clicked_result_type ENUM('restaurant', 'menu_item'),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_user_id (user_id),
  INDEX idx_search_query (search_query),
  INDEX idx_created_at (created_at)
);
```

**Usage:**
- Show recent searches
- Power autocomplete suggestions
- Analytics on popular searches

---

## 3. Summary of Required Migrations

### Phase 1: Core Menu System (High Priority)
1. ✅ Create `restaurant_categories` table
2. ✅ Create `restaurant_category_mapping` junction table
3. ✅ Create `menu_categories` table
4. ✅ Create `menu_items` table
5. ✅ Create `menu_item_customizations` table
6. ✅ Create `customization_options` table
7. ✅ Update `restaurants` table (add new fields)

### Phase 2: Cart & Orders (High Priority)
8. ✅ Create `carts` table
9. ✅ Create `cart_items` table
10. ✅ Create `food_order_items` table
11. ✅ Update `food_orders` table (add new fields, remove JSON field)

### Phase 3: Offers & Coupons (High Priority)
12. ✅ Create `coupons` table
13. ✅ Create `coupon_usage` table
14. ✅ Create `restaurant_offers` table

### Phase 4: Reviews & Ratings (Medium Priority)
15. ✅ Create `restaurant_reviews` table
16. ✅ Create `review_images` table
17. ✅ Create `review_likes` table

### Phase 5: Advanced Features (Medium Priority)
18. ✅ Create `restaurant_timings` table
19. ✅ Create `delivery_zones` table
20. ✅ Create `delivery_partner_locations` table
21. ✅ Create `favorites` table
22. ✅ Create `search_history` table

---

## 4. Migration Dependencies

**Order of execution:**
```
1. restaurant_categories (no dependencies)
2. restaurant_category_mapping (depends on: restaurants, restaurant_categories)
3. menu_categories (depends on: restaurants)
4. menu_items (depends on: restaurants, menu_categories)
5. menu_item_customizations (depends on: menu_items)
6. customization_options (depends on: menu_item_customizations)
7. carts (depends on: users, restaurants)
8. cart_items (depends on: carts, menu_items)
9. coupons (no dependencies)
10. coupon_usage (depends on: coupons, users, food_orders)
11. restaurant_offers (depends on: restaurants)
12. food_order_items (depends on: food_orders, menu_items)
13. restaurant_reviews (depends on: food_orders, users, restaurants)
14. review_images (depends on: restaurant_reviews)
15. review_likes (depends on: users, restaurant_reviews)
16. restaurant_timings (depends on: restaurants)
17. delivery_zones (depends on: restaurants)
18. delivery_partner_locations (depends on: delivery_partners, food_orders)
19. favorites (depends on: users, restaurants, menu_items)
20. search_history (depends on: users)
21. ALTER TABLE restaurants (add new columns)
22. ALTER TABLE food_orders (add new columns)
```

---

## 5. Estimated Database Size

**Assumptions:**
- 1,000 restaurants
- Each restaurant has 50 menu items on average
- 10,000 active users
- 1,000 orders per day

**Table Size Estimates:**
| Table | Rows (Year 1) | Avg Row Size | Total Size |
|-------|---------------|--------------|------------|
| restaurants | 1,000 | 2 KB | 2 MB |
| menu_items | 50,000 | 1 KB | 50 MB |
| food_orders | 365,000 | 1.5 KB | 548 MB |
| food_order_items | 730,000 | 500 B | 365 MB |
| carts | 10,000 | 500 B | 5 MB |
| cart_items | 30,000 | 500 B | 15 MB |
| restaurant_reviews | 200,000 | 1 KB | 200 MB |
| delivery_partner_locations | 10M+ | 100 B | 1 GB |
| **TOTAL** | | | **~2.2 GB** |

**Cleanup Strategy:**
- delivery_partner_locations: Keep only last 7 days (auto-delete)
- search_history: Keep only last 90 days per user
- cart_items: Auto-delete after cart expiry (24 hours)

---

## 6. Performance Considerations

### Indexes Summary:
- **Geospatial indexes:** restaurants (lat, long), delivery_partners (current location)
- **Status indexes:** is_active, is_available, is_open, order_status
- **Foreign key indexes:** All FK columns auto-indexed
- **Search indexes:** restaurant_name, item_name (full-text search)
- **Time-based indexes:** created_at, updated_at, valid_from/until

### Query Optimization:
- Use Redis caching for:
  - Restaurant listings by location (5 min TTL)
  - Menu items per restaurant (15 min TTL)
  - Active coupons (10 min TTL)
- Implement pagination for:
  - Restaurant listings (20 per page)
  - Menu items (50 per page)
  - Reviews (10 per page)
  - Order history (20 per page)

### Future Scaling:
- Consider partitioning large tables:
  - `food_orders` by date (monthly partitions)
  - `delivery_partner_locations` by date (daily partitions)
- Read replicas for analytics queries
- CDN for all image URLs

---

**Document Created:** 2025-12-20
**Status:** Ready for Migration Implementation
