const FeeSettings = require("../models/feeSettings");

// Get current fee settings
const getFeeSettings = async (req, res) => {
    try {
        let settings = await FeeSettings.findOne();

        // Create default settings automatically if none exist
        if (!settings) {
            settings = await FeeSettings.create({
                paymentHandlingFee: 7,
                platformFee: 9
            });
        }

        res.status(200).json({
            success: true,
            settings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to load fee settings",
            error: error.message
        });
    }
};

// Update fee settings
const updateFeeSettings = async (req, res) => {
    try {
        const {
            paymentHandlingFee,
            platformFee
        } = req.body;

        if (
            paymentHandlingFee === undefined ||
            platformFee === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide both payment handling fee and platform fee"
            });
        }

        const handlingFee = Number(paymentHandlingFee);
        const platform = Number(platformFee);

        if (
            Number.isNaN(handlingFee) ||
            Number.isNaN(platform)
        ) {
            return res.status(400).json({
                success: false,
                message: "Fee values must be valid numbers"
            });
        }

        if (handlingFee < 0 || platform < 0) {
            return res.status(400).json({
                success: false,
                message: "Fee values cannot be negative"
            });
        }

        let settings = await FeeSettings.findOne();

        if (!settings) {
            settings = new FeeSettings();
        }

        settings.paymentHandlingFee = handlingFee;
        settings.platformFee = platform;

        await settings.save();

        res.status(200).json({
            success: true,
            message: "Fee settings updated successfully",
            settings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update fee settings",
            error: error.message
        });
    }
};

module.exports = {
    getFeeSettings,
    updateFeeSettings
};