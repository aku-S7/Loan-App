import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const LoanDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loan, setLoan] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLoanDetails();
    fetchLoanStatus();
  }, [id]);

  const fetchLoanDetails = async () => {
    try {
      const response = await axios.get(`/loans/${id}/status`);
      setStatus(response.data);
    } catch (error) {
      toast.error("Failed to fetch loan status");
    }
  };

  const fetchLoanStatus = async () => {
    try {
      const response = await axios.get("/loans");
      const foundLoan = response.data.loans.find((l) => l._id === id);
      if (foundLoan) {
        setLoan(foundLoan);
      }
    } catch (error) {
      toast.error("Failed to fetch loan details");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!loan && !status) {
    return <div className="alert alert-error">Loan not found</div>;
  }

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

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1>Loan Application Details</h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "0.5rem" }}>
            View complete information about your loan application
          </p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={() => navigate("/customer/dashboard")}
        >
          ← Back to Dashboard
        </button>
      </div>

      <div className="card">
        {loan && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "2rem",
              }}
            >
              <h2>Application Information</h2>
              {getStatusBadge(loan.status)}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "1.5rem",
              }}
            >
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
                    marginTop: "0.5rem",
                    fontSize: "1.5rem",
                    fontWeight: "700",
                    color: "var(--primary-color)",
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
                <p
                  style={{
                    marginTop: "0.5rem",
                    fontSize: "1.25rem",
                    fontWeight: "600",
                  }}
                >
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
                    marginTop: "0.5rem",
                    fontSize: "1.25rem",
                    fontWeight: "600",
                  }}
                >
                  {loan.eligibilityScore !== null &&
                  loan.eligibilityScore !== undefined
                    ? (loan.eligibilityScore * 100).toFixed(2) + "%"
                    : "N/A"}
                </p>
              </div>
              <div>
                <strong
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "0.875rem",
                  }}
                >
                  Application Date
                </strong>
                <p style={{ marginTop: "0.5rem", fontSize: "1rem" }}>
                  {new Date(loan.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
            </div>

            {loan.officerId && (
              <div
                style={{
                  marginTop: "2rem",
                  padding: "1rem",
                  backgroundColor: "var(--background)",
                  borderRadius: "var(--radius-md)",
                }}
              >
                <strong
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "0.875rem",
                  }}
                >
                  Assigned Officer
                </strong>
                <p style={{ marginTop: "0.5rem", fontSize: "1rem" }}>
                  {loan.officerId?.userId?.name || "N/A"}
                </p>
              </div>
            )}
          </>
        )}
        {status && (
          <div
            style={{
              marginTop: "2rem",
              padding: "1.5rem",
              backgroundColor: "var(--background)",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--border-color)",
            }}
          >
            <h3 style={{ marginBottom: "1rem" }}>Current Status</h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "1rem",
              }}
            >
              <div>
                <strong
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "0.875rem",
                  }}
                >
                  Status
                </strong>
                <p style={{ marginTop: "0.5rem" }}>
                  {getStatusBadge(status.status)}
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
                    marginTop: "0.5rem",
                    fontSize: "1.1rem",
                    fontWeight: "600",
                  }}
                >
                  {status.eligibilityScore !== null &&
                  status.eligibilityScore !== undefined
                    ? (status.eligibilityScore * 100).toFixed(2) + "%"
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoanDetails;
