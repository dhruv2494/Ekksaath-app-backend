# Food Module - Deep Analysis from Figma Designs

## 1. Screen-by-Screen Analysis

### Screen 1: Home Screen (Main Discovery)
**Purpose:** Primary landing page for food ordering

**UI Elements:**
- **Location Display:** "Home ✓" with subtitle "1 Floor, 376 Bhatia Nagar"
- **Search Bar:** Text input with search icon
- **Filter Button:** Located next to search bar
- **Notification Bell:** With badge indicator
- **Popular Near You Section:**
  - Horizontal scrollable cards
  - Restaurant card shows: Image, Name, Cuisine type, Price range, Rating badge
  - Example: "Burger King" - Western Cuisine, Fast Food - $250 - 4.2★
  - Example: "Chicken salad" - Places 10-20 - $250
- **Food Category Icons:**
  - Pizza, Burger, Salad, Hot Dog, Ramen
  - Horizontal scrollable row with icon + label
- **Recommended Section:**
  - Grid layout of food items
  - Shows dish image, name (Veg Salad, Asian Glazed, Salad...)
- **Order Status Notification (Bottom):**
  - Shows active order: "Order Confirmation"
  - Restaurant: Burger King
  - Customer name: Jecinta
  - Timer: 25 mins
  - Quick actions: Call, Message icons
- **Bottom Navigation:**
  - Home (active), Order, Fav (Favorites), Profile

**Data Requirements:**
- User's current location (lat, long)
- User's saved addresses
- Nearby restaurants (distance-based)
- Food categories
- Popular/trending restaurants
- Recommended dishes
- Active order status

**APIs Needed:**
1. `GET /api/food/restaurants/nearby` - Get restaurants near user location
2. `GET /api/food/categories` - Get food categories
3. `GET /api/food/recommended` - Get recommended dishes
4. `GET /api/food/orders/active` - Get active order status

---

### Screen 2: Search Screen
**Purpose:** Search restaurants, dishes, cuisines

**UI Elements:**
- **Recently Searched:**
  - List of recent search terms with clock icon
  - Examples: "Pav Bhaji", "Asian Glazed", "Salman", "Dosa"
  - "Clear" button on top-right
- **Popular Restaurants:**
  - Grid of restaurant cards (3 columns)
  - Shows restaurant image
  - Heart icon for favorite
  - "View more" link
- **Virtual Keyboard:** Active search in progress showing "manama"

**Data Requirements:**
- User's search history
- Popular restaurants
- Search suggestions/autocomplete

**APIs Needed:**
1. `GET /api/food/search/history` - Get user's search history
2. `DELETE /api/food/search/history` - Clear search history
3. `GET /api/food/search/suggestions?q={query}` - Get autocomplete suggestions
4. `GET /api/food/search?q={query}` - Search restaurants/dishes
5. `GET /api/food/restaurants/popular` - Get popular restaurants

---

### Screen 3: Search Results / Item Listing
**Purpose:** Display filtered/searched food items

**UI Elements:**
- **Location Filter:** "Spicy" (appears to be a cuisine/taste filter)
- **Filter Button:** Top-right
- **Food Item Cards (Vertical List):**
  - Item image (left)
  - Rating badge (top-left of image)
  - Item name
  - Price
  - Discount badge (e.g., "10% OFF")
  - Add button (green circle with +)
- **Items Shown:**
  - Pepperoni Cheese Pizza - $12.99 - 4.8★
  - Classic Beef Burger - $8.99 - 4.4★ - 10% OFF
  - Classic Burger - $12.75 - 4.7★
  - Veggie Supreme Pizza - $13.49 - 4.5★ - 15% OFF
  - Fruit pizza - $7.45 - 4.3★ - 20% OFF

**Data Requirements:**
- Menu items matching search/filter
- Item availability
- Discounts/offers
- Ratings

**APIs Needed:**
1. `GET /api/food/items?filter={filter}&sort={sort}` - Get filtered menu items
2. `POST /api/food/cart/add` - Add item to cart

---

### Screen 4: Restaurant Menu (Detail View)
**Purpose:** Show restaurant details and full menu

**UI Elements:**
- **Header:**
  - Restaurant logo/banner image
  - Restaurant name: "Burger King"
  - Distance: "3.2 Km • Australia"
  - Rating badge: "4.5★"
- **Delivery Info:**
  - Estimated time: "25-30 mins"
  - "Schedule for later" dropdown
- **Trust Badges:**
  - "Last 100 orders without complaints"
  - "On-time preparation"
  - "Low-plastic packaging"
- **Offers Banner:**
  - "Flat $40 Off above $100"
  - "4 Offers" with dropdown
- **Tabs:**
  - Delivery (active)
  - Review
- **Veg Only Toggle:** Switch to filter vegetarian items
- **Menu Sections:**
  - Section headers: "Top Recommendations", "Hot Burger Combo", "Fried Chicken"
  - Item cards (horizontal scrollable for recommendations, vertical list for combos)
  - Item shows: Image, Name, Price, Category label, ADD button
- **Examples:**
  - Extreme cheese whopper JR - $5.99 - Burger
  - Potato chip Burger cheese - $3.99 - Coffee
  - Singles BBQ Mushroom cheese burger - $7.99 - Burger
  - Combo Spicy Tender - $10.15 - Burger combo
  - Combo Tender Grill Burger - $10.15 - Burger combo
  - Chicken BBQ - $10.15 - Burger combo

**Data Requirements:**
- Restaurant complete details
- Restaurant timings
- Delivery estimation
- Menu categories and items
- Item customizations
- Active offers
- Restaurant reviews summary

**APIs Needed:**
1. `GET /api/food/restaurants/:id` - Get restaurant details
2. `GET /api/food/restaurants/:id/menu` - Get restaurant menu
3. `GET /api/food/restaurants/:id/offers` - Get restaurant offers
4. `GET /api/food/restaurants/:id/reviews?page=1` - Get restaurant reviews

---

### Screen 5: Menu with Quantity Controls
**Purpose:** Add items with quantity selection

**UI Elements:**
- **Veg/Non-Veg Toggle:** Top-right corner showing vegetarian filter
- **Quantity Controls:**
  - Red slider/toggle (appears to show availability status)
  - "- 1 +" stepper control
  - When item added: Shows quantity with increment/decrement buttons

**Data Requirements:**
- Item stock/availability status
- Cart state

**APIs Needed:**
1. `PUT /api/food/cart/items/:id` - Update item quantity in cart
2. `GET /api/food/items/:id/availability` - Check real-time availability

---

### Screen 6: Menu with Out of Stock
**Purpose:** Show unavailable items

**UI Elements:**
- **Out of Stock Badge:** "OUT OF STOCK" label on unavailable items
- **Cart Summary Banner (Bottom):**
  - "1 item added"
  - "View Cart" button (green)
- **Items marked out of stock:**
  - Combo Tender Grill Burger
  - Chicken BBQ

**Data Requirements:**
- Real-time stock status
- Cart item count

**APIs Needed:**
1. `GET /api/food/cart/summary` - Get cart item count and total

---

### Screen 7: Reviews Tab
**Purpose:** Show customer reviews and ratings

**UI Elements:**
- **Review Tab (Active)**
- **Review Cards:**
  - User profile picture
  - User name
  - Timestamp (e.g., "Today, 16:40")
  - Star rating (1-5 stars)
  - Review text
  - Review images (optional, up to 5 images)
  - Like count (e.g., "68 likes")
  - Report flag icon
- **Examples:**
  - Eleanor Summers - 5★ - "What can I say it's fast food, it's Burger King..."
  - Victoria Champain - 5★ - "Food, as always, is good both upstairs..." (with 5 food photos)
  - Laura Smith - 3★ - "Amazing food. Lots of choice..."
  - Dora Perry - 1★ - "I popped in for a late lunch..."

**Data Requirements:**
- Restaurant reviews with pagination
- Review images
- User who wrote review
- Like counts

**APIs Needed:**
1. `GET /api/food/restaurants/:id/reviews?page={page}&limit={limit}` - Get paginated reviews
2. `POST /api/food/reviews/:id/like` - Like a review

---

### Screen 8: Cart / Checkout Screen
**Purpose:** Review order and proceed to payment

**UI Elements:**
- **Map Section:**
  - Delivery location map
  - Delivery partner icon/marker
  - Phone number: (323) 238-0678
  - Full address: 909-1/2 E 49th St, Los Angeles, California(CA), 90011
  - Distance: 3.2 km
- **Delivery Status:**
  - "Delivery in 25 mins" (green badge)
- **Restaurant Name:** "Burger King"
- **Order Items:**
  - Item image
  - Item name: "Combo Spicy Tender Meal"
  - Quantity controls: - 2 +
  - Price: $15.99
  - "Add cooking instructions (optional)" text input
- **Offers Section:**
  - "Select a promo code"
  - "View offers" link
  - Active promo: "Save $59.70 with code ZOMSAFETY"
- **Tip Your Valet Section:**
  - Pre-defined tip amounts: $5 (10 Tip), $20 (MOST TIPPED), $10, Custom
  - Additional row: 10 Tip, 20 Tip, 30 Tip, Custom
  - Note: "Support your valet and make their day! 100% of your tip will be transferred to your valet."
- **Order Summary:**
  - Subtotal (2 items): $36.98
  - Delivery: $0.00
  - Voucher: -
  - **Total: $36.98**
- **Add Cutlery:** Checkbox option
- **Delivery Instructions:**
  - Selected option: "Hand me the Order"
  - "Change" link
  - "Add voice directions" link (red text)
- **Your Details:**
  - Name: Jecinta, 0009109109
  - "Change" link
- **Order for Someone Else:**
  - "Add" link
  - "Send personalized message and e-card"
- **Payment Section:**
  - "PAY USING - Google Pay"
  - Total amount: $334.00
  - "Place Order ►" button (red)

**Data Requirements:**
- Cart items
- Delivery address
- Delivery partner location (real-time)
- Available coupons
- Delivery charges
- Tax calculations
- User's saved payment methods

**APIs Needed:**
1. `GET /api/food/cart` - Get full cart details
2. `POST /api/food/cart/items` - Add item to cart
3. `PUT /api/food/cart/items/:id` - Update item quantity
4. `DELETE /api/food/cart/items/:id` - Remove item from cart
5. `POST /api/food/cart/instructions` - Add cooking instructions
6. `GET /api/food/coupons/available` - Get available coupons
7. `POST /api/food/cart/coupon` - Apply coupon to cart
8. `DELETE /api/food/cart/coupon` - Remove coupon
9. `POST /api/food/orders/calculate` - Calculate order total with taxes, delivery
10. `POST /api/food/orders` - Place order

---

### Screen 9: Add Coupon Screen
**Purpose:** Browse and apply promotional coupons

**UI Elements:**
- **Search Input:** "type coupon name" with "Add" button
- **Save Button:** Top-right
- **Coupon List (Select from these):**
  - PIZZA10 - "Get 10% off on any pizza order" (radio unselected)
  - WELCOME50 - "50% off your first order" (radio SELECTED)
  - WEEKENDS - "Save $5 on orders over $25 this weekend" (radio unselected)
  - EXTRA20 - "20% off on orders above $30" (radio unselected)

**Data Requirements:**
- Available coupons for user
- Coupon eligibility rules
- Discount amount

**APIs Needed:**
1. `GET /api/food/coupons` - Get all available coupons
2. `POST /api/food/coupons/validate` - Validate coupon code
3. `POST /api/food/cart/apply-coupon` - Apply selected coupon

---

### Screen 10: Payment Method Selection
**Purpose:** Choose payment method

**UI Elements:**
- **Title:** "Select a Payment Method"
- **Payment Options:**
  - Credit Card (Mastercard icon)
  - Amazon Pay (Amazon Pay logo)
  - Google Pay (Google logo) - SELECTED
  - Paytm (Paytm logo)
- **Payment Method Info Box:**
  - Shows accepted card brands: Mastercard, Visa, American Express, Discover
- **Add Voucher Section:**
  - Text input: "Voucher Code"
  - "Apply" button (red)

**Data Requirements:**
- User's saved payment methods
- Supported payment gateways

**APIs Needed:**
1. `GET /api/payments/methods` - Get user's saved payment methods
2. `POST /api/payments/voucher/apply` - Apply voucher code

---

### Screen 11: Payment Methods List
**Purpose:** View and select from saved payment methods

**UI Elements:**
- **Default Section:**
  - Mastercard - jecinta Jones (with arrow)
- **Others Section:**
  - Mastercard - Emily Jones (with arrow)
- **Add Button:** Top-right (+)

**Data Requirements:**
- User's saved cards/payment methods
- Default payment method flag

**APIs Needed:**
1. `GET /api/payments/methods` - List all saved payment methods
2. `PUT /api/payments/methods/:id/default` - Set default payment method
3. `DELETE /api/payments/methods/:id` - Delete payment method

---

### Screen 12: Add Payment Method (Empty Form)
**Purpose:** Add new card/payment method

**UI Elements:**
- **Set as default:** Toggle switch (OFF)
- **Form Fields:**
  - Cardholder name (text input)
  - Card number (text input)
  - Expiration date (text input)
  - CVV (text input)

**APIs Needed:**
1. `POST /api/payments/methods` - Add new payment method

---

### Screen 13: Add Payment Method (Filled Form)
**Purpose:** Save payment method

**UI Elements:**
- **Set as default:** Toggle switch (ON - green)
- **Filled Fields:**
  - Jecinta Jones
  - 1234 5678 9012 3456
  - 07 / 26
  - 123

**Data Requirements:**
- Card validation
- Encrypted storage

---

### Screen 14: Addresses List
**Purpose:** View and select delivery address

**UI Elements:**
- **Default Section:**
  - Home (with arrow)
- **Others Section:**
  - Grandma's house (with arrow)
  - Mama's house (with arrow)
  - Office (with arrow)
- **Add Button:** Top-right (+)

**Data Requirements:**
- User's saved addresses
- Default address flag

**APIs Needed:**
1. `GET /api/users/addresses` - Get all saved addresses
2. `POST /api/users/addresses` - Add new address
3. `PUT /api/users/addresses/:id/default` - Set default address
4. `DELETE /api/users/addresses/:id` - Delete address

---

### Screen 15: Edit Address Form
**Purpose:** Add/edit delivery address

**UI Elements:**
- **Set as default:** Toggle (ON)
- **Form Fields:**
  - Address label: "Home"
  - Building/Landmark: "Buzz apartment 4B"
  - Receiver name: "Daniel Jones"
  - Area code: "405" | Phone: "555-0128"
  - Street address: "123 Main St, Apt 4B"
  - Country: "Australia" | City: "Melbourne"
  - ZIP: "10001" | State: "United States"

**APIs Needed:**
1. `PUT /api/users/addresses/:id` - Update address
2. `POST /api/users/addresses` - Create new address

---

### Screen 16: Order Confirmation Screen
**Purpose:** Confirm order placed successfully

**UI Elements:**
- **Success Icon:** Green checkmark in circle
- **Heading:** "¡Order Confirmed!"
- **Message:** "Your order has been placed successfully"
- **Delivery ETA:** "Delivery by Thu, 29th, 4:00 PM"
- **CTA Button:** "Track my order" (red text link)
- **Support Message:** "If you have any questions, please reach out directly to our customer support"

**Data Requirements:**
- Order confirmation ID
- Estimated delivery time
- Order tracking URL

**APIs Needed:**
1. `GET /api/food/orders/:id` - Get order details

---

### Screen 17: Rating Screen
**Purpose:** Rate food and delivery partner after delivery

**UI Elements:**
- **Skip Button:** Top-right
- **Rating Card 1:**
  - Title: "Did you like the food!"
  - Subtitle: "Please rate this food so, that we can improve it!"
  - 5-star rating selector
  - "Rate" button (greyed out until rating selected)
- **Rating Card 2:**
  - Title: "Did you like the Rider!"
  - Subtitle: "Please rate the rider"
  - 5-star rating selector
  - "Rate" button

**Data Requirements:**
- Order details for rating
- Food items to rate
- Delivery partner to rate

**APIs Needed:**
1. `POST /api/food/orders/:id/rate-food` - Rate food
2. `POST /api/food/orders/:id/rate-rider` - Rate delivery partner
3. `POST /api/food/reviews` - Submit detailed review with images

---

## 2. Feature Requirements Summary

### Core Features Identified:

1. **Restaurant Discovery**
   - Browse nearby restaurants
   - Search restaurants by name/cuisine
   - Filter by distance, rating, price range, cuisine type
   - View popular/trending restaurants
   - View recommended dishes
   - Category-based browsing

2. **Restaurant Details**
   - View restaurant info (location, timings, ratings)
   - Browse full menu with categories
   - View trust badges and statistics
   - Check delivery availability and time
   - View active offers and promotions
   - Read customer reviews

3. **Menu Browsing**
   - Browse by menu categories
   - Filter vegetarian/non-vegetarian
   - View item details (price, description, image)
   - Check real-time stock availability
   - View item ratings

4. **Cart Management**
   - Add items to cart
   - Update quantities
   - Remove items
   - Add cooking instructions per item
   - View cart summary
   - Persistent cart across sessions

5. **Offers & Coupons**
   - Browse available coupons
   - Apply coupons to order
   - Auto-apply best coupon
   - Validate coupon eligibility
   - View savings

6. **Order Placement**
   - Select delivery address
   - Choose delivery time (now or schedule)
   - Add delivery instructions (text/voice)
   - Tip delivery partner
   - Select payment method
   - Place order

7. **Payment Processing**
   - Multiple payment methods (Cards, UPI, Wallets, COD)
   - Save payment methods
   - Apply vouchers
   - Secure payment gateway integration

8. **Address Management**
   - Save multiple addresses
   - Set default address
   - Edit/delete addresses
   - Validate delivery zones

9. **Order Tracking (Real-time)**
   - Live order status updates
   - Delivery partner location tracking
   - Estimated delivery time
   - Push notifications for status changes
   - Call/message delivery partner

10. **Reviews & Ratings**
    - Rate food quality
    - Rate delivery partner
    - Write detailed reviews
    - Upload review images
    - Like/report reviews

11. **Order History**
    - View past orders
    - Reorder previous orders
    - View order details
    - Download invoices

---

## 3. Technical Requirements

### Special Configurations Needed:

#### 3.1 Socket.io (Real-time Communication)
**Purpose:** Live order tracking, delivery partner location updates

**Events to Implement:**
- `order:status-update` - Order status changes
- `delivery:location-update` - Delivery partner GPS updates
- `delivery:eta-update` - Estimated delivery time changes
- `order:assigned` - Delivery partner assigned
- `order:picked-up` - Order picked up from restaurant
- `order:delivered` - Order delivered

**Rooms:**
- `order:{orderId}` - Per-order room for customer, restaurant, delivery partner
- `user:{userId}` - User-specific notifications

#### 3.2 Google Maps Integration
**Purpose:** Location services, distance calculation, delivery tracking

**Features:**
- Geocoding (address to lat/long)
- Reverse geocoding
- Distance matrix API (calculate delivery distance and time)
- Places API (restaurant locations)
- Directions API (delivery route)

#### 3.3 Payment Gateway
**Purpose:** Secure payment processing

**Gateways to Support:**
- Razorpay (primary for India)
- Stripe (international)
- UPI integrations (PhonePe, Google Pay, Paytm)
- Cash on Delivery (COD)

**Features:**
- Card tokenization
- Refund processing
- Payment webhooks

#### 3.4 File Upload (AWS S3 / Cloudinary)
**Purpose:** Image storage for reviews, restaurant logos, food items

**Upload Types:**
- Restaurant images
- Food item images
- Review photos (customer uploaded)
- User profile pictures

#### 3.5 Redis Caching
**Purpose:** Performance optimization

**Cache Strategy:**
- Restaurant listings (5 min TTL)
- Menu items (15 min TTL)
- Popular restaurants (30 min TTL)
- User cart (session-based)
- Search results (2 min TTL)

#### 3.6 Search Engine
**Purpose:** Fast, fuzzy search for restaurants and dishes

**Options:**
- Elasticsearch (recommended for large scale)
- PostgreSQL Full-text search (good for MVP)

**Search Fields:**
- Restaurant name
- Cuisine type
- Dish names
- Tags/keywords

#### 3.7 Push Notifications
**Purpose:** Order updates, offers, promotions

**Service:**
- Firebase Cloud Messaging (FCM)
- One Signal

**Notification Types:**
- Order status updates
- Promotional offers
- New restaurant alerts

---

## 4. Business Logic Requirements

### 4.1 Order States & Workflow

```
Order States:
pending → confirmed → preparing → ready → assigned → picked_up → out_for_delivery → delivered → completed

Failed States:
→ cancelled (by user/restaurant)
→ rejected (by restaurant)
→ failed (payment/other issues)
```

### 4.2 Pricing Calculations

```
Item Total = Σ(Item Price × Quantity + Customization Charges)
Subtotal = Item Total
Discount = Applied Coupon Discount
Delivery Fee = Base Fee + Distance Surcharge (can be 0 for offers)
Platform Fee = % of Subtotal or Fixed Amount
Taxes (GST) = (Subtotal - Discount + Delivery Fee) × Tax Rate
Tip = Customer-selected tip amount
Grand Total = Subtotal - Discount + Delivery Fee + Platform Fee + Taxes + Tip
```

### 4.3 Delivery Partner Assignment Logic

1. Check available delivery partners within restaurant radius
2. Filter by current workload (max 2-3 active orders)
3. Calculate distance from restaurant
4. Assign to nearest available partner
5. If no partner available, queue order and notify partners

### 4.4 Restaurant Availability Logic

- Check restaurant operating hours
- Check if accepting orders (can be manually disabled)
- Check delivery zone coverage
- Check minimum order amount
- Check preparation capacity

### 4.5 Coupon Validation Rules

- Check if user is eligible (new user, specific users, all users)
- Validate minimum order amount
- Check maximum discount cap
- Verify usage limits (per user, total)
- Check validity dates
- Ensure only one coupon per order (unless stackable)

---

## 5. Database Tables Required

### New Tables Needed:

1. **menu_categories** - Organize menu items (Top Recommendations, Combos, etc.)
2. **menu_items** - Individual food items
3. **menu_item_customizations** - Toppings, extras, variations
4. **item_customization_options** - Specific customization choices
5. **restaurant_categories** - Cuisine types (Fast Food, Chinese, etc.)
6. **restaurant_timings** - Operating hours
7. **delivery_zones** - Service areas with delivery charges
8. **carts** - User shopping carts
9. **cart_items** - Items in cart
10. **food_order_items** - Items in confirmed orders
11. **restaurant_reviews** - Customer reviews
12. **review_images** - Photos attached to reviews
13. **coupons** - Promotional codes
14. **coupon_usage** - Track coupon redemptions
15. **delivery_partner_locations** - Real-time GPS tracking
16. **restaurant_offers** - Special offers per restaurant
17. **favorites** - User's favorite restaurants/dishes
18. **search_history** - User search tracking

### Existing Tables to Use:

From common models:
- users
- user_addresses
- payments
- wallet_transactions
- notifications

From food module:
- restaurants
- food_orders
- delivery_partners

---

## 6. API Endpoints Required

Total APIs needed: **~60 endpoints**

### Categories:
- Restaurant APIs: 12 endpoints
- Menu APIs: 8 endpoints
- Cart APIs: 7 endpoints
- Order APIs: 15 endpoints
- Coupon APIs: 5 endpoints
- Review APIs: 6 endpoints
- Address APIs: 5 endpoints
- Payment APIs: 4 endpoints
- Tracking APIs (Socket.io): 3 event types

(Detailed API list will be created in next phase)

---

## 7. Key User Flows

### Flow 1: New User Orders Food
1. User opens app → Sees nearby restaurants
2. Searches for "burger" → Sees Burger King
3. Opens Burger King → Views menu
4. Adds "Combo Spicy Tender" (qty: 2)
5. Views cart → Applies WELCOME50 coupon
6. Adds delivery address
7. Adds tip ($20)
8. Selects Google Pay
9. Places order
10. Receives confirmation → Tracks order
11. Order delivered → Rates food & rider

### Flow 2: Returning User Reorders
1. Opens app → Sees "Order Again" section
2. Clicks previous order from Burger King
3. Cart auto-populated
4. Adds 1 more item
5. Uses saved address & payment
6. Places order

### Flow 3: Restaurant Management (Future - Vendor App)
1. Restaurant receives order notification
2. Accepts order
3. Updates status to "Preparing"
4. Marks "Ready for pickup"
5. Delivery partner assigned
6. Order picked up
7. Delivered

---

## 8. Security & Validation

### Input Validation:
- Sanitize all user inputs (SQL injection, XSS)
- Validate phone numbers, emails
- Validate coordinates (lat/long)
- Validate payment tokens
- Rate limiting on search, OTP, order placement

### Data Protection:
- Encrypt payment card details
- Store only tokenized card info
- Secure file uploads (scan for malware)
- HTTPS only for all endpoints
- JWT token expiry and refresh

### Business Rules:
- Prevent order manipulation (recalculate total server-side)
- Validate delivery zones before accepting order
- Check restaurant capacity before confirming order
- Prevent coupon abuse (track usage per user)

---

## 9. Performance Optimization

1. **Database Indexing:**
   - restaurants: location (lat, long), is_active, average_rating
   - menu_items: restaurant_id, is_available, category_id
   - food_orders: user_id, status, created_at
   - delivery_partners: is_available, current_location

2. **Caching Strategy:**
   - Cache restaurant listings (geo-based)
   - Cache menu items per restaurant
   - Cache popular searches
   - Session-based cart caching

3. **Query Optimization:**
   - Use pagination for reviews, orders
   - Lazy load menu images
   - Prefetch related data (restaurant + menu in single query)

4. **CDN:**
   - Serve images from CDN
   - Cache static assets

---

## 10. Next Steps

1. ✅ Complete Figma analysis
2. ⏳ Check existing database schema
3. ⏳ Create missing database models and migrations
4. ⏳ Set up Socket.io configuration
5. ⏳ Set up Redis caching
6. ⏳ Create detailed API documentation
7. ⏳ Implement core APIs
8. ⏳ Test all flows
9. ⏳ Create final comprehensive documentation

---

**Analysis Date:** 2025-12-20
**Total Screens Analyzed:** 17
**Module:** Food Delivery
**Platform:** Ekksaath Super App
