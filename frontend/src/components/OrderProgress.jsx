const steps = ["Pending", "Processing", "Shipped", "Delivered"];

function OrderProgress({ currentStatus }) {
    const currentIndex = steps.indexOf(currentStatus);

    return (
        <div style={{ display: "flex", alignItems: "center", margin: "16px 0" }}>
            {steps.map((step, index) => {
                const isCompleted = index <= currentIndex;
                const isLast = index === steps.length - 1;

                return (
                    <div key={step} style={{ display: "flex", alignItems: "center", flex: isLast ? "none" : 1 }}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                            <div style={{
                                width: "24px",
                                height: "24px",
                                borderRadius: "50%",
                                backgroundColor: isCompleted ? "#3399cc" : "#e0e0e0",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "#fff",
                                fontSize: "12px",
                                fontWeight: "bold"
                            }}>
                                {isCompleted ? "✓" : index + 1}
                            </div>
                            <span style={{
                                fontSize: "12px",
                                marginTop: "4px",
                                color: isCompleted ? "#3399cc" : "#999",
                                fontWeight: isCompleted ? "600" : "400",
                                whiteSpace: "nowrap"
                            }}>
                                {step}
                            </span>
                        </div>

                        {!isLast && (
                            <div style={{
                                flex: 1,
                                height: "2px",
                                backgroundColor: index < currentIndex ? "#3399cc" : "#e0e0e0",
                                margin: "0 4px 18px 4px"
                            }}></div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

export default OrderProgress;