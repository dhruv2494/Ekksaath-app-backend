# Database Quick Reference Guide

Quick lookup for all database tables in the Ekksaath Super App.

## Core/Common Tables (18)

| Table | Primary Key | Purpose |
|-------|-------------|---------|
| `users` | user_id | Main customer/user accounts |
| `user_addresses` | address_id | User delivery addresses |
| `user_family_members` | member_id | Family members for healthcare |
| `otp_verifications` | otp_id | OTP storage and verification |
| `admin_users` | admin_id | Admin panel users |
| `wallet_transactions` | transaction_id | Wallet transaction history |
| `loyalty_transactions` | loyalty_transaction_id | Loyalty points history |
| `payments` | payment_id | Universal payment records |
| `notifications` | notification_id | Push/SMS/Email notifications |
| `support_tickets` | ticket_id | Customer support tickets |
| `support_ticket_messages` | message_id | Ticket conversation |
| `coupons` | coupon_id | Discount coupons/offers |
| `coupon_usage` | usage_id | Coupon usage tracking |
| `service_zones` | zone_id | Geofencing zones |

---

## Food Module (11 Tables)

| Table | Primary Key | Purpose |
|-------|-------------|---------|
| `restaurants` | restaurant_id | Restaurant/vendor details |
| `restaurant_kyc` | kyc_id | Restaurant KYC documents |
| `food_categories` | category_id | Food categories |
| `food_items` | item_id | Menu items |
| `food_orders` | order_id | Food orders |
| `food_order_status_history` | history_id | Order status audit trail |
| `delivery_partners` | partner_id | Delivery personnel |
| `delivery_partner_kyc` | kyc_id | Delivery partner KYC |
| `delivery_partner_earnings` | earning_id | Delivery earnings |
| `delivery_partner_payouts` | payout_id | Payout requests |
| `restaurant_ratings` | rating_id | Restaurant & delivery ratings |

**Key Relationships:**
- `food_orders` → `users`, `restaurants`, `delivery_partners`
- `food_items` → `restaurants`, `food_categories`

---

## Cab Module (9 Tables)

| Table | Primary Key | Purpose |
|-------|-------------|---------|
| `drivers` | driver_id | Cab drivers |
| `driver_kyc` | kyc_id | Driver KYC documents |
| `cab_bookings` | booking_id | Ride bookings |
| `cab_booking_status_history` | history_id | Ride status audit trail |
| `ride_subscriptions` | subscription_id | Weekly ride subscriptions |
| `driver_earnings` | earning_id | Driver earnings |
| `driver_payouts` | payout_id | Driver payout requests |
| `sos_alerts` | alert_id | Emergency SOS alerts |

**Key Relationships:**
- `cab_bookings` → `users`, `drivers`
- `sos_alerts` → `cab_bookings`

---

## Doctor Booking Module (8 Tables)

| Table | Primary Key | Purpose |
|-------|-------------|---------|
| `doctor_specializations` | specialization_id | Medical specializations |
| `doctors` | doctor_id | Doctor profiles |
| `doctor_kyc` | kyc_id | Doctor KYC/license verification |
| `doctor_availability` | availability_id | Doctor schedules/holidays |
| `doctor_appointments` | appointment_id | Appointment bookings |
| `prescriptions` | prescription_id | E-prescriptions |
| `doctor_earnings` | earning_id | Doctor earnings |
| `doctor_payouts` | payout_id | Doctor payout requests |

**Key Relationships:**
- `doctors` → `doctor_specializations`
- `doctor_appointments` → `users`, `doctors`, `user_family_members`
- `prescriptions` → `doctor_appointments`, `doctors`, `users`

---

## Lab Test Module (9 Tables)

| Table | Primary Key | Purpose |
|-------|-------------|---------|
| `lab_test_categories` | category_id | Test categories |
| `labs` | lab_id | Diagnostic labs |
| `lab_kyc` | kyc_id | Lab certifications (NABL/ISO) |
| `lab_tests` | test_id | Individual tests |
| `lab_test_packages` | package_id | Test packages/bundles |
| `lab_bookings` | booking_id | Lab test bookings |
| `lab_technicians` | technician_id | Sample collection staff |
| `lab_earnings` | earning_id | Lab earnings |
| `lab_payouts` | payout_id | Lab payout requests |

**Key Relationships:**
- `lab_tests` → `labs`, `lab_test_categories`
- `lab_bookings` → `users`, `labs`, `lab_technicians`, `user_family_members`

---

## Medicine Delivery Module (8 Tables)

| Table | Primary Key | Purpose |
|-------|-------------|---------|
| `pharmacies` | pharmacy_id | Pharmacy/medical shops |
| `pharmacy_kyc` | kyc_id | Pharmacy license verification |
| `medicines` | medicine_id | Medicine inventory |
| `medicine_orders` | order_id | Medicine orders |
| `medicine_order_status_history` | history_id | Order status audit trail |
| `medicine_subscriptions` | subscription_id | Auto-refill subscriptions |
| `pharmacy_earnings` | earning_id | Pharmacy earnings |
| `pharmacy_payouts` | payout_id | Pharmacy payout requests |

**Key Relationships:**
- `medicines` → `pharmacies`
- `medicine_orders` → `users`, `pharmacies`, `delivery_partners`, `prescriptions`

---

## Travel Module (1 Table)

| Table | Primary Key | Purpose |
|-------|-------------|---------|
| `travel_bookings` | booking_id | Bus/Train/Flight bookings |

**Key Relationships:**
- `travel_bookings` → `users`

**Note:** API-based integration, booking details stored as JSONB

---

## Hotel Booking Module (7 Tables)

| Table | Primary Key | Purpose |
|-------|-------------|---------|
| `hotels` | hotel_id | Hotels/guest houses/homestays |
| `hotel_kyc` | kyc_id | Hotel license verification |
| `hotel_rooms` | room_id | Room inventory |
| `hotel_bookings` | booking_id | Hotel reservations |
| `hotel_earnings` | earning_id | Hotel earnings |
| `hotel_payouts` | payout_id | Hotel payout requests |

**Key Relationships:**
- `hotel_rooms` → `hotels`
- `hotel_bookings` → `users`, `hotels`, `hotel_rooms`

---

## Home Services Module (7 Tables)

| Table | Primary Key | Purpose |
|-------|-------------|---------|
| `service_categories` | category_id | Service types (electrician, plumber, etc.) |
| `service_providers` | provider_id | Service providers (admin-appointed) |
| `service_provider_kyc` | kyc_id | Provider KYC + Police verification |
| `service_bookings` | booking_id | Service bookings |
| `service_provider_earnings` | earning_id | Provider earnings |
| `service_provider_payouts` | payout_id | Provider payout requests |

**Key Relationships:**
- `service_providers` → `service_categories`
- `service_bookings` → `users`, `service_categories`, `service_providers`

---

## Chat/Messaging System (2 Tables)

| Table | Primary Key | Purpose |
|-------|-------------|---------|
| `chat_rooms` | room_id | Chat room between participants |
| `chat_messages` | message_id | Chat messages |

**Key Relationships:**
- `chat_messages` → `chat_rooms`

**Note:** Polymorphic design supports chat between any two participant types

---

## Common Field Patterns

### All User/Vendor Tables Have:
- `created_at` - Timestamp when record created
- `updated_at` - Timestamp when record last updated
- `is_active` - Boolean for active/inactive status

### All Order/Booking Tables Have:
- `user_id` - Foreign key to users table
- `status` - Current status (enum)
- `total_amount` - Final payable amount
- `payment_status` - Payment completion status
- `created_at` - Order/booking timestamp
- `cancelled_at` - Cancellation timestamp (if applicable)

### All Vendor Tables Have:
- `verification_status` - KYC verification status
- `wallet_balance` - Current wallet balance
- `commission_percentage` - Platform commission rate
- `average_rating` - Average rating from users
- `total_ratings` - Number of ratings received
- `bank_name`, `account_number`, `ifsc_code` - Bank details for payouts

### All KYC Tables Have:
- `document_type` - Type of document
- `document_url` - S3/Cloudinary URL
- `is_verified` - Verification status
- `verified_by` - Admin who verified
- `verified_at` - Verification timestamp
- `rejection_reason` - Reason if rejected

---

## Status Enums Quick Reference

### Food Module
```
food_order_status: placed → confirmed → preparing → ready_for_pickup
                   → out_for_delivery → delivered
```

### Cab Module
```
ride_status: searching_driver → driver_assigned → driver_arrived
             → trip_started → trip_completed
driver_status: online, offline, busy, on_trip
```

### Doctor Module
```
appointment_status: booked → confirmed → in_progress → completed
```

### Lab Module
```
lab_booking_status: booked → sample_collection_scheduled → sample_collected
                    → in_progress → report_ready → completed
```

### Medicine Module
```
medicine_order_status: pending_approval → approved → preparing → ready_for_pickup
                       → out_for_delivery → delivered
```

### Hotel Module
```
hotel_booking_status: pending → confirmed → checked_in → checked_out
```

### Home Services
```
service_booking_status: pending_approval → approved → provider_assigned
                        → in_progress → completed
```

---

## Payment Methods

```sql
payment_method: wallet, upi, card, net_banking, cod, wallet_gateway_combo
payment_status: pending, processing, completed, failed, refunded, partial_refund
```

---

## Critical Foreign Keys

### Users Related
- All orders/bookings → `users.user_id`
- `user_addresses.user_id` → `users.user_id`
- `user_family_members.user_id` → `users.user_id`

### Payments
- `payments.user_id` → `users.user_id`
- Polymorphic: `payments.reference_type` + `payments.reference_id`

### Vendor Earnings
- All `*_earnings` tables → respective vendor table + order/booking table
- All `*_payouts` tables → respective vendor table

---

## Indexes for Common Queries

### Location-based searches
- `idx_restaurants_location` on (latitude, longitude)
- `idx_drivers_location` on (current_latitude, current_longitude)
- `idx_pharmacies_location` on (latitude, longitude)

### User orders
- `idx_food_orders_user_id` on user_id
- `idx_cab_bookings_user_id` on user_id
- `idx_doctor_appointments_user_id` on user_id

### Status filtering
- `idx_food_orders_status` on status
- `idx_cab_bookings_status` on status
- `idx_drivers_status` on driver_status

### Date ranges
- `idx_food_orders_created_at` on created_at
- `idx_doctor_appointments_date` on appointment_date

---

## Quick SQL Examples

### Find nearby restaurants
```sql
SELECT *,
  (6371 * acos(cos(radians(?)) * cos(radians(latitude)) *
   cos(radians(longitude) - radians(?)) + sin(radians(?)) *
   sin(radians(latitude)))) AS distance
FROM restaurants
WHERE status = 'approved' AND is_active = true
HAVING distance < 5
ORDER BY distance;
```

### Get user's order history
```sql
SELECT fo.*, r.restaurant_name
FROM food_orders fo
JOIN restaurants r ON fo.restaurant_id = r.restaurant_id
WHERE fo.user_id = ?
ORDER BY fo.created_at DESC
LIMIT 20;
```

### Calculate vendor earnings
```sql
SELECT
  DATE(created_at) as date,
  SUM(net_earning) as total_earnings
FROM restaurant_earnings
WHERE restaurant_id = ?
  AND created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

---

## Table Count by Module

- **Core/Common**: 18 tables
- **Food**: 11 tables
- **Cab**: 9 tables
- **Doctor**: 8 tables
- **Lab**: 9 tables
- **Medicine**: 8 tables
- **Travel**: 1 table
- **Hotel**: 7 tables
- **Home Services**: 7 tables
- **Chat**: 2 tables

**Total: 80+ tables**

---

## Important Notes

1. **UUIDs everywhere**: All primary keys are UUIDs, not auto-increment integers
2. **Soft deletes**: Most vendor/entity tables have `deleted_at` for soft deletion
3. **JSONB usage**: Order items, customizations, API responses stored as JSONB
4. **Polymorphic relations**: `payments`, `chat_rooms` use type+id pattern
5. **Audit trails**: All orders have companion `*_status_history` tables
6. **Location tracking**: Lat/lng stored as DECIMAL(10,8) and DECIMAL(11,8)
7. **Amounts**: All monetary values as DECIMAL(10,2) in INR
8. **Timestamps**: All in UTC timezone

---

**Last Updated**: 2025-12-18
