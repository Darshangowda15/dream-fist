import { useEffect, useState } from "react";
import { getMyOrders, cancelOrder } from "../api/orders";
import { createReview } from "../api/reviews";
import OrderProgress from "../components/OrderProgress";
import "./MyOrders.css";

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);

    const [reviewData, setReviewData] = useState({});

    // =========================================================
    // LOAD ORDERS
    // =========================================================

    const loadOrders = async () => {
        try {
            const res = await getMyOrders();

            console.log("MY ORDERS RESPONSE:", res.data);

            const receivedOrders = Array.isArray(res.data.orders)
                ? res.data.orders
                : [];

            setOrders(receivedOrders);
            setMessage("");
        } catch (err) {
            console.error("LOAD ORDERS ERROR:", err);
            console.error("SERVER RESPONSE:", err.response?.data);
            console.error("STATUS:", err.response?.status);

            setOrders([]);

            setMessage(
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                "Failed to load orders"
            );
        } finally {
            setLoading(false);
        }
    };

    // =========================================================
    // FIRST LOAD + AUTO REFRESH
    // =========================================================

    useEffect(() => {
        loadOrders();

        const interval = setInterval(() => {
            loadOrders();
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    // =========================================================
    // CANCEL ORDER
    // =========================================================

    const handleCancel = async (orderId) => {
        const confirmCancel = window.confirm(
            "Are you sure you want to cancel this order?"
        );

        if (!confirmCancel) return;

        try {
            setMessage("");

            await cancelOrder(orderId);

            setMessage("Order cancelled successfully.");

            await loadOrders();
        } catch (err) {
            console.error("CANCEL ORDER ERROR:", err);

            setMessage(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Failed to cancel order"
            );
        }
    };

    // =========================================================
    // REVIEW FIELD CHANGE
    // =========================================================

    const handleReviewChange = (
        productId,
        field,
        value
    ) => {
        setReviewData((prev) => ({
            ...prev,

            [productId]: {
                ...prev[productId],
                [field]: value
            }
        }));
    };

    // =========================================================
    // REVIEW IMAGE
    // =========================================================

    const handleReviewImageChange = (
        productId,
        file
    ) => {
        setReviewData((prev) => ({
            ...prev,

            [productId]: {
                ...prev[productId],
                image: file
            }
        }));
    };

    // =========================================================
    // SUBMIT REVIEW
    // =========================================================

    const handleReviewSubmit = async (
        orderId,
        productId
    ) => {
        const data = reviewData[productId];

        if (!data || !data.rating) {
            setReviewData((prev) => ({
                ...prev,

                [productId]: {
                    ...prev[productId],

                    reviewMessage:
                        "Please select a rating.",

                    reviewMessageType: "error"
                }
            }));

            return;
        }

        setReviewData((prev) => ({
            ...prev,

            [productId]: {
                ...prev[productId],

                reviewMessage: "",
                reviewMessageType: ""
            }
        }));

        try {
            await createReview({
                productId,
                orderId,
                rating: Number(data.rating),
                comment: data.comment || "",
                image: data.image || null
            });

            setReviewData((prev) => ({
                ...prev,

                [productId]: {
                    ...prev[productId],

                    submitted: true,

                    reviewMessage:
                        "Review submitted successfully! ⭐",

                    reviewMessageType: "success"
                }
            }));
        } catch (err) {
            console.error("REVIEW ERROR:", err);

            setReviewData((prev) => ({
                ...prev,

                [productId]: {
                    ...prev[productId],

                    reviewMessage:
                        err.response?.data?.message ||
                        err.response?.data?.error ||
                        "Failed to submit review",

                    reviewMessageType: "error"
                }
            }));
        }
    };

    // =========================================================
    // SAFE ORDER ID
    // =========================================================

    const getOrderId = (order) => {
        if (!order?._id) {
            return "N/A";
        }

        return order._id
            .toString()
            .slice(-6)
            .toUpperCase();
    };

    // =========================================================
    // SAFE STATUS
    // =========================================================

    const getOrderStatus = (order) => {
        return order?.status || "Pending";
    };

    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {
        return (
            <div className="orders-page">
                <h1 className="orders-title">
                    My Orders
                </h1>

                <p className="orders-empty-text">
                    Loading orders...
                </p>
            </div>
        );
    }

    // =========================================================
    // RENDER
    // =========================================================

    return (
        <div className="orders-page">

            <h1 className="orders-title">
                My Orders
            </h1>

            {/* TOP MESSAGE */}

            {message && (
                <p className="orders-top-message">
                    {message}
                </p>
            )}

            {/* NO ORDERS */}

            {orders.length === 0 && (
                <div className="orders-empty-text">
                    <p>
                        No orders yet.
                    </p>
                </div>
            )}

            {/* ORDERS */}

            {orders.map((order) => {

                const status = getOrderStatus(order);

                // =================================================
                // CANCELLED ORDER
                // =================================================

                if (status === "Cancelled") {
                    return (
                        <div
                            key={order._id}
                            className="order-cancelled-row"
                        >
                            <p>
                                Order #
                                {getOrderId(order)}

                                {" — "}

                                <strong>
                                    Cancelled
                                </strong>
                            </p>

                            <p>
                                Payment:{" "}
                                {order.paymentMethod ||
                                    "N/A"}
                            </p>

                            <p>
                                Payment Status:{" "}

                                <strong>
                                    {order.paymentStatus ||
                                        "Pending"}
                                </strong>
                            </p>

                            <p>
                                Total: Rs.{" "}
                                {Number(
                                    order.totalAmount || 0
                                )}
                            </p>
                        </div>
                    );
                }

                // =================================================
                // NORMAL ORDER
                // =================================================

                return (
                    <div
                        key={order._id}
                        className="order-card"
                    >

                        {/* =========================================
                            ORDER HEADER
                        ========================================= */}

                        <div className="order-card-header">

                            <div>

                                <p className="order-id">
                                    Order #
                                    {getOrderId(order)}
                                </p>

                                <p className="order-payment">
                                    Payment:{" "}
                                    {order.paymentMethod ||
                                        "N/A"}
                                </p>

                                <p className="order-payment">
                                    Payment Status:{" "}

                                    <strong
                                        style={{
                                            color:
                                                order.paymentStatus ===
                                                "Paid"
                                                    ? "green"
                                                    : order.paymentStatus ===
                                                      "Failed"
                                                    ? "red"
                                                    : "#f59e0b"
                                        }}
                                    >
                                        {order.paymentStatus ||
                                            "Pending"}
                                    </strong>
                                </p>

                            </div>

                            <span
                                className={`order-status-badge status-${status
                                    .toLowerCase()
                                    .replace(/\s+/g, "-")}`}
                            >
                                {status}
                            </span>

                        </div>

                        {/* =========================================
                            ORDER PROGRESS
                        ========================================= */}

                        <OrderProgress
                            currentStatus={status}
                        />

                        {/* =========================================
                            TOTAL
                        ========================================= */}

                        <div className="order-total-row">

                            <span>
                                Total
                            </span>

                            <strong>
                                Rs.{" "}
                                {Number(
                                    order.totalAmount || 0
                                )}
                            </strong>

                        </div>

                        {/* =========================================
                            ORDER ITEMS
                        ========================================= */}

                        <div className="order-items-list">

                            {Array.isArray(order.items) &&
                            order.items.length > 0 ? (

                                order.items.map(
                                    (item, i) => {

                                        const productId =
                                            item.product?._id ||
                                            item.product;

                                        const currentReview =
                                            reviewData[
                                                productId
                                            ];

                                        return (
                                            <div
                                                key={
                                                    item._id ||
                                                    i
                                                }
                                                className="order-item-row"
                                            >

                                                <p className="order-item-line">

                                                    <strong>
                                                        {
                                                            item.name
                                                        }
                                                    </strong>

                                                    {" x "}

                                                    {
                                                        item.quantity
                                                    }

                                                    {" — Rs. "}

                                                    {
                                                        item.price
                                                    }

                                                </p>

                                                {/* =================================
                                                    REVIEW
                                                ================================= */}

                                                {status ===
                                                    "Delivered" &&
                                                    productId && (

                                                    <div className="review-box">

                                                        {currentReview?.submitted ? (

                                                            <>
                                                                <p className="review-submitted-text">
                                                                    ✓ Review submitted
                                                                </p>

                                                                {currentReview.reviewMessage && (
                                                                    <p
                                                                        className={`review-message review-${currentReview.reviewMessageType}`}
                                                                    >
                                                                        {
                                                                            currentReview.reviewMessage
                                                                        }
                                                                    </p>
                                                                )}
                                                            </>

                                                        ) : (

                                                            <>

                                                                <h4 className="review-heading">
                                                                    Rate this product
                                                                </h4>

                                                                {/* STARS */}

                                                                <div className="star-row">

                                                                    {[1, 2, 3, 4, 5].map(
                                                                        (
                                                                            star
                                                                        ) => {

                                                                            const selected =
                                                                                Number(
                                                                                    currentReview?.rating ||
                                                                                        0
                                                                                ) >=
                                                                                star;

                                                                            return (
                                                                                <button
                                                                                    key={
                                                                                        star
                                                                                    }
                                                                                    type="button"
                                                                                    className={`star-btn ${
                                                                                        selected
                                                                                            ? "star-selected"
                                                                                            : ""
                                                                                    }`}
                                                                                    onClick={() =>
                                                                                        handleReviewChange(
                                                                                            productId,
                                                                                            "rating",
                                                                                            star
                                                                                        )
                                                                                    }
                                                                                >
                                                                                    {selected
                                                                                        ? "★"
                                                                                        : "☆"}
                                                                                </button>
                                                                            );
                                                                        }
                                                                    )}

                                                                </div>

                                                                {currentReview?.rating && (
                                                                    <p className="star-count">
                                                                        {
                                                                            currentReview.rating
                                                                        }{" "}
                                                                        / 5
                                                                    </p>
                                                                )}

                                                                {/* COMMENT */}

                                                                <textarea
                                                                    className="review-textarea"
                                                                    placeholder="Write your review..."
                                                                    value={
                                                                        currentReview?.comment ||
                                                                        ""
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) =>
                                                                        handleReviewChange(
                                                                            productId,
                                                                            "comment",
                                                                            e
                                                                                .target
                                                                                .value
                                                                        )
                                                                    }
                                                                />

                                                                {/* PHOTO */}

                                                                <div className="review-photo-row">

                                                                    <label className="review-photo-label">
                                                                        Add a photo
                                                                        (optional)
                                                                    </label>

                                                                    <input
                                                                        type="file"
                                                                        accept="image/*"
                                                                        onChange={(
                                                                            e
                                                                        ) =>
                                                                            handleReviewImageChange(
                                                                                productId,
                                                                                e
                                                                                    .target
                                                                                    .files?.[0] ||
                                                                                    null
                                                                            )
                                                                        }
                                                                    />

                                                                    {currentReview?.image && (
                                                                        <p className="review-photo-selected">
                                                                            Selected:{" "}
                                                                            {
                                                                                currentReview
                                                                                    .image
                                                                                    .name
                                                                            }
                                                                        </p>
                                                                    )}

                                                                </div>

                                                                {/* SUBMIT */}

                                                                <button
                                                                    type="button"
                                                                    className="submit-review-btn"
                                                                    onClick={() =>
                                                                        handleReviewSubmit(
                                                                            order._id,
                                                                            productId
                                                                        )
                                                                    }
                                                                >
                                                                    Submit Review
                                                                </button>

                                                                {currentReview?.reviewMessage && (
                                                                    <p
                                                                        className={`review-message review-${currentReview.reviewMessageType}`}
                                                                    >
                                                                        {
                                                                            currentReview.reviewMessage
                                                                        }
                                                                    </p>
                                                                )}

                                                            </>

                                                        )}

                                                    </div>

                                                )}

                                            </div>
                                        );
                                    }
                                )

                            ) : (

                                <p>
                                    No product information
                                    available.
                                </p>

                            )}

                        </div>

                        {/* =========================================
                            CANCEL BUTTON
                        ========================================= */}

                        {![
                            "Shipped",
                            "Delivered",
                            "Cancelled"
                        ].includes(status) && (

                            <button
                                type="button"
                                className="cancel-order-btn"
                                onClick={() =>
                                    handleCancel(
                                        order._id
                                    )
                                }
                            >
                                Cancel Order
                            </button>

                        )}

                    </div>
                );
            })}

        </div>
    );
}

export default MyOrders;