const Coupon = require("../models/coupon");

const createCoupon = async (req, res) => {
    try {
        const { code, discountPercent } = req.body;
        if (!code || !discountPercent) {
            return res.status(400).json({ message: "Please provide code and discount percent" });
        }
        const existing = await Coupon.findOne({ code: code.toUpperCase() });
        if (existing) return res.status(400).json({ message: "Coupon code already exists" });
        const coupon = await Coupon.create({ code, discountPercent });
        res.status(201).json({ message: "Coupon created successfully", coupon });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

const getCoupons = async (req, res) => {
    try {
        const coupons = await Coupon.find().sort({ createdAt: -1 });
        res.status(200).json({ coupons });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Public — anyone (even logged out) can see active coupons for the banner
const getActiveCoupons = async (req, res) => {
    try {
        const coupons = await Coupon.find({ isActive: true }).sort({ createdAt: -1 });
        res.status(200).json({ coupons });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

const deleteCoupon = async (req, res) => {
    try {
        const coupon = await Coupon.findByIdAndDelete(req.params.id);
        if (!coupon) return res.status(404).json({ message: "Coupon not found" });
        res.status(200).json({ message: "Coupon deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

const validateCoupon = async (req, res) => {
    try {
        const { code } = req.body;
        if (!code) return res.status(400).json({ message: "Please provide a coupon code" });
        const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
        if (!coupon) return res.status(404).json({ message: "Invalid or inactive coupon code" });
        res.status(200).json({ message: "Coupon applied", discountPercent: coupon.discountPercent });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

module.exports = { createCoupon, getCoupons, getActiveCoupons, deleteCoupon, validateCoupon };