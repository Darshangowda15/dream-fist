const express = require("express");
const protect = require("../middleware/authMiddleware");

const {
    getCart,
    addToCart,
    removeFromCart,
    clearCart
} = require("../controllers/cartController");

const router = express.Router();

// Get current user's cart
router.get("/", protect, getCart);

// Add product to cart
router.post("/", protect, addToCart);

// Remove product from cart
router.delete("/:productId", protect, removeFromCart);

// Clear cart
router.delete("/", protect, clearCart);

module.exports = router;