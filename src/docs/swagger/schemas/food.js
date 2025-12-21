/**
 * @swagger
 * components:
 *   schemas:
 *     Restaurant:
 *       type: object
 *       properties:
 *         restaurant_id:
 *           type: string
 *           format: uuid
 *           example: "27d27911-9eeb-4dae-bb87-02694be1c822"
 *         restaurant_name:
 *           type: string
 *           example: "Pizza Palace"
 *         cuisine_types:
 *           type: array
 *           items:
 *             type: string
 *           example: ["Pizza", "Italian"]
 *         average_rating:
 *           type: number
 *           format: float
 *           example: 4.5
 *         total_ratings:
 *           type: integer
 *           example: 250
 *         is_open:
 *           type: boolean
 *           example: true
 *         delivery_time_minutes:
 *           type: integer
 *           example: 30
 *         minimum_order_amount:
 *           type: number
 *           format: decimal
 *           example: 100.00
 *         restaurant_image_url:
 *           type: string
 *           example: "https://example.com/restaurant.jpg"
 *         distance_km:
 *           type: number
 *           format: float
 *           example: 2.5
 *
 *     MenuItem:
 *       type: object
 *       properties:
 *         item_id:
 *           type: string
 *           format: uuid
 *         item_name:
 *           type: string
 *           example: "Margherita Pizza"
 *         description:
 *           type: string
 *           example: "Classic pizza with tomato sauce and mozzarella"
 *         price:
 *           type: number
 *           format: decimal
 *           example: 299.00
 *         discount_percentage:
 *           type: number
 *           format: decimal
 *           example: 10.00
 *         final_price:
 *           type: number
 *           format: decimal
 *           example: 269.10
 *         is_vegetarian:
 *           type: boolean
 *           example: true
 *         is_available:
 *           type: boolean
 *           example: true
 *         average_rating:
 *           type: number
 *           format: float
 *           example: 4.3
 *         item_image_url:
 *           type: string
 *           example: "https://example.com/pizza.jpg"
 *
 *     Cart:
 *       type: object
 *       properties:
 *         cart_id:
 *           type: string
 *           format: uuid
 *         user_id:
 *           type: string
 *           format: uuid
 *         restaurant_id:
 *           type: string
 *           format: uuid
 *         restaurant:
 *           $ref: '#/components/schemas/Restaurant'
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/CartItem'
 *         items_count:
 *           type: integer
 *           example: 3
 *         subtotal:
 *           type: number
 *           format: decimal
 *           example: 450.00
 *         discount_amount:
 *           type: number
 *           format: decimal
 *           example: 45.00
 *         coupon_code:
 *           type: string
 *           example: "SAVE10"
 *
 *     CartItem:
 *       type: object
 *       properties:
 *         cart_item_id:
 *           type: string
 *           format: uuid
 *         item_id:
 *           type: string
 *           format: uuid
 *         menu_item:
 *           $ref: '#/components/schemas/MenuItem'
 *         quantity:
 *           type: integer
 *           example: 2
 *         unit_price:
 *           type: number
 *           format: decimal
 *           example: 299.00
 *         item_total:
 *           type: number
 *           format: decimal
 *           example: 598.00
 *         customizations:
 *           type: object
 *           example: { "size": "Large", "extra_cheese": true }
 *         special_instructions:
 *           type: string
 *           example: "Extra spicy"
 *
 *     Order:
 *       type: object
 *       properties:
 *         order_id:
 *           type: string
 *           format: uuid
 *         user_id:
 *           type: string
 *           format: uuid
 *         restaurant_id:
 *           type: string
 *           format: uuid
 *         restaurant:
 *           type: object
 *           properties:
 *             restaurant_id:
 *               type: string
 *             restaurant_name:
 *               type: string
 *             phone:
 *               type: string
 *         order_status:
 *           type: string
 *           enum: [pending, confirmed, preparing, ready, out_for_delivery, delivered, cancelled]
 *           example: "confirmed"
 *         payment_status:
 *           type: string
 *           enum: [pending, paid, failed]
 *           example: "paid"
 *         payment_method:
 *           type: string
 *           enum: [card, upi, netbanking, wallet, cod]
 *           example: "upi"
 *         subtotal:
 *           type: number
 *           format: decimal
 *           example: 450.00
 *         discount_amount:
 *           type: number
 *           format: decimal
 *           example: 45.00
 *         delivery_fee:
 *           type: number
 *           format: decimal
 *           example: 20.00
 *         platform_fee:
 *           type: number
 *           format: decimal
 *           example: 5.00
 *         gst_amount:
 *           type: number
 *           format: decimal
 *           example: 21.50
 *         total_amount:
 *           type: number
 *           format: decimal
 *           example: 451.50
 *         delivery_address:
 *           type: string
 *           example: "123 Main St, Delhi"
 *         estimated_delivery_time:
 *           type: string
 *           format: date-time
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/OrderItem'
 *         created_at:
 *           type: string
 *           format: date-time
 *
 *     OrderItem:
 *       type: object
 *       properties:
 *         item_id:
 *           type: string
 *           format: uuid
 *         item_name:
 *           type: string
 *           example: "Margherita Pizza"
 *         quantity:
 *           type: integer
 *           example: 2
 *         unit_price:
 *           type: number
 *           format: decimal
 *           example: 299.00
 *         item_total:
 *           type: number
 *           format: decimal
 *           example: 598.00
 *         customizations:
 *           type: object
 *
 *     Coupon:
 *       type: object
 *       properties:
 *         coupon_id:
 *           type: string
 *           format: uuid
 *         coupon_code:
 *           type: string
 *           example: "SAVE10"
 *         description:
 *           type: string
 *           example: "Get 10% off on orders above ₹200"
 *         discount_type:
 *           type: string
 *           enum: [percentage, fixed]
 *           example: "percentage"
 *         discount_value:
 *           type: number
 *           format: decimal
 *           example: 10.00
 *         min_order_amount:
 *           type: number
 *           format: decimal
 *           example: 200.00
 *         max_discount_amount:
 *           type: number
 *           format: decimal
 *           example: 100.00
 *         valid_from:
 *           type: string
 *           format: date-time
 *         valid_until:
 *           type: string
 *           format: date-time
 *         is_active:
 *           type: boolean
 *           example: true
 *         can_use:
 *           type: boolean
 *           example: true
 *
 *     Review:
 *       type: object
 *       properties:
 *         review_id:
 *           type: string
 *           format: uuid
 *         user_id:
 *           type: string
 *           format: uuid
 *         restaurant_id:
 *           type: string
 *           format: uuid
 *         order_id:
 *           type: string
 *           format: uuid
 *         rating:
 *           type: integer
 *           minimum: 1
 *           maximum: 5
 *           example: 4
 *         review_text:
 *           type: string
 *           example: "Great food and quick delivery!"
 *         images:
 *           type: array
 *           items:
 *             type: string
 *           example: ["https://example.com/review1.jpg"]
 *         likes_count:
 *           type: integer
 *           example: 15
 *         created_at:
 *           type: string
 *           format: date-time
 *
 *     Payment:
 *       type: object
 *       properties:
 *         payment_id:
 *           type: string
 *           format: uuid
 *         order_id:
 *           type: string
 *           format: uuid
 *         payment_method:
 *           type: string
 *           enum: [card, upi, netbanking, wallet, cod]
 *           example: "upi"
 *         payment_gateway:
 *           type: string
 *           example: "razorpay"
 *         amount:
 *           type: number
 *           format: decimal
 *           example: 451.50
 *         payment_status:
 *           type: string
 *           enum: [pending, completed, failed, refunded]
 *           example: "completed"
 *         razorpay_order_id:
 *           type: string
 *           example: "order_abc123xyz"
 *         razorpay_payment_id:
 *           type: string
 *           example: "pay_xyz789abc"
 *
 *     Error:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Error message"
 *         timestamp:
 *           type: string
 *           format: date-time
 *
 *     SuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "Operation successful"
 *         data:
 *           type: object
 *         timestamp:
 *           type: string
 *           format: date-time
 */

module.exports = {};
