
const Order = require("../models/order");
const Cart = require("../models/cart");
const Product = require("../models/product");
const Coupon = require("../models/coupon");
const User = require("../models/User");
const FeeSettings = require("../models/feeSettings");
const sendEmail = require("../utils/sendEmail");
const escapeHtml = require("../utils/escapeHtml");

// ==========================
// CREATE ORDER
// ==========================

const createOrder = async (req, res) => {
    try {
        const {
            name,
            phone,
            address,
            city,
            state,
            pincode,
            paymentMethod,
            couponCode
        } = req.body;

        if (!name || !phone || !address || !city || !state || !pincode) {
            return res.status(400).json({
                message: "Please fill all shipping details"
            });
        }

        const cart = await Cart.findOne({
            user: req.user.id
        }).populate("items.product");

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                message: "Cart is empty"
            });
        }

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

        // ==========================
        // COUPON
        // ==========================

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

        // ==========================
        // FEE SETTINGS
        // ==========================

        let feeSettings = await FeeSettings.findOne();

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

        // ==========================
        // FINAL AMOUNT
        // ==========================

        const amountAfterDiscount =
            subtotal - discountAmount;

        const totalFees =
            paymentHandlingFee + platformFee;

        const finalAmount =
            amountAfterDiscount + totalFees;

        // ==========================
        // CREATE ORDER
        // ==========================

        const order = await Order.create({
            user: req.user.id,
            items: orderItems,
            totalAmount: finalAmount,
            paymentHandlingFee,
            platformFee,
            couponCode: appliedCode,
            discountAmount,
            paymentMethod:
                paymentMethod === "Online"
                    ? "Online"
                    : "COD",
            paymentStatus: "Pending",
            shippingAddress: {
                name,
                phone,
                address,
                city,
                state,
                pincode
            }
        });

        // ==========================
        // REDUCE STOCK
        // ==========================

        for (const item of cart.items) {
            await Product.findByIdAndUpdate(
                item.product._id,
                {
                    $inc: {
                        stock: -item.quantity
                    }
                }
            );
        }

        // ==========================
        // CLEAR CART
        // ==========================

        cart.items = [];
        await cart.save();

        // ==========================
        // SEND ORDER EMAILS
        // ==========================

        try {
            const customer = await User.findById(req.user.id);

            // Escape product names before inserting them into HTML.
            const itemsListHtml = orderItems
                .map(
                    (item) =>
                        `<li>${escapeHtml(item.name)} x ${item.quantity} — Rs. ${item.price}</li>`
                )
                .join("");

            const orderNumber = order._id
                .toString()
                .slice(-6)
                .toUpperCase();

            // ==========================
            // CUSTOMER EMAIL
            // ==========================

            if (customer?.email) {
                await sendEmail({
                    to: customer.email,

                    subject: `Order Confirmed — #${orderNumber}`,

                    html: `
                        <h2>Thank you for your order, ${escapeHtml(name)}!</h2>

                        <p>Your order has been placed successfully.</p>

                        <p>
                            <strong>Order ID:</strong>
                            #${orderNumber}
                        </p>

                        <h3>Products</h3>

                        <ul>
                            ${itemsListHtml}
                        </ul>

                        <p>
                            <strong>Subtotal:</strong>
                            Rs. ${subtotal}
                        </p>

                        ${
                            discountAmount > 0
                                ? `
                                <p>
                                    <strong>Discount:</strong>
                                    - Rs. ${discountAmount}
                                </p>
                                `
                                : ""
                        }

                        <p>
                            <strong>Payment Handling Fee:</strong>
                            Rs. ${paymentHandlingFee}
                        </p>

                        <p>
                            <strong>Platform Fee:</strong>
                            Rs. ${platformFee}
                        </p>

                        <p>
                            <strong>Total:</strong>
                            Rs. ${finalAmount}
                        </p>

                        <p>
                            <strong>Payment Method:</strong>
                            ${escapeHtml(order.paymentMethod)}
                        </p>

                        <p>
                            <strong>Delivery Address:</strong><br/>
                            ${escapeHtml(address)}, ${escapeHtml(city)}, ${escapeHtml(state)} - ${escapeHtml(pincode)}
                        </p>

                        <p>
                            We'll notify you once your order ships.
                        </p>

                        <p>— DreamFist</p>
                    `
                });
            }

            // ==========================
            // ADMIN EMAIL
            // ==========================

            await sendEmail({
                to: process.env.EMAIL_USER,

                subject: `🛒 New Order Received — #${orderNumber}`,

                html: `
                    <h2>New order received!</h2>

                    <p>
                        <strong>Customer:</strong>
                        ${escapeHtml(name)}
                        (${escapeHtml(customer?.email || "unknown")})
                    </p>

                    <p>
                        <strong>Phone:</strong>
                        ${escapeHtml(phone)}
                    </p>

                    <h3>Products</h3>

                    <ul>
                        ${itemsListHtml}
                    </ul>

                    <p>
                        <strong>Subtotal:</strong>
                        Rs. ${subtotal}
                    </p>

                    ${
                        discountAmount > 0
                            ? `
                            <p>
                                <strong>Discount:</strong>
                                - Rs. ${discountAmount}
                            </p>
                            `
                            : ""
                    }

                    <p>
                        <strong>Payment Handling Fee:</strong>
                        Rs. ${paymentHandlingFee}
                    </p>

                    <p>
                        <strong>Platform Fee:</strong>
                        Rs. ${platformFee}
                    </p>

                    <p>
                        <strong>Total:</strong>
                        Rs. ${finalAmount}
                    </p>

                    <p>
                        <strong>Payment Method:</strong>
                        ${escapeHtml(order.paymentMethod)}
                    </p>

                    <p>
                        <strong>Delivery Address:</strong><br/>
                        ${escapeHtml(address)}, ${escapeHtml(city)}, ${escapeHtml(state)} - ${escapeHtml(pincode)}
                    </p>
                `
            });
        } catch (emailError) {
            console.error(
                "Order email error:",
                emailError.message
            );

            // Don't fail the order if email fails.
        }

        return res.status(201).json({
            message: "Order placed successfully",
            order
        });
    } catch (error) {
        console.error("Create Order Error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

// ==========================
// GET MY ORDERS
// ==========================

const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.user.id
        })
            .populate("items.product")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            orders
        });
    } catch (error) {
        console.error("Get My Orders Error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

// ==========================
// GET ORDER BY ID
// ==========================

const getOrderById = async (req, res) => {
    try {
        const order = await Order.findOne({
            _id: req.params.id,
            user: req.user.id
        }).populate("items.product");

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        return res.status(200).json({
            order
        });
    } catch (error) {
        console.error("Get Order By ID Error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

// ==========================
// CANCEL ORDER
// ==========================

const cancelOrder = async (req, res) => {
    try {
        const order = await Order.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        if (
            ["Shipped", "Delivered", "Cancelled"].includes(
                order.status
            )
        ) {
            return res.status(400).json({
                message: `Order cannot be cancelled once it is ${order.status}`
            });
        }

        for (const item of order.items) {
            await Product.findByIdAndUpdate(
                item.product,
                {
                    $inc: {
                        stock: item.quantity
                    }
                }
            );
        }

        order.status = "Cancelled";

        await order.save();

        return res.status(200).json({
            message: "Order cancelled successfully",
            order
        });
    } catch (error) {
        console.error("Cancel Order Error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

// ==========================
// GET ALL ORDERS - ADMIN
// ==========================

const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("user", "name email")
            .populate("items.product")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            orders
        });
    } catch (error) {
        console.error("Get All Orders Error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

// ==========================
// UPDATE ORDER STATUS - ADMIN
// ==========================

const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status"
            });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        order.status = status;

        await order.save();

        return res.status(200).json({
            message: "Order status updated successfully",
            order
        });
    } catch (error) {
        console.error("Update Order Status Error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getOrderById,
    cancelOrder,
    getAllOrders,
    updateOrderStatus
};
