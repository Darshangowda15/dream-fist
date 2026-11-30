const mongoose = require("mongoose");

const visitorLeadSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            trim: true,
            default: ""
        },

        mobile: {
            type: String,
            required: true,
            trim: true
        },

        interestedProduct: {
            type: String,
            trim: true,
            default: ""
        },

        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            default: null
        },

        pageVisited: {
            type: String,
            trim: true,
            default: ""
        },

        status: {
            type: String,
            enum: ["New", "Contacted"],
            default: "New"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("VisitorLead", visitorLeadSchema);