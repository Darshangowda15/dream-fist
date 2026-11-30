
const Review = require("../models/review");
const Order = require("../models/order");
const fs = require("fs");
const path = require("path");

// CREATE PRODUCT REVIEW
const createReview = async (req, res) => {
    try {
        const { productId, orderId, rating, comment } = req.body;

        if (!productId || !orderId || !rating) {
            return res.status(400).json({
                message: "Product, order and rating are required"
            });
        }

        const numericRating = Number(rating);

        if (
            !Number.isInteger(numericRating) ||
            numericRating < 1 ||
            numericRating > 5
        ) {
            return res.status(400).json({
                message: "Rating must be an integer between 1 and 5"
            });
        }

        const order = await Order.findOne({
            _id: orderId,
            user: req.user.id
        });

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        if (order.status !== "Delivered") {
            return res.status(400).json({
                message: "You can review the product only after it is delivered"
            });
        }

        const purchasedProduct = order.items.find(
            item => item.product.toString() === productId
        );

        if (!purchasedProduct) {
            return res.status(400).json({
                message: "You can review only products from this order"
            });
        }

        const existingReview = await Review.findOne({
            product: productId,
            user: req.user.id,
            order: orderId
        });

        if (existingReview) {
            return res.status(400).json({
                message: "You have already reviewed this product"
            });
        }

        const image = req.file
            ? `/uploads/reviews/${req.file.filename}`
            : "";

        const review = await Review.create({
            product: productId,
            user: req.user.id,
            order: orderId,
            rating: numericRating,
            comment: comment || "",
            image
        });

        return res.status(201).json({
            message: "Review submitted successfully",
            review
        });
    } catch (error) {
        console.error("Create Review Error:", error);

        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

// GET REVIEWS FOR ONE PRODUCT
const getProductReviews = async (req, res) => {
    try {
        const reviews = await Review.find({
            product: req.params.productId
        })
            .populate("user", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({ reviews });
    } catch (error) {
        console.error("Get Product Reviews Error:", error);

        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

// GET ALL REVIEWS - ADMIN
const getAllReviews = async (req, res) => {
    try {
        const reviews = await Review.find()
            .populate("user", "name email")
            .populate("product", "name title")
            .sort({ createdAt: -1 });

        return res.status(200).json({ reviews });
    } catch (error) {
        console.error("Get All Reviews Error:", error);

        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

// DELETE REVIEW - ADMIN
const deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.reviewId);

        if (!review) {
            return res.status(404).json({
                message: "Review not found"
            });
        }

        // Remove the uploaded review image when stored locally.
        if (review.image) {
            const imagePath = path.join(
                __dirname,
                "..",
                review.image.replace(/^\/+/, "")
            );

            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }

        await Review.findByIdAndDelete(review._id);

        return res.status(200).json({
            message: "Review deleted successfully"
        });
    } catch (error) {
        console.error("Delete Review Error:", error);

        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

module.exports = {
    createReview,
    getProductReviews,
    getAllReviews,
    deleteReview
};
