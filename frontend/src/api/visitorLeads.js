import API from "./axios";

// CUSTOMER — SUBMIT VISITOR DETAILS
export const createVisitorLead = (data) =>
    API.post("/visitor-leads", data);

// ADMIN — GET ALL VISITOR LEADS
export const getVisitorLeads = () =>
    API.get("/visitor-leads");

// ADMIN — UPDATE LEAD STATUS
export const updateVisitorLeadStatus = (id, status) =>
    API.put(`/visitor-leads/${id}/status`, { status });

// ADMIN — DELETE LEAD
export const deleteVisitorLead = (id) =>
    API.delete(`/visitor-leads/${id}`);