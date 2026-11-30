const VisitorLead = require("../models/visitorLead");

// CUSTOMER — CREATE A LEAD
const createVisitorLead = async (req, res) => {
    try {
        const {
            name,
            mobile,
            interestedProduct,
            productId,
            pageVisited
        } = req.body;

        if (!mobile) {
            return res.status(400).json({
                success: false,
                message: "Mobile number is required"
            });
        }

        // Basic Indian mobile number validation
        const cleanMobile = String(mobile).replace(/\s+/g, "");

        if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 10-digit mobile number"
            });
        }

        const lead = await VisitorLead.create({
            name: name || "",
            mobile: cleanMobile,
            interestedProduct: interestedProduct || "",
            productId: productId || null,
            pageVisited: pageVisited || "",
            status: "New"
        });

        res.status(201).json({
            success: true,
            message: "Thank you! We will contact you soon.",
            lead
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to save visitor details",
            error: error.message
        });
    }
};


// ADMIN — GET ALL LEADS
const getVisitorLeads = async (req, res) => {
    try {
        const leads = await VisitorLead.find()
            .populate("productId", "name price")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            leads
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to load visitor leads",
            error: error.message
        });
    }
};


// ADMIN — MARK LEAD AS CONTACTED
const updateVisitorLeadStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["New", "Contacted"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid lead status"
            });
        }

        const lead = await VisitorLead.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Visitor lead not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Lead status updated",
            lead
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update lead status",
            error: error.message
        });
    }
};


// ADMIN — DELETE LEAD
const deleteVisitorLead = async (req, res) => {
    try {
        const lead = await VisitorLead.findByIdAndDelete(req.params.id);

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Visitor lead not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Visitor lead deleted"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete visitor lead",
            error: error.message
        });
    }
};


module.exports = {
    createVisitorLead,
    getVisitorLeads,
    updateVisitorLeadStatus,
    deleteVisitorLead
};