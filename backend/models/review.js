    const mongoose = require("mongoose");

    const reviewSchema = new mongoose.Schema(
        {
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Product",
                required: true
            },

            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
                required: true
            },

            order: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Order",
                required: true
            },

            rating: {
                type: Number,
                required: true,
                min: 1,
                max: 5
            },

            comment: {
                type: String,
                default: ""
            },

            // Customer uploaded review image
            image: {
                type: String,
                default: ""
            }
        },
        {
            timestamps: true
        }
    );

    // One customer can review a particular product only once per order
    reviewSchema.index(
        { product: 1, user: 1, order: 1 },
        { unique: true }
    );

    module.exports = mongoose.model("Review", reviewSchema);