# Ekksaath Super App - Backend API

A comprehensive multi-service platform backend combining 9 major service modules into one unified ecosystem, similar to platforms like Gojek or Grab.

## 🚀 Project Status

### ✅ Completed
- Project initialization with Node.js and dependencies
- Complete folder structure for modular architecture
- Sequelize ORM configuration
- Environment configuration setup
- Foundation Sequelize models for all modules (18 core models)
- Model associations and relationships
- Express server with security middleware
- Route structure for all 9 modules
- Error handling middleware
- Health check endpoints

### 🔄 In Progress
- Creating remaining 110+ Sequelize models
- Database migrations
- Authentication & authorization system
- Controller and service layer implementation

### 📋 Pending
- PostgreSQL database setup and initialization
- Seeder data creation
- API endpoint implementations
- JWT authentication middleware
- Payment gateway integration
- Real-time features (Socket.io for tracking, chat)
- File upload handling
- Testing suite

## 📦 Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js 5.x
- **Database**: PostgreSQL 14+ with Sequelize ORM
- **Authentication**: JWT + bcryptjs
- **Real-time**: Socket.io (planned)
- **Caching**: Redis (optional, planned)
- **File Storage**: AWS S3 / Cloudinary (planned)

### Security & Middleware
- Helmet (HTTP headers security)
- CORS
- Rate Limiting
- Compression
- Morgan (logging)

## 🏗️ Project Structure

```
D:\Monika Projects\Ekksaath/
├── src/
│   ├── config/              # Configuration files
│   │   ├── database.js      # Sequelize CLI config
│   │   └── sequelize.js     # Sequelize instance
│   ├── modules/             # Feature modules
│   │   ├── common/          # Core/common module
│   │   │   └── models/      # User, Payment, Wallet, etc.
│   │   ├── food/            # Food delivery module
│   │   │   └── models/      # Restaurant, FoodOrder, etc.
│   │   ├── cab/             # Ride-hailing module
│   │   │   └── models/      # Driver, CabBooking, etc.
│   │   ├── doctor/          # Doctor booking module
│   │   │   └── models/      # Doctor, Appointment, etc.
│   │   ├── lab/             # Lab test module
│   │   │   └── models/      # Lab, LabBooking, etc.
│   │   ├── medicine/        # Pharmacy module
│   │   │   └── models/      # Pharmacy, MedicineOrder, etc.
│   │   ├── travel/          # Travel booking module
│   │   │   └── models/      # TravelBooking, etc.
│   │   ├── hotel/           # Hotel booking module
│   │   │   └── models/      # Hotel, HotelBooking, etc.
│   │   └── homeService/     # Home services module
│   │       └── models/      # ServiceProvider, etc.
│   ├── middleware/          # Express middleware
│   │   ├── errorHandler.js
│   │   └── notFoundHandler.js
│   ├── models/              # Model index & associations
│   │   └── index.js
│   ├── routes/              # API routes
│   │   ├── common.js
│   │   ├── food.js
│   │   ├── cab.js
│   │   ├── doctor.js
│   │   ├── lab.js
│   │   ├── medicine.js
│   │   ├── travel.js
│   │   ├── hotel.js
│   │   └── homeService.js
│   ├── app.js               # Express app setup
│   └── server.js            # Server entry point
├── migrations/              # Database migrations (to be generated)
├── seeders/                 # Database seeders (to be created)
├── scripts/                 # Utility scripts
│   └── generateModels.js    # Model generator template
├── uploads/                 # File uploads directory
├── logs/                    # Application logs
├── .env                     # Environment variables (created from .env.example)
├── .env.example             # Environment template
├── package.json             # Dependencies
├── CLAUDE.md                # Project guidelines for AI assistants
├── DATABASE_DOCUMENTATION.md # Database schema documentation
└── README.md                # This file
```

## 🎯 9 Service Modules

1. **Food Module** - Restaurant food delivery (like Swiggy/Zomato)
2. **Cab Module** - Ride-hailing service (like Uber/Ola)
3. **Doctor Booking** - Medical appointments with e-prescriptions
4. **Lab Test** - Home sample collection and lab bookings
5. **Medicine Delivery** - Prescription-based pharmacy delivery
6. **Travel Module** - Bus, Train, Flight bookings (API-based)
7. **Hotel Booking** - Hotel/homestay reservations
8. **Home Services** - Electrician, plumber, cleaner, etc.
9. **Insurance** - API-based insurance (optional, planned)

## 🗄️ Database Schema

The database consists of 100+ tables organized across 10 sections:

- **Core/Common** (18 tables): Users, authentication, wallet, payments, notifications
- **Food Module** (11 tables): Restaurants, food items, orders, delivery partners
- **Cab Module** (9 tables): Drivers, vehicles, bookings, earnings
- **Doctor Module** (8 tables): Doctors, appointments, prescriptions
- **Lab Module** (9 tables): Labs, tests, bookings, reports
- **Medicine Module** (8 tables): Pharmacies, medicines, orders
- **Travel Module** (1 table): Unified travel bookings
- **Hotel Module** (7 tables): Hotels, rooms, bookings
- **Home Services** (7 tables): Service providers, bookings
- **Chat System** (2 tables): Real-time messaging

See `DATABASE_DOCUMENTATION.md` for detailed schema information.

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
The `.env` file has been created from `.env.example`. Update the following critical values:

```env
# Database
DB_HOST=127.0.0.1
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=ekksaath_dev

# JWT
JWT_SECRET=your-super-secret-jwt-key

# Payment Gateways (add your keys)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

# Google Maps (add your key)
GOOGLE_MAPS_API_KEY=
```

### 3. Database Setup

```bash
# Create database
npm run db:create

# Run migrations
npm run db:migrate

# Seed initial data (once seeders are created)
npm run db:seed
```

**Note**: 17 migrations have been created for all foundation tables covering Common, Food, Cab, Lab, Medicine, Travel, and Hotel modules.

### 4. Start the Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## 📡 API Endpoints

### Health Check
```
GET /health
GET /api/{module}/health
```

### Module Endpoints

#### Common/Core
- `POST /api/common/auth/register` - User registration
- `POST /api/common/auth/login` - User login
- `POST /api/common/auth/send-otp` - Send OTP
- `POST /api/common/auth/verify-otp` - Verify OTP
- `GET /api/common/users/:id` - Get user profile
- `GET /api/common/wallet/balance` - Get wallet balance
- `GET /api/common/payments/history` - Payment history

#### Food Module
- `GET /api/food/restaurants` - List nearby restaurants
- `GET /api/food/restaurants/:id` - Restaurant details
- `POST /api/food/orders` - Create food order
- `GET /api/food/orders/:id/track` - Track order

#### Cab Module
- `GET /api/cab/vehicle-types` - Available vehicle types
- `POST /api/cab/estimate-fare` - Estimate ride fare
- `POST /api/cab/bookings` - Create booking
- `GET /api/cab/bookings/:id/track` - Track ride

#### Doctor Module
- `GET /api/doctor/specializations` - Doctor specializations
- `GET /api/doctor/doctors` - Search doctors
- `POST /api/doctor/appointments` - Book appointment
- `GET /api/doctor/prescriptions` - Get prescriptions

#### Lab Module
- `GET /api/lab/labs` - List nearby labs
- `GET /api/lab/tests` - Available tests
- `POST /api/lab/bookings` - Book lab test
- `GET /api/lab/reports` - Get test reports

#### Medicine Module
- `GET /api/medicine/pharmacies` - Nearby pharmacies
- `POST /api/medicine/upload-prescription` - Upload prescription
- `POST /api/medicine/orders` - Create medicine order

#### Travel Module
- `POST /api/travel/search/buses` - Search buses
- `POST /api/travel/search/trains` - Search trains
- `POST /api/travel/search/flights` - Search flights
- `POST /api/travel/bookings/{type}` - Book ticket

#### Hotel Module
- `POST /api/hotel/search` - Search hotels
- `GET /api/hotel/hotels/:id/rooms` - Available rooms
- `POST /api/hotel/bookings` - Book hotel

#### Home Service Module
- `GET /api/home-service/categories` - Service categories
- `GET /api/home-service/providers` - Search providers
- `POST /api/home-service/bookings` - Book service

*Note: Most endpoints are currently stubs. Implementation is pending.*

## 🔐 Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Password Hashing**: bcrypt with 10 rounds
- **JWT Tokens**: 7-day access tokens, 30-day refresh tokens
- **Input Validation**: Express-validator (to be implemented)
- **UUID Primary Keys**: Prevents ID enumeration
- **SQL Injection Prevention**: Parameterized queries via Sequelize

## 📊 Created Models (18/130+)

### Common Module (7 models)
- ✅ User
- ✅ UserAddress
- ✅ UserDevice
- ✅ City
- ✅ OtpVerification
- ✅ WalletTransaction
- ✅ Payment

### Food Module (3 models)
- ✅ Restaurant
- ✅ FoodOrder
- ✅ DeliveryPartner

### Cab Module (3 models)
- ✅ VehicleType
- ✅ Driver
- ✅ CabBooking

### Other Modules (5 models)
- ✅ Doctor
- ✅ Lab
- ✅ Pharmacy
- ✅ Hotel
- ✅ ServiceProvider
- ✅ TravelBooking

### Remaining: ~110 models to be created

## 🚧 Next Steps

### Immediate Priorities

1. **Setup PostgreSQL Database**
   ```bash
   # Install PostgreSQL
   # Create database: ekksaath_dev
   # Run migrations
   ```

2. **Create Remaining Models** (~110 models)
   - FoodItem, FoodCategory, RestaurantReviews
   - DriverEarnings, CabRoute, SosAlert
   - DoctorSpecialization, Prescription, DoctorAvailability
   - LabTest, LabReport, Technician
   - Medicine, PrescriptionDocument
   - HotelRoom, HotelAmenity
   - ServiceCategory, ServiceBooking
   - And many more...

3. **Generate Migrations**
   ```bash
   # Auto-generate migrations from models
   npx sequelize-cli migration:generate --name create-all-tables
   ```

4. **Implement Authentication**
   - JWT middleware
   - OTP generation & verification
   - Password reset flow
   - Role-based access control (RBAC)

5. **Create Controllers & Services**
   - Business logic layer
   - Validation layer
   - Error handling

6. **Implement Core APIs**
   - User registration & login
   - Wallet management
   - Payment processing

### Phase 2 (After MVP)
- Socket.io for real-time tracking
- File upload handling (AWS S3)
- Payment gateway integration (Razorpay)
- SMS/Email notifications
- Admin panel APIs
- API documentation (Swagger)
- Testing suite (Jest)
- CI/CD pipeline

## 📝 Development Commands

```bash
# Start server
npm start                      # Production
npm run dev                    # Development with auto-reload

# Database
npm run db:create              # Create database
npm run db:migrate             # Run migrations
npm run db:migrate:undo        # Undo last migration
npm run db:seed                # Seed database
npm run db:seed:undo           # Undo seeds

# Testing (to be set up)
npm test
```

## 🤝 Contributing

See `CLAUDE.md` for detailed project guidelines and development standards.

## 📄 License

ISC

## 📞 Support

For issues and questions, please refer to the project documentation in `CLAUDE.md` and `DATABASE_DOCUMENTATION.md`.

---

**Built with ❤️ for the Ekksaath Super App**
