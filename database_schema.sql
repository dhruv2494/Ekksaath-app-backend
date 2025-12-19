-- ============================================================================
-- EKKSAATH - SUPER APP DATABASE SCHEMA
-- ============================================================================
-- Database: PostgreSQL
-- Description: Complete schema for all modules (Food, Cab, Doctor, Lab,
--              Medicine, Travel, Hotel, Home Services, Insurance)
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable PostGIS for location data (if needed)
CREATE EXTENSION IF NOT EXISTS postgis;

-- ============================================================================
-- SECTION 1: CORE/COMMON TABLES
-- ============================================================================

-- User Types Enum
CREATE TYPE user_type AS ENUM ('customer', 'admin', 'support');

-- Users Table (Main customer table)
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone VARCHAR(15) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE,
    password_hash VARCHAR(255),
    full_name VARCHAR(255) NOT NULL,
    profile_image VARCHAR(500),
    user_type user_type DEFAULT 'customer',

    -- Wallet & Loyalty
    wallet_balance DECIMAL(10, 2) DEFAULT 0.00,
    loyalty_points INTEGER DEFAULT 0,
    referral_code VARCHAR(20) UNIQUE,
    referred_by UUID REFERENCES users(user_id),

    -- Status
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    is_blocked BOOLEAN DEFAULT false,

    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,

    -- Soft delete
    deleted_at TIMESTAMP
);

-- User Addresses Table
CREATE TABLE user_addresses (
    address_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,

    address_type VARCHAR(20) DEFAULT 'other', -- home, work, other
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    landmark VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    country VARCHAR(100) DEFAULT 'India',

    -- Location coordinates
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),

    is_default BOOLEAN DEFAULT false,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Family Members (for Doctor & Lab modules)
CREATE TABLE user_family_members (
    member_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,

    full_name VARCHAR(255) NOT NULL,
    relation VARCHAR(50), -- self, spouse, father, mother, son, daughter, other
    date_of_birth DATE,
    gender VARCHAR(20), -- male, female, other
    blood_group VARCHAR(5),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- OTP Verification Table
CREATE TABLE otp_verifications (
    otp_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone VARCHAR(15) NOT NULL,
    otp_code VARCHAR(6) NOT NULL,
    purpose VARCHAR(50) NOT NULL, -- registration, login, transaction, order_pickup, order_delivery, etc.

    is_verified BOOLEAN DEFAULT false,
    expires_at TIMESTAMP NOT NULL,
    verified_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin Users Table
CREATE TABLE admin_users (
    admin_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,

    role VARCHAR(50) NOT NULL, -- super_admin, module_admin, support, finance, etc.
    permissions JSONB, -- {food: true, cab: true, doctor: false, ...}

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Wallet Transactions Table
CREATE TABLE wallet_transactions (
    transaction_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id) ON DELETE SET NULL,
    vendor_id UUID, -- Can reference different vendor tables based on vendor_type

    transaction_type VARCHAR(50) NOT NULL, -- credit, debit, refund, cashback, reward
    amount DECIMAL(10, 2) NOT NULL,

    description TEXT,
    reference_type VARCHAR(50), -- order, booking, withdrawal, topup
    reference_id UUID, -- Reference to order/booking

    balance_before DECIMAL(10, 2) NOT NULL,
    balance_after DECIMAL(10, 2) NOT NULL,

    status VARCHAR(20) DEFAULT 'completed', -- pending, completed, failed

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Loyalty Points Transactions Table
CREATE TABLE loyalty_transactions (
    loyalty_transaction_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,

    transaction_type VARCHAR(50) NOT NULL, -- earned, redeemed, expired
    points INTEGER NOT NULL,

    description TEXT,
    reference_type VARCHAR(50), -- order, booking, referral
    reference_id UUID,

    points_before INTEGER NOT NULL,
    points_after INTEGER NOT NULL,

    expires_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payment Methods Enum
CREATE TYPE payment_method AS ENUM ('wallet', 'upi', 'card', 'net_banking', 'cod', 'wallet_gateway_combo');

-- Payment Status Enum
CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'refunded', 'partial_refund');

-- Payments Table (Universal payment table for all modules)
CREATE TABLE payments (
    payment_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    user_id UUID REFERENCES users(user_id) ON DELETE SET NULL,

    -- Reference to order/booking (polymorphic)
    reference_type VARCHAR(50) NOT NULL, -- food_order, cab_booking, doctor_booking, etc.
    reference_id UUID NOT NULL,

    amount DECIMAL(10, 2) NOT NULL,
    payment_method payment_method NOT NULL,
    payment_status payment_status DEFAULT 'pending',

    -- Payment Gateway Details
    gateway_name VARCHAR(50), -- razorpay, paytm, phonepe
    gateway_transaction_id VARCHAR(255),
    gateway_response JSONB,

    -- Wallet deduction (if wallet used)
    wallet_amount_used DECIMAL(10, 2) DEFAULT 0.00,

    -- Refund details
    refund_amount DECIMAL(10, 2) DEFAULT 0.00,
    refund_reason TEXT,
    refunded_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications Table
CREATE TABLE notifications (
    notification_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    vendor_id UUID, -- Polymorphic reference

    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    notification_type VARCHAR(50), -- order, payment, promotion, alert

    -- Deep linking
    action_type VARCHAR(50), -- open_order, open_booking, open_offer, etc.
    action_data JSONB,

    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP,

    -- FCM details
    fcm_token VARCHAR(500),
    sent_via VARCHAR(50), -- push, sms, email, whatsapp

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Support Tickets Table
CREATE TABLE support_tickets (
    ticket_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    user_id UUID REFERENCES users(user_id) ON DELETE SET NULL,

    subject VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50), -- order_issue, payment, technical, refund, other

    reference_type VARCHAR(50), -- food_order, cab_booking, etc.
    reference_id UUID,

    priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, urgent
    status VARCHAR(20) DEFAULT 'open', -- open, in_progress, resolved, closed

    assigned_to UUID REFERENCES admin_users(admin_id),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP
);

-- Support Ticket Messages Table
CREATE TABLE support_ticket_messages (
    message_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id UUID NOT NULL REFERENCES support_tickets(ticket_id) ON DELETE CASCADE,

    sender_type VARCHAR(20) NOT NULL, -- user, admin
    sender_id UUID NOT NULL,

    message TEXT NOT NULL,
    attachments JSONB, -- [{url: '', type: 'image'}]

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Offers/Coupons Table
CREATE TABLE coupons (
    coupon_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    coupon_code VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,

    discount_type VARCHAR(20) NOT NULL, -- percentage, fixed, cashback
    discount_value DECIMAL(10, 2) NOT NULL,
    max_discount DECIMAL(10, 2),
    min_order_value DECIMAL(10, 2),

    -- Applicability
    applicable_modules VARCHAR(50)[], -- {food, cab, doctor, lab, medicine, travel, hotel, home_service}
    applicable_users UUID[], -- Specific users (can be null for all)

    usage_limit_per_user INTEGER DEFAULT 1,
    total_usage_limit INTEGER,
    times_used INTEGER DEFAULT 0,

    valid_from TIMESTAMP NOT NULL,
    valid_to TIMESTAMP NOT NULL,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Coupon Usage Table
CREATE TABLE coupon_usage (
    usage_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    coupon_id UUID NOT NULL REFERENCES coupons(coupon_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,

    reference_type VARCHAR(50) NOT NULL,
    reference_id UUID NOT NULL,

    discount_amount DECIMAL(10, 2) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Zones/Service Areas Table
CREATE TABLE service_zones (
    zone_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    zone_name VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,

    -- Geofencing (polygon coordinates)
    zone_coordinates JSONB NOT NULL, -- [{lat, lng}, {lat, lng}, ...]

    -- Module-specific settings
    food_delivery_radius_km DECIMAL(5, 2),
    food_delivery_time_per_km INTEGER, -- in minutes

    cab_surge_multiplier DECIMAL(3, 2) DEFAULT 1.0,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 2: FOOD MODULE
-- ============================================================================

-- Restaurant/Vendor Status Enum
CREATE TYPE vendor_status AS ENUM ('pending', 'approved', 'rejected', 'suspended', 'inactive');

-- Restaurants Table
CREATE TABLE restaurants (
    restaurant_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Owner details
    owner_name VARCHAR(255) NOT NULL,
    owner_phone VARCHAR(15) NOT NULL,
    owner_email VARCHAR(255),

    -- Restaurant details
    restaurant_name VARCHAR(255) NOT NULL,
    description TEXT,
    logo VARCHAR(500),
    banner_image VARCHAR(500),

    -- Address
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    landmark VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,

    -- Business details
    fssai_license VARCHAR(100) UNIQUE NOT NULL,
    gst_number VARCHAR(20),

    -- Restaurant settings
    cuisine_types VARCHAR(50)[], -- {indian, chinese, italian, ...}
    opening_time TIME,
    closing_time TIME,
    is_open BOOLEAN DEFAULT true,
    is_accepting_orders BOOLEAN DEFAULT true,

    -- Delivery settings
    delivery_radius_km DECIMAL(5, 2) DEFAULT 5.0,
    avg_delivery_time_minutes INTEGER DEFAULT 30,
    min_order_value DECIMAL(10, 2) DEFAULT 0.00,
    delivery_fee DECIMAL(10, 2) DEFAULT 0.00,

    -- Ratings
    average_rating DECIMAL(2, 1) DEFAULT 0.0,
    total_ratings INTEGER DEFAULT 0,

    -- Financial
    commission_percentage DECIMAL(5, 2) DEFAULT 10.00,
    wallet_balance DECIMAL(10, 2) DEFAULT 0.00,

    -- Status
    status vendor_status DEFAULT 'pending',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Restaurant KYC Documents Table
CREATE TABLE restaurant_kyc (
    kyc_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(restaurant_id) ON DELETE CASCADE,

    document_type VARCHAR(50) NOT NULL, -- fssai, gst, pan, bank_details, etc.
    document_number VARCHAR(100),
    document_url VARCHAR(500) NOT NULL,

    is_verified BOOLEAN DEFAULT false,
    verified_by UUID REFERENCES admin_users(admin_id),
    verified_at TIMESTAMP,
    rejection_reason TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Food Categories Table
CREATE TABLE food_categories (
    category_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    category_name VARCHAR(100) NOT NULL,
    icon VARCHAR(500),
    display_order INTEGER DEFAULT 0,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Food Items Table
CREATE TABLE food_items (
    item_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(restaurant_id) ON DELETE CASCADE,
    category_id UUID REFERENCES food_categories(category_id) ON DELETE SET NULL,

    item_name VARCHAR(255) NOT NULL,
    description TEXT,
    image VARCHAR(500),

    -- Pricing
    price DECIMAL(10, 2) NOT NULL,
    discount_percentage DECIMAL(5, 2) DEFAULT 0.00,
    final_price DECIMAL(10, 2) NOT NULL,

    -- Item properties
    is_veg BOOLEAN DEFAULT true,
    is_available BOOLEAN DEFAULT true,
    preparation_time_minutes INTEGER DEFAULT 15,

    -- Customization options
    customization_options JSONB, -- [{name: 'Spice Level', options: ['Mild', 'Medium', 'Hot']}]
    addon_options JSONB, -- [{name: 'Extra Cheese', price: 20}]

    -- Ratings
    average_rating DECIMAL(2, 1) DEFAULT 0.0,
    total_ratings INTEGER DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Food Order Status Enum
CREATE TYPE food_order_status AS ENUM (
    'placed', 'confirmed', 'preparing', 'ready_for_pickup',
    'out_for_delivery', 'delivered', 'cancelled', 'refunded'
);

-- Food Orders Table
CREATE TABLE food_orders (
    order_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number VARCHAR(50) UNIQUE NOT NULL,

    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE SET NULL,
    restaurant_id UUID NOT NULL REFERENCES restaurants(restaurant_id) ON DELETE SET NULL,
    delivery_partner_id UUID REFERENCES delivery_partners(partner_id) ON DELETE SET NULL,

    -- Delivery address
    delivery_address JSONB NOT NULL, -- Full address object
    delivery_latitude DECIMAL(10, 8),
    delivery_longitude DECIMAL(11, 8),

    -- Order items (stored as JSON for historical accuracy)
    items JSONB NOT NULL, -- [{item_id, name, price, quantity, customizations, addons}]

    -- Pricing
    subtotal DECIMAL(10, 2) NOT NULL,
    delivery_fee DECIMAL(10, 2) DEFAULT 0.00,
    platform_fee DECIMAL(10, 2) DEFAULT 0.00,
    gst_amount DECIMAL(10, 2) DEFAULT 0.00,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,

    -- Coupon
    coupon_id UUID REFERENCES coupons(coupon_id),
    coupon_code VARCHAR(50),

    -- Order status
    status food_order_status DEFAULT 'placed',

    -- Cancellation
    cancelled_by VARCHAR(20), -- user, restaurant, admin
    cancellation_reason TEXT,
    cancelled_at TIMESTAMP,

    -- Delivery tracking
    estimated_delivery_time TIMESTAMP,
    delivered_at TIMESTAMP,

    -- OTP verification
    pickup_otp VARCHAR(6),
    delivery_otp VARCHAR(6),
    is_pickup_verified BOOLEAN DEFAULT false,
    is_delivery_verified BOOLEAN DEFAULT false,
    delivery_image VARCHAR(500), -- Proof of delivery

    -- Special instructions
    cooking_instructions TEXT,
    delivery_instructions TEXT,

    -- Ratings
    user_rating_restaurant INTEGER, -- 1-5
    user_rating_delivery INTEGER, -- 1-5
    user_review TEXT,
    rated_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Food Order Status History Table
CREATE TABLE food_order_status_history (
    history_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES food_orders(order_id) ON DELETE CASCADE,

    status food_order_status NOT NULL,
    remarks TEXT,

    changed_by VARCHAR(50), -- system, user, restaurant, delivery_partner, admin
    changed_by_id UUID,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Delivery Partners Table (For Food & Medicine)
CREATE TABLE delivery_partners (
    partner_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL,
    email VARCHAR(255),
    password_hash VARCHAR(255) NOT NULL,
    profile_image VARCHAR(500),

    -- Vehicle details
    vehicle_type VARCHAR(50), -- bike, bicycle, scooter
    vehicle_number VARCHAR(20),
    vehicle_rc_document VARCHAR(500),

    -- License
    driving_license_number VARCHAR(50),
    driving_license_document VARCHAR(500),

    -- Bank details
    bank_name VARCHAR(100),
    account_number VARCHAR(50),
    ifsc_code VARCHAR(20),

    -- Location
    current_latitude DECIMAL(10, 8),
    current_longitude DECIMAL(11, 8),
    last_location_update TIMESTAMP,

    -- Availability
    is_online BOOLEAN DEFAULT false,
    is_available BOOLEAN DEFAULT true,
    is_busy BOOLEAN DEFAULT false,

    -- Subscription plan
    subscription_plan VARCHAR(50), -- commission_based, monthly, weekly
    subscription_amount DECIMAL(10, 2),
    subscription_valid_till TIMESTAMP,

    -- Financial
    commission_percentage DECIMAL(5, 2) DEFAULT 15.00,
    wallet_balance DECIMAL(10, 2) DEFAULT 0.00,

    -- Ratings
    average_rating DECIMAL(2, 1) DEFAULT 0.0,
    total_ratings INTEGER DEFAULT 0,
    total_deliveries INTEGER DEFAULT 0,

    -- Status
    status vendor_status DEFAULT 'pending',
    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Delivery Partner KYC Table
CREATE TABLE delivery_partner_kyc (
    kyc_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES delivery_partners(partner_id) ON DELETE CASCADE,

    document_type VARCHAR(50) NOT NULL, -- aadhaar, pan, driving_license, vehicle_rc, bank_details, photo
    document_number VARCHAR(100),
    document_url VARCHAR(500) NOT NULL,

    is_verified BOOLEAN DEFAULT false,
    verified_by UUID REFERENCES admin_users(admin_id),
    verified_at TIMESTAMP,
    rejection_reason TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Delivery Partner Earnings Table
CREATE TABLE delivery_partner_earnings (
    earning_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES delivery_partners(partner_id) ON DELETE CASCADE,

    reference_type VARCHAR(50) NOT NULL, -- food_order, medicine_order
    reference_id UUID NOT NULL,

    base_amount DECIMAL(10, 2) NOT NULL,
    bonus_amount DECIMAL(10, 2) DEFAULT 0.00,
    tip_amount DECIMAL(10, 2) DEFAULT 0.00,
    penalty_amount DECIMAL(10, 2) DEFAULT 0.00,
    total_earning DECIMAL(10, 2) NOT NULL,

    commission_amount DECIMAL(10, 2) DEFAULT 0.00, -- If commission-based

    payout_status VARCHAR(20) DEFAULT 'pending', -- pending, paid
    paid_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Delivery Partner Payout Requests Table
CREATE TABLE delivery_partner_payouts (
    payout_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES delivery_partners(partner_id) ON DELETE CASCADE,

    amount DECIMAL(10, 2) NOT NULL,
    payout_method VARCHAR(50) DEFAULT 'bank_transfer', -- bank_transfer, upi

    status VARCHAR(20) DEFAULT 'pending', -- pending, processing, completed, failed

    bank_reference_number VARCHAR(100),
    processed_by UUID REFERENCES admin_users(admin_id),
    processed_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Restaurant Ratings Table
CREATE TABLE restaurant_ratings (
    rating_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    order_id UUID NOT NULL REFERENCES food_orders(order_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    restaurant_id UUID NOT NULL REFERENCES restaurants(restaurant_id) ON DELETE CASCADE,

    food_rating INTEGER NOT NULL, -- 1-5
    delivery_rating INTEGER NOT NULL, -- 1-5
    overall_rating INTEGER NOT NULL, -- 1-5

    review_text TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 3: CAB MODULE
-- ============================================================================

-- Driver Status Enum
CREATE TYPE driver_status AS ENUM ('online', 'offline', 'busy', 'on_trip');

-- Drivers Table
CREATE TABLE drivers (
    driver_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL,
    email VARCHAR(255),
    password_hash VARCHAR(255) NOT NULL,
    profile_image VARCHAR(500),
    date_of_birth DATE,

    -- License details
    driving_license_number VARCHAR(50) UNIQUE NOT NULL,
    driving_license_expiry DATE NOT NULL,
    driving_license_document VARCHAR(500),

    -- Vehicle details
    vehicle_type VARCHAR(50) NOT NULL, -- bike, auto, car, xl
    vehicle_make VARCHAR(100),
    vehicle_model VARCHAR(100),
    vehicle_number VARCHAR(20) UNIQUE NOT NULL,
    vehicle_color VARCHAR(50),
    vehicle_year INTEGER,
    vehicle_rc_document VARCHAR(500),
    vehicle_insurance_document VARCHAR(500),
    vehicle_insurance_expiry DATE,

    -- Bank details
    bank_name VARCHAR(100),
    account_number VARCHAR(50),
    ifsc_code VARCHAR(20),

    -- Location
    current_latitude DECIMAL(10, 8),
    current_longitude DECIMAL(11, 8),
    last_location_update TIMESTAMP,

    -- Availability
    driver_status driver_status DEFAULT 'offline',

    -- Subscription plan
    subscription_plan VARCHAR(50), -- commission_based, weekly, monthly
    subscription_amount DECIMAL(10, 2),
    subscription_valid_till TIMESTAMP,

    -- Financial
    commission_percentage DECIMAL(5, 2) DEFAULT 20.00,
    wallet_balance DECIMAL(10, 2) DEFAULT 0.00,

    -- Ratings
    average_rating DECIMAL(2, 1) DEFAULT 0.0,
    total_ratings INTEGER DEFAULT 0,
    total_rides INTEGER DEFAULT 0,

    -- Status
    verification_status vendor_status DEFAULT 'pending',
    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Driver KYC Table
CREATE TABLE driver_kyc (
    kyc_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(driver_id) ON DELETE CASCADE,

    document_type VARCHAR(50) NOT NULL, -- aadhaar, pan, driving_license, vehicle_rc, insurance, bank_details, photo
    document_number VARCHAR(100),
    document_url VARCHAR(500) NOT NULL,

    is_verified BOOLEAN DEFAULT false,
    verified_by UUID REFERENCES admin_users(admin_id),
    verified_at TIMESTAMP,
    rejection_reason TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ride Types Enum
CREATE TYPE ride_type AS ENUM ('intercity', 'outstation', 'rental');

-- Ride Status Enum
CREATE TYPE ride_status AS ENUM (
    'searching_driver', 'driver_assigned', 'driver_arrived',
    'trip_started', 'trip_completed', 'cancelled', 'refunded'
);

-- Cab Bookings Table
CREATE TABLE cab_bookings (
    booking_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_number VARCHAR(50) UNIQUE NOT NULL,

    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE SET NULL,
    driver_id UUID REFERENCES drivers(driver_id) ON DELETE SET NULL,

    -- Ride details
    ride_type ride_type NOT NULL,
    vehicle_type VARCHAR(50) NOT NULL, -- bike, auto, car, xl

    -- Pickup details
    pickup_address TEXT NOT NULL,
    pickup_latitude DECIMAL(10, 8) NOT NULL,
    pickup_longitude DECIMAL(11, 8) NOT NULL,

    -- Drop details
    drop_address TEXT NOT NULL,
    drop_latitude DECIMAL(10, 8) NOT NULL,
    drop_longitude DECIMAL(11, 8) NOT NULL,

    -- Fare calculation
    estimated_distance_km DECIMAL(10, 2),
    actual_distance_km DECIMAL(10, 2),
    estimated_duration_minutes INTEGER,
    actual_duration_minutes INTEGER,

    base_fare DECIMAL(10, 2) NOT NULL,
    distance_fare DECIMAL(10, 2) DEFAULT 0.00,
    time_fare DECIMAL(10, 2) DEFAULT 0.00,
    surge_multiplier DECIMAL(3, 2) DEFAULT 1.0,
    surge_amount DECIMAL(10, 2) DEFAULT 0.00,
    platform_fee DECIMAL(10, 2) DEFAULT 0.00,
    gst_amount DECIMAL(10, 2) DEFAULT 0.00,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    toll_charges DECIMAL(10, 2) DEFAULT 0.00,
    waiting_charges DECIMAL(10, 2) DEFAULT 0.00,
    total_fare DECIMAL(10, 2) NOT NULL,

    -- Coupon
    coupon_id UUID REFERENCES coupons(coupon_id),
    coupon_code VARCHAR(50),

    -- Ride status
    status ride_status DEFAULT 'searching_driver',

    -- OTP verification
    ride_otp VARCHAR(6),
    is_otp_verified BOOLEAN DEFAULT false,

    -- Subscription booking
    is_subscription_ride BOOLEAN DEFAULT false,
    subscription_id UUID,

    -- Timing
    scheduled_time TIMESTAMP,
    driver_assigned_at TIMESTAMP,
    driver_arrived_at TIMESTAMP,
    trip_started_at TIMESTAMP,
    trip_completed_at TIMESTAMP,

    -- Cancellation
    cancelled_by VARCHAR(20), -- user, driver, admin
    cancellation_reason TEXT,
    cancellation_fee DECIMAL(10, 2) DEFAULT 0.00,
    cancelled_at TIMESTAMP,

    -- SOS
    sos_triggered BOOLEAN DEFAULT false,
    sos_triggered_at TIMESTAMP,
    sos_triggered_by VARCHAR(20), -- user, driver

    -- Live tracking
    route_polyline TEXT, -- Encoded polyline
    live_location_updates JSONB, -- [{lat, lng, timestamp}]

    -- Ratings
    user_rating_driver INTEGER, -- 1-5
    driver_rating_user INTEGER, -- 1-5
    user_review TEXT,
    driver_review TEXT,
    rated_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Cab Booking Status History Table
CREATE TABLE cab_booking_status_history (
    history_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES cab_bookings(booking_id) ON DELETE CASCADE,

    status ride_status NOT NULL,
    remarks TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),

    changed_by VARCHAR(50), -- system, user, driver, admin
    changed_by_id UUID,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Weekly Ride Subscriptions Table
CREATE TABLE ride_subscriptions (
    subscription_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,

    pickup_address TEXT NOT NULL,
    pickup_latitude DECIMAL(10, 8) NOT NULL,
    pickup_longitude DECIMAL(11, 8) NOT NULL,

    drop_address TEXT NOT NULL,
    drop_latitude DECIMAL(10, 8) NOT NULL,
    drop_longitude DECIMAL(11, 8) NOT NULL,

    vehicle_type VARCHAR(50) NOT NULL,

    days_of_week INTEGER[], -- [1,2,3,4,5] for Mon-Fri
    pickup_time TIME NOT NULL,

    subscription_fee DECIMAL(10, 2) NOT NULL,
    valid_from DATE NOT NULL,
    valid_to DATE NOT NULL,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Driver Earnings Table
CREATE TABLE driver_earnings (
    earning_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(driver_id) ON DELETE CASCADE,
    booking_id UUID NOT NULL REFERENCES cab_bookings(booking_id) ON DELETE CASCADE,

    total_fare DECIMAL(10, 2) NOT NULL,
    commission_amount DECIMAL(10, 2) DEFAULT 0.00,
    bonus_amount DECIMAL(10, 2) DEFAULT 0.00,
    penalty_amount DECIMAL(10, 2) DEFAULT 0.00,
    net_earning DECIMAL(10, 2) NOT NULL,

    payout_status VARCHAR(20) DEFAULT 'pending', -- pending, paid
    paid_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Driver Payout Requests Table
CREATE TABLE driver_payouts (
    payout_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(driver_id) ON DELETE CASCADE,

    amount DECIMAL(10, 2) NOT NULL,
    payout_method VARCHAR(50) DEFAULT 'bank_transfer',

    status VARCHAR(20) DEFAULT 'pending', -- pending, processing, completed, failed

    bank_reference_number VARCHAR(100),
    processed_by UUID REFERENCES admin_users(admin_id),
    processed_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SOS Alerts Table
CREATE TABLE sos_alerts (
    alert_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    booking_id UUID REFERENCES cab_bookings(booking_id) ON DELETE SET NULL,

    triggered_by VARCHAR(20) NOT NULL, -- user, driver
    triggered_by_id UUID NOT NULL,

    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,

    alert_type VARCHAR(50), -- emergency, safety, accident
    description TEXT,

    -- Live recording
    recording_url VARCHAR(500),

    status VARCHAR(20) DEFAULT 'active', -- active, resolved, false_alarm

    resolved_by UUID REFERENCES admin_users(admin_id),
    resolved_at TIMESTAMP,
    resolution_notes TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 4: DOCTOR BOOKING MODULE
-- ============================================================================

-- Doctor Specializations Table
CREATE TABLE doctor_specializations (
    specialization_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    specialization_name VARCHAR(255) NOT NULL UNIQUE,
    icon VARCHAR(500),
    description TEXT,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Doctors Table
CREATE TABLE doctors (
    doctor_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    profile_image VARCHAR(500),

    -- Professional details
    specialization_id UUID REFERENCES doctor_specializations(specialization_id),
    qualification VARCHAR(255) NOT NULL,
    experience_years INTEGER,
    medical_license_number VARCHAR(100) UNIQUE NOT NULL,
    medical_license_document VARCHAR(500),

    -- Digital signature for e-prescriptions
    digital_signature VARCHAR(500),

    -- Clinic details
    clinic_name VARCHAR(255),
    clinic_address TEXT,
    clinic_city VARCHAR(100),
    clinic_state VARCHAR(100),
    clinic_pincode VARCHAR(10),
    clinic_latitude DECIMAL(10, 8),
    clinic_longitude DECIMAL(11, 8),

    -- Consultation types
    consultation_types VARCHAR(50)[], -- {online, offline, home_visit}

    -- Fees
    online_consultation_fee DECIMAL(10, 2),
    offline_consultation_fee DECIMAL(10, 2),
    home_visit_fee DECIMAL(10, 2),

    -- Working hours
    working_days INTEGER[], -- [1,2,3,4,5] for Mon-Fri
    working_hours_start TIME,
    working_hours_end TIME,
    slot_duration_minutes INTEGER DEFAULT 15,

    -- Bank details
    bank_name VARCHAR(100),
    account_number VARCHAR(50),
    ifsc_code VARCHAR(20),

    -- Financial
    commission_percentage DECIMAL(5, 2) DEFAULT 10.00,
    wallet_balance DECIMAL(10, 2) DEFAULT 0.00,

    -- Ratings
    average_rating DECIMAL(2, 1) DEFAULT 0.0,
    total_ratings INTEGER DEFAULT 0,
    total_consultations INTEGER DEFAULT 0,

    -- Status
    verification_status vendor_status DEFAULT 'pending',
    is_active BOOLEAN DEFAULT true,
    is_accepting_appointments BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Doctor KYC Table
CREATE TABLE doctor_kyc (
    kyc_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    doctor_id UUID NOT NULL REFERENCES doctors(doctor_id) ON DELETE CASCADE,

    document_type VARCHAR(50) NOT NULL, -- medical_license, degree_certificate, aadhaar, pan, bank_details, digital_signature
    document_number VARCHAR(100),
    document_url VARCHAR(500) NOT NULL,

    is_verified BOOLEAN DEFAULT false,
    verified_by UUID REFERENCES admin_users(admin_id),
    verified_at TIMESTAMP,
    rejection_reason TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Doctor Availability/Holidays Table
CREATE TABLE doctor_availability (
    availability_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    doctor_id UUID NOT NULL REFERENCES doctors(doctor_id) ON DELETE CASCADE,

    date DATE NOT NULL,

    is_available BOOLEAN DEFAULT true,
    reason TEXT, -- holiday, conference, personal

    -- Custom time slots for specific dates
    custom_start_time TIME,
    custom_end_time TIME,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(doctor_id, date)
);

-- Appointment Status Enum
CREATE TYPE appointment_status AS ENUM (
    'booked', 'confirmed', 'rescheduled', 'in_progress',
    'completed', 'cancelled', 'no_show'
);

-- Doctor Appointments Table
CREATE TABLE doctor_appointments (
    appointment_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    appointment_number VARCHAR(50) UNIQUE NOT NULL,

    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE SET NULL,
    doctor_id UUID NOT NULL REFERENCES doctors(doctor_id) ON DELETE SET NULL,

    -- Patient details (can be family member)
    patient_id UUID REFERENCES user_family_members(member_id),
    patient_name VARCHAR(255) NOT NULL,
    patient_age INTEGER,
    patient_gender VARCHAR(20),

    -- Appointment details
    consultation_type VARCHAR(50) NOT NULL, -- online, offline, home_visit
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,

    -- Symptoms (AI recommendation based on this)
    symptoms TEXT,

    -- Fees
    consultation_fee DECIMAL(10, 2) NOT NULL,
    platform_fee DECIMAL(10, 2) DEFAULT 0.00,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,

    -- Coupon
    coupon_id UUID REFERENCES coupons(coupon_id),
    coupon_code VARCHAR(50),

    -- Status
    status appointment_status DEFAULT 'booked',

    -- Prescription
    prescription_id UUID,

    -- Video consultation
    video_call_link VARCHAR(500),
    call_started_at TIMESTAMP,
    call_ended_at TIMESTAMP,

    -- Rescheduling
    rescheduled_from UUID REFERENCES doctor_appointments(appointment_id),
    rescheduled_to UUID REFERENCES doctor_appointments(appointment_id),
    reschedule_reason TEXT,

    -- Cancellation
    cancelled_by VARCHAR(20), -- user, doctor, admin
    cancellation_reason TEXT,
    cancelled_at TIMESTAMP,

    -- Completion
    completed_at TIMESTAMP,

    -- Ratings
    user_rating INTEGER, -- 1-5
    user_review TEXT,
    rated_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- E-Prescriptions Table
CREATE TABLE prescriptions (
    prescription_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    appointment_id UUID REFERENCES doctor_appointments(appointment_id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES doctors(doctor_id) ON DELETE SET NULL,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    patient_id UUID REFERENCES user_family_members(member_id),

    -- Diagnosis
    diagnosis TEXT NOT NULL,

    -- Medicines (structured format)
    medicines JSONB NOT NULL, -- [{name, dosage, frequency, duration, instructions}]

    -- Tests recommended
    recommended_tests TEXT[],

    -- Follow-up
    follow_up_date DATE,
    follow_up_notes TEXT,

    -- Files
    prescription_pdf VARCHAR(500), -- Generated PDF
    doctor_signature_url VARCHAR(500),

    -- Validity
    valid_till DATE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Doctor Earnings Table
CREATE TABLE doctor_earnings (
    earning_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    doctor_id UUID NOT NULL REFERENCES doctors(doctor_id) ON DELETE CASCADE,
    appointment_id UUID NOT NULL REFERENCES doctor_appointments(appointment_id) ON DELETE CASCADE,

    consultation_fee DECIMAL(10, 2) NOT NULL,
    commission_amount DECIMAL(10, 2) DEFAULT 0.00,
    net_earning DECIMAL(10, 2) NOT NULL,

    payout_status VARCHAR(20) DEFAULT 'pending', -- pending, paid
    paid_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Doctor Payout Requests Table
CREATE TABLE doctor_payouts (
    payout_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    doctor_id UUID NOT NULL REFERENCES doctors(doctor_id) ON DELETE CASCADE,

    amount DECIMAL(10, 2) NOT NULL,
    payout_method VARCHAR(50) DEFAULT 'bank_transfer',

    status VARCHAR(20) DEFAULT 'pending',

    bank_reference_number VARCHAR(100),
    processed_by UUID REFERENCES admin_users(admin_id),
    processed_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 5: LAB TEST MODULE
-- ============================================================================

-- Lab Test Categories Table
CREATE TABLE lab_test_categories (
    category_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    category_name VARCHAR(255) NOT NULL,
    icon VARCHAR(500),
    description TEXT,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Labs Table
CREATE TABLE labs (
    lab_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Owner details
    owner_name VARCHAR(255) NOT NULL,
    owner_phone VARCHAR(15) NOT NULL,
    owner_email VARCHAR(255),

    -- Lab details
    lab_name VARCHAR(255) NOT NULL,
    description TEXT,
    logo VARCHAR(500),

    -- Address
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),

    -- Certifications
    nabl_certified BOOLEAN DEFAULT false,
    nabl_certificate_number VARCHAR(100),
    nabl_certificate_document VARCHAR(500),

    iso_certified BOOLEAN DEFAULT false,
    iso_certificate_number VARCHAR(100),
    iso_certificate_document VARCHAR(500),

    -- Business details
    license_number VARCHAR(100) UNIQUE NOT NULL,
    gst_number VARCHAR(20),

    -- Services
    home_sample_collection BOOLEAN DEFAULT true,
    home_collection_fee DECIMAL(10, 2) DEFAULT 50.00,

    -- Bank details
    bank_name VARCHAR(100),
    account_number VARCHAR(50),
    ifsc_code VARCHAR(20),

    -- Financial
    commission_percentage DECIMAL(5, 2) DEFAULT 10.00,
    subscription_plan VARCHAR(50), -- free, premium
    subscription_fee DECIMAL(10, 2),
    subscription_valid_till TIMESTAMP,
    wallet_balance DECIMAL(10, 2) DEFAULT 0.00,

    -- Ratings
    average_rating DECIMAL(2, 1) DEFAULT 0.0,
    total_ratings INTEGER DEFAULT 0,

    -- Status
    verification_status vendor_status DEFAULT 'pending',
    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Lab KYC Table
CREATE TABLE lab_kyc (
    kyc_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lab_id UUID NOT NULL REFERENCES labs(lab_id) ON DELETE CASCADE,

    document_type VARCHAR(50) NOT NULL, -- nabl_certificate, iso_certificate, license, gst, pan, bank_details
    document_number VARCHAR(100),
    document_url VARCHAR(500) NOT NULL,

    is_verified BOOLEAN DEFAULT false,
    verified_by UUID REFERENCES admin_users(admin_id),
    verified_at TIMESTAMP,
    rejection_reason TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Lab Tests Table
CREATE TABLE lab_tests (
    test_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lab_id UUID NOT NULL REFERENCES labs(lab_id) ON DELETE CASCADE,
    category_id UUID REFERENCES lab_test_categories(category_id),

    test_name VARCHAR(255) NOT NULL,
    test_code VARCHAR(50),
    description TEXT,

    -- Pricing
    price DECIMAL(10, 2) NOT NULL,
    discount_percentage DECIMAL(5, 2) DEFAULT 0.00,
    final_price DECIMAL(10, 2) NOT NULL,

    -- Sample details
    sample_type VARCHAR(100), -- blood, urine, stool, swab, etc.
    fasting_required BOOLEAN DEFAULT false,

    -- Report delivery time
    report_delivery_hours INTEGER DEFAULT 24,

    is_available BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Lab Test Packages Table
CREATE TABLE lab_test_packages (
    package_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lab_id UUID NOT NULL REFERENCES labs(lab_id) ON DELETE CASCADE,

    package_name VARCHAR(255) NOT NULL,
    description TEXT,

    -- Tests included
    test_ids UUID[], -- Array of test_id

    -- Pricing
    total_price DECIMAL(10, 2) NOT NULL,
    discount_percentage DECIMAL(5, 2) DEFAULT 0.00,
    package_price DECIMAL(10, 2) NOT NULL,

    is_available BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Lab Booking Status Enum
CREATE TYPE lab_booking_status AS ENUM (
    'booked', 'sample_collection_scheduled', 'sample_collected',
    'in_progress', 'report_ready', 'completed', 'cancelled'
);

-- Lab Bookings Table
CREATE TABLE lab_bookings (
    booking_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_number VARCHAR(50) UNIQUE NOT NULL,

    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE SET NULL,
    lab_id UUID NOT NULL REFERENCES labs(lab_id) ON DELETE SET NULL,
    technician_id UUID REFERENCES lab_technicians(technician_id),

    -- Patient details
    patient_id UUID REFERENCES user_family_members(member_id),
    patient_name VARCHAR(255) NOT NULL,
    patient_age INTEGER,
    patient_gender VARCHAR(20),

    -- Tests booked (stored as JSON)
    tests JSONB NOT NULL, -- [{test_id, test_name, price}]
    package_id UUID REFERENCES lab_test_packages(package_id),

    -- Collection type
    collection_type VARCHAR(50) NOT NULL, -- home_collection, visit_lab

    -- Collection address (for home collection)
    collection_address JSONB,
    collection_latitude DECIMAL(10, 8),
    collection_longitude DECIMAL(11, 8),

    -- Collection schedule
    collection_date DATE,
    collection_time_slot VARCHAR(50), -- 9AM-11AM, 11AM-1PM, etc.

    -- Prescription upload (optional)
    prescription_url VARCHAR(500),

    -- Pricing
    subtotal DECIMAL(10, 2) NOT NULL,
    home_collection_fee DECIMAL(10, 2) DEFAULT 0.00,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,

    -- Coupon
    coupon_id UUID REFERENCES coupons(coupon_id),
    coupon_code VARCHAR(50),

    -- Status
    status lab_booking_status DEFAULT 'booked',

    -- Sample collection
    sample_collected_at TIMESTAMP,
    collection_otp VARCHAR(6),
    is_collection_verified BOOLEAN DEFAULT false,

    -- Barcode for sample tracking
    sample_barcode VARCHAR(100) UNIQUE,

    -- Report
    report_url VARCHAR(500),
    report_uploaded_at TIMESTAMP,
    digital_signature_url VARCHAR(500),

    -- Cancellation
    cancelled_by VARCHAR(20),
    cancellation_reason TEXT,
    cancelled_at TIMESTAMP,

    -- Ratings
    user_rating INTEGER, -- 1-5
    user_review TEXT,
    rated_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Lab Technicians Table
CREATE TABLE lab_technicians (
    technician_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lab_id UUID NOT NULL REFERENCES labs(lab_id) ON DELETE CASCADE,

    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL,
    email VARCHAR(255),

    -- Location
    current_latitude DECIMAL(10, 8),
    current_longitude DECIMAL(11, 8),
    last_location_update TIMESTAMP,

    -- Status
    is_available BOOLEAN DEFAULT true,
    is_active BOOLEAN DEFAULT true,

    -- Earnings
    collections_completed INTEGER DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Lab Earnings Table
CREATE TABLE lab_earnings (
    earning_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lab_id UUID NOT NULL REFERENCES labs(lab_id) ON DELETE CASCADE,
    booking_id UUID NOT NULL REFERENCES lab_bookings(booking_id) ON DELETE CASCADE,

    total_amount DECIMAL(10, 2) NOT NULL,
    commission_amount DECIMAL(10, 2) DEFAULT 0.00,
    net_earning DECIMAL(10, 2) NOT NULL,

    payout_status VARCHAR(20) DEFAULT 'pending',
    paid_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Lab Payout Requests Table
CREATE TABLE lab_payouts (
    payout_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lab_id UUID NOT NULL REFERENCES labs(lab_id) ON DELETE CASCADE,

    amount DECIMAL(10, 2) NOT NULL,
    payout_method VARCHAR(50) DEFAULT 'bank_transfer',

    status VARCHAR(20) DEFAULT 'pending',

    bank_reference_number VARCHAR(100),
    processed_by UUID REFERENCES admin_users(admin_id),
    processed_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 6: MEDICINE DELIVERY MODULE (MediKart)
-- ============================================================================

-- Pharmacies Table
CREATE TABLE pharmacies (
    pharmacy_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Owner details
    owner_name VARCHAR(255) NOT NULL,
    owner_phone VARCHAR(15) NOT NULL,
    owner_email VARCHAR(255),

    -- Pharmacy details
    pharmacy_name VARCHAR(255) NOT NULL,
    description TEXT,
    logo VARCHAR(500),

    -- Address
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,

    -- License
    drug_license_number VARCHAR(100) UNIQUE NOT NULL,
    drug_license_document VARCHAR(500),
    gst_number VARCHAR(20),

    -- Operating hours
    opening_time TIME,
    closing_time TIME,
    is_24x7 BOOLEAN DEFAULT false,

    -- Emergency delivery
    emergency_delivery_available BOOLEAN DEFAULT false,

    -- Bank details
    bank_name VARCHAR(100),
    account_number VARCHAR(50),
    ifsc_code VARCHAR(20),

    -- Financial
    commission_percentage DECIMAL(5, 2) DEFAULT 10.00,
    wallet_balance DECIMAL(10, 2) DEFAULT 0.00,

    -- Ratings
    average_rating DECIMAL(2, 1) DEFAULT 0.0,
    total_ratings INTEGER DEFAULT 0,

    -- Status
    verification_status vendor_status DEFAULT 'pending',
    is_active BOOLEAN DEFAULT true,
    is_accepting_orders BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Pharmacy KYC Table
CREATE TABLE pharmacy_kyc (
    kyc_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(pharmacy_id) ON DELETE CASCADE,

    document_type VARCHAR(50) NOT NULL, -- drug_license, gst, pan, bank_details
    document_number VARCHAR(100),
    document_url VARCHAR(500) NOT NULL,

    is_verified BOOLEAN DEFAULT false,
    verified_by UUID REFERENCES admin_users(admin_id),
    verified_at TIMESTAMP,
    rejection_reason TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Medicine Inventory Table
CREATE TABLE medicines (
    medicine_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(pharmacy_id) ON DELETE CASCADE,

    medicine_name VARCHAR(255) NOT NULL,
    generic_name VARCHAR(255),
    manufacturer VARCHAR(255),

    -- Type
    medicine_type VARCHAR(50), -- tablet, capsule, syrup, injection, cream, etc.

    -- Strength/dosage
    strength VARCHAR(50), -- 500mg, 10ml, etc.

    -- Packaging
    pack_size VARCHAR(50), -- 10 tablets, 100ml, etc.

    -- Pricing
    mrp DECIMAL(10, 2) NOT NULL,
    selling_price DECIMAL(10, 2) NOT NULL,
    discount_percentage DECIMAL(5, 2) DEFAULT 0.00,

    -- Prescription requirement
    requires_prescription BOOLEAN DEFAULT true,

    -- Stock
    stock_quantity INTEGER DEFAULT 0,
    is_available BOOLEAN DEFAULT true,

    -- Barcode
    barcode VARCHAR(100),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Medicine Order Status Enum
CREATE TYPE medicine_order_status AS ENUM (
    'pending_approval', 'approved', 'preparing', 'ready_for_pickup',
    'out_for_delivery', 'delivered', 'cancelled', 'refunded'
);

-- Medicine Orders Table
CREATE TABLE medicine_orders (
    order_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number VARCHAR(50) UNIQUE NOT NULL,

    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE SET NULL,
    pharmacy_id UUID REFERENCES pharmacies(pharmacy_id) ON DELETE SET NULL,
    delivery_partner_id UUID REFERENCES delivery_partners(partner_id),

    -- Prescription (MANDATORY)
    prescription_url VARCHAR(500) NOT NULL,
    prescription_id UUID REFERENCES prescriptions(prescription_id), -- If from doctor module

    -- AI extracted medicines from prescription
    ai_extracted_medicines JSONB, -- [{name, dosage, quantity}]

    -- Pharmacy confirmed medicines (after approval)
    medicines JSONB, -- [{medicine_id, name, quantity, price, available}]
    unavailable_medicines TEXT[], -- List of medicines not available

    -- Delivery address
    delivery_address JSONB NOT NULL,
    delivery_latitude DECIMAL(10, 8),
    delivery_longitude DECIMAL(11, 8),

    -- Pricing
    subtotal DECIMAL(10, 2),
    delivery_fee DECIMAL(10, 2) DEFAULT 0.00,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2),

    -- Coupon
    coupon_id UUID REFERENCES coupons(coupon_id),
    coupon_code VARCHAR(50),

    -- Status
    status medicine_order_status DEFAULT 'pending_approval',

    -- Approval
    approved_by_pharmacy BOOLEAN DEFAULT false,
    pharmacy_approval_time TIMESTAMP,
    pharmacy_notes TEXT,

    -- Delivery
    estimated_delivery_time TIMESTAMP,
    delivered_at TIMESTAMP,

    -- OTP verification
    pickup_otp VARCHAR(6),
    delivery_otp VARCHAR(6),
    is_pickup_verified BOOLEAN DEFAULT false,
    is_delivery_verified BOOLEAN DEFAULT false,
    delivery_image VARCHAR(500),

    -- Cancellation
    cancelled_by VARCHAR(20),
    cancellation_reason TEXT,
    cancelled_at TIMESTAMP,

    -- Ratings
    user_rating_pharmacy INTEGER, -- 1-5
    user_rating_delivery INTEGER, -- 1-5
    user_review TEXT,
    rated_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Medicine Order Status History Table
CREATE TABLE medicine_order_status_history (
    history_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES medicine_orders(order_id) ON DELETE CASCADE,

    status medicine_order_status NOT NULL,
    remarks TEXT,

    changed_by VARCHAR(50),
    changed_by_id UUID,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Medicine Subscriptions (Auto-refill) Table
CREATE TABLE medicine_subscriptions (
    subscription_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,

    prescription_url VARCHAR(500) NOT NULL,
    medicines JSONB NOT NULL, -- [{medicine_id, name, quantity}]

    frequency_days INTEGER NOT NULL, -- Refill every X days
    next_order_date DATE NOT NULL,

    delivery_address JSONB NOT NULL,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pharmacy Earnings Table
CREATE TABLE pharmacy_earnings (
    earning_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(pharmacy_id) ON DELETE CASCADE,
    order_id UUID NOT NULL REFERENCES medicine_orders(order_id) ON DELETE CASCADE,

    total_amount DECIMAL(10, 2) NOT NULL,
    commission_amount DECIMAL(10, 2) DEFAULT 0.00,
    net_earning DECIMAL(10, 2) NOT NULL,

    payout_status VARCHAR(20) DEFAULT 'pending',
    paid_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pharmacy Payout Requests Table
CREATE TABLE pharmacy_payouts (
    payout_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(pharmacy_id) ON DELETE CASCADE,

    amount DECIMAL(10, 2) NOT NULL,
    payout_method VARCHAR(50) DEFAULT 'bank_transfer',

    status VARCHAR(20) DEFAULT 'pending',

    bank_reference_number VARCHAR(100),
    processed_by UUID REFERENCES admin_users(admin_id),
    processed_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 7: TRAVEL MODULE (Bus, Train, Flight)
-- ============================================================================

-- Travel Bookings Table (Unified for all travel types)
CREATE TABLE travel_bookings (
    booking_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_number VARCHAR(50) UNIQUE NOT NULL,

    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE SET NULL,

    -- Travel type
    travel_type VARCHAR(50) NOT NULL, -- bus, train, flight

    -- Journey details
    from_location VARCHAR(255) NOT NULL,
    to_location VARCHAR(255) NOT NULL,
    journey_date DATE NOT NULL,
    return_date DATE, -- For round trip

    -- Passenger details
    passengers JSONB NOT NULL, -- [{name, age, gender, seat_number, aadhaar (for train/flight)}]

    -- Booking details (API response stored as JSON)
    booking_details JSONB NOT NULL, -- Full API response

    -- For Bus
    bus_operator VARCHAR(255),
    bus_type VARCHAR(100),

    -- For Train
    train_number VARCHAR(20),
    train_name VARCHAR(255),
    pnr_number VARCHAR(20) UNIQUE,
    class VARCHAR(20), -- sleeper, AC, etc.

    -- For Flight
    flight_number VARCHAR(20),
    airline_name VARCHAR(255),
    flight_class VARCHAR(20), -- economy, business, first

    -- Pricing
    base_fare DECIMAL(10, 2) NOT NULL,
    taxes DECIMAL(10, 2) DEFAULT 0.00,
    service_charge DECIMAL(10, 2) DEFAULT 0.00,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,

    -- Coupon
    coupon_id UUID REFERENCES coupons(coupon_id),
    coupon_code VARCHAR(50),

    -- Status
    booking_status VARCHAR(50) DEFAULT 'confirmed', -- confirmed, cancelled, refunded

    -- Cancellation
    cancelled_at TIMESTAMP,
    cancellation_charges DECIMAL(10, 2) DEFAULT 0.00,
    refund_amount DECIMAL(10, 2) DEFAULT 0.00,

    -- Tickets
    ticket_url VARCHAR(500), -- PDF ticket

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 8: HOTEL BOOKING MODULE
-- ============================================================================

-- Hotels Table
CREATE TABLE hotels (
    hotel_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Owner details
    owner_name VARCHAR(255) NOT NULL,
    owner_phone VARCHAR(15) NOT NULL,
    owner_email VARCHAR(255),

    -- Hotel details
    hotel_name VARCHAR(255) NOT NULL,
    hotel_type VARCHAR(50), -- hotel, guest_house, homestay, resort
    description TEXT,

    -- Images
    logo VARCHAR(500),
    images VARCHAR(500)[], -- Array of image URLs

    -- Address
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    landmark VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),

    -- Amenities
    amenities VARCHAR(50)[], -- {wifi, parking, restaurant, gym, pool, spa, etc.}

    -- Check-in/out times
    check_in_time TIME DEFAULT '14:00:00',
    check_out_time TIME DEFAULT '11:00:00',

    -- License
    hotel_license_number VARCHAR(100),
    gst_number VARCHAR(20),

    -- Bank details
    bank_name VARCHAR(100),
    account_number VARCHAR(50),
    ifsc_code VARCHAR(20),

    -- Financial
    commission_percentage DECIMAL(5, 2) DEFAULT 15.00,
    subscription_plan VARCHAR(50), -- free, premium
    subscription_fee DECIMAL(10, 2),
    subscription_valid_till TIMESTAMP,
    wallet_balance DECIMAL(10, 2) DEFAULT 0.00,

    -- Ratings
    average_rating DECIMAL(2, 1) DEFAULT 0.0,
    total_ratings INTEGER DEFAULT 0,

    -- Status
    verification_status vendor_status DEFAULT 'pending',
    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Hotel KYC Table
CREATE TABLE hotel_kyc (
    kyc_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotel_id UUID NOT NULL REFERENCES hotels(hotel_id) ON DELETE CASCADE,

    document_type VARCHAR(50) NOT NULL, -- license, gst, pan, bank_details, photos
    document_number VARCHAR(100),
    document_url VARCHAR(500) NOT NULL,

    is_verified BOOLEAN DEFAULT false,
    verified_by UUID REFERENCES admin_users(admin_id),
    verified_at TIMESTAMP,
    rejection_reason TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Hotel Rooms Table
CREATE TABLE hotel_rooms (
    room_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotel_id UUID NOT NULL REFERENCES hotels(hotel_id) ON DELETE CASCADE,

    room_type VARCHAR(100) NOT NULL, -- single, double, deluxe, suite, etc.
    room_number VARCHAR(50),

    description TEXT,
    images VARCHAR(500)[],

    -- Capacity
    max_occupancy INTEGER DEFAULT 2,

    -- Amenities
    amenities VARCHAR(50)[], -- {ac, tv, wifi, etc.}

    -- Pricing
    base_price DECIMAL(10, 2) NOT NULL,
    weekend_price DECIMAL(10, 2),

    -- Availability
    total_rooms INTEGER DEFAULT 1,
    is_available BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Hotel Booking Status Enum
CREATE TYPE hotel_booking_status AS ENUM (
    'pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled', 'no_show'
);

-- Hotel Bookings Table
CREATE TABLE hotel_bookings (
    booking_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_number VARCHAR(50) UNIQUE NOT NULL,

    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE SET NULL,
    hotel_id UUID NOT NULL REFERENCES hotels(hotel_id) ON DELETE SET NULL,
    room_id UUID NOT NULL REFERENCES hotel_rooms(room_id) ON DELETE SET NULL,

    -- Guest details
    guest_name VARCHAR(255) NOT NULL,
    guest_phone VARCHAR(15) NOT NULL,
    guest_email VARCHAR(255),
    number_of_guests INTEGER NOT NULL,

    -- ID proof
    id_proof_type VARCHAR(50) NOT NULL, -- aadhaar, passport, driving_license
    id_proof_number VARCHAR(100) NOT NULL,
    id_proof_document VARCHAR(500),

    -- Booking dates
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    number_of_nights INTEGER NOT NULL,

    -- Rooms booked
    number_of_rooms INTEGER DEFAULT 1,

    -- Pricing
    room_price_per_night DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    taxes DECIMAL(10, 2) DEFAULT 0.00,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,

    -- Advance payment
    advance_paid DECIMAL(10, 2) DEFAULT 0.00,
    remaining_amount DECIMAL(10, 2) DEFAULT 0.00,

    -- Coupon
    coupon_id UUID REFERENCES coupons(coupon_id),
    coupon_code VARCHAR(50),

    -- Status
    status hotel_booking_status DEFAULT 'pending',

    -- Check-in verification
    check_in_otp VARCHAR(6),
    check_in_qr_code VARCHAR(500),
    is_checked_in BOOLEAN DEFAULT false,
    checked_in_at TIMESTAMP,
    checked_out_at TIMESTAMP,

    -- Cancellation
    cancelled_by VARCHAR(20),
    cancellation_reason TEXT,
    cancellation_charges DECIMAL(10, 2) DEFAULT 0.00,
    refund_amount DECIMAL(10, 2) DEFAULT 0.00,
    cancelled_at TIMESTAMP,

    -- Special requests
    special_requests TEXT,

    -- Ratings
    user_rating INTEGER, -- 1-5
    user_review TEXT,
    rated_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Hotel Earnings Table
CREATE TABLE hotel_earnings (
    earning_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotel_id UUID NOT NULL REFERENCES hotels(hotel_id) ON DELETE CASCADE,
    booking_id UUID NOT NULL REFERENCES hotel_bookings(booking_id) ON DELETE CASCADE,

    total_amount DECIMAL(10, 2) NOT NULL,
    commission_amount DECIMAL(10, 2) DEFAULT 0.00,
    net_earning DECIMAL(10, 2) NOT NULL,

    payout_status VARCHAR(20) DEFAULT 'pending',
    paid_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Hotel Payout Requests Table
CREATE TABLE hotel_payouts (
    payout_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotel_id UUID NOT NULL REFERENCES hotels(hotel_id) ON DELETE CASCADE,

    amount DECIMAL(10, 2) NOT NULL,
    payout_method VARCHAR(50) DEFAULT 'bank_transfer',

    status VARCHAR(20) DEFAULT 'pending',

    bank_reference_number VARCHAR(100),
    processed_by UUID REFERENCES admin_users(admin_id),
    processed_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 9: HOME SERVICES MODULE
-- ============================================================================

-- Service Categories Table
CREATE TABLE service_categories (
    category_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    category_name VARCHAR(100) NOT NULL, -- electrician, plumber, cleaner, cook, etc.
    icon VARCHAR(500),
    description TEXT,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Service Providers Table (Appointed by Admin)
CREATE TABLE service_providers (
    provider_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL,
    email VARCHAR(255),
    profile_image VARCHAR(500),

    -- Service category
    category_id UUID NOT NULL REFERENCES service_categories(category_id),

    -- Experience
    experience_years INTEGER,
    skills TEXT[],

    -- Address
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    service_areas VARCHAR(100)[], -- Areas where they provide service

    -- Documents (POLICE VERIFICATION MANDATORY)
    aadhaar_number VARCHAR(20),
    aadhaar_document VARCHAR(500),

    police_verification_document VARCHAR(500) NOT NULL,
    police_verification_number VARCHAR(100),
    is_police_verified BOOLEAN DEFAULT false,

    -- Bank details
    bank_name VARCHAR(100),
    account_number VARCHAR(50),
    ifsc_code VARCHAR(20),

    -- Location
    current_latitude DECIMAL(10, 8),
    current_longitude DECIMAL(11, 8),
    last_location_update TIMESTAMP,

    -- Availability
    is_available BOOLEAN DEFAULT true,
    is_active BOOLEAN DEFAULT true,

    -- Pricing
    hourly_rate DECIMAL(10, 2),

    -- Ratings
    average_rating DECIMAL(2, 1) DEFAULT 0.0,
    total_ratings INTEGER DEFAULT 0,
    total_jobs INTEGER DEFAULT 0,

    -- Financial
    commission_percentage DECIMAL(5, 2) DEFAULT 20.00,
    wallet_balance DECIMAL(10, 2) DEFAULT 0.00,

    -- Status
    verification_status vendor_status DEFAULT 'pending',

    -- Appointed by admin
    appointed_by UUID REFERENCES admin_users(admin_id),
    appointed_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Service Provider KYC Table
CREATE TABLE service_provider_kyc (
    kyc_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id UUID NOT NULL REFERENCES service_providers(provider_id) ON DELETE CASCADE,

    document_type VARCHAR(50) NOT NULL, -- aadhaar, police_verification, bank_details, photo
    document_number VARCHAR(100),
    document_url VARCHAR(500) NOT NULL,

    is_verified BOOLEAN DEFAULT false,
    verified_by UUID REFERENCES admin_users(admin_id),
    verified_at TIMESTAMP,
    rejection_reason TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Service Booking Status Enum
CREATE TYPE service_booking_status AS ENUM (
    'pending_approval', 'approved', 'provider_assigned', 'in_progress',
    'completed', 'cancelled'
);

-- Service Bookings Table
CREATE TABLE service_bookings (
    booking_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_number VARCHAR(50) UNIQUE NOT NULL,

    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE SET NULL,
    category_id UUID NOT NULL REFERENCES service_categories(category_id),
    provider_id UUID REFERENCES service_providers(provider_id),

    -- Service details
    service_description TEXT NOT NULL,

    -- For Packers & Movers
    is_packer_mover BOOLEAN DEFAULT false,
    pickup_address JSONB,
    drop_address JSONB,

    -- Service address
    service_address JSONB NOT NULL,
    service_latitude DECIMAL(10, 8),
    service_longitude DECIMAL(11, 8),

    -- Schedule
    preferred_date DATE NOT NULL,
    preferred_time_slot VARCHAR(50), -- morning, afternoon, evening

    -- Pricing (approved by admin for packers)
    estimated_price DECIMAL(10, 2),
    final_price DECIMAL(10, 2),

    -- AI dynamic pricing factors
    pricing_factors JSONB, -- {weather: 'rainy', location: 'premium', peak_hour: true}

    -- Status
    status service_booking_status DEFAULT 'pending_approval',

    -- Admin approval (for packers & movers)
    admin_approved BOOLEAN DEFAULT false,
    approved_by UUID REFERENCES admin_users(admin_id),
    approved_at TIMESTAMP,
    admin_notes TEXT,

    -- Service execution
    started_at TIMESTAMP,
    completed_at TIMESTAMP,

    -- Job completion proof
    completion_photos VARCHAR(500)[], -- Array of photo URLs

    -- Payment
    payment_status VARCHAR(20) DEFAULT 'pending',

    -- Cancellation
    cancelled_by VARCHAR(20),
    cancellation_reason TEXT,
    cancelled_at TIMESTAMP,

    -- SOS (for both user and provider)
    sos_triggered BOOLEAN DEFAULT false,
    sos_triggered_by VARCHAR(20),
    sos_triggered_at TIMESTAMP,

    -- Ratings
    user_rating INTEGER, -- 1-5
    user_review TEXT,
    rated_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Service Provider Earnings Table
CREATE TABLE service_provider_earnings (
    earning_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id UUID NOT NULL REFERENCES service_providers(provider_id) ON DELETE CASCADE,
    booking_id UUID NOT NULL REFERENCES service_bookings(booking_id) ON DELETE CASCADE,

    service_amount DECIMAL(10, 2) NOT NULL,
    commission_amount DECIMAL(10, 2) DEFAULT 0.00,
    net_earning DECIMAL(10, 2) NOT NULL,

    payout_status VARCHAR(20) DEFAULT 'pending',
    paid_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Service Provider Payout Requests Table
CREATE TABLE service_provider_payouts (
    payout_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id UUID NOT NULL REFERENCES service_providers(provider_id) ON DELETE CASCADE,

    amount DECIMAL(10, 2) NOT NULL,
    payout_method VARCHAR(50) DEFAULT 'bank_transfer',

    status VARCHAR(20) DEFAULT 'pending',

    bank_reference_number VARCHAR(100),
    processed_by UUID REFERENCES admin_users(admin_id),
    processed_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 10: CHAT/MESSAGING SYSTEM
-- ============================================================================

-- Chat Rooms Table
CREATE TABLE chat_rooms (
    room_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    room_type VARCHAR(50) NOT NULL, -- user_vendor, user_driver, user_support, etc.

    -- Participants
    participant1_type VARCHAR(50) NOT NULL, -- user, restaurant, driver, doctor, etc.
    participant1_id UUID NOT NULL,

    participant2_type VARCHAR(50) NOT NULL,
    participant2_id UUID NOT NULL,

    -- Reference to order/booking
    reference_type VARCHAR(50), -- food_order, cab_booking, etc.
    reference_id UUID,

    last_message TEXT,
    last_message_at TIMESTAMP,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(participant1_type, participant1_id, participant2_type, participant2_id, reference_id)
);

-- Chat Messages Table
CREATE TABLE chat_messages (
    message_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID NOT NULL REFERENCES chat_rooms(room_id) ON DELETE CASCADE,

    sender_type VARCHAR(50) NOT NULL,
    sender_id UUID NOT NULL,

    message_type VARCHAR(20) DEFAULT 'text', -- text, image, location
    message_text TEXT,

    -- Attachments
    attachments JSONB, -- [{type: 'image', url: '...'}]

    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE OPTIMIZATION
-- ============================================================================

-- Users indexes
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_referral_code ON users(referral_code);
CREATE INDEX idx_users_is_active ON users(is_active);

-- User addresses indexes
CREATE INDEX idx_user_addresses_user_id ON user_addresses(user_id);
CREATE INDEX idx_user_addresses_location ON user_addresses(latitude, longitude);

-- Payments indexes
CREATE INDEX idx_payments_user_id ON payments(user_id);
CREATE INDEX idx_payments_reference ON payments(reference_type, reference_id);
CREATE INDEX idx_payments_status ON payments(payment_status);
CREATE INDEX idx_payments_created_at ON payments(created_at);

-- Wallet transactions indexes
CREATE INDEX idx_wallet_transactions_user_id ON wallet_transactions(user_id);
CREATE INDEX idx_wallet_transactions_created_at ON wallet_transactions(created_at);

-- Food module indexes
CREATE INDEX idx_restaurants_city ON restaurants(city);
CREATE INDEX idx_restaurants_location ON restaurants(latitude, longitude);
CREATE INDEX idx_restaurants_status ON restaurants(status);
CREATE INDEX idx_food_items_restaurant_id ON food_items(restaurant_id);
CREATE INDEX idx_food_orders_user_id ON food_orders(user_id);
CREATE INDEX idx_food_orders_restaurant_id ON food_orders(restaurant_id);
CREATE INDEX idx_food_orders_status ON food_orders(status);
CREATE INDEX idx_food_orders_created_at ON food_orders(created_at);

-- Delivery partners indexes
CREATE INDEX idx_delivery_partners_location ON delivery_partners(current_latitude, current_longitude);
CREATE INDEX idx_delivery_partners_availability ON delivery_partners(is_online, is_available, is_busy);

-- Cab module indexes
CREATE INDEX idx_drivers_location ON drivers(current_latitude, current_longitude);
CREATE INDEX idx_drivers_status ON drivers(driver_status);
CREATE INDEX idx_cab_bookings_user_id ON cab_bookings(user_id);
CREATE INDEX idx_cab_bookings_driver_id ON cab_bookings(driver_id);
CREATE INDEX idx_cab_bookings_status ON cab_bookings(status);
CREATE INDEX idx_cab_bookings_created_at ON cab_bookings(created_at);

-- Doctor module indexes
CREATE INDEX idx_doctors_specialization ON doctors(specialization_id);
CREATE INDEX idx_doctors_city ON doctors(clinic_city);
CREATE INDEX idx_doctors_location ON doctors(clinic_latitude, clinic_longitude);
CREATE INDEX idx_doctor_appointments_user_id ON doctor_appointments(user_id);
CREATE INDEX idx_doctor_appointments_doctor_id ON doctor_appointments(doctor_id);
CREATE INDEX idx_doctor_appointments_date ON doctor_appointments(appointment_date);
CREATE INDEX idx_doctor_appointments_status ON doctor_appointments(status);

-- Lab module indexes
CREATE INDEX idx_labs_city ON labs(city);
CREATE INDEX idx_lab_bookings_user_id ON lab_bookings(user_id);
CREATE INDEX idx_lab_bookings_lab_id ON lab_bookings(lab_id);
CREATE INDEX idx_lab_bookings_status ON lab_bookings(status);

-- Medicine module indexes
CREATE INDEX idx_pharmacies_city ON pharmacies(city);
CREATE INDEX idx_pharmacies_location ON pharmacies(latitude, longitude);
CREATE INDEX idx_medicine_orders_user_id ON medicine_orders(user_id);
CREATE INDEX idx_medicine_orders_pharmacy_id ON medicine_orders(pharmacy_id);
CREATE INDEX idx_medicine_orders_status ON medicine_orders(status);

-- Hotel module indexes
CREATE INDEX idx_hotels_city ON hotels(city);
CREATE INDEX idx_hotels_location ON hotels(latitude, longitude);
CREATE INDEX idx_hotel_bookings_user_id ON hotel_bookings(user_id);
CREATE INDEX idx_hotel_bookings_hotel_id ON hotel_bookings(hotel_id);
CREATE INDEX idx_hotel_bookings_dates ON hotel_bookings(check_in_date, check_out_date);

-- Service providers indexes
CREATE INDEX idx_service_providers_category ON service_providers(category_id);
CREATE INDEX idx_service_providers_city ON service_providers(city);
CREATE INDEX idx_service_bookings_user_id ON service_bookings(user_id);
CREATE INDEX idx_service_bookings_status ON service_bookings(status);

-- Chat indexes
CREATE INDEX idx_chat_rooms_participants ON chat_rooms(participant1_id, participant2_id);
CREATE INDEX idx_chat_messages_room_id ON chat_messages(room_id);
CREATE INDEX idx_chat_messages_created_at ON chat_messages(created_at);

-- Notifications indexes
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);

-- ============================================================================
-- TRIGGERS FOR AUTOMATIC TIMESTAMP UPDATES
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables with updated_at column
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_restaurants_updated_at BEFORE UPDATE ON restaurants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_drivers_updated_at BEFORE UPDATE ON drivers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_doctors_updated_at BEFORE UPDATE ON doctors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_labs_updated_at BEFORE UPDATE ON labs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pharmacies_updated_at BEFORE UPDATE ON pharmacies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_hotels_updated_at BEFORE UPDATE ON hotels FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================
