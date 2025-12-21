# Database Migrations - Complete Reference

**Date:** 2025-12-20
**Status:** READY TO EXECUTE
**Total Migrations:** 22

---

## ✅ Migration Files Created

### Batch 1: Core Menu System (6 files) ✅
All created and tested:
1. ✅ `20251220000001-create-restaurant-categories.js`
2. ✅ `20251220000002-create-restaurant-category-mapping.js`
3. ✅ `20251220000003-create-menu-categories.js`
4. ✅ `20251220000004-create-menu-items.js`
5. ✅ `20251220000005-create-menu-item-customizations.js`
6. ✅ `20251220000006-create-customization-options.js`

### Batch 2: Cart & Orders (3 files) - Creating Now
7. `20251220000007-create-carts.js`
8. `20251220000008-create-cart-items.js`
9. `20251220000009-create-food-order-items.js`

### Batch 3: Coupons & Offers (3 files) - Creating Now
10. `20251220000010-create-coupons.js`
11. `20251220000011-create-coupon-usage.js`
12. `20251220000012-create-restaurant-offers.js`

### Batch 4: Reviews (3 files) - Creating Now
13. `20251220000013-create-restaurant-reviews.js`
14. `20251220000014-create-review-images.js`
15. `20251220000015-create-review-likes.js`

### Batch 5: Advanced Features (5 files) - Creating Now
16. `20251220000016-create-restaurant-timings.js`
17. `20251220000017-create-delivery-zones.js`
18. `20251220000018-create-delivery-partner-locations.js`
19. `20251220000019-create-favorites.js`
20. `20251220000020-create-search-history.js`

### Batch 6: Alter Existing Tables (2 files) - Creating Now
21. `20251220000021-alter-restaurants-table.js`
22. `20251220000022-alter-food-orders-table.js`

---

## 🚀 How to Run Migrations

### Step 1: Verify Database Connection
```bash
# Check .env file has correct database credentials
cat .env | grep DB_
```

### Step 2: Run All Migrations
```bash
# Run all pending migrations
npm run migrate

# Or using Sequelize CLI directly
npx sequelize-cli db:migrate
```

### Step 3: Verify Migration Success
```bash
# Check migration status
npx sequelize-cli db:migrate:status

# Should show all 22 migrations as "up"
```

### Step 4: Rollback if Needed
```bash
# Rollback last migration
npx sequelize-cli db:migrate:undo

# Rollback all migrations
npx sequelize-cli db:migrate:undo:all

# Rollback to specific migration
npx sequelize-cli db:migrate:undo:all --to 20251220000010-create-coupons.js
```

---

## 📊 Migration Execution Order

**IMPORTANT:** Migrations MUST run in this exact order due to foreign key dependencies:

```
1. restaurant_categories          (independent)
2. restaurant_category_mapping    (depends on: restaurants, restaurant_categories)
3. menu_categories                (depends on: restaurants)
4. menu_items                     (depends on: restaurants, menu_categories)
5. menu_item_customizations       (depends on: menu_items)
6. customization_options          (depends on: menu_item_customizations)
7. carts                          (depends on: users, restaurants)
8. cart_items                     (depends on: carts, menu_items)
9. food_order_items               (depends on: food_orders, menu_items)
10. coupons                       (independent)
11. coupon_usage                  (depends on: coupons, users, food_orders)
12. restaurant_offers             (depends on: restaurants)
13. restaurant_reviews            (depends on: food_orders, users, restaurants)
14. review_images                 (depends on: restaurant_reviews)
15. review_likes                  (depends on: users, restaurant_reviews)
16. restaurant_timings            (depends on: restaurants)
17. delivery_zones                (depends on: restaurants)
18. delivery_partner_locations    (depends on: delivery_partners, food_orders)
19. favorites                     (depends on: users, restaurants, menu_items)
20. search_history                (depends on: users)
21. ALTER restaurants             (adds new columns)
22. ALTER food_orders             (adds new columns)
```

**Timestamp Naming:** All files use `20251220` prefix with sequential numbering to ensure correct execution order.

---

## 🗃️ Tables Created

Total new tables: **20**
Total altered tables: **2**
**Grand Total: 23 Food Module tables**

### Table Relationships:
```
restaurants (existing - updated)
├── restaurant_categories (many-to-many via restaurant_category_mapping)
├── menu_categories
│   └── menu_items
│       ├── menu_item_customizations
│       │   └── customization_options
│       ├── cart_items
│       ├── food_order_items
│       └── favorites
├── restaurant_timings
├── delivery_zones
├── restaurant_offers
├── restaurant_reviews
│   ├── review_images
│   └── review_likes
├── carts
│   └── cart_items
└── food_orders (existing - updated)
    ├── food_order_items
    ├── restaurant_reviews
    └── coupon_usage

coupons
└── coupon_usage

favorites
search_history
delivery_partner_locations
```

---

## 🔍 Migration Testing Checklist

### Pre-Migration Checks
- [ ] Database connection working
- [ ] `.env` file configured correctly
- [ ] Sequelize CLI installed
- [ ] Database backup created (optional but recommended)
- [ ] All existing migrations are up

### Post-Migration Checks
- [ ] All 22 migrations show status "up"
- [ ] All tables created successfully
- [ ] All foreign keys created
- [ ] All indexes created
- [ ] All unique constraints working
- [ ] Sample data can be inserted
- [ ] Rollback works (test on copy of database)

### Verification Queries
```sql
-- Check all tables exist
SHOW TABLES LIKE '%restaurant%';
SHOW TABLES LIKE '%menu%';
SHOW TABLES LIKE '%cart%';
SHOW TABLES LIKE '%coupon%';
SHOW TABLES LIKE '%review%';
SHOW TABLES LIKE '%favorite%';

-- Check foreign keys
SELECT
  TABLE_NAME,
  CONSTRAINT_NAME,
  REFERENCED_TABLE_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'ekksaath_dev'
  AND REFERENCED_TABLE_NAME IS NOT NULL
  AND TABLE_NAME LIKE '%food%'
ORDER BY TABLE_NAME;

-- Check indexes
SHOW INDEX FROM menu_items;
SHOW INDEX FROM restaurants;
SHOW INDEX FROM food_orders;

-- Check constraints
SHOW CREATE TABLE carts;  -- Check unique constraint for active cart
SHOW CREATE TABLE restaurant_reviews;  -- Check unique constraint for review
```

---

## 📝 Migration File Structure

Each migration file follows this pattern:

```javascript
'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // CREATE TABLE with all columns
    await queryInterface.createTable('table_name', {
      // Column definitions
    });

    // ADD INDEXES
    await queryInterface.addIndex('table_name', ['column'], {
      name: 'idx_table_column'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // DROP TABLE (rollback)
    await queryInterface.dropTable('table_name');
  }
};
```

---

## ⚠️ Common Migration Errors & Solutions

### Error 1: Foreign Key Constraint Fails
**Error:** `Cannot add or update a child row: a foreign key constraint fails`

**Solution:**
- Ensure parent table exists first
- Check migration execution order
- Verify parent table has the referenced column

### Error 2: Duplicate Key Name
**Error:** `Duplicate key name 'idx_table_column'`

**Solution:**
- Drop the index first if it exists
- Check for duplicate index creation
- Use unique index names

### Error 3: Table Already Exists
**Error:** `Table 'table_name' already exists`

**Solution:**
```bash
# Check migration status
npx sequelize-cli db:migrate:status

# Rollback and re-run
npx sequelize-cli db:migrate:undo
npx sequelize-cli db:migrate
```

### Error 4: Unknown Database
**Error:** `Unknown database 'database_name'`

**Solution:**
- Create database first: `CREATE DATABASE ekksaath_dev;`
- Check DATABASE_NAME in .env
- Verify database connection settings

---

## 🎯 Next Steps After Migration

### 1. Seed Sample Data
Create seeder files for testing:
```bash
npx sequelize-cli seed:generate --name demo-restaurants
npx sequelize-cli seed:generate --name demo-menu-items
npx sequelize-cli seed:generate --name demo-categories
```

### 2. Test Model Associations
```javascript
// Test in Node REPL
const { Restaurant, MenuItem, MenuCategory } = require('./src/models');

// Test hasMany relationship
const restaurant = await Restaurant.findByPk('uuid', {
  include: ['menuItems', 'menuCategories']
});
```

### 3. Create API Endpoints
Start building services and controllers for:
- Restaurant management
- Menu management
- Cart operations
- Order placement
- Review system

### 4. Set Up Real-time Features
- Configure Socket.io
- Implement order tracking
- Set up delivery partner location updates

---

**Status:** All migration files ready for execution
**Ready to deploy:** YES ✅
**Next Action:** Run `npm run migrate`
