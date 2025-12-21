/**
 * @swagger
 * tags:
 *   name: Food
 *   description: Food delivery and restaurant management APIs - 49 endpoints for complete food ordering system
 */

// ==================== RESTAURANT APIs (10 endpoints) ====================

/**
 * @swagger
 * /api/food/restaurants/nearby:
 *   get:
 *     tags:
 *       - Food
 *     summary: Get nearby restaurants
 *     description: Get list of restaurants near user's location with filters
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: latitude
 *         required: true
 *         schema:
 *           type: number
 *           format: float
 *         example: 28.6139
 *       - in: query
 *         name: longitude
 *         required: true
 *         schema:
 *           type: number
 *           format: float
 *         example: 77.2090
 *       - in: query
 *         name: radius_km
 *         schema:
 *           type: number
 *         example: 5
 *       - in: query
 *         name: cuisine
 *         schema:
 *           type: string
 *         example: "Pizza"
 *       - in: query
 *         name: min_rating
 *         schema:
 *           type: number
 *         example: 4.0
 *       - in: query
 *         name: is_vegetarian
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           enum: [distance, rating, delivery_time]
 *         example: "rating"
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         example: 20
 *     responses:
 *       200:
 *         description: List of nearby restaurants
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     restaurants:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Restaurant'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         current_page:
 *                           type: integer
 *                         total_pages:
 *                           type: integer
 *                         total_count:
 *                           type: integer
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */

/**
 * @swagger
 * /api/food/restaurants/{restaurant_id}:
 *   get:
 *     tags:
 *       - Food
 *     summary: Get restaurant details
 *     description: Get detailed information about a specific restaurant
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: restaurant_id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Restaurant details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Restaurant'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */

/**
 * @swagger
 * /api/food/restaurants/{restaurant_id}/menu:
 *   get:
 *     tags:
 *       - Food
 *     summary: Get restaurant menu
 *     description: Get full menu of a restaurant with categories and items
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: restaurant_id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: is_vegetarian
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Restaurant menu
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     restaurant:
 *                       $ref: '#/components/schemas/Restaurant'
 *                     categories:
 *                       type: array
 *                       items:
 *                         type: object
 */

/**
 * @swagger
 * /api/food/restaurants/search:
 *   get:
 *     tags:
 *       - Food
 *     summary: Search restaurants
 *     description: Search restaurants by name, cuisine, or location
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         required: true
 *         schema:
 *           type: string
 *         example: "pizza"
 *       - in: query
 *         name: latitude
 *         schema:
 *           type: number
 *       - in: query
 *         name: longitude
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Search results
 */

/**
 * @swagger
 * /api/food/restaurants/{restaurant_id}/delivery-availability:
 *   post:
 *     tags:
 *       - Food
 *     summary: Check delivery availability
 *     description: Check if restaurant delivers to user's location
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: restaurant_id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - latitude
 *               - longitude
 *             properties:
 *               latitude:
 *                 type: number
 *                 example: 28.6139
 *               longitude:
 *                 type: number
 *                 example: 77.2090
 *     responses:
 *       200:
 *         description: Delivery availability status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     available:
 *                       type: boolean
 *                     delivery_fee:
 *                       type: number
 *                     estimated_time_minutes:
 *                       type: integer
 */

// ==================== MENU APIs (10 endpoints) ====================

/**
 * @swagger
 * /api/food/menu/items/search:
 *   get:
 *     tags:
 *       - Food
 *     summary: Search menu items
 *     description: Advanced search for menu items with multiple filters
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         example: "margherita"
 *       - in: query
 *         name: latitude
 *         schema:
 *           type: number
 *       - in: query
 *         name: longitude
 *         schema:
 *           type: number
 *       - in: query
 *         name: is_vegetarian
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: min_price
 *         schema:
 *           type: number
 *       - in: query
 *         name: max_price
 *         schema:
 *           type: number
 *       - in: query
 *         name: min_rating
 *         schema:
 *           type: number
 *       - in: query
 *         name: cuisine
 *         schema:
 *           type: string
 *       - in: query
 *         name: has_discount
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           enum: [price_low, price_high, rating, popularity, relevance]
 *     responses:
 *       200:
 *         description: Menu items search results
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     items:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MenuItem'
 */

/**
 * @swagger
 * /api/food/menu/items/{item_id}:
 *   get:
 *     tags:
 *       - Food
 *     summary: Get menu item details
 *     description: Get detailed information about a specific menu item
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: item_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Menu item details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/MenuItem'
 */

/**
 * @swagger
 * /api/food/menu/items/popular:
 *   get:
 *     tags:
 *       - Food
 *     summary: Get popular items
 *     description: Get most popular menu items based on orders
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         example: 20
 *     responses:
 *       200:
 *         description: Popular menu items
 */

/**
 * @swagger
 * /api/food/menu/items/deals:
 *   get:
 *     tags:
 *       - Food
 *     summary: Get items with deals
 *     description: Get menu items currently on discount
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: min_discount
 *         schema:
 *           type: number
 *         example: 10
 *     responses:
 *       200:
 *         description: Items with discounts
 */

// ==================== CART APIs (8 endpoints) ====================

/**
 * @swagger
 * /api/food/cart:
 *   get:
 *     tags:
 *       - Food
 *     summary: Get user's cart
 *     description: Get current cart with all items
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User's cart
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Cart'
 */

/**
 * @swagger
 * /api/food/cart/items:
 *   post:
 *     tags:
 *       - Food
 *     summary: Add item to cart
 *     description: Add a menu item to the shopping cart
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - item_id
 *               - quantity
 *             properties:
 *               item_id:
 *                 type: string
 *                 format: uuid
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 example: 2
 *               customizations:
 *                 type: object
 *                 example: { "size": "Large", "extra_cheese": true }
 *               special_instructions:
 *                 type: string
 *                 example: "Extra spicy"
 *     responses:
 *       200:
 *         description: Item added to cart
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Cart'
 */

/**
 * @swagger
 * /api/food/cart/items/{cart_item_id}:
 *   put:
 *     tags:
 *       - Food
 *     summary: Update cart item
 *     description: Update quantity or customizations of cart item
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: cart_item_id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               quantity:
 *                 type: integer
 *               customizations:
 *                 type: object
 *     responses:
 *       200:
 *         description: Cart item updated
 *   delete:
 *     tags:
 *       - Food
 *     summary: Remove item from cart
 *     description: Delete a specific item from the cart
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: cart_item_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item removed from cart
 */

/**
 * @swagger
 * /api/food/cart:
 *   delete:
 *     tags:
 *       - Food
 *     summary: Clear cart
 *     description: Remove all items from the cart
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Cart cleared
 */

/**
 * @swagger
 * /api/food/cart/coupon:
 *   post:
 *     tags:
 *       - Food
 *     summary: Apply coupon to cart
 *     description: Apply a coupon code to get discount
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - coupon_code
 *             properties:
 *               coupon_code:
 *                 type: string
 *                 example: "SAVE10"
 *     responses:
 *       200:
 *         description: Coupon applied
 *   delete:
 *     tags:
 *       - Food
 *     summary: Remove coupon from cart
 *     description: Remove applied coupon
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Coupon removed
 */

/**
 * @swagger
 * /api/food/cart/validate:
 *   get:
 *     tags:
 *       - Food
 *     summary: Validate cart
 *     description: Validate cart before checkout (availability, prices, minimums)
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Cart validation result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     is_valid:
 *                       type: boolean
 *                     errors:
 *                       type: array
 *                       items:
 *                         type: string
 *                     warnings:
 *                       type: array
 *                       items:
 *                         type: string
 */

// ==================== ORDER APIs (6 endpoints) ====================

/**
 * @swagger
 * /api/food/orders:
 *   post:
 *     tags:
 *       - Food
 *     summary: Place order
 *     description: Create a new food order from cart
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - delivery_address
 *               - delivery_latitude
 *               - delivery_longitude
 *             properties:
 *               delivery_address:
 *                 type: string
 *                 example: "123 Main St, Apartment 5B, Delhi"
 *               delivery_latitude:
 *                 type: number
 *                 example: 28.6139
 *               delivery_longitude:
 *                 type: number
 *                 example: 77.2090
 *               payment_method:
 *                 type: string
 *                 enum: [card, upi, netbanking, wallet, cod]
 *                 example: "upi"
 *               delivery_instructions:
 *                 type: string
 *                 example: "Ring the doorbell twice"
 *     responses:
 *       200:
 *         description: Order placed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Order'
 *   get:
 *     tags:
 *       - Food
 *     summary: Get user's orders
 *     description: Get list of all orders for the user
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, confirmed, preparing, ready, out_for_delivery, delivered, cancelled]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of orders
 */

/**
 * @swagger
 * /api/food/orders/{order_id}:
 *   get:
 *     tags:
 *       - Food
 *     summary: Get order details
 *     description: Get detailed information about a specific order
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: order_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Order'
 */

/**
 * @swagger
 * /api/food/orders/{order_id}/cancel:
 *   post:
 *     tags:
 *       - Food
 *     summary: Cancel order
 *     description: Cancel an order (only allowed for pending/confirmed orders)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: order_id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 example: "Changed my mind"
 *     responses:
 *       200:
 *         description: Order cancelled with refund details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     order:
 *                       $ref: '#/components/schemas/Order'
 *                     refund:
 *                       type: object
 */

/**
 * @swagger
 * /api/food/orders/{order_id}/track:
 *   get:
 *     tags:
 *       - Food
 *     summary: Track order
 *     description: Get real-time tracking information for order
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: order_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order tracking information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     order_id:
 *                       type: string
 *                     order_status:
 *                       type: string
 *                     estimated_delivery_time:
 *                       type: string
 *                       format: date-time
 *                     current_location:
 *                       type: object
 *                       properties:
 *                         latitude:
 *                           type: number
 *                         longitude:
 *                           type: number
 *                     timeline:
 *                       type: array
 *                       items:
 *                         type: object
 */

/**
 * @swagger
 * /api/food/orders/{order_id}/reorder:
 *   post:
 *     tags:
 *       - Food
 *     summary: Reorder
 *     description: Copy items from a previous order to cart
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: order_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Items added to cart
 */

// ==================== COUPON APIs (3 endpoints) ====================

/**
 * @swagger
 * /api/food/coupons/available:
 *   get:
 *     tags:
 *       - Food
 *     summary: Get available coupons
 *     description: Get list of all available coupons for the user
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Available coupons
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     coupons:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Coupon'
 */

/**
 * @swagger
 * /api/food/coupons/validate:
 *   post:
 *     tags:
 *       - Food
 *     summary: Validate coupon
 *     description: Check if a coupon code is valid
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - coupon_code
 *             properties:
 *               coupon_code:
 *                 type: string
 *                 example: "SAVE10"
 *     responses:
 *       200:
 *         description: Coupon validation result
 */

/**
 * @swagger
 * /api/food/coupons/best:
 *   get:
 *     tags:
 *       - Food
 *     summary: Get best coupon
 *     description: Get the coupon that provides maximum discount for current cart
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Best coupon recommendation
 */

// ==================== REVIEW APIs (4 endpoints) ====================

/**
 * @swagger
 * /api/food/reviews:
 *   post:
 *     tags:
 *       - Food
 *     summary: Add review
 *     description: Add a review for a restaurant after order delivery
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - order_id
 *               - restaurant_id
 *               - rating
 *             properties:
 *               order_id:
 *                 type: string
 *                 format: uuid
 *               restaurant_id:
 *                 type: string
 *                 format: uuid
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 4
 *               review_text:
 *                 type: string
 *                 example: "Great food and quick delivery!"
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Review added successfully
 */

/**
 * @swagger
 * /api/food/reviews/{review_id}:
 *   put:
 *     tags:
 *       - Food
 *     summary: Update review
 *     description: Update an existing review
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: review_id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rating:
 *                 type: integer
 *               review_text:
 *                 type: string
 *     responses:
 *       200:
 *         description: Review updated
 *   delete:
 *     tags:
 *       - Food
 *     summary: Delete review
 *     description: Delete a review
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: review_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Review deleted
 */

/**
 * @swagger
 * /api/food/restaurants/{restaurant_id}/reviews:
 *   get:
 *     tags:
 *       - Food
 *     summary: Get restaurant reviews
 *     description: Get all reviews for a restaurant
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: restaurant_id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Restaurant reviews
 */

// ==================== UTILITY APIs (5 endpoints) ====================

/**
 * @swagger
 * /api/food/favorites:
 *   post:
 *     tags:
 *       - Food
 *     summary: Add to favorites
 *     description: Add a restaurant to user's favorites
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - restaurant_id
 *             properties:
 *               restaurant_id:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       200:
 *         description: Added to favorites
 *   get:
 *     tags:
 *       - Food
 *     summary: Get favorites
 *     description: Get user's favorite restaurants
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of favorite restaurants
 */

/**
 * @swagger
 * /api/food/favorites/{restaurant_id}:
 *   delete:
 *     tags:
 *       - Food
 *     summary: Remove from favorites
 *     description: Remove a restaurant from favorites
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: restaurant_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Removed from favorites
 */

/**
 * @swagger
 * /api/food/search-history:
 *   get:
 *     tags:
 *       - Food
 *     summary: Get search history
 *     description: Get user's search history
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 10
 *     responses:
 *       200:
 *         description: Search history
 *   delete:
 *     tags:
 *       - Food
 *     summary: Clear search history
 *     description: Delete all search history
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Search history cleared
 */

// ==================== PAYMENT APIs (5 endpoints) ====================

/**
 * @swagger
 * /api/food/payments/initialize:
 *   post:
 *     tags:
 *       - Food
 *     summary: Initialize payment
 *     description: Create Razorpay order or process wallet/COD payment
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - order_id
 *               - payment_method
 *             properties:
 *               order_id:
 *                 type: string
 *                 format: uuid
 *               payment_method:
 *                 type: string
 *                 enum: [card, upi, netbanking, wallet, cod]
 *                 example: "upi"
 *     responses:
 *       200:
 *         description: Payment initialized
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     razorpay_order_id:
 *                       type: string
 *                     amount:
 *                       type: integer
 *                       description: Amount in paise
 *                     currency:
 *                       type: string
 *                     payment_id:
 *                       type: string
 *                     key_id:
 *                       type: string
 */

/**
 * @swagger
 * /api/food/payments/verify:
 *   post:
 *     tags:
 *       - Food
 *     summary: Verify payment
 *     description: Verify Razorpay payment signature
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - razorpay_order_id
 *               - razorpay_payment_id
 *               - razorpay_signature
 *               - payment_id
 *             properties:
 *               razorpay_order_id:
 *                 type: string
 *               razorpay_payment_id:
 *                 type: string
 *               razorpay_signature:
 *                 type: string
 *               payment_id:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment verified successfully
 */

/**
 * @swagger
 * /api/food/payments/webhook:
 *   post:
 *     tags:
 *       - Food
 *     summary: Payment webhook
 *     description: Handle Razorpay payment webhooks (internal use)
 *     responses:
 *       200:
 *         description: Webhook processed
 */

/**
 * @swagger
 * /api/food/payments/{payment_id}:
 *   get:
 *     tags:
 *       - Food
 *     summary: Get payment details
 *     description: Get details of a specific payment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: payment_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Payment details
 */

/**
 * @swagger
 * /api/food/payments/{payment_id}/refund:
 *   post:
 *     tags:
 *       - Food
 *     summary: Initiate refund
 *     description: Process refund for a payment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: payment_id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *                 description: Partial refund amount (optional)
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Refund initiated
 */

module.exports = {};
