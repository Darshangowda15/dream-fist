const express = require("express");
const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const router = express.Router();

const {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    getRelatedProducts
} = require("../controllers/productController");

// ==========================
// ADMIN PRODUCT ACTIONS
// ==========================

// Create product - Admin only
router.post("/", protect, admin, createProduct);

// Get all products - Public
router.get("/", getProducts);

// Get related products - Public
router.get("/related/:id", getRelatedProducts);

// Get single product - Public
router.get("/:id", getProductById);

// Update product - Admin only
router.put("/:id", protect, admin, updateProduct);

// Delete product - Admin only
router.delete("/:id", protect, admin, deleteProduct);

module.exports = router;