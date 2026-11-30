
const express = require("express");
const { rateLimit } = require("express-rate-limit");

const router = express.Router();

const {
    registerUser,
    loginUser
} = require("../controllers/userController");

// Limit repeated login and registration attempts
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many attempts. Please try again in 15 minutes."
    }
});

// Register
router.post("/register", authLimiter, registerUser);

// Login
router.post("/login", authLimiter, loginUser);

module.exports = router;
