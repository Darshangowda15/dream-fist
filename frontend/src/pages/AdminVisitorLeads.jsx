import { useEffect, useState } from "react";

import {
    getVisitorLeads,
    updateVisitorLeadStatus,
    deleteVisitorLead
} from "../api/visitorLeads";

import "./AdminVisitorLeads.css";


function AdminVisitorLeads() {

    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");


    const loadLeads = async () => {

        try {

            setLoading(true);

            const res = await getVisitorLeads();

            setLeads(res.data.leads || []);

        } catch (error) {

            console.error(
                "Failed to load visitor leads",
                error
            );

            setMessage(
                error.response?.data?.message ||
                "Failed to load visitor leads"
            );

        } finally {

            setLoading(false);

        }

    };


    useEffect(() => {

        loadLeads();

    }, []);


    const handleStatusChange = async (id, status) => {

        try {

            await updateVisitorLeadStatus(
                id,
                status
            );

            setLeads((prevLeads) =>
                prevLeads.map((lead) =>
                    lead._id === id
                        ? {
                            ...lead,
                            status
                        }
                        : lead
                )
            );

            setMessage(
                "Lead status updated."
            );

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                "Failed to update lead"
            );

        }

    };


    const handleDelete = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this visitor lead?"
        );

        if (!confirmed) {
            return;
        }


        try {

            await deleteVisitorLead(id);

            setLeads((prevLeads) =>
                prevLeads.filter(
                    (lead) => lead._id !== id
                )
            );

            setMessage(
                "Visitor lead deleted."
            );

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                "Failed to delete lead"
            );

        }

    };


    return (

        <div className="admin-visitor-leads">


            {/* PAGE HEADER */}

            <div className="admin-page-header">

                <h1>
                    Website Visitors
                </h1>

                <p>
                    Customers who requested more information
                </p>

            </div>


            {/* MESSAGE */}

            {message && (

                <div className="admin-lead-message">

                    {message}

                </div>

            )}


            {/* LOADING */}

            {loading ? (

                <div className="admin-lead-loading">

                    Loading visitor leads...

                </div>


            ) : leads.length === 0 ? (


                /* EMPTY */

                <div className="admin-lead-empty">

                    <h2>
                        No visitor leads yet
                    </h2>

                    <p>
                        When customers submit their mobile
                        number, they will appear here.
                    </p>

                </div>


            ) : (


                /* TABLE */

                <div className="admin-leads-table-wrapper">

                    <table className="admin-leads-table">

                        <thead>

                            <tr>

                                <th>
                                    Customer
                                </th>

                                <th>
                                    Mobile
                                </th>

                                <th>
                                    Interest
                                </th>

                                <th>
                                    Page
                                </th>

                                <th>
                                    Date
                                </th>

                                <th>
                                    Status
                                </th>

                                <th>
                                    Action
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            {leads.map((lead) => (

                                <tr key={lead._id}>


                                    {/* CUSTOMER */}

                                    <td>

                                        {lead.name ||
                                            "Guest"}

                                    </td>


                                    {/* MOBILE */}

                                    <td>

                                        <strong>
                                            {lead.mobile}
                                        </strong>

                                    </td>


                                    {/* INTEREST */}

                                    <td>

                                        {lead.interestedProduct ||
                                            lead.productId?.name ||
                                            "General collection"}

                                    </td>


                                    {/* PAGE */}

                                    <td>

                                        {lead.pageVisited ||
                                            "-"}

                                    </td>


                                    {/* DATE */}

                                    <td>

                                        {new Date(
                                            lead.createdAt
                                        ).toLocaleString()}

                                    </td>


                                    {/* STATUS */}

                                    <td>

                                        <select
                                            value={
                                                lead.status
                                            }
                                            onChange={(e) =>
                                                handleStatusChange(
                                                    lead._id,
                                                    e.target.value
                                                )
                                            }
                                        >

                                            <option value="New">
                                                New
                                            </option>

                                            <option value="Contacted">
                                                Contacted
                                            </option>

                                        </select>

                                    </td>


                                    {/* DELETE */}

                                    <td>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDelete(
                                                    lead._id
                                                )
                                            }
                                            className="delete-lead-button"
                                        >

                                            DELETE

                                        </button>

                                    </td>


                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

        </div>

    );

}


export default AdminVisitorLeads;