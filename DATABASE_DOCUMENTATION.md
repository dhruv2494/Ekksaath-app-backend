# EKKSAATH DATABASE DOCUMENTATION

## Overview

This document provides comprehensive documentation for the Ekksaath Super App database schema. The database is designed using **PostgreSQL** with support for all 9 modules.

## Table of Contents

1. [Database Structure](#database-structure)
2. [Module Breakdown](#module-breakdown)
3. [Common Tables](#common-tables)
4. [Relationships & Foreign Keys](#relationships--foreign-keys)
5. [Indexing Strategy](#indexing-strategy)
6. [Data Types & Enums](#data-types--enums)
7. [Security Considerations](#security-considerations)
8. [Scalability Features](#scalability-features)

---

## Database Structure

### Total Tables: 100+

The schema is organized into 10 major sections:

1. **Core/Common Tables** (18 tables) - User management, authentication, payments, wallet, notifications
2. **Food Module** (11 tables) - Restaurants, food items, orders, delivery partners
3. **Cab Module** (9 tables) - Drivers, bookings, earnings, SOS
4. **Doctor Booking** (8 tables) - Doctors, appointments, prescriptions, earnings
5. **Lab Test** (9 tables) - Labs, tests, bookings, technicians, earnings
6. **Medicine Delivery** (8 tables) - Pharmacies, medicines, orders, earnings
7. **Travel Module** (1 table) - Unified travel bookings (API-based)
8. **Hotel Booking** (7 tables) - Hotels, rooms, bookings, earnings
9. **Home Services** (7 tables) - Service providers, categories, bookings, earnings
10. **Chat/Messaging** (2 tables) - Chat rooms and messages

---

## Module Breakdown

### 1. CORE/COMMON TABLES

#### `users` - Main customer table
- **Primary Key**: `user_id` (UUID)
- **Key Fields**: phone (unique), email, wallet_balance, loyalty_points, referral_code
- **Purpose**: Store all app users/customers
- **Features**: Soft delete support, referral system, wallet integration

#### `user_addresses`
- **Foreign Key**: `user_id` → users
- **Purpose**: Multiple addresses per user (home, work, other)
- **Features**: GPS coordinates, default address flag

#### `user_family_members`
- **Foreign Key**: `user_id` → users
- **Purpose**: Family profiles for doctor/lab bookings
- **Features**: Stores patient info (name, relation, DOB, gender, blood group)

#### `otp_verifications`
- **Purpose**: OTP storage for all verification needs
- **Use Cases**: Registration, login, order pickup/delivery, ride start, etc.
- **Features**: Expiry time, purpose tracking, verification status

#### `admin_users`
- **Purpose**: Admin panel users
- **Features**: Role-based access (super_admin, module_admin, support, finance)
- **Permissions**: JSONB field for granular module access control

#### `wallet_transactions`
- **Foreign Keys**: `user_id` → users, polymorphic vendor_id
- **Purpose**: Complete wallet transaction history
- **Features**: Balance before/after tracking, reference to orders/bookings

#### `loyalty_transactions`
- **Foreign Key**: `user_id` → users
- **Purpose**: Loyalty points earned/redeemed/expired
- **Features**: Points expiry, reference tracking

#### `payments`
- **Purpose**: Universal payment table for all modules
- **Features**:
  - Polymorphic reference (reference_type + reference_id)
  - Multiple payment methods (wallet, UPI, card, COD, hybrid)
  - Gateway integration support (Razorpay, Paytm, PhonePe)
  - Refund tracking

#### `notifications`
- **Purpose**: Push notifications, SMS, Email, WhatsApp
- **Features**: Deep linking support, FCM integration, read status

#### `support_tickets` & `support_ticket_messages`
- **Purpose**: Customer support system
- **Features**: Ticket categorization, priority, assignment, resolution tracking

#### `coupons` & `coupon_usage`
- **Purpose**: Discount coupons/offers
- **Features**:
  - Multiple discount types (percentage, fixed, cashback)
  - Module-specific applicability
  - Usage limits (per user, total)
  - Validity periods

#### `service_zones`
- **Purpose**: Geofencing and zone-based settings
- **Features**:
  - Polygon coordinates for zone boundaries
  - Module-specific settings (delivery radius, surge pricing)

---

### 2. FOOD MODULE

#### `restaurants`
- **Primary Key**: `restaurant_id`
- **Key Fields**: FSSAI license (unique), location (lat/lng), commission_percentage
- **Status Flow**: pending → approved → active/suspended
- **Features**:
  - KYC verification required
  - Delivery radius configuration
  - Commission-based revenue model
  - Real-time open/closed status

#### `restaurant_kyc`
- **Foreign Key**: `restaurant_id` → restaurants
- **Documents**: FSSAI, GST, PAN, bank details
- **Purpose**: Document verification tracking

#### `food_categories` & `food_items`
- **Purpose**: Menu management
- **Features**:
  - Customization options (JSONB)
  - Add-on options (JSONB)
  - Pricing with discounts
  - Availability management

#### `food_orders`
- **Foreign Keys**: user_id, restaurant_id, delivery_partner_id
- **Status Flow**: placed → confirmed → preparing → ready_for_pickup → out_for_delivery → delivered
- **Features**:
  - Items stored as JSONB (historical accuracy)
  - OTP verification (pickup + delivery)
  - Image proof of delivery
  - 1-minute cancellation window
  - Dual ratings (restaurant + delivery partner)

#### `food_order_status_history`
- **Purpose**: Audit trail for order status changes
- **Features**: Who changed, when, remarks

#### `delivery_partners`
- **Purpose**: Food & medicine delivery personnel
- **Features**:
  - Real-time location tracking
  - Commission vs Subscription model
  - Availability status (online/offline/busy)
  - KYC with vehicle documents

#### `delivery_partner_earnings` & `delivery_partner_payouts`
- **Purpose**: Earnings tracking and instant payout
- **Features**: Base + bonus + tip - penalty calculation

#### `restaurant_ratings`
- **Purpose**: Separate ratings for food quality and delivery

---

### 3. CAB MODULE

#### `drivers`
- **Primary Key**: `driver_id`
- **Key Fields**: Driving license (unique), vehicle number (unique)
- **Status**: online, offline, busy, on_trip
- **Features**:
  - Real-time location tracking
  - Commission vs Subscription model
  - Vehicle details (type, RC, insurance)
  - KYC verification mandatory

#### `driver_kyc`
- **Documents**: Aadhaar, PAN, driving license, vehicle RC, insurance

#### `cab_bookings`
- **Foreign Keys**: user_id, driver_id
- **Ride Types**: intercity, outstation, rental
- **Status Flow**: searching_driver → driver_assigned → driver_arrived → trip_started → trip_completed
- **Features**:
  - AI + logic fare calculation
  - Surge pricing support
  - OTP verification before ride start
  - 3-minute cancellation window with penalty
  - Live route tracking (polyline)
  - SOS integration
  - Dual ratings (driver rates user, user rates driver)

#### `cab_booking_status_history`
- **Purpose**: Complete journey tracking with GPS coordinates

#### `ride_subscriptions`
- **Purpose**: Weekly subscription for same route
- **Features**: Days of week selection, fixed pickup time

#### `driver_earnings` & `driver_payouts`
- **Purpose**: Commission tracking and instant withdrawal

#### `sos_alerts`
- **Purpose**: Emergency alerts during rides
- **Features**: Live recording URL, GPS location, resolution tracking

---

### 4. DOCTOR BOOKING MODULE

#### `doctor_specializations`
- **Purpose**: Categorize doctors by specialty

#### `doctors`
- **Primary Key**: `doctor_id`
- **Key Fields**: Medical license (unique), specialization, digital signature
- **Consultation Types**: online, offline, home_visit
- **Features**:
  - Separate fees for each consultation type
  - Working hours and slot configuration
  - Calendar management
  - Commission-based model
  - KYC with medical license verification

#### `doctor_kyc`
- **Documents**: Medical license, degree certificates, Aadhaar, digital signature

#### `doctor_availability`
- **Purpose**: Manage holidays and custom schedules
- **Features**: Date-wise availability override

#### `doctor_appointments`
- **Foreign Keys**: user_id, doctor_id, patient_id (family member)
- **Status Flow**: booked → confirmed → in_progress → completed
- **Features**:
  - AI symptom-based doctor recommendation
  - Video call integration
  - Rescheduling support (linked appointments)
  - Prescription integration

#### `prescriptions`
- **Purpose**: E-prescription storage (lifetime)
- **Features**:
  - Structured medicines data (JSONB)
  - Digital signature
  - Recommended tests
  - Follow-up tracking
  - PDF generation

#### `doctor_earnings` & `doctor_payouts`

---

### 5. LAB TEST MODULE

#### `lab_test_categories`
- **Purpose**: Categorize tests (blood, urine, imaging, etc.)

#### `labs`
- **Primary Key**: `lab_id`
- **Certifications**: NABL, ISO (mandatory)
- **Features**:
  - Home sample collection support
  - Collection fee configuration
  - Subscription model (free/premium listing)

#### `lab_kyc`
- **Documents**: NABL certificate, ISO certificate, license

#### `lab_tests` & `lab_test_packages`
- **Purpose**: Individual tests and bundled packages
- **Features**: Sample type, fasting requirement, report delivery time

#### `lab_bookings`
- **Foreign Keys**: user_id, lab_id, technician_id, patient_id
- **Collection Types**: home_collection, visit_lab
- **Status Flow**: booked → sample_collection_scheduled → sample_collected → in_progress → report_ready → completed
- **Features**:
  - Time slot selection
  - Prescription upload (optional)
  - Barcode tracking
  - OTP verification for sample collection
  - Digital report with signature

#### `lab_technicians`
- **Purpose**: Sample collection personnel
- **Features**: Real-time location tracking

#### `lab_earnings` & `lab_payouts`

---

### 6. MEDICINE DELIVERY MODULE (MediKart)

#### `pharmacies`
- **Primary Key**: `pharmacy_id`
- **Key Fields**: Drug license (unique), location
- **Features**:
  - 24×7 availability flag
  - Emergency delivery support
  - Commission-based model

#### `pharmacy_kyc`
- **Documents**: Drug license, GST, PAN

#### `medicines`
- **Foreign Key**: `pharmacy_id` → pharmacies
- **Features**:
  - Prescription requirement flag
  - Stock management
  - Barcode support
  - MRP vs Selling price

#### `medicine_orders`
- **Foreign Keys**: user_id, pharmacy_id, delivery_partner_id, prescription_id
- **Status Flow**: pending_approval → approved → preparing → ready_for_pickup → out_for_delivery → delivered
- **Features**:
  - **Prescription MANDATORY**
  - AI medicine extraction from prescription image
  - Pharmacy approval workflow
  - Unavailable medicines tracking
  - OTP verification (pickup + delivery)
  - Price comparison support

#### `medicine_order_status_history`

#### `medicine_subscriptions`
- **Purpose**: Auto-refill for chronic medications
- **Features**: Frequency-based automatic ordering

#### `pharmacy_earnings` & `pharmacy_payouts`

---

### 7. TRAVEL MODULE

#### `travel_bookings`
- **Purpose**: Unified table for Bus, Train, Flight bookings
- **Integration**: API-based (IRCTC, bus operators, flight aggregators)
- **Features**:
  - Polymorphic design (handles all 3 travel types)
  - Booking details stored as JSONB (API response)
  - Aadhaar authentication for train/flight
  - PNR tracking for trains
  - Ticket PDF generation
  - Cancellation with refund tracking

---

### 8. HOTEL BOOKING MODULE

#### `hotels`
- **Primary Key**: `hotel_id`
- **Hotel Types**: hotel, guest_house, homestay, resort
- **Features**:
  - Multiple images support
  - Amenities array
  - Check-in/out time configuration
  - Commission vs Subscription model
  - Quality verification required

#### `hotel_kyc`

#### `hotel_rooms`
- **Foreign Key**: `hotel_id` → hotels
- **Features**:
  - Room type categorization
  - Occupancy limits
  - Amenities per room
  - Weekend pricing
  - Stock management (total_rooms)

#### `hotel_bookings`
- **Foreign Keys**: user_id, hotel_id, room_id
- **Status Flow**: pending → confirmed → checked_in → checked_out
- **Features**:
  - ID proof upload (mandatory)
  - Multi-night bookings
  - Advance payment support
  - QR code + OTP check-in verification
  - Special requests
  - Cancellation with charges

#### `hotel_earnings` & `hotel_payouts`

---

### 9. HOME SERVICES MODULE

#### `service_categories`
- **Examples**: Electrician, Plumber, Cleaner, Cook, Maid, AC Repair, Painting, Pest Control, Packers & Movers

#### `service_providers`
- **Primary Key**: `provider_id`
- **CRITICAL**: All providers are admin-appointed (not self-registration)
- **MANDATORY**: Police verification
- **Features**:
  - KYC + Police verification
  - Service area configuration
  - Hourly rate
  - Real-time location tracking
  - Commission-based

#### `service_provider_kyc`
- **Documents**: Aadhaar, **Police verification** (mandatory), bank details

#### `service_bookings`
- **Foreign Keys**: user_id, category_id, provider_id
- **Status Flow**: pending_approval → approved → provider_assigned → in_progress → completed
- **Special Case - Packers & Movers**:
  - Pickup + drop location
  - Admin approval required for pricing
- **Features**:
  - AI dynamic pricing (weather, location, peak hour)
  - Preferred date/time slot
  - Photo proof of completion
  - SOS for both user and provider

#### `service_provider_earnings` & `service_provider_payouts`

---

### 10. CHAT/MESSAGING SYSTEM

#### `chat_rooms`
- **Purpose**: Create chat rooms between any two participants
- **Polymorphic Design**:
  - participant1_type + participant1_id
  - participant2_type + participant2_id
- **Use Cases**:
  - User ↔ Restaurant
  - User ↔ Driver
  - User ↔ Doctor
  - User ↔ Support

#### `chat_messages`
- **Foreign Key**: `room_id` → chat_rooms
- **Message Types**: text, image, location
- **Features**: Attachments support (JSONB), read receipts

---

## Relationships & Foreign Keys

### Polymorphic Relationships

Several tables use polymorphic references to link to different entity types:

1. **payments.reference_type + reference_id**
   - Can reference: food_order, cab_booking, doctor_appointment, lab_booking, medicine_order, travel_booking, hotel_booking, service_booking

2. **wallet_transactions.vendor_id**
   - Can reference: restaurant_id, driver_id, doctor_id, lab_id, pharmacy_id, hotel_id, provider_id

3. **chat_rooms.participant1/2_type + participant1/2_id**
   - Can reference any user type

### One-to-Many Relationships

- `users` → `user_addresses` (1:N)
- `users` → `user_family_members` (1:N)
- `restaurants` → `food_items` (1:N)
- `hotels` → `hotel_rooms` (1:N)
- `labs` → `lab_tests` (1:N)
- `pharmacies` → `medicines` (1:N)

### Many-to-Many Relationships

- `food_orders` ↔ `food_items` (via JSONB items array)
- `lab_bookings` ↔ `lab_tests` (via JSONB tests array)
- `medicine_orders` ↔ `medicines` (via JSONB medicines array)

---

## Indexing Strategy

### Location-Based Indexes
```sql
-- For nearby searches
CREATE INDEX idx_restaurants_location ON restaurants(latitude, longitude);
CREATE INDEX idx_drivers_location ON drivers(current_latitude, current_longitude);
CREATE INDEX idx_pharmacies_location ON pharmacies(latitude, longitude);
CREATE INDEX idx_hotels_location ON hotels(latitude, longitude);
```

### Status Indexes
```sql
-- For filtering by status
CREATE INDEX idx_food_orders_status ON food_orders(status);
CREATE INDEX idx_cab_bookings_status ON cab_bookings(status);
CREATE INDEX idx_drivers_status ON drivers(driver_status);
```

### Composite Indexes
```sql
-- For availability queries
CREATE INDEX idx_delivery_partners_availability
ON delivery_partners(is_online, is_available, is_busy);
```

### Time-Based Indexes
```sql
-- For date range queries
CREATE INDEX idx_food_orders_created_at ON food_orders(created_at);
CREATE INDEX idx_doctor_appointments_date ON doctor_appointments(appointment_date);
CREATE INDEX idx_hotel_bookings_dates ON hotel_bookings(check_in_date, check_out_date);
```

---

## Data Types & Enums

### Custom Enums

```sql
-- User and status enums
user_type: customer, admin, support
vendor_status: pending, approved, rejected, suspended, inactive
payment_method: wallet, upi, card, net_banking, cod, wallet_gateway_combo
payment_status: pending, processing, completed, failed, refunded, partial_refund

-- Module-specific enums
food_order_status: placed, confirmed, preparing, ready_for_pickup, out_for_delivery, delivered, cancelled, refunded
driver_status: online, offline, busy, on_trip
ride_type: intercity, outstation, rental
ride_status: searching_driver, driver_assigned, driver_arrived, trip_started, trip_completed, cancelled, refunded
appointment_status: booked, confirmed, rescheduled, in_progress, completed, cancelled, no_show
lab_booking_status: booked, sample_collection_scheduled, sample_collected, in_progress, report_ready, completed, cancelled
medicine_order_status: pending_approval, approved, preparing, ready_for_pickup, out_for_delivery, delivered, cancelled, refunded
hotel_booking_status: pending, confirmed, checked_in, checked_out, cancelled, no_show
service_booking_status: pending_approval, approved, provider_assigned, in_progress, completed, cancelled
```

### JSONB Fields

Used for flexible, schema-less data:

- **Customization data**: `food_items.customization_options`, `food_items.addon_options`
- **Order items**: `food_orders.items`, `medicine_orders.medicines`, `lab_bookings.tests`
- **Addresses**: `food_orders.delivery_address`, `medicine_orders.delivery_address`
- **Permissions**: `admin_users.permissions`
- **Attachments**: `support_ticket_messages.attachments`, `chat_messages.attachments`
- **API responses**: `travel_bookings.booking_details`
- **Pricing factors**: `service_bookings.pricing_factors`

### Array Fields

Used for multiple values:

- `coupons.applicable_modules` - VARCHAR(50)[]
- `restaurants.cuisine_types` - VARCHAR(50)[]
- `hotels.amenities` - VARCHAR(50)[]
- `hotels.images` - VARCHAR(500)[]
- `service_providers.service_areas` - VARCHAR(100)[]

---

## Security Considerations

### 1. Password Security
- **Never store plain passwords**: All password fields are `password_hash`
- Use bcrypt/argon2 for hashing (minimum 10 rounds)

### 2. Sensitive Data Encryption
- Consider encrypting at application level:
  - Aadhaar numbers
  - Account numbers
  - License numbers
  - Medical records

### 3. PII Protection
- Personal Identifiable Information (PII):
  - Phone numbers
  - Email addresses
  - Addresses
  - ID proof documents
- Implement GDPR-compliant data retention policies

### 4. Document URLs
- Use signed URLs for document access
- Implement expiry on document URLs
- Store in secure S3 buckets with proper IAM policies

### 5. OTP Security
- Implement rate limiting (max 3 OTPs per 10 minutes)
- Short expiry time (5-10 minutes)
- Invalidate after use

### 6. API Security
- Use UUID instead of auto-increment IDs (prevents enumeration attacks)
- Implement row-level security (RLS) in PostgreSQL
- Use prepared statements (prevent SQL injection)

---

## Scalability Features

### 1. Soft Deletes
Tables with `deleted_at` field support soft deletes:
- `users`
- `restaurants`
- `food_items`
- `drivers`
- `doctors`
- `labs`
- `pharmacies`
- `hotels`
- `service_providers`

Benefits: Data recovery, historical analytics, referential integrity

### 2. Partitioning Strategy (Future)

For high-volume tables, consider partitioning:

```sql
-- Partition orders by month
CREATE TABLE food_orders_2024_01 PARTITION OF food_orders
FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

-- Partition payments by month
CREATE TABLE payments_2024_01 PARTITION OF payments
FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');
```

### 3. Read Replicas
- Use PostgreSQL read replicas for:
  - Analytics queries
  - Vendor dashboards
  - Admin panel reports

### 4. Caching Strategy

Cache these frequently accessed data in Redis:

```javascript
// Restaurant details (TTL: 1 hour)
redis.setex(`restaurant:${restaurant_id}`, 3600, JSON.stringify(restaurant_data));

// Driver location (TTL: 30 seconds)
redis.setex(`driver:location:${driver_id}`, 30, JSON.stringify({lat, lng}));

// Active coupons (TTL: 15 minutes)
redis.setex(`coupons:active`, 900, JSON.stringify(active_coupons));
```

### 5. Database Connection Pooling

Use connection pooling for Node.js:

```javascript
const { Pool } = require('pg');
const pool = new Pool({
  max: 20, // Maximum connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

---

## Common Query Patterns

### 1. Find Nearby Restaurants

```sql
SELECT *,
  (6371 * acos(cos(radians(?)) * cos(radians(latitude)) *
  cos(radians(longitude) - radians(?)) + sin(radians(?)) *
  sin(radians(latitude)))) AS distance
FROM restaurants
WHERE status = 'approved'
  AND is_active = true
  AND is_accepting_orders = true
HAVING distance < 5
ORDER BY distance
LIMIT 20;
```

### 2. Find Available Drivers Nearby

```sql
SELECT *,
  (6371 * acos(cos(radians(?)) * cos(radians(current_latitude)) *
  cos(radians(current_longitude) - radians(?)) + sin(radians(?)) *
  sin(radians(current_latitude)))) AS distance
FROM drivers
WHERE driver_status = 'online'
  AND is_active = true
  AND verification_status = 'approved'
HAVING distance < 3
ORDER BY distance, average_rating DESC
LIMIT 10;
```

### 3. Calculate Daily Earnings

```sql
SELECT
  DATE(created_at) as date,
  COUNT(*) as total_orders,
  SUM(total_amount) as gross_revenue,
  SUM(commission_amount) as platform_commission
FROM food_orders
WHERE status = 'delivered'
  AND created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

### 4. Get User's Order History

```sql
SELECT
  fo.order_id,
  fo.order_number,
  fo.created_at,
  fo.total_amount,
  fo.status,
  r.restaurant_name,
  r.logo
FROM food_orders fo
JOIN restaurants r ON fo.restaurant_id = r.restaurant_id
WHERE fo.user_id = ?
ORDER BY fo.created_at DESC
LIMIT 50;
```

---

## Migration Strategy

### Phase 1: Core Tables
1. Users and authentication
2. Payments and wallet
3. Notifications
4. Admin users

### Phase 2: First Module (Food)
1. Restaurants and KYC
2. Food items
3. Delivery partners
4. Orders

### Phase 3: Subsequent Modules
- Add one module at a time
- Test thoroughly before next module

### Phase 4: Optimization
- Add missing indexes based on query patterns
- Implement partitioning for large tables
- Set up read replicas

---

## Backup & Recovery

### Daily Backups
```bash
pg_dump -U postgres ekksaath > backup_$(date +%Y%m%d).sql
```

### Point-in-Time Recovery
Enable WAL archiving in PostgreSQL for PITR capability

### Replication
Set up streaming replication for high availability

---

## Monitoring Queries

### Check Table Sizes
```sql
SELECT
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Slow Queries
```sql
SELECT query, calls, total_time, mean_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

### Index Usage
```sql
SELECT schemaname, tablename, indexname, idx_scan
FROM pg_stat_user_indexes
ORDER BY idx_scan;
```

---

## Next Steps

1. **Run the schema**: Execute `database_schema.sql` on your PostgreSQL instance
2. **Seed data**: Create seed scripts for:
   - Admin users
   - Service categories
   - Doctor specializations
   - Lab test categories
   - Service zones
3. **Test queries**: Validate all common query patterns
4. **Set up migrations**: Use tools like Knex.js, Sequelize, or TypeORM for migrations
5. **API development**: Start building REST APIs for each module

---

## Notes

- All timestamps are in UTC
- All monetary values are in INR (Decimal 10,2)
- UUIDs are used for all primary keys (better for distributed systems)
- JSONB is used for flexible schema requirements
- Indexes are strategically placed for common query patterns
- Soft deletes preserve referential integrity
- Polymorphic relationships provide flexibility
- Enums ensure data consistency

---

**Last Updated**: 2025-12-18
**Database Version**: PostgreSQL 14+
**Extensions Required**: uuid-ossp, postgis (optional for advanced geo queries)
