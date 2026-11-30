
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");

dotenv.config();

const connectDB = require("./config/db");

const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const paymentRoutes = require("./routes/payment");
const couponRoutes = require("./routes/couponRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const visitorLeadRoutes = require("./routes/visitorLeadRoutes");

const app = express();

// ==========================
// CONNECT MONGODB
// ==========================
connectDB();

// ==========================
// SECURITY MIDDLEWARE
// ==========================

// Add protective HTTP security headers
app.use(helmet());

// Allow requests from the local DREAM FIST frontend
app.use(
    cors({
        origin: "http://localhost:5173",
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"]
    })
);

// Limit JSON request body size
app.use(express.json({ limit: "100kb" }));

// Serve uploaded review images
app.use("/uploads", express.static("uploads"));

// ==========================
// ROUTES
// ==========================

// User routes
app.use("/api/users", userRoutes);

// Product routes
app.use("/api/products", productRoutes);

// Cart routes
app.use("/api/cart", cartRoutes);

// Order routes
app.use("/api/orders", orderRoutes);

// Payment routes
app.use("/api/payment", paymentRoutes);

// Coupon routes
app.use("/api/coupons", couponRoutes);

// Review routes
app.use("/api/reviews", reviewRoutes);

// Visitor lead routes
app.use("/api/visitor-leads", visitorLeadRoutes);

// ==========================
// TEST ROUTE
// ==========================
app.get("/", (req, res) => {
    res.send("🚀 DREAM FIST Backend is Running...");
});

// ==========================
// START SERVER
// ==========================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
