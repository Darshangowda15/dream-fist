import { useEffect, useState } from "react";
import { getActiveCoupons } from "../api/coupons";

function PromoBanner() {
    const [coupons, setCoupons] = useState([]);

    useEffect(() => {
        getActiveCoupons()
            .then((res) => setCoupons(res.data.coupons))
            .catch(() => setCoupons([]));
    }, []);

    if (coupons.length === 0) return null;

    return (
        <div style={{
            backgroundColor: "#111",
            color: "#fff",
            textAlign: "center",
            padding: "12px 20px",
            fontSize: "14px",
            fontWeight: "600",
            letterSpacing: "0.5px",
            overflow: "hidden",
            whiteSpace: "nowrap",
            position: "relative"
        }}>
            <div style={{ display: "inline-block", animation: "scrollText 15s linear infinite" }}>
                {coupons.map((c) => (
                    <span key={c._id} style={{ marginRight: "60px" }}>
                        🎉 USE CODE <span style={{
                            backgroundColor: "#fff",
                            color: "#111",
                            padding: "2px 8px",
                            borderRadius: "4px",
                            margin: "0 6px"
                        }}>{c.code}</span> FOR {c.discountPercent}% OFF
                    </span>
                ))}
            </div>
            <style>{`
                @keyframes scrollText {
                    0% { transform: translateX(100%); }
                    100% { transform: translateX(-100%); }
                }
            `}</style>
        </div>
    );
}

export default PromoBanner;