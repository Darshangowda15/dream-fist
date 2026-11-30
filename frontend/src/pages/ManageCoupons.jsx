import { useEffect, useState } from "react";

import {
    createCoupon,
    getCoupons,
    deleteCoupon,
    getFeeSettings,
    updateFeeSettings
} from "../api/coupons";

import "./Admin.css";

function ManageCoupons() {
    const [coupons, setCoupons] = useState([]);

    const [code, setCode] = useState("");
    const [discountPercent, setDiscountPercent] = useState("");

    const [message, setMessage] = useState("");

    // =========================================================
    // FEE SETTINGS
    // =========================================================

    const [paymentHandlingFee, setPaymentHandlingFee] = useState("");
    const [platformFee, setPlatformFee] = useState("");

    const [feeLoading, setFeeLoading] = useState(true);
    const [feeSaving, setFeeSaving] = useState(false);

    // =========================================================
    // LOAD COUPONS
    // =========================================================

    const loadCoupons = async () => {
        try {
            const res = await getCoupons();

            setCoupons(res.data.coupons || []);
        } catch (err) {
            console.error("LOAD COUPONS ERROR:", err);

            setMessage(
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                "Failed to load coupons"
            );
        }
    };

    // =========================================================
    // LOAD FEE SETTINGS
    // =========================================================

    const loadFeeSettings = async () => {
        try {
            setFeeLoading(true);

            const res = await getFeeSettings();

            console.log("FEE SETTINGS RESPONSE:", res.data);

            const settings = res.data.settings;

            if (!settings) {
                throw new Error("Fee settings were not returned by server");
            }

            setPaymentHandlingFee(
                Number(settings.paymentHandlingFee)
            );

            setPlatformFee(
                Number(settings.platformFee)
            );
        } catch (err) {
            console.error("LOAD FEE SETTINGS ERROR:", err);

            setMessage(
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                "Failed to load fee settings"
            );
        } finally {
            setFeeLoading(false);
        }
    };

    // =========================================================
    // INITIAL LOAD
    // =========================================================

    useEffect(() => {
        loadCoupons();
        loadFeeSettings();
    }, []);

    // =========================================================
    // CREATE COUPON
    // =========================================================

    const handleCreate = async (e) => {
        e.preventDefault();

        if (!code.trim()) {
            setMessage("Please enter a coupon code");
            return;
        }

        if (discountPercent === "") {
            setMessage("Please enter a discount percentage");
            return;
        }

        if (Number(discountPercent) <= 0) {
            setMessage("Discount percentage must be greater than 0");
            return;
        }

        try {
            await createCoupon({
                code: code.trim().toUpperCase(),
                discountPercent: Number(discountPercent)
            });

            setMessage("Coupon created successfully!");

            setCode("");
            setDiscountPercent("");

            await loadCoupons();
        } catch (err) {
            console.error("CREATE COUPON ERROR:", err);

            setMessage(
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                "Failed to create coupon"
            );
        }
    };

    // =========================================================
    // DELETE COUPON
    // =========================================================

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this coupon?")) {
            return;
        }

        try {
            await deleteCoupon(id);

            setMessage("Coupon deleted successfully!");

            await loadCoupons();
        } catch (err) {
            console.error("DELETE COUPON ERROR:", err);

            setMessage(
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                "Failed to delete coupon"
            );
        }
    };

    // =========================================================
    // SAVE FEE SETTINGS
    // =========================================================

    const handleSaveFees = async (e) => {
        e.preventDefault();

        // Clear previous message
        setMessage("");

        // -----------------------------------------------------
        // VALIDATE EMPTY VALUES
        // -----------------------------------------------------

        if (
            paymentHandlingFee === "" ||
            platformFee === ""
        ) {
            setMessage(
                "Please enter both fee amounts"
            );

            return;
        }

        // -----------------------------------------------------
        // CONVERT TO NUMBERS
        // -----------------------------------------------------

        const handlingFee = Number(paymentHandlingFee);
        const platform = Number(platformFee);

        // -----------------------------------------------------
        // VALIDATE NUMBERS
        // -----------------------------------------------------

        if (
            Number.isNaN(handlingFee) ||
            Number.isNaN(platform)
        ) {
            setMessage(
                "Fee values must be valid numbers"
            );

            return;
        }

        // -----------------------------------------------------
        // VALIDATE NEGATIVE VALUES
        // -----------------------------------------------------

        if (
            handlingFee < 0 ||
            platform < 0
        ) {
            setMessage(
                "Fee amounts cannot be negative"
            );

            return;
        }

        try {
            setFeeSaving(true);

            console.log(
                "SENDING FEE SETTINGS:",
                {
                    paymentHandlingFee: handlingFee,
                    platformFee: platform
                }
            );

            // -------------------------------------------------
            // SEND TO BACKEND
            // -------------------------------------------------

            const res = await updateFeeSettings({
                paymentHandlingFee: handlingFee,
                platformFee: platform
            });

            console.log(
                "SAVE FEE RESPONSE:",
                res.data
            );

            // -------------------------------------------------
            // READ UPDATED SETTINGS
            // -------------------------------------------------

            const settings = res.data.settings;

            if (!settings) {
                throw new Error(
                    "Server did not return updated fee settings"
                );
            }

            // -------------------------------------------------
            // UPDATE SCREEN
            // -------------------------------------------------

            setPaymentHandlingFee(
                Number(settings.paymentHandlingFee)
            );

            setPlatformFee(
                Number(settings.platformFee)
            );

            setMessage(
                "Fee settings saved successfully!"
            );
        } catch (err) {
            console.error(
                "SAVE FEE SETTINGS ERROR:",
                err
            );

            console.error(
                "SERVER RESPONSE:",
                err.response?.data
            );

            console.error(
                "STATUS:",
                err.response?.status
            );

            setMessage(
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                "Failed to save fee settings"
            );
        } finally {
            setFeeSaving(false);
        }
    };

    // =========================================================
    // UI
    // =========================================================

    return (
        <div className="admin-page">

            <h1 className="admin-title">
                Manage Coupons
            </h1>

            {/* =================================================
                FEE SETTINGS
            ================================================= */}

            <div
                className="admin-list"
                style={{
                    marginBottom: "30px"
                }}
            >
                <div className="admin-row">

                    <div
                        style={{
                            width: "100%"
                        }}
                    >

                        <p className="admin-row-title">
                            Checkout Fee Settings
                        </p>

                        <p className="admin-row-sub">
                            These fees will be added to all new COD
                            and Online orders.
                        </p>

                        {feeLoading ? (

                            <p className="admin-message">
                                Loading fee settings...
                            </p>

                        ) : (

                            <form
                                onSubmit={handleSaveFees}
                                style={{
                                    marginTop: "20px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "15px"
                                }}
                            >

                                {/* PAYMENT HANDLING FEE */}

                                <div>

                                    <label
                                        style={{
                                            display: "block",
                                            marginBottom: "6px"
                                        }}
                                    >
                                        Payment Handling Fee
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={
                                            paymentHandlingFee
                                        }
                                        onChange={(e) =>
                                            setPaymentHandlingFee(
                                                e.target.value
                                            )
                                        }
                                        className="coupon-input"
                                        placeholder="Payment Handling Fee"
                                        disabled={feeSaving}
                                    />

                                </div>

                                {/* PLATFORM FEE */}

                                <div>

                                    <label
                                        style={{
                                            display: "block",
                                            marginBottom: "6px"
                                        }}
                                    >
                                        Platform Fee
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={platformFee}
                                        onChange={(e) =>
                                            setPlatformFee(
                                                e.target.value
                                            )
                                        }
                                        className="coupon-input"
                                        placeholder="Platform Fee"
                                        disabled={feeSaving}
                                    />

                                </div>

                                {/* SAVE BUTTON */}

                                <button
                                    type="submit"
                                    className="admin-add-btn coupon-create-btn"
                                    disabled={feeSaving}
                                >
                                    {feeSaving
                                        ? "Saving..."
                                        : "Save Fee Settings"}
                                </button>

                            </form>

                        )}

                    </div>

                </div>

            </div>

            {/* =================================================
                MESSAGE
            ================================================= */}

            {message && (
                <p className="admin-message">
                    {message}
                </p>
            )}

            {/* =================================================
                CREATE COUPON
            ================================================= */}

            <form
                onSubmit={handleCreate}
                className="coupon-form"
            >

                <input
                    placeholder="Coupon Code (e.g. SAVE10)"
                    value={code}
                    onChange={(e) =>
                        setCode(e.target.value)
                    }
                    className="coupon-input"
                />

                <input
                    type="number"
                    min="1"
                    max="100"
                    step="1"
                    placeholder="Discount Percent (e.g. 10)"
                    value={discountPercent}
                    onChange={(e) =>
                        setDiscountPercent(
                            e.target.value
                        )
                    }
                    className="coupon-input"
                />

                <button
                    type="submit"
                    className="admin-add-btn coupon-create-btn"
                >
                    Create Coupon
                </button>

            </form>

            {/* =================================================
                COUPON LIST
            ================================================= */}

            <div className="admin-list">

                {coupons.length === 0 ? (

                    <p className="admin-message">
                        No coupons found.
                    </p>

                ) : (

                    coupons.map((coupon) => (

                        <div
                            key={coupon._id}
                            className="admin-row"
                        >

                            <div>

                                <p className="admin-row-title">
                                    {coupon.code}
                                </p>

                                <p className="admin-row-sub">

                                    {coupon.discountPercent}% off

                                    &nbsp;—&nbsp;

                                    <span
                                        className={
                                            coupon.isActive
                                                ? "coupon-active"
                                                : "coupon-inactive"
                                        }
                                    >
                                        {coupon.isActive
                                            ? "Active"
                                            : "Inactive"}
                                    </span>

                                </p>

                            </div>

                            <button
                                type="button"
                                className="admin-delete-btn"
                                onClick={() =>
                                    handleDelete(
                                        coupon._id
                                    )
                                }
                            >
                                Delete
                            </button>

                        </div>

                    ))

                )}

            </div>

        </div>
    );
}

export default ManageCoupons;