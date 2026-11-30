const express = require("express");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");
const reviewUpload = require("../middleware/reviewUpload");

const {
    createReview,
    getProductReviews,
    getAllReviews,
    deleteReview
} = require("../controllers/reviewController");

const router = express.Router();

// ==========================
// CREATE REVIEW - CUSTOMER
// ==========================
// Customer must be logged in.
// Review image is optional.

router.post(
    "/",
    protect,
    reviewUpload.single("image"),
    createReview
);

// ==========================
// GET ALL REVIEWS - ADMIN
// ==========================
// Only logged-in administrators can view all reviews.

router.get(
    "/admin",
    protect,
    admin,
    getAllReviews
);

// ==========================
// GET PRODUCT REVIEWS - PUBLIC
// ==========================
// Anyone can view reviews for a specific product.

router.get(
    "/product/:productId",
    getProductReviews
);

// ==========================
// DELETE REVIEW - ADMIN
// ==========================
// Only logged-in administrators can delete reviews.

router.delete(
    "/:reviewId",
    protect,
    admin,
    deleteReview
);

module.exports = router;
