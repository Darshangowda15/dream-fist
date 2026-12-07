const express = require("express");
const crypto = require("crypto");
const Razorpay = require("razorpay");

const protect = require("../middleware/authMiddleware");

const Order = require("../models/order");
const Cart = require("../models/cart");
const Coupon = require("../models/coupon");
const Product = require("../models/product");
const User = require("../models/User");
const FeeSettings = require("../models/feeSettings");

const sendEmail = require("../utils/sendEmail");

const router = express.Router();

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});


// =========================================================
// CREATE RAZORPAY ORDER
// =========================================================

router.post("/create-order", protect, async (req, res) => {
    try {
        const {
            name,
            phone,
            address,
            city,
            state,
            pincode,
            couponCode
        } = req.body;

        // =====================================================
        // VALIDATE SHIPPING DETAILS
        // =====================================================

        if (
            !name ||
            !phone ||
            !address ||
            !city ||
            !state ||
            !pincode
        ) {
            return res.status(400).json({
                message: "Please fill all shipping details"
            });
        }

        // =====================================================
        // GET USER CART
        // =====================================================

        const cart = await Cart.findOne({
            user: req.user.id
        }).populate("items.product");

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                message: "Cart is empty"
            });
        }

        // =====================================================
        // CALCULATE CART SUBTOTAL ON SERVER
        // =====================================================

        let subtotal = 0;

        const orderItems = [];

        for (const item of cart.items) {
            const product = item.product;

            if (!product) {
                return res.status(404).json({
                    message: "Product not found"
                });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    message: `Not enough stock for ${product.name}`
                });
            }

            subtotal += product.price * item.quantity;

            orderItems.push({
                product: product._id,
                name: product.name,
                price: product.price,
                quantity: item.quantity
            });
        }

        // =====================================================
        // COUPON
        // =====================================================

        let discountAmount = 0;
        let appliedCode = null;

        if (couponCode) {
            const coupon = await Coupon.findOne({
                code: couponCode.toUpperCase(),
                isActive: true
            });

            if (coupon) {
                discountAmount = Math.round(
                    (subtotal * coupon.discountPercent) / 100
                );

                appliedCode = coupon.code;
            }
        }

        // =====================================================
        // GET CURRENT FEE SETTINGS
        // =====================================================

        let feeSettings = await FeeSettings.findOne();

        // Create default settings if none exist
        if (!feeSettings) {
            feeSettings = await FeeSettings.create({
                paymentHandlingFee: 7,
                platformFee: 9
            });
        }

        const paymentHandlingFee =
            feeSettings.paymentHandlingFee;

        const platformFee =
            feeSettings.platformFee;

        // =====================================================
        // PRICE AFTER COUPON
        // =====================================================

        const amountAfterDiscount =
            subtotal - discountAmount;

        if (amountAfterDiscount <= 0) {
            return res.status(400).json({
                message: "Invalid payment amount"
            });
        }

        // =====================================================
        // ADD CURRENT FEES
        // =====================================================

        const totalFees =
            paymentHandlingFee + platformFee;

        const finalAmount =
            amountAfterDiscount + totalFees;

        // =====================================================
        // CREATE RAZORPAY ORDER
        // =====================================================

        const razorpayOrder = await razorpay.orders.create({
            amount: Math.round(finalAmount * 100),
            currency: "INR",
            receipt: `df_${Date.now()}`,
            notes: {
                userId: req.user.id.toString(),
                paymentHandlingFee:
                    paymentHandlingFee.toString(),
                platformFee:
                    platformFee.toString()
            }
        });

        // =====================================================
        // CREATE PENDING DREAMFIST ORDER
        // =====================================================

        const order = await Order.create({
            user: req.user.id,

            items: orderItems,

            // Actual amount customer has to pay
            totalAmount: finalAmount,

            // Fee breakdown
            paymentHandlingFee,

            platformFee,

            couponCode: appliedCode,
            discountAmount,

            status: "Pending",

            paymentMethod: "Online",
            paymentStatus: "Pending",

            razorpayOrderId: razorpayOrder.id,

            shippingAddress: {
                name,
                phone,
                address,
                city,
                state,
                pincode
            }
        });

        // =====================================================
        // SEND DATA TO FRONTEND
        // =====================================================

        res.status(200).json({
            success: true,

            // Razorpay Checkout
            id: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,

            // Public key only
            key: process.env.RAZORPAY_KEY_ID,

            // MongoDB order
            orderId: order._id,

            // Price breakdown for frontend
            subtotal,
            discountAmount,
            paymentHandlingFee,
            platformFee,
            totalFees,
            finalAmount
        });

    } catch (error) {
        console.error(
            "Create Razorpay Order Error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Unable to start payment"
        });
    }
});


// =========================================================
// VERIFY RAZORPAY PAYMENT
// =========================================================

router.post("/verify", protect, async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        // =====================================================
        // VALIDATE PAYMENT INFORMATION
        // =====================================================

        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Incomplete payment information"
            });
        }

        // =====================================================
        // FIND OUR LOCAL ORDER
        // =====================================================

        const order = await Order.findOne({
            razorpayOrderId: razorpay_order_id,
            user: req.user.id
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Payment order not found"
            });
        }

        // =====================================================
        // ALREADY PAID
        // =====================================================

        if (order.paymentStatus === "Paid") {
            return res.status(200).json({
                success: true,
                message: "Payment already verified",
                order
            });
        }

        // =====================================================
        // VERIFY SIGNATURE
        // =====================================================

        const generatedSignature = crypto
            .createHmac(
                "sha256",
                process.env.RAZORPAY_KEY_SECRET
            )
            .update(
                `${order.razorpayOrderId}|${razorpay_payment_id}`
            )
            .digest("hex");

        const isValid =
            generatedSignature === razorpay_signature;

        if (!isValid) {
            order.paymentStatus = "Failed";

            await order.save();

            return res.status(400).json({
                success: false,
                message: "Payment verification failed"
            });
        }

        // =====================================================
        // FETCH PAYMENT FROM RAZORPAY
        // =====================================================

        const payment =
            await razorpay.payments.fetch(
                razorpay_payment_id
            );

        // =====================================================
        // PAYMENT MUST BELONG TO OUR RAZORPAY ORDER
        // =====================================================

        if (
            payment.order_id !==
            order.razorpayOrderId
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment order mismatch"
            });
        }

        // =====================================================
        // VERIFY AMOUNT
        // =====================================================

        const expectedAmount =
            Math.round(order.totalAmount * 100);

        if (
            Number(payment.amount) !==
            expectedAmount
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment amount mismatch"
            });
        }

        // =====================================================
        // PAYMENT MUST BE CAPTURED
        // =====================================================

        if (payment.status !== "captured") {
            return res.status(400).json({
                success: false,
                message:
                    "Payment is not captured yet. Please contact support."
            });
        }

        // =====================================================
        // MARK ORDER AS PAID
        // =====================================================

        order.paymentStatus = "Paid";

        order.razorpayPaymentId =
            razorpay_payment_id;

        await order.save();

        // =====================================================
        // REDUCE STOCK
        // =====================================================

        for (const item of order.items) {
            const product =
                await Product.findById(
                    item.product
                );

            if (!product) {
                console.error(
                    `Product ${item.product} not found after payment`
                );

                continue;
            }

            if (
                product.stock <
                item.quantity
            ) {
                console.error(
                    `Stock problem after payment for ${product.name}`
                );

                continue;
            }

            await Product.findByIdAndUpdate(
                item.product,
                {
                    $inc: {
                        stock: -item.quantity
                    }
                }
            );
        }

        // =====================================================
        // CLEAR CART
        // =====================================================

        const cart = await Cart.findOne({
            user: req.user.id
        });

        if (cart) {
            cart.items = [];

            await cart.save();
        }

        // =====================================================
        // SEND EMAILS
        // =====================================================

        try {
            const customer =
                await User.findById(
                    req.user.id
                );

            const itemsListHtml =
                order.items
                    .map(
                        item =>
                            `<li>${item.name} x ${item.quantity} — Rs. ${item.price}</li>`
                    )
                    .join("");

            // =================================================
            // CUSTOMER EMAIL
            // =================================================

            if (customer?.email) {
                await sendEmail({
                    to: customer.email,

                    subject:
                        `Order Confirmed — #${order._id
                            .toString()
                            .slice(-6)
                            .toUpperCase()}`,

                    html: `
                        <h2>
                            Thank you for your order,
                            ${order.shippingAddress.name}!
                        </h2>

                        <p>
                            Your payment has been successfully received.
                        </p>

                        <p>
                            <strong>Order ID:</strong>
                            #${order._id
                                .toString()
                                .slice(-6)
                                .toUpperCase()}
                        </p>

                        <ul>
                            ${itemsListHtml}
                        </ul>

                        <hr/>

                        <p>
                            <strong>Subtotal:</strong>
                            Rs. ${
                                order.totalAmount -
                                order.paymentHandlingFee -
                                order.platformFee +
                                order.discountAmount
                            }
                        </p>

                        ${
                            order.discountAmount > 0
                                ? `
                                    <p>
                                        <strong>Coupon Discount:</strong>
                                        - Rs. ${order.discountAmount}
                                    </p>
                                `
                                : ""
                        }

                        <p>
                            <strong>Payment Handling Fee:</strong>
                            Rs. ${order.paymentHandlingFee}
                        </p>

                        <p>
                            <strong>Platform Fee:</strong>
                            Rs. ${order.platformFee}
                        </p>

                        <p>
                            <strong>Total Paid:</strong>
                            Rs. ${order.totalAmount}
                        </p>

                        <p>
                            <strong>Payment:</strong>
                            Paid Online
                        </p>

                        <p>
                            <strong>Razorpay Payment ID:</strong>
                            ${razorpay_payment_id}
                        </p>

                        <p>
                            <strong>Delivery Address:</strong><br/>
                            ${order.shippingAddress.address},
                            ${order.shippingAddress.city},
                            ${order.shippingAddress.state} -
                            ${order.shippingAddress.pincode}
                        </p>

                        <p>
                            We'll notify you once your order ships.
                        </p>

                        <p>
                            — DreamFist
                        </p>
                    `
                });
            }

            // =================================================
            // ADMIN EMAIL
            // =================================================

            await sendEmail({
                to: process.env.EMAIL_USER,

                subject:
                    `🛒 Paid Order Received — #${order._id
                        .toString()
                        .slice(-6)
                        .toUpperCase()}`,

                html: `
                    <h2>
                        New paid order received!
                    </h2>

                    <p>
                        <strong>Customer:</strong>
                        ${order.shippingAddress.name}
                        (${customer?.email || "unknown"})
                    </p>

                    <p>
                        <strong>Phone:</strong>
                        ${order.shippingAddress.phone}
                    </p>

                    <ul>
                        ${itemsListHtml}
                    </ul>

                    <hr/>

                    <p>
                        <strong>Subtotal:</strong>
                        Rs. ${
                            order.totalAmount -
                            order.paymentHandlingFee -
                            order.platformFee +
                            order.discountAmount
                        }
                    </p>

                    ${
                        order.discountAmount > 0
                            ? `
                                <p>
                                    <strong>Coupon Discount:</strong>
                                    - Rs. ${order.discountAmount}
                                </p>
                            `
                            : ""
                    }

                    <p>
                        <strong>Payment Handling Fee:</strong>
                        Rs. ${order.paymentHandlingFee}
                    </p>

                    <p>
                        <strong>Platform Fee:</strong>
                        Rs. ${order.platformFee}
                    </p>

                    <p>
                        <strong>Total Paid:</strong>
                        Rs. ${order.totalAmount}
                    </p>

                    <p>
                        <strong>Payment Status:</strong>
                        PAID
                    </p>

                    <p>
                        <strong>Razorpay Payment ID:</strong>
                        ${razorpay_payment_id}
                    </p>
                `
            });

        } catch (emailError) {
            console.error(
                "Payment email error:",
                emailError.message
            );
        }

        // =====================================================
        // SUCCESS
        // =====================================================

        res.status(200).json({
            success: true,
            message: "Payment verified successfully",
            order
        });

    } catch (error) {
        console.error(
            "Payment Verification Error:",
            error
        );

        res.status(500).json({
            success: false,
            message:
                "Payment verification failed. Please contact support."
        });
    }
});


module.exports = router;