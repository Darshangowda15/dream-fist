const express = require("express");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const {
    createCoupon,
    getCoupons,
    getActiveCoupons,
    deleteCoupon,
    validateCoupon
} = require("../controllers/couponController");

const {
    getFeeSettings,
    updateFeeSettings
} = require("../controllers/feeSettingsController");

const router = express.Router();

// =========================================================
// PUBLIC
// =========================================================

// Get active coupons
router.get("/active", getActiveCoupons);


// =========================================================
// ADMIN - COUPONS
// =========================================================

// Create coupon
router.post("/", protect, admin, createCoupon);

// Get all coupons
router.get("/", protect, admin, getCoupons);

// Delete coupon
router.delete("/:id", protect, admin, deleteCoupon);


// =========================================================
// CHECKOUT FEE SETTINGS
// =========================================================

// Get current fee settings
// Logged-in users can read these
router.get(
    "/fee-settings",
    protect,
    getFeeSettings
);

// Update fee settings
// Only admin can update these
router.put(
    "/fee-settings",
    protect,
    admin,
    updateFeeSettings
);


// =========================================================
// CUSTOMER - COUPON VALIDATION
// =========================================================

// Validate coupon
router.post(
    "/validate",
    protect,
    validateCoupon
);


module.exports = router;