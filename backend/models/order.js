const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        items: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product",
                    required: true
                },

                name: {
                    type: String,
                    required: true
                },

                price: {
                    type: Number,
                    required: true
                },

                quantity: {
                    type: Number,
                    required: true,
                    min: 1
                }
            }
        ],

        // =====================================================
        // PRICE & FEES
        // =====================================================

        totalAmount: {
            type: Number,
            required: true
        },

        paymentHandlingFee: {
            type: Number,
            default: 0
        },

        platformFee: {
            type: Number,
            default: 0
        },

        couponCode: {
            type: String,
            default: null
        },

        discountAmount: {
            type: Number,
            default: 0
        },

        status: {
            type: String,
            enum: [
                "Pending",
                "Processing",
                "Shipped",
                "Delivered",
                "Cancelled"
            ],
            default: "Pending"
        },

        paymentMethod: {
            type: String,
            enum: ["COD", "Online"],
            default: "COD"
        },

        paymentStatus: {
            type: String,
            enum: ["Pending", "Paid", "Failed"],
            default: "Pending"
        },

        // =====================================================
        // RAZORPAY ORDER ID
        // =====================================================

        razorpayOrderId: {
            type: String,
            default: null,
            index: true
        },

        // =====================================================
        // RAZORPAY PAYMENT ID
        // IMPORTANT:
        // Do NOT use default: null here.
        // =====================================================

        razorpayPaymentId: {
            type: String,
            unique: true,
            sparse: true
        },

        // =====================================================
        // SHIPPING ADDRESS
        // =====================================================

        shippingAddress: {
            name: {
                type: String,
                required: true
            },

            phone: {
                type: String,
                required: true
            },

            address: {
                type: String,
                required: true
            },

            city: {
                type: String,
                required: true
            },

            state: {
                type: String,
                required: true
            },

            pincode: {
                type: String,
                required: true
            }
        }
    },

    {
        timestamps: true
    }
);

module.exports = mongoose.model("Order", orderSchema);