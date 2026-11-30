import { useEffect, useState } from "react";
import { getAllOrders, updateOrderStatus } from "../api/admin";
import "./Admin.css";

function ManageOrders() {
    const [orders, setOrders] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);

    const loadOrders = () => {
        setLoading(true);

        getAllOrders()
            .then((res) => {
                setOrders(res.data.orders);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setMessage(err.response?.data?.message || "Failed to load orders");
                setLoading(false);
            });
    };

    useEffect(() => {
        loadOrders();
    }, []);

    const handleStatusChange = (orderId, newStatus) => {
        updateOrderStatus(orderId, newStatus)
            .then(() => {
                setMessage("Order status updated successfully.");
                setOrders((prevOrders) =>
                    prevOrders.map((order) =>
                        order._id === orderId ? { ...order, status: newStatus } : order
                    )
                );
            })
            .catch((err) => {
                setMessage(err.response?.data?.message || "Failed to update order status");
            });
    };

    if (loading) {
        return (
            <div className="admin-page">
                <h1 className="admin-title">Manage Orders</h1>
                <p className="admin-message">Loading orders...</p>
            </div>
        );
    }

    return (
        <div className="admin-page admin-page-wide">
            <h1 className="admin-title">Manage Orders</h1>

            {message && <p className="admin-message">{message}</p>}

            {orders.length === 0 && (
                <p className="admin-message">No customer orders found.</p>
            )}

            {orders.map((order) => (
                <div key={order._id} className="order-admin-card">

                    <div className="order-admin-header">
                        <div>
                            <h3 className="order-admin-id">
                                Order #{order._id.slice(-6).toUpperCase()}
                            </h3>
                            <p className="order-admin-line">
                                <strong>Customer:</strong> {order.user?.name || "Unknown"}
                            </p>
                            <p className="order-admin-line">
                                <strong>Email:</strong> {order.user?.email || "Unknown"}
                            </p>
                        </div>

                        <div className="order-admin-status">
                            <label className="order-admin-status-label">Status</label>
                            <select
                                value={order.status}
                                onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                className={`status-select status-select-${order.status.toLowerCase()}`}
                            >
                                <option value="Pending">Pending</option>
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>

                    <div className="order-admin-section">
                        <p className="order-admin-line">
                            <strong>Payment Method:</strong> {order.paymentMethod}
                        </p>
                        <p className="order-admin-line">
                            <strong>Payment Status:</strong> {order.paymentStatus}
                        </p>
                        <p className="order-admin-line">
                            <strong>Total:</strong> Rs. {order.totalAmount}
                        </p>
                    </div>

                    <div className="order-admin-section">
                        <h4 className="order-admin-subheading">Products</h4>
                        {order.items.map((item, index) => (
                            <div key={index} className="order-admin-item-row">
                                <span>{item.name} × {item.quantity}</span>
                                <span>Rs. {item.price * item.quantity}</span>
                            </div>
                        ))}
                    </div>

                    <div className="order-admin-section">
                        <h4 className="order-admin-subheading">Shipping Address</h4>
                        <p className="order-admin-line">{order.shippingAddress?.name}</p>
                        <p className="order-admin-line">{order.shippingAddress?.phone}</p>
                        <p className="order-admin-line">{order.shippingAddress?.address}</p>
                        <p className="order-admin-line">
                            {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default ManageOrders;