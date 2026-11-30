import API from "./axios";

export const getCart = () => API.get("/cart");
export const addToCart = (productId, quantity) =>
    API.post("/cart", { productId, quantity });
export const removeFromCart = (productId) =>
    API.delete(`/cart/${productId}`);
export const clearCart = () => API.delete("/cart");