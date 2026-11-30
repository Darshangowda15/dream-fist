import API from "./axios";

// =========================================================
// CREATE COD ORDER
// =========================================================

export const createOrder = (data) =>
    API.post("/orders", data);


// =========================================================
// GET MY ORDERS
// =========================================================

export const getMyOrders = () =>
    API.get("/orders");


// =========================================================
// GET SINGLE ORDER
// =========================================================

export const getOrderById = (id) =>
    API.get(`/orders/${id}`);


// =========================================================
// CANCEL ORDER
// =========================================================

export const cancelOrder = (id) =>
    API.put(`/orders/${id}/cancel`);


// =========================================================
// ADMIN — GET ALL ORDERS
// =========================================================

export const getAllOrders = () =>
    API.get("/orders/admin/all");


// =========================================================
// ADMIN — UPDATE ORDER STATUS
// =========================================================

export const updateOrderStatus = (id, status) =>
    API.put(`/orders/admin/${id}`, {
        status
    });