import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const OfficerLoans = () => {
  const navigate = useNavigate();
  const [pendingLoans, setPendingLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(null);
  const [reviewData, setReviewData] = useState({
    action: "APPROVE",
    reviewNotes: "",
  });

  useEffect(() => {
    fetchPendingLoans();
  }, []);

  const fetchPendingLoans = async () => {
    try {
      const response = await axios.get("/officer/loans/pending");
      const loans = response.data.loans || [];
      
      // Fetch customer details for each loan
      const loansWithDetails = await Promise.all(
        loans.map(async (loan) => {
          try {
            const detailResponse = await axios.get(`/officer/loans/${loan._id}`);
            return {
              ...loan,
              customerDetails: detailResponse.data.customerDetails,
            };
          } catch (error) {
            return loan;
          }
        })
      );
      
      setPendingLoans(loansWithDetails);
    } catch (error) {
      toast.error("Failed to fetch pending loans");
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (loanId) => {
    if (!reviewData.reviewNotes && reviewData.action === "REJECT") {
      toast.error("Review notes are required for rejection");
      return;
    }

    setReviewing(loanId);
    try {
      await axios.post(`/officer/loans/${loanId}/review`, reviewData);
      toast.success(
        `Loan application ${
          reviewData.action === "APPROVE" ? "approved" : "rejected"
        } successfully`
      );
      setReviewing(null);
      setReviewData({ action: "APPROVE", reviewNotes: "" });
      fetchPendingLoans();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to review loan");
    } finally {
      setReviewing(null);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      PENDING: "badge-pending",
      APPROVED: "badge-approved",
      REJECTED: "badge-rejected",
    };
    return (
      <span className={`badge ${statusMap[status] || "badge-pending"}`}>
        {status}
      </span>
    );
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1>Review Loan Applications</h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "0.5rem" }}>
            {pendingLoans.length} pending application
            {pendingLoans.length !== 1 ? "s" : ""} awaiting review
          </p>
        </div>
      </div>

      {pendingLoans.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <h3>No pending applications</h3>
            <p>All loan applications have been reviewed.</p>
          </div>
        </div>
      ) : (
        pendingLoans.map((loan) => (
          <div key={loan._id} className="card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1.5rem",
              }}
            >
              <h3>Loan Application #{loan._id.slice(-6)}</h3>
              {getStatusBadge(loan.status)}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "1rem",
                marginBottom: "1.5rem",
              }}
            >
              <div>
                <strong
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "0.875rem",
                  }}
                >
                  Customer
                </strong>
                <p style={{ marginTop: "0.25rem", fontSize: "1.1rem" }}>
                  {loan.customerId?.userId?.name || "N/A"}
                </p>
                <p
                  style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}
                >
                  {loan.customerId?.userId?.email || "N/A"}
                </p>
              </div>
              <div>
                <strong
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "0.875rem",
                  }}
                >
                  Amount Requested
                </strong>
                <p
                  style={{
                    marginTop: "0.25rem",
                    fontSize: "1.1rem",
                    fontWeight: "600",
                  }}
                >
                  ₹{loan.amountRequested?.toLocaleString()}
                </p>
              </div>
              <div>
                <strong
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "0.875rem",
                  }}
                >
                  Tenure
                </strong>
                <p style={{ marginTop: "0.25rem", fontSize: "1.1rem" }}>
                  {loan.tenureMonths} months
                </p>
              </div>
              <div>
                <strong
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "0.875rem",
                  }}
                >
                  Eligibility Score
                </strong>
                <p
                  style={{
                    marginTop: "0.25rem",
                    fontSize: "1.1rem",
                    fontWeight: "600",
                  }}
                >
                  {loan.eligibilityScore !== null &&
                  loan.eligibilityScore !== undefined
                    ? (loan.eligibilityScore * 100).toFixed(2) + "%"
                    : "N/A"}
                </p>
              </div>
            </div>

            {/* Customer Financial Details */}
            {(loan.customerDetails?.creditScore || loan.customerDetails?.income) && (
              <div
                style={{
                  marginTop: "1.5rem",
                  padding: "1rem",
                  backgroundColor: "var(--background)",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-color)",
                }}
              >
                <h4 style={{ marginBottom: "1rem", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                  Customer Financial Information
                </h4>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: "1rem",
                  }}
                >
                  {loan.customerDetails.creditScore && (
                    <div>
                      <strong
                        style={{
                          color: "var(--text-secondary)",
                          fontSize: "0.875rem",
                        }}
                      >
                        Credit Score
                      </strong>
                      <p
                        style={{
                          marginTop: "0.25rem",
                          fontSize: "1rem",
                          fontWeight: "600",
                          color:
                            loan.customerDetails.creditScore >= 750
                              ? "var(--approved-color)"
                              : loan.customerDetails.creditScore >= 650
                              ? "#FFA500"
                              : "var(--rejected-color)",
                        }}
                      >
                        {loan.customerDetails.creditScore}
                      </p>
                    </div>
                  )}
                  {loan.customerDetails.income && (
                    <div>
                      <strong
                        style={{
                          color: "var(--text-secondary)",
                          fontSize: "0.875rem",
                        }}
                      >
                        Monthly Income
                      </strong>
                      <p
                        style={{
                          marginTop: "0.25rem",
                          fontSize: "1rem",
                          fontWeight: "600",
                        }}
                      >
                        ₹{loan.customerDetails.income.toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div
              style={{
                marginTop: "1.5rem",
                display: "flex",
                gap: "1rem",
                justifyContent: "flex-end",
              }}
            >
              <button
                className="btn btn-secondary"
                onClick={() => navigate(`/officer/loans/${loan._id}/review`)}
              >
                View Full Details
              </button>
            </div>

            <div
              style={{
                marginTop: "2rem",
                padding: "1.5rem",
                backgroundColor: "var(--background)",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border-color)",
              }}
            >
              <h4 style={{ marginBottom: "1rem" }}>Quick Review</h4>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", marginBottom: "1rem" }}>
                For detailed review with full customer information, use the "View Full Details" button above.
              </p>
              <div className="form-group">
                <label>Action</label>
                <select
                  value={reviewData.action}
                  onChange={(e) =>
                    setReviewData({ ...reviewData, action: e.target.value })
                  }
                >
                  <option value="APPROVE">Approve</option>
                  <option value="REJECT">Reject</option>
                </select>
              </div>
              <div className="form-group">
                <label>
                  Review Notes{" "}
                  {reviewData.action === "REJECT" && (
                    <span style={{ color: "var(--danger-color)" }}>*</span>
                  )}
                </label>
                <textarea
                  value={reviewData.reviewNotes}
                  onChange={(e) =>
                    setReviewData({
                      ...reviewData,
                      reviewNotes: e.target.value,
                    })
                  }
                  placeholder="Enter review notes..."
                  required={reviewData.action === "REJECT"}
                  rows="4"
                />
              </div>
              <button
                className={`btn ${
                  reviewData.action === "APPROVE" ? "btn-success" : "btn-danger"
                }`}
                onClick={() => handleReview(loan._id)}
                disabled={reviewing === loan._id}
              >
                {reviewing === loan._id
                  ? "Processing..."
                  : `${
                      reviewData.action === "APPROVE" ? "Approve" : "Reject"
                    } Application`}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default OfficerLoans;
