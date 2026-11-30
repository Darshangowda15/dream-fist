const express = require("express");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const {
    createVisitorLead,
    getVisitorLeads,
    updateVisitorLeadStatus,
    deleteVisitorLead
} = require("../controllers/visitorLeadController");

const router = express.Router();

// CUSTOMER — SUBMIT MOBILE NUMBER
router.post("/", createVisitorLead);

// ADMIN — VIEW ALL VISITOR LEADS
router.get("/", protect, admin, getVisitorLeads);

// ADMIN — UPDATE LEAD STATUS
router.put("/:id/status", protect, admin, updateVisitorLeadStatus);

// ADMIN — DELETE LEAD
router.delete("/:id", protect, admin, deleteVisitorLead);

module.exports = router;