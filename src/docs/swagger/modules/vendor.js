/**
 * @swagger
 * tags:
 *   - name: Vendor Dashboard
 *     description: Restaurant owner/vendor dashboard APIs for managing restaurant, menu, and orders
 */

/**
 * @swagger
 * /api/food/vendor/dashboard:
 *   get:
 *     tags:
 *       - Vendor Dashboard
 *     summary: Get vendor dashboard overview
 *     description: Get dashboard metrics including today's orders, revenue, pending orders, and menu stats
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard overview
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
 *                     restaurant:
 *                       type: object
 *                       properties:
 *                         restaurant_id:
 *                           type: string
 *                         restaurant_name:
 *                           type: string
 *                         is_open:
 *                           type: boolean
 *                         average_rating:
 *                           type: string
 *                         total_reviews:
 *                           type: integer
 *                     today:
 *                       type: object
 *                       properties:
 *                         orders_count:
 *                           type: integer
 *                         revenue:
 *                           type: string
 *                         pending_orders:
 *                           type: integer
 *                         active_orders:
 *                           type: integer
 *                     menu:
 *                       type: object
 *                       properties:
 *                         total_items:
 *                           type: integer
 *                         unavailable_items:
 *                           type: integer
 *                         available_items:
 *                           type: integer
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         description: Not a vendor account
 */

/**
 * @swagger
 * /api/food/vendor/profile:
 *   get:
 *     tags:
 *       - Vendor Dashboard
 *     summary: Get restaurant profile
 *     description: Get complete restaurant profile including timings and delivery zones
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Restaurant profile
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Restaurant'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *
 *   put:
 *     tags:
 *       - Vendor Dashboard
 *     summary: Update restaurant profile
 *     description: Update restaurant details like name, description, cuisine types, etc.
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               restaurant_name:
 *                 type: string
 *                 example: "Pizza Palace Deluxe"
 *               description:
 *                 type: string
 *                 example: "Authentic Italian pizzas with fresh ingredients"
 *               phone:
 *                 type: string
 *                 example: "+919876543210"
 *               email:
 *                 type: string
 *                 example: "contact@pizzapalace.com"
 *               minimum_order_amount:
 *                 type: number
 *                 example: 150.00
 *               delivery_time_minutes:
 *                 type: integer
 *                 example: 35
 *               cuisine_types:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Pizza", "Italian", "Fast Food"]
 *               is_pure_veg:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */

/**
 * @swagger
 * /api/food/vendor/status:
 *   patch:
 *     tags:
 *       - Vendor Dashboard
 *     summary: Toggle restaurant open/close status
 *     description: Open or close the restaurant for new orders
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - is_open
 *             properties:
 *               is_open:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Status updated successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */

/**
 * @swagger
 * /api/food/vendor/menu:
 *   get:
 *     tags:
 *       - Vendor Dashboard
 *     summary: Get vendor's menu
 *     description: Get all menu items grouped by category with optional filters
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: is_available
 *         schema:
 *           type: boolean
 *         description: Filter by availability
 *       - in: query
 *         name: is_vegetarian
 *         schema:
 *           type: boolean
 *         description: Filter vegetarian items
 *       - in: query
 *         name: category_id
 *         schema:
 *           type: string
 *         description: Filter by category ID
 *     responses:
 *       200:
 *         description: Menu items grouped by category
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   additionalProperties:
 *                     type: array
 *                     items:
 *                       $ref: '#/components/schemas/MenuItem'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */

/**
 * @swagger
 * /api/food/vendor/menu/items:
 *   post:
 *     tags:
 *       - Vendor Dashboard
 *     summary: Add new menu item
 *     description: Create a new menu item for the restaurant
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - item_name
 *               - price
 *               - category_id
 *             properties:
 *               item_name:
 *                 type: string
 *                 example: "Margherita Pizza"
 *               description:
 *                 type: string
 *                 example: "Classic pizza with tomato sauce and mozzarella"
 *               price:
 *                 type: number
 *                 example: 299.00
 *               discount_percentage:
 *                 type: number
 *                 example: 10.00
 *               category_id:
 *                 type: string
 *                 format: uuid
 *               is_vegetarian:
 *                 type: boolean
 *                 example: true
 *               is_available:
 *                 type: boolean
 *                 example: true
 *               item_image_url:
 *                 type: string
 *                 example: "https://example.com/pizza.jpg"
 *               preparation_time_minutes:
 *                 type: integer
 *                 example: 20
 *     responses:
 *       201:
 *         description: Menu item created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/MenuItem'
 *       400:
 *         description: Missing required fields
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */

/**
 * @swagger
 * /api/food/vendor/menu/items/{itemId}:
 *   put:
 *     tags:
 *       - Vendor Dashboard
 *     summary: Update menu item
 *     description: Update an existing menu item's details
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               item_name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               discount_percentage:
 *                 type: number
 *               is_vegetarian:
 *                 type: boolean
 *               is_available:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Menu item updated successfully
 *       404:
 *         description: Menu item not found
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *
 *   delete:
 *     tags:
 *       - Vendor Dashboard
 *     summary: Delete menu item
 *     description: Remove a menu item from the restaurant
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Menu item deleted successfully
 *       404:
 *         description: Menu item not found
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */

/**
 * @swagger
 * /api/food/vendor/menu/items/{itemId}/availability:
 *   patch:
 *     tags:
 *       - Vendor Dashboard
 *     summary: Toggle menu item availability
 *     description: Mark menu item as available or unavailable
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - is_available
 *             properties:
 *               is_available:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       200:
 *         description: Availability updated successfully
 *       400:
 *         description: Invalid request
 *       404:
 *         description: Menu item not found
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */

/**
 * @swagger
 * /api/food/vendor/orders:
 *   get:
 *     tags:
 *       - Vendor Dashboard
 *     summary: Get vendor's orders
 *     description: Get all orders for the restaurant with pagination and filters
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, confirmed, preparing, ready, out_for_delivery, delivered, cancelled]
 *         description: Filter by order status
 *       - in: query
 *         name: payment_status
 *         schema:
 *           type: string
 *           enum: [pending, paid, failed]
 *         description: Filter by payment status
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         example: "2024-01-01"
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         example: "2024-12-31"
 *     responses:
 *       200:
 *         description: List of orders
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Order'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total_pages:
 *                       type: integer
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */

/**
 * @swagger
 * /api/food/vendor/orders/{orderId}:
 *   get:
 *     tags:
 *       - Vendor Dashboard
 *     summary: Get order details
 *     description: Get complete details of a specific order
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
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
 *       404:
 *         description: Order not found
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */

/**
 * @swagger
 * /api/food/vendor/orders/{orderId}/status:
 *   patch:
 *     tags:
 *       - Vendor Dashboard
 *     summary: Update order status
 *     description: Change order status (confirmed -> preparing -> ready -> out_for_delivery -> delivered)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [confirmed, preparing, ready, out_for_delivery, delivered, cancelled]
 *                 example: "preparing"
 *     responses:
 *       200:
 *         description: Order status updated successfully
 *       400:
 *         description: Invalid status transition
 *       404:
 *         description: Order not found
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */

/**
 * @swagger
 * /api/food/vendor/orders/{orderId}/accept:
 *   post:
 *     tags:
 *       - Vendor Dashboard
 *     summary: Accept pending order
 *     description: Accept a pending order and optionally set preparation time
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               preparation_time:
 *                 type: integer
 *                 description: Estimated preparation time in minutes
 *                 example: 25
 *     responses:
 *       200:
 *         description: Order accepted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Order'
 *       404:
 *         description: Order not found or already processed
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */

/**
 * @swagger
 * /api/food/vendor/orders/{orderId}/reject:
 *   post:
 *     tags:
 *       - Vendor Dashboard
 *     summary: Reject pending order
 *     description: Reject a pending order with reason (will initiate refund if paid)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *                 example: "Item out of stock"
 *     responses:
 *       200:
 *         description: Order rejected successfully
 *       400:
 *         description: Missing rejection reason
 *       404:
 *         description: Order not found or already processed
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */

/**
 * @swagger
 * /api/food/vendor/analytics:
 *   get:
 *     tags:
 *       - Vendor Dashboard
 *     summary: Get vendor analytics
 *     description: Get sales analytics, revenue reports, and popular items for a date range
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         example: "2024-01-01"
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         example: "2024-12-31"
 *     responses:
 *       200:
 *         description: Analytics data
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
 *                     period:
 *                       type: object
 *                       properties:
 *                         start_date:
 *                           type: string
 *                         end_date:
 *                           type: string
 *                     summary:
 *                       type: object
 *                       properties:
 *                         total_orders:
 *                           type: integer
 *                         completed_orders:
 *                           type: integer
 *                         cancelled_orders:
 *                           type: integer
 *                         cancellation_rate:
 *                           type: string
 *                         total_revenue:
 *                           type: string
 *                         average_order_value:
 *                           type: string
 *                     popular_items:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           item_name:
 *                             type: string
 *                           quantity_sold:
 *                             type: integer
 *                           revenue:
 *                             type: number
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */

module.exports = {};
