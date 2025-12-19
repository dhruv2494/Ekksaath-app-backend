# DEEP DATABASE DESIGN ANALYSIS - EKKSAATH

## Date: 2025-12-18

---

## EXECUTIVE SUMMARY

After deep re-analysis of the project requirements, this document identifies:
1. **Missing tables and features** not covered in initial design
2. **Architectural improvements** needed
3. **Design pattern recommendations**
4. **Normalization vs denormalization decisions**
5. **Scalability considerations**

---

## SECTION 1: MISSING FEATURES FROM INITIAL DESIGN

### 1.1 GAMIFICATION & REWARDS

#### Missing Tables:

**`scratch_cards`**
```sql
Purpose: Food module offers "scratch card" rewards
Fields: card_id, user_id, order_id, reward_type, reward_value, is_scratched, scratched_at, expires_at
Status: ❌ MISSING
```

**`fuel_coupons`**
```sql
Purpose: Delivery partners get "fuel coupon as rewards"
Fields: coupon_id, partner_id, amount, is_used, used_at, expires_at
Status: ❌ MISSING
```

**`driver_rewards`**
```sql
Purpose: Track driver performance rewards, incentives, bonuses
Fields: reward_id, driver_id, reward_type, amount, criteria_met, awarded_at
Status: ❌ MISSING
```

---

### 1.2 USER EXPERIENCE FEATURES

#### Missing Tables:

**`favorites`** (Polymorphic)
```sql
Purpose: Save favorite restaurants, doctors, hotels
Fields: favorite_id, user_id, favoritable_type, favoritable_id, created_at
Status: ❌ MISSING
Importance: HIGH - Mentioned in requirements
```

**`saved_payment_methods`**
```sql
Purpose: Save credit/debit cards for faster checkout
Fields: payment_method_id, user_id, card_type, last_4_digits, card_token, is_default, expires_at
Status: ❌ MISSING
Importance: HIGH - Standard e-commerce feature
```

**`search_history`**
```sql
Purpose: Track user searches for AI recommendations
Fields: search_id, user_id, module, search_query, search_filters, searched_at
Status: ❌ MISSING
Importance: MEDIUM - Needed for AI recommendations
```

**`user_devices`**
```sql
Purpose: Manage multiple devices per user, FCM tokens
Fields: device_id, user_id, device_type, device_model, os_version, fcm_token, last_active
Status: ❌ MISSING
Importance: HIGH - Required for push notifications
```

---

### 1.3 SUBSCRIPTION & MEMBERSHIP

#### Missing Tables:

**`user_subscriptions`**
```sql
Purpose: User subscriptions (delivery unlimited, hotel membership, etc.)
Fields: subscription_id, user_id, plan_type, plan_amount, valid_from, valid_to, auto_renew
Status: ❌ MISSING
Mentioned in: Food (delivery subscription), Hotel (StayEase Plus membership)
```

**`subscription_plans`**
```sql
Purpose: Define available subscription plans
Fields: plan_id, module, plan_name, plan_type, price, duration_days, benefits
Status: ❌ MISSING
```

---

### 1.4 AI & RECOMMENDATIONS

#### Missing Tables:

**`ai_recommendations`**
```sql
Purpose: Store AI-generated recommendations (doctor by symptoms, food by preferences)
Fields: recommendation_id, user_id, recommendation_type, input_data, recommendations, confidence_score, created_at
Status: ❌ MISSING
Mentioned in: Doctor (AI symptom checker), Food (recommendations)
```

**`medicine_reminders`**
```sql
Purpose: Daily medication dose reminders
Fields: reminder_id, user_id, medicine_order_id, medicine_name, dosage, time_slots, is_active
Status: ❌ MISSING
Mentioned in: Medicine module - "dosage reminders"
```

**`health_reminders`**
```sql
Purpose: Periodic health test reminders (sugar, thyroid every 3 months)
Fields: reminder_id, user_id, test_type, frequency_days, last_test_date, next_reminder_date
Status: ❌ MISSING
Mentioned in: Lab module - "Smart Notification System for periodic tests"
```

**`ai_health_insights`**
```sql
Purpose: Store AI-generated health analysis from lab reports
Fields: insight_id, booking_id, user_id, abnormal_values, health_summary, recommendations, created_at
Status: ❌ MISSING
Mentioned in: Lab module - "AI Health Summary"
```

**`price_history`**
```sql
Purpose: Track hotel price history for AI price predictor
Fields: history_id, hotel_id, room_id, date, price, occupancy_rate
Status: ❌ MISSING
Mentioned in: Hotel module - "AI Price Predictor"
```

---

### 1.5 VENDOR MANAGEMENT

#### Missing Tables:

**`vendor_schedules`**
```sql
Purpose: Unified schedule/holiday management for all vendors
Fields: schedule_id, vendor_type, vendor_id, date, is_available, reason
Status: ⚠️ PARTIAL - Only have doctor_availability
```

**`vendor_performance_metrics`**
```sql
Purpose: Denormalized vendor stats for fast dashboard loading
Fields: metric_id, vendor_type, vendor_id, date, total_orders, total_revenue, avg_rating, acceptance_rate
Status: ❌ MISSING
Importance: HIGH - Admin dashboard performance
```

**`commission_tiers`**
```sql
Purpose: Volume-based commission structure
Fields: tier_id, module, min_orders, max_orders, commission_percentage
Status: ❌ MISSING
Mentioned in: Food module - "Commission Plan"
```

---

### 1.6 LOCATION & AREA MANAGEMENT

#### Missing Tables:

**`cities`**
```sql
Purpose: Master list of supported cities
Fields: city_id, city_name, state, country, is_active, launched_at
Status: ❌ MISSING
```

**`localities`**
```sql
Purpose: Areas/localities within cities
Fields: locality_id, city_id, locality_name, latitude, longitude, is_serviceable
Status: ❌ MISSING
Importance: HIGH - Better than just lat/lng
```

**Note:** We have `service_zones` but it's polygon-based. Localities would be predefined areas like "Koramangala", "Indiranagar" for better UX.

---

### 1.7 CONFIGURATION & SETTINGS

#### Missing Tables:

**`app_settings`**
```sql
Purpose: Dynamic app configuration without code deployment
Fields: setting_id, setting_key, setting_value, module, description, updated_at
Status: ❌ MISSING
Importance: HIGH - Operational flexibility
Examples: surge_multiplier, delivery_radius_default, commission_rate_default
```

**`module_configs`**
```sql
Purpose: Module-specific configurations
Fields: config_id, module, config_key, config_value, is_active
Status: ❌ MISSING
```

**`api_integrations`**
```sql
Purpose: Third-party API configuration
Fields: integration_id, service_name, api_key, api_secret, endpoint, is_active
Status: ❌ MISSING
Importance: HIGH - Travel module (IRCTC, flights), Payment gateways
```

---

### 1.8 SECURITY & FRAUD DETECTION

#### Missing Tables:

**`security_events`**
```sql
Purpose: Track suspicious activities
Fields: event_id, user_id, event_type, description, ip_address, device_info, created_at
Status: ❌ MISSING
Importance: HIGH - Security
Examples: Multiple failed OTP, unusual location, multiple cancellations
```

**`blocked_users`**
```sql
Purpose: Track blocked/banned users with reasons
Fields: block_id, user_id, blocked_by, reason, blocked_at, unblocked_at
Status: ❌ MISSING
```

**`blocked_devices`**
```sql
Purpose: Block devices (not just users) for fraud prevention
Fields: block_id, device_id, device_fingerprint, reason, blocked_at
Status: ❌ MISSING
```

---

### 1.9 NOTIFICATION ENHANCEMENTS

#### Missing Tables:

**`notification_queue`**
```sql
Purpose: Queue for scheduled/pending notifications
Fields: queue_id, user_id, notification_type, message, scheduled_for, status, retry_count
Status: ❌ MISSING
Importance: MEDIUM - Better than sending immediately
```

**`notification_templates`**
```sql
Purpose: Reusable notification templates
Fields: template_id, template_name, title, message, variables, channel
Status: ❌ MISSING
```

---

### 1.10 ANALYTICS & REPORTING

#### Missing Tables:

**`daily_analytics`**
```sql
Purpose: Aggregated daily stats for fast dashboard loading
Fields: date, module, total_orders, total_revenue, total_users, avg_order_value
Status: ❌ MISSING
Importance: HIGH - Admin dashboard performance
```

**`referral_tracking`**
```sql
Purpose: Detailed referral campaign tracking
Fields: referral_id, referrer_id, referee_id, referral_code_used, bonus_given, converted_at
Status: ⚠️ PARTIAL - users table has referral_code but no detailed tracking
```

---

### 1.11 CONTENT MANAGEMENT

#### Missing Tables:

**`banners`**
```sql
Purpose: Homepage banners, promotional images
Fields: banner_id, title, image_url, link_url, module, position, is_active, start_date, end_date
Status: ❌ MISSING
```

**`promotional_content`**
```sql
Purpose: Promotional campaigns, featured vendors
Fields: promo_id, vendor_type, vendor_id, promo_type, start_date, end_date, cost
Status: ❌ MISSING
```

**`faqs`**
```sql
Purpose: Frequently asked questions
Fields: faq_id, module, question, answer, display_order
Status: ❌ MISSING
```

---

### 1.12 SPECIFIC MODULE FEATURES

#### Food Module Missing:

**`delivery_partner_zones`**
```sql
Purpose: Which zones each delivery partner covers
Fields: assignment_id, partner_id, zone_id, is_active
Status: ❌ MISSING
```

**`restaurant_timings`**
```sql
Purpose: Day-wise opening/closing times (different for weekends)
Fields: timing_id, restaurant_id, day_of_week, opening_time, closing_time
Status: ⚠️ PARTIAL - restaurants table has opening_time, closing_time but not day-wise
```

#### Cab Module Missing:

**`vehicle_types_pricing`**
```sql
Purpose: Base pricing for different vehicle types (bike, auto, car, xl)
Fields: type_id, vehicle_type, base_fare, per_km_rate, per_minute_rate, zone_id
Status: ❌ MISSING
Importance: HIGH - Needed for fare calculation
```

**`surge_pricing_history`**
```sql
Purpose: Track surge pricing events for analytics
Fields: surge_id, zone_id, multiplier, start_time, end_time, reason
Status: ❌ MISSING
```

#### Medicine Module Missing:

**`medicine_price_comparison`**
```sql
Purpose: Track medicine prices across pharmacies
Fields: comparison_id, medicine_name, pharmacy_id, price, updated_at
Status: ❌ MISSING
Mentioned in: "Best Price Comparison - compare prices across multiple stores"
```

**`medicine_alternatives`**
```sql
Purpose: Generic alternatives for branded medicines
Fields: alternative_id, branded_medicine_id, generic_medicine_id, price_difference
Status: ❌ MISSING
```

#### Hotel Module Missing:

**`hotel_amenities_master`**
```sql
Purpose: Master list of amenities (prevents typos in arrays)
Fields: amenity_id, amenity_name, icon, category
Status: ❌ MISSING
```

**`room_availability_calendar`**
```sql
Purpose: Track room availability by date
Fields: availability_id, room_id, date, available_count, price
Status: ❌ MISSING - Currently relying on bookings to calculate availability
```

**`external_platform_listings`**
```sql
Purpose: Track hotel listings on other platforms (MakeMyTrip, Booking.com)
Fields: listing_id, hotel_id, platform_name, external_id, sync_status
Status: ❌ MISSING
Mentioned in: "Multi-Channel Sync"
```

---

## SECTION 2: ARCHITECTURAL CONCERNS

### 2.1 MONOLITH vs MICROSERVICES

**Current Design**: Single database (Monolith)

**Consideration**: Should we design for microservices from day 1?

**Options:**

#### Option A: Single Database (Current)
```
Pros:
✅ Simpler to start
✅ Easy cross-module queries
✅ Single source of truth
✅ ACID transactions across modules

Cons:
❌ Harder to scale independently
❌ Single point of failure
❌ Tight coupling
```

#### Option B: Schema-per-Module
```sql
-- Separate schemas in one PostgreSQL database
CREATE SCHEMA core;      -- users, payments, wallet
CREATE SCHEMA food;      -- restaurants, food_orders
CREATE SCHEMA cab;       -- drivers, cab_bookings
CREATE SCHEMA healthcare; -- doctors, labs, pharmacies
```

```
Pros:
✅ Logical separation
✅ Easier migration to microservices later
✅ Can set different permissions
✅ Still single DB (easier for now)

Cons:
❌ More complex queries (schema prefix needed)
❌ Sequelize needs configuration
```

#### Option C: Database-per-Module (True Microservices)
```
food_db: restaurants, food_orders
cab_db: drivers, cab_bookings
user_db: users, payments, wallet (shared)
```

```
Pros:
✅ True microservices
✅ Independent scaling
✅ Technology flexibility

Cons:
❌ Complex to start
❌ Distributed transactions hard
❌ Cross-service queries need API calls
❌ Data duplication
```

**Recommendation**: Start with **Option B (Schema-per-Module)** for future flexibility

---

### 2.2 NORMALIZATION vs DENORMALIZATION

#### Current Denormalization (Good):
✅ `average_rating` in vendor tables
✅ `total_ratings` in vendor tables
✅ `wallet_balance` in users/vendors
✅ Order items as JSONB (historical accuracy)

#### Additional Denormalization Needed:

**Vendor Performance Metrics** (Daily aggregation)
```sql
CREATE TABLE vendor_daily_metrics (
  metric_id UUID PRIMARY KEY,
  vendor_type VARCHAR(50),
  vendor_id UUID,
  date DATE,

  -- Metrics
  total_orders INT,
  completed_orders INT,
  cancelled_orders INT,
  total_revenue DECIMAL(10,2),
  avg_order_value DECIMAL(10,2),
  avg_rating DECIMAL(2,1),

  -- Performance
  avg_preparation_time INT,
  order_acceptance_rate DECIMAL(5,2),
  cancellation_rate DECIMAL(5,2),

  UNIQUE(vendor_type, vendor_id, date)
);
```

**Why?** Admin dashboard needs this daily - calculating on-the-fly is slow

---

### 2.3 POLYMORPHIC vs SEPARATE TABLES

#### Current Approach: Separate tables for each vendor type
- `restaurant_kyc`, `driver_kyc`, `doctor_kyc`, etc.

#### Alternative: Unified polymorphic tables
```sql
CREATE TABLE vendor_kyc (
  kyc_id UUID PRIMARY KEY,
  vendor_type VARCHAR(50),
  vendor_id UUID,
  document_type VARCHAR(50),
  ...
);
```

**Decision**: Keep separate tables
**Reason**: Different document types needed, different verification flows

---

## SECTION 3: DESIGN PATTERN IMPROVEMENTS

### 3.1 POLYMORPHIC ASSOCIATIONS

**Implement polymorphic pattern for:**

1. **Favorites**
```sql
CREATE TABLE favorites (
  favorite_id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(user_id),
  favoritable_type VARCHAR(50), -- 'restaurant', 'doctor', 'hotel'
  favoritable_id UUID,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

2. **Reviews** (Unified)
```sql
CREATE TABLE reviews (
  review_id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(user_id),

  reviewable_type VARCHAR(50), -- 'restaurant', 'doctor', 'hotel', 'driver'
  reviewable_id UUID,

  rating INT CHECK (rating BETWEEN 1 AND 5),
  review_text TEXT,
  review_images VARCHAR(500)[],

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

Currently we have separate: `restaurant_ratings`, no unified review system

---

### 3.2 EVENT SOURCING FOR CRITICAL OPERATIONS

Consider event sourcing for:
- Wallet transactions (already have audit trail ✅)
- Order status changes (already have history tables ✅)
- Location tracking for rides/deliveries

---

### 3.3 SOFT DELETE PATTERN

Currently implemented for:
✅ users, restaurants, drivers, doctors, etc.

**Ensure all entity tables have**:
- `deleted_at TIMESTAMP`
- Queries always filter `WHERE deleted_at IS NULL`

---

## SECTION 4: SCALABILITY OPTIMIZATIONS

### 4.1 INDEXING STRATEGY

#### Spatial Indexes (For location queries)
```sql
CREATE INDEX idx_restaurants_location_gist
ON restaurants USING gist(ll_to_earth(latitude, longitude));
```

**Note**: Current design has regular B-tree index on (lat, lng)
**Improvement**: Use PostGIS or cube extension for better spatial queries

### 4.2 PARTITIONING STRATEGY

**High-volume tables to partition**:

```sql
-- Partition food_orders by month
CREATE TABLE food_orders (
  order_id UUID,
  created_at TIMESTAMP,
  ...
) PARTITION BY RANGE (created_at);

CREATE TABLE food_orders_2024_12 PARTITION OF food_orders
FOR VALUES FROM ('2024-12-01') TO ('2025-01-01');
```

**Tables to consider partitioning**:
- food_orders
- cab_bookings
- payments
- wallet_transactions
- notifications

---

### 4.3 MATERIALIZED VIEWS

For expensive queries (analytics):

```sql
CREATE MATERIALIZED VIEW vendor_performance_summary AS
SELECT
  restaurant_id,
  COUNT(*) as total_orders,
  AVG(total_amount) as avg_order_value,
  AVG(user_rating_restaurant) as avg_rating
FROM food_orders
WHERE status = 'delivered'
  AND created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY restaurant_id;

-- Refresh daily
REFRESH MATERIALIZED VIEW vendor_performance_summary;
```

---

## SECTION 5: MISSING RELATIONSHIPS

### 5.1 Cross-Module Relationships

**Prescription to Medicine Order**
- `prescriptions` table exists
- `medicine_orders` references `prescription_id` ✅

**Doctor Appointment to Lab Test**
- Doctor recommends tests
- Should `prescriptions` table track recommended tests? ✅ (has recommended_tests field)

**Lab Report to Doctor Follow-up**
- User gets lab report with abnormal values
- System should suggest doctor appointment
- Need: Link between `lab_bookings` and `doctor_appointments`

**Missing**: `health_journey` table to track user's complete health timeline

---

### 5.2 Cascade Delete Considerations

**Current Foreign Keys**: Most have `ON DELETE CASCADE` or `ON DELETE SET NULL`

**Review needed**:
- Deleting user → Should delete all orders? (SET NULL is better for analytics)
- Deleting restaurant → Should delete all menu items? (CASCADE is fine)
- Deleting doctor → Should delete prescriptions? (NO - keep for lifetime)

**Action**: Review all CASCADE relationships

---

## SECTION 6: DATA INTEGRITY CONCERNS

### 6.1 Constraint Violations to Handle

**Missing CHECK Constraints**:

```sql
-- Ratings must be 1-5
ALTER TABLE food_orders
ADD CONSTRAINT check_rating_range
CHECK (user_rating_restaurant BETWEEN 1 AND 5);

-- Discounts can't exceed 100%
ALTER TABLE food_items
ADD CONSTRAINT check_discount_valid
CHECK (discount_percentage >= 0 AND discount_percentage <= 100);

-- Phone numbers must be valid format
ALTER TABLE users
ADD CONSTRAINT check_phone_format
CHECK (phone ~ '^\+?[1-9]\d{1,14}$');
```

---

### 6.2 Unique Constraints Missing

**Should be unique but aren't**:
- `medicine_orders.prescription_url` - Same prescription shouldn't be used twice
- `food_orders.delivery_otp` - OTPs should be unique per day
- `cab_bookings.ride_otp` - Same

---

## SECTION 7: PERFORMANCE BOTTLENECKS

### 7.1 N+1 Query Problems

**Potential issues**:
```javascript
// Bad: N+1 queries
const restaurants = await Restaurant.findAll();
for (let restaurant of restaurants) {
  const items = await FoodItem.findAll({ where: { restaurant_id } });
}

// Good: Eager loading
const restaurants = await Restaurant.findAll({
  include: [{ model: FoodItem }]
});
```

**Solution**: Use eager loading, define associations properly

---

### 7.2 Slow Query Predictions

**Queries that will be slow**:

1. **Nearby vendor search with filters**
```sql
-- Haversine distance + filter by cuisine + rating + open status
-- Solution: Pre-calculate popular searches, use Redis cache
```

2. **User's complete order history across all modules**
```sql
-- Needs UNION of food_orders, cab_bookings, doctor_appointments, etc.
-- Solution: Create unified order_history view or denormalized table
```

3. **Vendor earnings calculation**
```sql
-- Sum all earnings from multiple bookings
-- Solution: Already have separate earnings tables ✅
```

---

## SECTION 8: SEQUELIZE-SPECIFIC CONSIDERATIONS

### 8.1 Sequelize Limitations to Handle

**1. JSONB Queries**
```javascript
// Sequelize JSONB querying is awkward
where: sequelize.literal("customization_options @> '{\"spice_level\": \"hot\"}'")
```

**2. Array Fields**
```javascript
// PostgreSQL arrays not well supported in Sequelize
cuisine_types: {
  type: DataTypes.ARRAY(DataTypes.STRING)
}
// Queries are difficult
```

**3. Enums**
```javascript
// Sequelize uses its own enum, not PostgreSQL enum
// Need to decide: Sequelize enum or raw PostgreSQL enum?
```

**4. UUID Default**
```javascript
// Sequelize UUID generation
{
  type: DataTypes.UUID,
  defaultValue: DataTypes.UUIDV4
}
// vs PostgreSQL native: defaultValue: Sequelize.literal('uuid_generate_v4()')
```

---

## SECTION 9: RECOMMENDATIONS SUMMARY

### Priority 1 (Critical - Must Add):
1. ✅ `user_devices` - For push notifications
2. ✅ `favorites` - User experience
3. ✅ `saved_payment_methods` - Checkout speed
4. ✅ `user_subscriptions` - Revenue model
5. ✅ `vehicle_types_pricing` - Cab fare calculation
6. ✅ `app_settings` - Operational flexibility
7. ✅ `localities/cities` - Better UX than lat/lng
8. ✅ `api_integrations` - Travel module needs this
9. ✅ `vendor_daily_metrics` - Dashboard performance
10. ✅ `security_events` - Fraud prevention

### Priority 2 (Important - Should Add):
1. ✅ `scratch_cards` - Gamification
2. ✅ `medicine_reminders` - Core feature
3. ✅ `health_reminders` - Core feature
4. ✅ `ai_recommendations` - Track AI usage
5. ✅ `price_history` - Hotel price predictor
6. ✅ `notification_queue` - Better notifications
7. ✅ `banners` - Marketing
8. ✅ `commission_tiers` - Business logic
9. ✅ `search_history` - Recommendations

### Priority 3 (Nice to Have):
1. ⚪ `fuel_coupons` - Can use generic coupons
2. ⚪ `faqs` - Can be in CMS
3. ⚪ `notification_templates` - Can hardcode initially
4. ⚪ Multi-language tables - Can add later

---

## SECTION 10: NEXT STEPS

1. **Re-read original documents** and compare line-by-line
2. **Create gap analysis** - what's in docs but not in design
3. **Revise database schema** with all missing tables
4. **Document business logic** that tables should enforce
5. **Create migration plan** - which tables to create first

---

## APPENDIX: QUESTIONS TO CLARIFY

1. **Multi-tenancy**: Will there be multiple admin organizations (white-label)?
2. **Internationalization**: Support multiple languages from day 1?
3. **Data Retention**: How long to keep deleted records?
4. **GDPR Compliance**: Right to be forgotten - how to handle?
5. **Microservices**: Plan to split eventually or stay monolith?
6. **Payment Gateway**: Which one to start with? Razorpay, Paytm, or both?
7. **Travel APIs**: Which specific APIs to integrate?
8. **AI/ML**: Build in-house or use third-party (OpenAI, etc.)?

---

**Status**: ANALYSIS COMPLETE - Ready for document comparison
**Next**: Re-read documents and create gap analysis
