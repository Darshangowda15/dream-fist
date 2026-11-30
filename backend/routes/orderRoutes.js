const express = require("express");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const {
    createOrder,
    getMyOrders,
    getOrderById,
    cancelOrder,
    getAllOrders,
    updateOrderStatus
} = require("../controllers/orderController");

const router = express.Router();

// =========================================================
// CUSTOMER — CREATE ORDER
// POST /api/orders
// =========================================================

router.post("/", protect, createOrder);


// =========================================================
// CUSTOMER — GET MY ORDERS
// GET /api/orders
// =========================================================

router.get("/", protect, getMyOrders);


// =========================================================
// CUSTOMER — GET SINGLE ORDER
// GET /api/orders/:id
// =========================================================

router.get("/:id", protect, getOrderById);


// =========================================================
// CUSTOMER — CANCEL ORDER
// PUT /api/orders/:id/cancel
// =========================================================

router.put("/:id/cancel", protect, cancelOrder);


// =========================================================
// ADMIN — GET ALL ORDERS
// GET /api/orders/admin/all
// =========================================================

router.get("/admin/all", protect, admin, getAllOrders);


// =========================================================
// ADMIN — UPDATE ORDER STATUS
// PUT /api/orders/admin/:id
// =========================================================

router.put(
    "/admin/:id",
    protect,
    admin,
    updateOrderStatus
);

module.exports = router;