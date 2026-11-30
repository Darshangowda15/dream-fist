const mongoose = require("mongoose");

const feeSettingsSchema = new mongoose.Schema(
    {
        paymentHandlingFee: {
            type: Number,
            required: true,
            default: 7,
            min: 0
        },

        platformFee: {
            type: Number,
            required: true,
            default: 9,
            min: 0
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("FeeSettings", feeSettingsSchema);