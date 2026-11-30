import { useEffect, useState } from "react";
import { getAllOrders, updateOrderStatus } from "../api/admin";

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);

    const statuses = [
        "Pending",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled"
    ];

    const loadOrders = () => {
        setLoading(true);

        getAllOrders()
            .then((res) => {
                setOrders(res.data.orders || []);
            })
            .catch((err) => {
                setMessage(
                    err.response?.data?.message ||
                    "Failed to load orders"
                );
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        loadOrders();
    }, []);

    const handleStatusChange = (orderId, status) => {
        updateOrderStatus(orderId, status)
            .then(() => {
                setMessage(
                    "Order status updated successfully."
                );

                loadOrders();
            })
            .catch((err) => {
                setMessage(
                    err.response?.data?.message ||
                    "Failed to update order status"
                );
            });
    };

    // =========================================================
    // CALCULATE ORIGINAL PRODUCT SUBTOTAL
    // =========================================================
    const getOrderSubtotal = (order) => {
        if (!order.items || !Array.isArray(order.items)) {
            return 0;
        }

        return order.items.reduce(
            (total, item) =>
                total +
                Number(item.price || 0) *
                    Number(item.quantity || 0),
            0
        );
    };

    // =========================================================
    // GET PAYMENT HANDLING FEE
    // =========================================================
    const getPaymentHandlingFee = (order) => {
        return Number(order.paymentHandlingFee || 0);
    };

    // =========================================================
    // GET PLATFORM FEE
    // =========================================================
    const getPlatformFee = (order) => {
        return Number(order.platformFee || 0);
    };

    // =========================================================
    // GET DISCOUNT
    // =========================================================
    const getDiscount = (order) => {
        return Number(order.discountAmount || 0);
    };

    // =========================================================
    // GET FINAL TOTAL
    // =========================================================
    const getFinalTotal = (order) => {
        return Number(order.totalAmount || 0);
    };

    if (loading) {
        return (
            <div style={{ padding: "32px" }}>
                <h1>Admin Orders</h1>
                <p>Loading orders...</p>
            </div>
        );
    }

    return (
        <div style={{ padding: "32px" }}>

            <h1>Admin Orders</h1>

            {/* =====================================================
                MESSAGE
            ===================================================== */}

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

            {/* =====================================================
                NO ORDERS
            ===================================================== */}

            {orders.length === 0 ? (
                <p>No orders found.</p>
            ) : (

                orders.map((order) => {

                    const subtotal =
                        getOrderSubtotal(order);

                    const discount =
                        getDiscount(order);

                    const paymentHandlingFee =
                        getPaymentHandlingFee(order);

                    const platformFee =
                        getPlatformFee(order);

                    const finalTotal =
                        getFinalTotal(order);

                    return (
                        <div
                            key={order._id}
                            style={{
                                border: "1px solid #eee",
                                padding: "20px",
                                borderRadius: "8px",
                                marginBottom: "20px"
                            }}
                        >

                            {/* =================================================
                                ORDER HEADER
                            ================================================= */}

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent:
                                        "space-between",
                                    alignItems: "center",
                                    marginBottom: "16px"
                                }}
                            >

                                <div>

                                    <h3
                                        style={{
                                            margin:
                                                "0 0 6px"
                                        }}
                                    >
                                        Order #
                                        {order._id
                                            .slice(-6)
                                            .toUpperCase()}
                                    </h3>

                                    <p
                                        style={{
                                            margin: 0
                                        }}
                                    >
                                        Date:{" "}
                                        {new Date(
                                            order.createdAt
                                        ).toLocaleString()}
                                    </p>

                                </div>

                                <div>

                                    <strong>
                                        Status:{" "}
                                    </strong>

                                    <select
                                        value={
                                            order.status
                                        }
                                        onChange={(e) =>
                                            handleStatusChange(
                                                order._id,
                                                e.target.value
                                            )
                                        }
                                        style={{
                                            padding: "8px",
                                            borderRadius:
                                                "6px",
                                            border:
                                                "1px solid #ccc"
                                        }}
                                    >

                                        {statuses.map(
                                            (status) => (
                                                <option
                                                    key={
                                                        status
                                                    }
                                                    value={
                                                        status
                                                    }
                                                >
                                                    {status}
                                                </option>
                                            )
                                        )}

                                    </select>

                                </div>

                            </div>

                            {/* =================================================
                                CUSTOMER
                            ================================================= */}

                            <div
                                style={{
                                    borderTop:
                                        "1px solid #eee",
                                    paddingTop: "12px",
                                    marginBottom: "16px"
                                }}
                            >

                                <h4>Customer</h4>

                                <p>
                                    <strong>
                                        Name:
                                    </strong>{" "}
                                    {order.user?.name ||
                                        "N/A"}
                                </p>

                                <p>
                                    <strong>
                                        Email:
                                    </strong>{" "}
                                    {order.user?.email ||
                                        "N/A"}
                                </p>

                            </div>

                            {/* =================================================
                                SHIPPING ADDRESS
                            ================================================= */}

                            <div
                                style={{
                                    borderTop:
                                        "1px solid #eee",
                                    paddingTop: "12px",
                                    marginBottom: "16px"
                                }}
                            >

                                <h4>
                                    Shipping Address
                                </h4>

                                <p>
                                    {
                                        order.shippingAddress
                                            ?.name
                                    }
                                </p>

                                <p>
                                    Phone:{" "}
                                    {
                                        order.shippingAddress
                                            ?.phone
                                    }
                                </p>

                                <p>
                                    {
                                        order.shippingAddress
                                            ?.address
                                    }
                                    ,{" "}
                                    {
                                        order.shippingAddress
                                            ?.city
                                    }
                                    ,{" "}
                                    {
                                        order.shippingAddress
                                            ?.state
                                    }{" "}
                                    -{" "}
                                    {
                                        order.shippingAddress
                                            ?.pincode
                                    }
                                </p>

                            </div>

                            {/* =================================================
                                PRODUCTS
                            ================================================= */}

                            <div
                                style={{
                                    borderTop:
                                        "1px solid #eee",
                                    paddingTop: "12px"
                                }}
                            >

                                <h4>Products</h4>

                                <ul>

                                    {order.items &&
                                        order.items.map(
                                            (
                                                item,
                                                index
                                            ) => (
                                                <li
                                                    key={
                                                        index
                                                    }
                                                >
                                                    {
                                                        item.name
                                                    }{" "}
                                                    ×{" "}
                                                    {
                                                        item.quantity
                                                    }{" "}
                                                    — Rs.{" "}
                                                    {
                                                        item.price
                                                    }
                                                </li>
                                            )
                                        )}

                                </ul>

                            </div>

                            {/* =================================================
                                PAYMENT
                            ================================================= */}

                            <div
                                style={{
                                    borderTop:
                                        "1px solid #eee",
                                    paddingTop: "12px",
                                    marginTop: "12px"
                                }}
                            >

                                <h4>
                                    Payment Details
                                </h4>

                                <p>
                                    <strong>
                                        Payment Method:
                                    </strong>{" "}
                                    {
                                        order.paymentMethod ||
                                        "N/A"
                                    }
                                </p>

                                <p>
                                    <strong>
                                        Payment Status:
                                    </strong>{" "}
                                    {
                                        order.paymentStatus ||
                                        "N/A"
                                    }
                                </p>

                                {order.couponCode && (
                                    <p>
                                        <strong>
                                            Coupon:
                                        </strong>{" "}
                                        {
                                            order.couponCode
                                        }
                                    </p>
                                )}

                            </div>

                            {/* =================================================
                                ORDER TOTAL BREAKDOWN
                            ================================================= */}

                            <div
                                style={{
                                    borderTop:
                                        "1px solid #eee",
                                    marginTop: "16px",
                                    paddingTop: "16px",
                                    maxWidth: "450px"
                                }}
                            >

                                <h4>
                                    Order Total
                                </h4>

                                {/* SUBTOTAL */}

                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent:
                                            "space-between",
                                        marginBottom:
                                            "8px"
                                    }}
                                >

                                    <span>
                                        Subtotal
                                    </span>

                                    <span>
                                        Rs.{" "}
                                        {subtotal}
                                    </span>

                                </div>

                                {/* DISCOUNT */}

                                {discount > 0 && (
                                    <div
                                        style={{
                                            display:
                                                "flex",
                                            justifyContent:
                                                "space-between",
                                            marginBottom:
                                                "8px"
                                        }}
                                    >

                                        <span>
                                            Discount
                                        </span>

                                        <span>
                                            -Rs.{" "}
                                            {discount}
                                        </span>

                                    </div>
                                )}

                                {/* PAYMENT HANDLING FEE */}

                                {paymentHandlingFee >
                                    0 && (
                                    <div
                                        style={{
                                            display:
                                                "flex",
                                            justifyContent:
                                                "space-between",
                                            marginBottom:
                                                "8px"
                                        }}
                                    >

                                        <span>
                                            Payment
                                            Handling Fee
                                        </span>

                                        <span>
                                            Rs.{" "}
                                            {
                                                paymentHandlingFee
                                            }
                                        </span>

                                    </div>
                                )}

                                {/* PLATFORM FEE */}

                                {platformFee > 0 && (
                                    <div
                                        style={{
                                            display:
                                                "flex",
                                            justifyContent:
                                                "space-between",
                                            marginBottom:
                                                "8px"
                                        }}
                                    >

                                        <span>
                                            Platform Fee
                                        </span>

                                        <span>
                                            Rs.{" "}
                                            {
                                                platformFee
                                            }
                                        </span>

                                    </div>
                                )}

                                {/* DIVIDER */}

                                <div
                                    style={{
                                        borderTop:
                                            "1px solid #ddd",
                                        margin:
                                            "12px 0"
                                    }}
                                />

                                {/* FINAL TOTAL */}

                                <div
                                    style={{
                                        display:
                                            "flex",
                                        justifyContent:
                                            "space-between",
                                        fontSize:
                                            "18px",
                                        fontWeight:
                                            "700"
                                    }}
                                >

                                    <span>
                                        Total
                                    </span>

                                    <span>
                                        Rs.{" "}
                                        {finalTotal}
                                    </span>

                                </div>

                            </div>

                        </div>
                    );
                })
            )}

        </div>
    );
}

export default AdminOrders;