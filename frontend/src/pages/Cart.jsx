import { useEffect, useState } from "react";

import { getCart, removeFromCart } from "../api/cart";
import { createOrder } from "../api/orders";

import {
    validateCoupon,
    getFeeSettings
} from "../api/coupons";

import API from "../api/axios";

import "./Cart.css";

function Cart() {
    const [cart, setCart] = useState(null);

    const [message, setMessage] = useState("");

    const [paymentMethod, setPaymentMethod] =
        useState("COD");

    // =========================================================
    // SHIPPING
    // =========================================================

    const [shipping, setShipping] = useState({
        name: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
    });

    // =========================================================
    // COUPON
    // =========================================================

    const [couponInput, setCouponInput] =
        useState("");

    const [appliedCoupon, setAppliedCoupon] =
        useState(null);

    const [couponMessage, setCouponMessage] =
        useState("");

    // =========================================================
    // FEES
    // =========================================================

    const [paymentHandlingFee, setPaymentHandlingFee] =
        useState(7);

    const [platformFee, setPlatformFee] =
        useState(9);

    // =========================================================
    // LOAD CART
    // =========================================================

    const loadCart = async () => {
        try {
            const res = await getCart();

            setCart(res.data.cart);
        } catch (err) {
            console.error(
                "LOAD CART ERROR:",
                err
            );

            setMessage(
                err.response?.data?.message ||
                "Failed to load cart"
            );
        }
    };

    // =========================================================
    // LOAD FEE SETTINGS
    // =========================================================

    const loadFeeSettings = async () => {
        try {
            const res = await getFeeSettings();

            const settings =
                res.data.settings;

            setPaymentHandlingFee(
                Number(
                    settings.paymentHandlingFee || 0
                )
            );

            setPlatformFee(
                Number(
                    settings.platformFee || 0
                )
            );
        } catch (err) {
            console.error(
                "LOAD FEE SETTINGS ERROR:",
                err
            );

            // Keep default values if loading fails
            setPaymentHandlingFee(7);
            setPlatformFee(9);
        }
    };

    // =========================================================
    // FIRST LOAD
    // =========================================================

    useEffect(() => {
        loadCart();
        loadFeeSettings();
    }, []);

    // =========================================================
    // REMOVE ITEM
    // =========================================================

    const handleRemove = async (productId) => {
        try {
            await removeFromCart(productId);

            // Remove any applied coupon because
            // subtotal may have changed
            setAppliedCoupon(null);
            setCouponInput("");
            setCouponMessage("");

            await loadCart();
        } catch (err) {
            console.error(
                "REMOVE ITEM ERROR:",
                err
            );

            setMessage(
                err.response?.data?.message ||
                "Failed to remove item"
            );
        }
    };

    // =========================================================
    // CALCULATE SUBTOTAL
    // =========================================================

    const getSubtotal = () => {
        if (
            !cart ||
            !Array.isArray(cart.items)
        ) {
            return 0;
        }

        return cart.items.reduce(
            (total, item) => {
                const price =
                    Number(
                        item.product?.price || 0
                    );

                const quantity =
                    Number(
                        item.quantity || 0
                    );

                return (
                    total +
                    price * quantity
                );
            },
            0
        );
    };

    // =========================================================
    // CALCULATE DISCOUNT
    // =========================================================

    const getDiscount = () => {
        if (!appliedCoupon) {
            return 0;
        }

        const subtotal =
            getSubtotal();

        const discountPercent =
            Number(
                appliedCoupon.discountPercent || 0
            );

        return Math.round(
            (subtotal *
                discountPercent) /
                100
        );
    };

    // =========================================================
    // TOTAL FEES
    // =========================================================

    const getTotalFees = () => {
        return (
            Number(paymentHandlingFee || 0) +
            Number(platformFee || 0)
        );
    };

    // =========================================================
    // FINAL TOTAL
    // =========================================================

    const getTotalAmount = () => {
        const subtotal =
            getSubtotal();

        const discount =
            getDiscount();

        const fees =
            getTotalFees();

        return (
            subtotal -
            discount +
            fees
        );
    };

    // =========================================================
    // APPLY COUPON
    // =========================================================

    const handleApplyCoupon = async () => {
        const code =
            couponInput.trim();

        if (!code) {
            setCouponMessage(
                "Please enter a coupon code."
            );

            return;
        }

        try {
            setMessage("");

            const res =
                await validateCoupon(code);

            const discountPercent =
                Number(
                    res.data.discountPercent
                );

            setAppliedCoupon({
                code:
                    code.toUpperCase(),

                discountPercent:
                    discountPercent
            });

            setCouponMessage(
                `✅ ${discountPercent}% discount applied!`
            );
        } catch (err) {
            console.error(
                "COUPON ERROR:",
                err
            );

            setAppliedCoupon(null);

            setCouponMessage(
                err.response?.data?.message ||
                "Invalid coupon code"
            );
        }
    };

    // =========================================================
    // REMOVE COUPON
    // =========================================================

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null);

        setCouponInput("");

        setCouponMessage("");

        setMessage("");
    };

    // =========================================================
    // SHIPPING CHANGE
    // =========================================================

    const handleShippingChange = (e) => {
        const {
            name,
            value
        } = e.target;

        setShipping((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // =========================================================
    // CHECK SHIPPING
    // =========================================================

    const isShippingComplete = () => {
        return Object.values(
            shipping
        ).every(
            (value) =>
                String(value).trim() !== ""
        );
    };

    // =========================================================
    // COD ORDER
    // =========================================================

    const handleCodOrder = async () => {
        if (!isShippingComplete()) {
            setMessage(
                "⚠️ Please fill all shipping details before placing order."
            );

            return;
        }

        if (
            !cart ||
            !cart.items ||
            cart.items.length === 0
        ) {
            setMessage(
                "Your cart is empty."
            );

            return;
        }

        try {
            setMessage(
                "Placing your order..."
            );

            // IMPORTANT:
            // Send BOTH couponCode and discountPercent
            // when a coupon is applied.

            const orderData = {
                ...shipping,

                paymentMethod:
                    "COD",

                couponCode:
                    appliedCoupon
                        ? appliedCoupon.code
                        : undefined,

                discountPercent:
                    appliedCoupon
                        ? Number(
                              appliedCoupon.discountPercent
                          )
                        : 0
            };

            console.log(
                "COD ORDER DATA:",
                orderData
            );

            const orderRes =
                await createOrder(
                    orderData
                );

            console.log(
                "COD ORDER CREATED:",
                orderRes.data
            );

            setMessage(
                "✅ Order placed successfully! Pay on delivery."
            );

            // Clear coupon
            setAppliedCoupon(null);
            setCouponInput("");
            setCouponMessage("");

            // Reload cart
            await loadCart();

        } catch (err) {
            console.error(
                "COD ORDER ERROR:",
                err
            );

            console.error(
                "SERVER RESPONSE:",
                err.response?.data
            );

            setMessage(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Failed to place order"
            );
        }
    };

    // =========================================================
    // ONLINE PAYMENT
    // =========================================================

    const handleOnlinePayment =
        async () => {

            if (!isShippingComplete()) {
                setMessage(
                    "⚠️ Please fill all shipping details before paying."
                );

                return;
            }

            if (
                !cart ||
                !cart.items ||
                cart.items.length === 0
            ) {
                setMessage(
                    "Your cart is empty."
                );

                return;
            }

            try {
                setMessage(
                    "Starting secure payment..."
                );

                // -------------------------------------------------
                // CREATE RAZORPAY ORDER
                // -------------------------------------------------

                const paymentData = {
                    name:
                        shipping.name,

                    phone:
                        shipping.phone,

                    address:
                        shipping.address,

                    city:
                        shipping.city,

                    state:
                        shipping.state,

                    pincode:
                        shipping.pincode,

                    couponCode:
                        appliedCoupon
                            ? appliedCoupon.code
                            : undefined,

                    // IMPORTANT
                    // Send discount percent too
                    discountPercent:
                        appliedCoupon
                            ? Number(
                                  appliedCoupon.discountPercent
                              )
                            : 0
                };

                console.log(
                    "ONLINE PAYMENT DATA:",
                    paymentData
                );

                const { data } =
                    await API.post(
                        "/payment/create-order",
                        paymentData
                    );

                // -------------------------------------------------
                // CHECK BACKEND RESPONSE
                // -------------------------------------------------

                if (!data.success) {
                    setMessage(
                        data.message ||
                        "Unable to start payment."
                    );

                    return;
                }

                // -------------------------------------------------
                // CHECK RAZORPAY
                // -------------------------------------------------

                if (!window.Razorpay) {
                    setMessage(
                        "Payment system could not be loaded. Please refresh and try again."
                    );

                    return;
                }

                // -------------------------------------------------
                // RAZORPAY OPTIONS
                // -------------------------------------------------

                const options = {

                    key:
                        data.key,

                    amount:
                        data.amount,

                    currency:
                        data.currency,

                    name:
                        "DreamFist",

                    description:
                        "Payment for your order",

                    order_id:
                        data.id,

                    // -------------------------------------------------
                    // PAYMENT SUCCESS
                    // -------------------------------------------------

                    handler:
                        async function (
                            response
                        ) {

                            try {

                                setMessage(
                                    "Verifying your payment..."
                                );

                                // -------------------------------------------------
                                // VERIFY PAYMENT
                                // -------------------------------------------------

                                const verifyRes =
                                    await API.post(
                                        "/payment/verify",
                                        {
                                            razorpay_order_id:
                                                response.razorpay_order_id,

                                            razorpay_payment_id:
                                                response.razorpay_payment_id,

                                            razorpay_signature:
                                                response.razorpay_signature
                                        }
                                    );

                                // -------------------------------------------------
                                // CHECK VERIFICATION
                                // -------------------------------------------------

                                if (
                                    !verifyRes.data
                                        .success
                                ) {
                                    setMessage(
                                        "⚠️ Payment verification failed. Please contact support."
                                    );

                                    return;
                                }

                                // -------------------------------------------------
                                // PAYMENT SUCCESS
                                // -------------------------------------------------

                                setMessage(
                                    "✅ Payment successful! Your order has been placed."
                                );

                                // Clear coupon
                                setAppliedCoupon(
                                    null
                                );

                                setCouponInput(
                                    ""
                                );

                                setCouponMessage(
                                    ""
                                );

                                // Reload cart
                                await loadCart();

                            } catch (err) {

                                console.error(
                                    "PAYMENT VERIFICATION ERROR:",
                                    err
                                );

                                console.error(
                                    "SERVER RESPONSE:",
                                    err.response?.data
                                );

                                setMessage(
                                    err.response?.data?.message ||
                                    err.response?.data?.error ||
                                    "Payment was received but verification could not be completed. Please contact support."
                                );
                            }
                        },

                    // -------------------------------------------------
                    // PAYMENT WINDOW CLOSED
                    // -------------------------------------------------

                    modal: {
                        ondismiss:
                            function () {

                                setMessage(
                                    "Payment cancelled. Your cart is still available."
                                );
                            }
                    },

                    // -------------------------------------------------
                    // RAZORPAY THEME
                    // -------------------------------------------------

                    theme: {
                        color:
                            "#111111"
                    }
                };

                // -------------------------------------------------
                // OPEN RAZORPAY
                // -------------------------------------------------

                const razorpayObject =
                    new window.Razorpay(
                        options
                    );

                razorpayObject.open();

            } catch (err) {

                console.error(
                    "PAYMENT START ERROR:",
                    err
                );

                console.error(
                    "SERVER RESPONSE:",
                    err.response?.data
                );

                setMessage(
                    err.response?.data?.message ||
                    err.response?.data?.error ||
                    "Something went wrong starting payment. Please try again."
                );
            }
        };

    // =========================================================
    // PLACE ORDER
    // =========================================================

    const handlePlaceOrder = () => {

        setMessage("");

        if (
            paymentMethod ===
            "COD"
        ) {
            handleCodOrder();
        } else {
            handleOnlinePayment();
        }
    };

    // =========================================================
    // LOADING
    // =========================================================

    if (!cart) {
        return (
            <div className="cart-page">

                <p className="cart-status-text">
                    {message ||
                        "Loading cart..."}
                </p>

            </div>
        );
    }

    // =========================================================
    // MAIN UI
    // =========================================================

    return (
        <div className="cart-page">

            <h1 className="cart-title">
                Your Cart
            </h1>

            {/* =================================================
                EMPTY CART
            ================================================= */}

            {cart.items.length === 0 && (
                <p className="cart-status-text">
                    Your cart is empty.
                </p>
            )}

            {/* =================================================
                CART WITH ITEMS
            ================================================= */}

            {cart.items.length > 0 && (

                <div className="cart-layout">

                    {/* =================================================
                        LEFT COLUMN
                    ================================================= */}

                    <div className="cart-left">

                        {/* =================================================
                            CART ITEMS
                        ================================================= */}

                        <div className="cart-items-box">

                            {cart.items.map(
                                (item) => (

                                    <div
                                        key={
                                            item.product._id
                                        }
                                        className="cart-item-row"
                                    >

                                        <div>

                                            <p className="cart-item-name">
                                                {
                                                    item.product.name
                                                }
                                            </p>

                                            <p className="cart-item-meta">
                                                Qty:{" "}
                                                {
                                                    item.quantity
                                                }

                                                &nbsp;—&nbsp;

                                                Rs.{" "}
                                                {
                                                    item.product.price
                                                }
                                            </p>

                                        </div>

                                        <button
                                            type="button"
                                            className="remove-btn"
                                            onClick={() =>
                                                handleRemove(
                                                    item
                                                        .product
                                                        ._id
                                                )
                                            }
                                        >
                                            Remove
                                        </button>

                                    </div>
                                )
                            )}

                        </div>

                        {/* =================================================
                            COUPON
                        ================================================= */}

                        <div className="cart-section">

                            <p className="cart-section-label">
                                Have a coupon?
                            </p>

                            {!appliedCoupon ? (

                                <div className="coupon-row">

                                    <input
                                        className="cart-input"
                                        placeholder="Enter coupon code"
                                        value={
                                            couponInput
                                        }
                                        onChange={(
                                            e
                                        ) =>
                                            setCouponInput(
                                                e
                                                    .target
                                                    .value
                                            )
                                        }
                                    />

                                    <button
                                        type="button"
                                        className="apply-btn"
                                        onClick={
                                            handleApplyCoupon
                                        }
                                    >
                                        Apply
                                    </button>

                                </div>

                            ) : (

                                <div className="coupon-applied-box">

                                    <span>
                                        ✅{" "}

                                        <strong>
                                            {
                                                appliedCoupon.code
                                            }
                                        </strong>

                                        {" — "}

                                        {
                                            appliedCoupon.discountPercent
                                        }
                                        % off
                                    </span>

                                    <button
                                        type="button"
                                        className="remove-btn"
                                        onClick={
                                            handleRemoveCoupon
                                        }
                                    >
                                        Remove
                                    </button>

                                </div>
                            )}

                            {couponMessage && (
                                <p className="coupon-message">
                                    {
                                        couponMessage
                                    }
                                </p>
                            )}

                        </div>

                        {/* =================================================
                            SHIPPING
                        ================================================= */}

                        <div className="cart-section">

                            <h3 className="cart-section-title">
                                Shipping Details
                            </h3>

                            <div className="shipping-grid">

                                <input
                                    className="cart-input"
                                    name="name"
                                    placeholder="Full Name"
                                    value={
                                        shipping.name
                                    }
                                    onChange={
                                        handleShippingChange
                                    }
                                />

                                <input
                                    className="cart-input"
                                    name="phone"
                                    placeholder="Phone Number"
                                    value={
                                        shipping.phone
                                    }
                                    onChange={
                                        handleShippingChange
                                    }
                                />

                                <input
                                    className="cart-input"
                                    name="address"
                                    placeholder="Address"
                                    value={
                                        shipping.address
                                    }
                                    onChange={
                                        handleShippingChange
                                    }
                                />

                                <input
                                    className="cart-input"
                                    list="city-options"
                                    name="city"
                                    placeholder="City (type or select)"
                                    value={
                                        shipping.city
                                    }
                                    onChange={
                                        handleShippingChange
                                    }
                                />

                                <datalist id="city-options">

                                    <option value="Bengaluru" />
                                    <option value="Mumbai" />
                                    <option value="Delhi" />
                                    <option value="Chennai" />
                                    <option value="Hyderabad" />
                                    <option value="Pune" />
                                    <option value="Kolkata" />
                                    <option value="Ahmedabad" />
                                    <option value="Jaipur" />
                                    <option value="Lucknow" />

                                </datalist>

                                <select
                                    className="cart-input"
                                    name="state"
                                    value={
                                        shipping.state
                                    }
                                    onChange={
                                        handleShippingChange
                                    }
                                >

                                    <option value="">
                                        Select State
                                    </option>

                                    <option value="Andhra Pradesh">
                                        Andhra Pradesh
                                    </option>

                                    <option value="Arunachal Pradesh">
                                        Arunachal Pradesh
                                    </option>

                                    <option value="Assam">
                                        Assam
                                    </option>

                                    <option value="Bihar">
                                        Bihar
                                    </option>

                                    <option value="Chhattisgarh">
                                        Chhattisgarh
                                    </option>

                                    <option value="Goa">
                                        Goa
                                    </option>

                                    <option value="Gujarat">
                                        Gujarat
                                    </option>

                                    <option value="Haryana">
                                        Haryana
                                    </option>

                                    <option value="Himachal Pradesh">
                                        Himachal Pradesh
                                    </option>

                                    <option value="Jharkhand">
                                        Jharkhand
                                    </option>

                                    <option value="Karnataka">
                                        Karnataka
                                    </option>

                                    <option value="Kerala">
                                        Kerala
                                    </option>

                                    <option value="Madhya Pradesh">
                                        Madhya Pradesh
                                    </option>

                                    <option value="Maharashtra">
                                        Maharashtra
                                    </option>

                                    <option value="Manipur">
                                        Manipur
                                    </option>

                                    <option value="Meghalaya">
                                        Meghalaya
                                    </option>

                                    <option value="Mizoram">
                                        Mizoram
                                    </option>

                                    <option value="Nagaland">
                                        Nagaland
                                    </option>

                                    <option value="Odisha">
                                        Odisha
                                    </option>

                                    <option value="Punjab">
                                        Punjab
                                    </option>

                                    <option value="Rajasthan">
                                        Rajasthan
                                    </option>

                                    <option value="Sikkim">
                                        Sikkim
                                    </option>

                                    <option value="Tamil Nadu">
                                        Tamil Nadu
                                    </option>

                                    <option value="Telangana">
                                        Telangana
                                    </option>

                                    <option value="Tripura">
                                        Tripura
                                    </option>

                                    <option value="Uttar Pradesh">
                                        Uttar Pradesh
                                    </option>

                                    <option value="Uttarakhand">
                                        Uttarakhand
                                    </option>

                                    <option value="West Bengal">
                                        West Bengal
                                    </option>

                                    <option value="Delhi">
                                        Delhi (NCT)
                                    </option>

                                </select>

                                <input
                                    className="cart-input"
                                    name="pincode"
                                    placeholder="Pincode"
                                    value={
                                        shipping.pincode
                                    }
                                    onChange={
                                        handleShippingChange
                                    }
                                />

                            </div>

                        </div>

                        {/* =================================================
                            PAYMENT METHOD
                        ================================================= */}

                        <div className="cart-section">

                            <h3 className="cart-section-title">
                                Payment Method
                            </h3>

                            {/* COD */}

                            <label
                                className={`payment-option ${
                                    paymentMethod ===
                                    "COD"
                                        ? "payment-option-selected"
                                        : ""
                                }`}
                            >

                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="COD"
                                    checked={
                                        paymentMethod ===
                                        "COD"
                                    }
                                    onChange={(
                                        e
                                    ) =>
                                        setPaymentMethod(
                                            e
                                                .target
                                                .value
                                        )
                                    }
                                />

                                <span>
                                    Cash on Delivery
                                    (COD)
                                </span>

                            </label>

                            {/* ONLINE */}

                            <label
                                className={`payment-option ${
                                    paymentMethod ===
                                    "Online"
                                        ? "payment-option-selected"
                                        : ""
                                }`}
                            >

                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="Online"
                                    checked={
                                        paymentMethod ===
                                        "Online"
                                    }
                                    onChange={(
                                        e
                                    ) =>
                                        setPaymentMethod(
                                            e
                                                .target
                                                .value
                                        )
                                    }
                                />

                                <span>
                                    Pay Online
                                    (Card / UPI /
                                    Netbanking)
                                </span>

                            </label>

                        </div>

                    </div>

                    {/* =================================================
                        RIGHT COLUMN
                    ================================================= */}

                    <div className="cart-right">

                        <div className="order-summary-box">

                            <h3 className="cart-section-title">
                                Order Summary
                            </h3>

                            {/* SUBTOTAL */}

                            <div className="summary-row">

                                <span>
                                    Subtotal
                                </span>

                                <span>
                                    Rs.{" "}
                                    {
                                        getSubtotal()
                                    }
                                </span>

                            </div>

                            {/* DISCOUNT */}

                            {appliedCoupon && (

                                <div className="summary-row summary-discount">

                                    <span>
                                        Discount
                                    </span>

                                    <span>
                                        -Rs.{" "}
                                        {
                                            getDiscount()
                                        }
                                    </span>

                                </div>
                            )}

                            {/* PAYMENT HANDLING FEE */}

                            <div className="summary-row">

                                <span>
                                    Payment Handling Fee
                                </span>

                                <span>
                                    Rs.{" "}
                                    {
                                        paymentHandlingFee
                                    }
                                </span>

                            </div>

                            {/* PLATFORM FEE */}

                            <div className="summary-row">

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

                            <div className="summary-divider"></div>

                            {/* FINAL TOTAL */}

                            <div className="summary-row summary-total">

                                <span>
                                    Total
                                </span>

                                <span>
                                    Rs.{" "}
                                    {
                                        getTotalAmount()
                                    }
                                </span>

                            </div>

                            {/* PLACE ORDER */}

                            <button
                                type="button"
                                className="place-order-btn"
                                onClick={
                                    handlePlaceOrder
                                }
                            >
                                {
                                    paymentMethod ===
                                    "COD"
                                        ? "Place Order"
                                        : "Pay Now"
                                }
                            </button>

                            {/* MESSAGE */}

                            {message && (

                                <p className="cart-message-text">
                                    {
                                        message
                                    }
                                </p>

                            )}

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}

export default Cart;