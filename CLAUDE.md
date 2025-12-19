# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Ekksaath** is a Super App platform combining 9 major service modules into one unified ecosystem. It's similar to platforms like Gojek or Grab, offering food delivery, cab booking, healthcare services, travel, hotels, and home services.

### Modules
1. **Food Module** - Restaurant food delivery (like Swiggy/Zomato)
2. **Cab Module** - Ride-hailing service (like Uber/Ola)
3. **Doctor Booking** - Medical appointments with e-prescriptions
4. **Lab Test** - Home sample collection and lab bookings
5. **Medicine Delivery** - Prescription-based pharmacy delivery
6. **Travel Module** - Bus, Train, Flight bookings (API-based)
7. **Hotel Booking** - Hotel/homestay reservations
8. **Home Services** - Electrician, plumber, cleaner, etc.
9. **Insurance** - API-based insurance (optional)

## Current State

### Completed
- Comprehensive database schema designed (PostgreSQL)
- Database documentation created
- Project requirements analyzed from design documents

### Files
- `database_schema.sql` - Complete PostgreSQL schema for all modules
- `DATABASE_DOCUMENTATION.md` - Detailed database documentation
- `App Development For Developer.docx` - Technical specifications
- `Business Module.docx` - Business requirements and value propositions

## Database Architecture

### Database: PostgreSQL 14+

The database schema includes 100+ tables organized into 10 sections:

1. **Core/Common** (18 tables) - Users, authentication, wallet, payments, notifications
2. **Food Module** (11 tables) - Restaurants, food items, orders, delivery partners
3. **Cab Module** (9 tables) - Drivers, bookings, earnings, SOS
4. **Doctor Booking** (8 tables) - Doctors, appointments, prescriptions
5. **Lab Test** (9 tables) - Labs, tests, bookings, technicians
6. **Medicine Delivery** (8 tables) - Pharmacies, medicines, orders
7. **Travel** (1 table) - Unified travel bookings
8. **Hotel Booking** (7 tables) - Hotels, rooms, bookings
9. **Home Services** (7 tables) - Service providers, bookings
10. **Chat System** (2 tables) - Real-time messaging

### Key Design Patterns

1. **Polymorphic Relationships**:
   - `payments` table references all order types via `reference_type` + `reference_id`
   - `chat_rooms` supports chat between any two participant types

2. **UUID Primary Keys**: All tables use UUIDs for better distributed system support

3. **JSONB Fields**: Flexible data storage for:
   - Order items (historical accuracy)
   - Customization options
   - API responses (travel bookings)
   - Pricing factors

4. **Soft Deletes**: Critical tables have `deleted_at` for data recovery

5. **Audit Trails**: Status history tables for orders/bookings

### Setting Up Database

```bash
# Install PostgreSQL 14+
# Create database
createdb ekksaath

# Enable extensions
psql ekksaath -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";"

# Run schema
psql ekksaath < database_schema.sql
```

## Development Commands

Currently, no backend development commands are configured. Once Node.js backend is set up:

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run migrations
npm run migrate

# Seed database
npm run seed

# Run tests
npm test

# Build for production
npm run build
```

## Recommended Tech Stack

### Backend
- **Framework**: Node.js with Express.js or Fastify
- **Database**: PostgreSQL 14+ (primary), MongoDB (documents), Redis (caching)
- **Authentication**: JWT + Firebase Auth (OTP)
- **Payment Gateway**: Razorpay, Paytm, PhonePe
- **Real-time**: Socket.io (tracking, chat)
- **File Storage**: AWS S3 or Cloudinary
- **Maps**: Google Maps API
- **Notifications**: Firebase Cloud Messaging

### Mobile Apps
- **Framework**: Flutter (recommended) or React Native
- **State Management**: Provider/Riverpod (Flutter) or Redux (React Native)

### Web Dashboards
- **Framework**: React.js or Next.js
- **UI Library**: Tailwind CSS or Material-UI
- **Charts**: Chart.js or Recharts

## Architecture Notes

### Multi-sided Marketplace
Most modules follow a 3-sided marketplace pattern:
- **Users/Customers** - Primary app users
- **Vendors/Service Providers** - Restaurants, drivers, doctors, labs, pharmacies, hotels
- **Delivery Partners** - For food and medicine delivery
- **Admin** - Central management

### Common Features Across Modules
- OTP verification at multiple points
- Real-time GPS tracking
- Multiple payment methods (Wallet, UPI, Card, COD)
- In-app wallet with loyalty points
- Rating & review system
- Chat support (user ↔ vendor ↔ support)
- Commission-based or subscription-based revenue
- Instant payout for vendors
- SOS/Safety features
- KYC verification for all vendors

### Revenue Models
- Commission: 10-20% per transaction
- Subscription plans: For vendors and delivery partners
- Service charges: Platform fees
- Advertisement: Featured listings

## Critical Business Rules

### Food Module
- Delivery within 5km radius (configurable per zone)
- 1-minute cancellation window
- OTP verification for pickup and delivery
- Low commission strategy (10-15%)

### Cab Module
- 3-minute cancellation window (penalty after)
- OTP verification before ride starts
- SOS with live camera recording
- Fare = AI + logic based calculation with surge pricing

### Healthcare (Doctor/Lab/Medicine)
- Lifetime prescription storage
- AI symptom-based doctor recommendations
- Lab tests require NABL/ISO certified labs
- Medicine orders MANDATORY require prescription
- AI auto-detection of medicines from prescription images

### Home Services
- **All providers appointed by admin** (not self-registration)
- **Police verification MANDATORY**
- AI dynamic pricing (weather, location, peak hours)
- SOS for both customer and service provider
- Packers & Movers require admin approval for pricing

### Hotel Booking
- QR code + OTP for check-in verification
- ID proof mandatory
- AI price predictor for best booking time

## Security Considerations

1. **Password Hashing**: Use bcrypt/argon2 (minimum 10 rounds)
2. **OTP Rate Limiting**: Max 3 OTPs per 10 minutes per phone
3. **Document URLs**: Use signed URLs with expiry
4. **PII Encryption**: Encrypt Aadhaar, account numbers at application level
5. **SQL Injection Prevention**: Always use parameterized queries
6. **UUID Usage**: Prevents ID enumeration attacks

## Compliance Requirements

- **Food**: FSSAI compliance for all restaurants
- **Cab**: RTO compliance, insurance requirements
- **Healthcare**: Medical license verification, HIPAA-like data protection
- **Pharmacy**: Drug license verification, controlled substances handling
- **Lab**: NABL/ISO certification mandatory
- **Data Protection**: GDPR/local data protection compliance

## Development Priorities

Recommended MVP approach (build in phases):

### Phase 1: Food Module (3-4 months)
Start with the food module as it has proven market fit:
1. User app (food ordering)
2. Restaurant vendor app
3. Delivery partner app
4. Basic admin panel
5. Payment integration
6. Real-time tracking

### Phase 2: Cab Module (2-3 months)
Add transportation services

### Phase 3: Healthcare (3-4 months)
Integrate Doctor, Lab, and Medicine modules together

### Phase 4: Travel & Hotel (2-3 months)
Add booking services

### Phase 5: Home Services (2 months)
On-demand service providers

### Phase 6: AI/ML Features (Continuous)
Start with rule-based systems, gradually introduce ML models

## Next Steps for Backend Development

1. **Initialize Node.js Project**
   ```bash
   npm init -y
   npm install express pg socket.io bcrypt jsonwebtoken dotenv
   ```

2. **Set Up Project Structure**
   ```
   /src
     /config       - Database, environment configs
     /modules      - Each service module (food, cab, etc.)
     /common       - Shared utilities, middleware
     /services     - Business logic
     /routes       - API routes
     /controllers  - Request handlers
     /models       - Database models
     /validators   - Input validation
     /utils        - Helper functions
   ```

3. **Environment Variables**
   Create `.env` file:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/ekksaath
   JWT_SECRET=your-secret-key
   RAZORPAY_KEY_ID=
   RAZORPAY_KEY_SECRET=
   FIREBASE_ADMIN_SDK=
   GOOGLE_MAPS_API_KEY=
   AWS_S3_BUCKET=
   ```

4. **Database Connection**
   Use `pg` with connection pooling

5. **API Documentation**
   Set up Swagger/OpenAPI for API documentation

## Important Files to Reference

- `database_schema.sql` - Complete database schema with all tables, indexes, and relationships
- `DATABASE_DOCUMENTATION.md` - Detailed documentation of every table, relationships, query patterns
- `App Development For Developer.docx` - Technical feature specifications for each module
- `Business Module.docx` - Business requirements and value propositions

## Notes

- This is an extremely ambitious project (9 different service apps combined)
- Each module is a full-fledged application in itself
- Start with one module (Food recommended), validate, then expand
- Focus on building a scalable architecture from day one
- Use microservices or modular monolith approach
- All monetary values in INR (Indian Rupees)
- All timestamps in UTC
- Phone numbers are primary identifiers (required for OTP)
