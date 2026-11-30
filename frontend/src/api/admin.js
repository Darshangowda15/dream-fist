import API from "./axios";

// ==========================
// ADMIN PRODUCT FUNCTIONS
// ==========================

export const createProduct = (data) =>
    API.post("/products", data);

export const updateProduct = (id, data) =>
    API.put(`/products/${id}`, data);

export const deleteProduct = (id) =>
    API.delete(`/products/${id}`);


// ==========================
// ADMIN ORDER FUNCTIONS
// ==========================

// Get all customer orders
export const getAllOrders = () =>
    API.get("/orders/admin/all");

// Update order status
export const updateOrderStatus = (id, status) =>
    API.put(`/orders/admin/${id}`, { status });


// ==========================
// ADMIN REVIEW FUNCTIONS
// ==========================

// Delete review
export const deleteReview = (reviewId) =>
    API.delete(`/reviews/${reviewId}`);