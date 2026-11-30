import API from "./axios";

// =========================================================
// COUPONS
// =========================================================

// Admin - create coupon
export const createCoupon = (data) =>
    API.post("/coupons", data);

// Admin - get all coupons
export const getCoupons = () =>
    API.get("/coupons");

// Public - get active coupons
export const getActiveCoupons = () =>
    API.get("/coupons/active");

// Admin - delete coupon
export const deleteCoupon = (id) =>
    API.delete(`/coupons/${id}`);

// Logged-in user - validate coupon
export const validateCoupon = (code) =>
    API.post("/coupons/validate", {
        code
    });

// =========================================================
// FEE SETTINGS
// =========================================================

// Logged-in customer/admin - get current checkout fees
export const getFeeSettings = () =>
    API.get("/coupons/fee-settings");

// Admin - update checkout fees
export const updateFeeSettings = (data) =>
    API.put("/coupons/fee-settings", data);