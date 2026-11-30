const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const fixIndex = async () => {
    try {
        console.log("Connecting to MongoDB...");

        await mongoose.connect(process.env.MONGODB_URI);

        console.log("✅ MongoDB Connected");

        const db = mongoose.connection.db;

        const ordersCollection = db.collection("orders");

        // Check existing indexes
        const indexes = await ordersCollection.indexes();

        console.log("\nExisting indexes:");

        indexes.forEach((index) => {
            console.log("-", index.name);
        });

        // Remove old Razorpay payment index
        try {
            await ordersCollection.dropIndex("razorpayPaymentId_1");

            console.log(
                "\n✅ Old razorpayPaymentId_1 index deleted"
            );
        } catch (error) {
            if (error.codeName === "IndexNotFound") {
                console.log(
                    "\nℹ️ razorpayPaymentId_1 index was not found"
                );
            } else {
                throw error;
            }
        }

        // Create correct sparse unique index
        await ordersCollection.createIndex(
            { razorpayPaymentId: 1 },
            {
                unique: true,
                sparse: true,
                name: "razorpayPaymentId_1"
            }
        );

        console.log(
            "✅ Correct razorpayPaymentId_1 index created"
        );

        console.log("\n🎉 INDEX FIX COMPLETED!");

        await mongoose.disconnect();

        process.exit(0);

    } catch (error) {
        console.error("\n❌ Index fix failed:");
        console.error(error);

        await mongoose.disconnect();

        process.exit(1);
    }
};

fixIndex();