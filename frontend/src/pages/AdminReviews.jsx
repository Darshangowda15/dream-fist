import { useEffect, useState } from "react";
import API from "../api/axios";
import { deleteReview } from "../api/admin";

function AdminReviews() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const loadReviews = async () => {
        try {
            setLoading(true);

            // Get all products
            const productsResponse = await API.get("/products");

            const products = productsResponse.data.products || [];

            // Get reviews for every product
            const allReviews = [];

            for (const product of products) {
                try {
                    const response = await API.get(
                        `/reviews/product/${product._id}`
                    );

                    const productReviews =
                        response.data.reviews || [];

                    productReviews.forEach((review) => {
                        allReviews.push({
                            ...review,
                            productName: product.name
                        });
                    });
                } catch (error) {
                    console.log(
                        `Failed to load reviews for ${product.name}`
                    );
                }
            }

            setReviews(allReviews);
        } catch (error) {
            console.error(error);

            setMessage(
                error.response?.data?.message ||
                "Failed to load reviews"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReviews();
    }, []);

    const handleDelete = async (reviewId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this review?"
        );

        if (!confirmed) {
            return;
        }

        try {
            await deleteReview(reviewId);

            setMessage("Review deleted successfully.");

            // Remove deleted review from screen
            setReviews((prevReviews) =>
                prevReviews.filter(
                    (review) => review._id !== reviewId
                )
            );
        } catch (error) {
            console.error(error);

            setMessage(
                error.response?.data?.message ||
                "Failed to delete review"
            );
        }
    };

    if (loading) {
        return (
            <div style={{ padding: "32px" }}>
                <h1>Admin Reviews</h1>
                <p>Loading reviews...</p>
            </div>
        );
    }

    return (
        <div style={{ padding: "32px" }}>
            <h1>Admin Reviews</h1>

            {message && (
                <p
                    style={{
                        padding: "10px",
                        backgroundColor: "#f5f5f5",
                        borderRadius: "6px"
                    }}
                >
                    {message}
                </p>
            )}

            {reviews.length === 0 ? (
                <p>No reviews found.</p>
            ) : (
                reviews.map((review) => (
                    <div
                        key={review._id}
                        style={{
                            border: "1px solid #eee",
                            padding: "20px",
                            borderRadius: "8px",
                            marginBottom: "20px"
                        }}
                    >
                        <h3>
                            {review.productName || "Product"}
                        </h3>

                        <p>
                            <strong>Customer:</strong>{" "}
                            {review.user?.name || "Unknown"}
                        </p>

                        <p>
                            <strong>Rating:</strong>{" "}
                            {"★".repeat(review.rating)}
                            {"☆".repeat(5 - review.rating)}
                        </p>

                        <p>
                            <strong>Comment:</strong>{" "}
                            {review.comment || "No comment"}
                        </p>

                        {review.image && (
                            <div style={{ marginTop: "10px" }}>
                                <img
                                    src={review.image}
                                    alt="Review"
                                    style={{
                                        width: "120px",
                                        height: "120px",
                                        objectFit: "cover",
                                        borderRadius: "8px"
                                    }}
                                />
                            </div>
                        )}

                        <button
                            onClick={() =>
                                handleDelete(review._id)
                            }
                            style={{
                                marginTop: "15px",
                                padding: "10px 16px",
                                backgroundColor: "#dc2626",
                                color: "white",
                                border: "none",
                                borderRadius: "6px",
                                cursor: "pointer"
                            }}
                        >
                            Delete Review
                        </button>
                    </div>
                ))
            )}
        </div>
    );
}

export default AdminReviews;