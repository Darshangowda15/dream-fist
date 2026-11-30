import API from "./axios";

// ==========================
// SUBMIT PRODUCT REVIEW
// ==========================
export const createReview = async ({
    productId,
    orderId,
    rating,
    comment,
    image
}) => {
    const formData = new FormData();

    formData.append("productId", productId);
    formData.append("orderId", orderId);
    formData.append("rating", rating);
    formData.append("comment", comment || "");

    if (image) {
        formData.append("image", image);
    }

    console.log("Submitting review...");
    console.log("Product ID:", productId);
    console.log("Order ID:", orderId);
    console.log("Rating:", rating);
    console.log("Comment:", comment);
    console.log("Image:", image);

    return API.post("/reviews", formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    });
};

// ==========================
// GET REVIEWS FOR PRODUCT
// ==========================
export const getProductReviews = (productId) =>
    API.get(`/reviews/product/${productId}`);