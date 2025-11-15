import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const OfficerLoanReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loan, setLoan] = useState(null);
  const [customerDetails, setCustomerDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [reviewData, setReviewData] = useState({
    action: "APPROVE",
    reviewNotes: "",
    interestRate: "",
  });

  useEffect(() => {
    fetchLoanDetails();
  }, [id]);

  const fetchLoanDetails = async () => {
    try {
      const response = await axios.get(`/officer/loans/${id}`);
      setLoan(response.data.loan);
      setCustomerDetails(response.data.customerDetails);

      // Pre-fill interest rate if available
      if (response.data.loan.interestRate) {
        setReviewData((prev) => ({
          ...prev,
          interestRate: response.data.loan.interestRate.toString(),
        }));
      }
    } catch (error) {
      toast.error("Failed to fetch loan details");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async () => {
    if (!reviewData.reviewNotes && reviewData.action === "REJECT") {
      toast.error("Review notes are required for rejection");
      return;
    }

    if (
      reviewData.action === "APPROVE" &&
      reviewData.interestRate &&
      (parseFloat(reviewData.interestRate) < 0 ||
        parseFloat(reviewData.interestRate) > 100)
    ) {
      toast.error("Interest rate must be between 0 and 100");
      return;
    }

    setReviewing(true);
    try {
      const payload = {
        action: reviewData.action,
        reviewNotes: reviewData.reviewNotes,
      };

      if (reviewData.interestRate) {
        payload.interestRate = parseFloat(reviewData.interestRate);
      }

      await axios.post(`/officer/loans/${id}/review`, payload);
      toast.success(
        `Loan application ${
          reviewData.action === "APPROVE" ? "approved" : "rejected"
        } successfully`
      );
      navigate("/officer/loans");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to review loan");
    } finally {
      setReviewing(false);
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

  const getCreditScoreColor = (score) => {
    if (score >= 750) return "var(--approved-color)";
    if (score >= 650) return "#FFA500";
    return "var(--rejected-color)";
  };

  const calculateMonthlyPayment = () => {
    if (!loan || !loan.interestRate || reviewData.action !== "APPROVE")
      return null;

    const principal = loan.amountRequested;
    const rate =
      parseFloat(reviewData.interestRate || loan.interestRate) / 100 / 12;
    const months = loan.tenureMonths;

    if (rate === 0) return principal / months;

    const payment =
      (principal * rate * Math.pow(1 + rate, months)) /
      (Math.pow(1 + rate, months) - 1);
    return payment;
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!loan) {
    return <div className="alert alert-error">Loan application not found</div>;
  }

  const monthlyPayment = calculateMonthlyPayment();

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1>Review Loan Application</h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "0.5rem" }}>
            Application #{loan._id.slice(-6)}
          </p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={() => navigate("/officer/loans")}
        >
          ← Back to Applications
        </button>
      </div>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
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
            marginBottom: "2rem",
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
      </div>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ marginBottom: "1.5rem" }}>Customer Information</h2>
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
              Customer Name
            </strong>
            <p style={{ marginTop: "0.5rem", fontSize: "1.1rem" }}>
              {loan.customerId?.userId?.name || "N/A"}
            </p>
          </div>
          <div>
            <strong
              style={{
                color: "var(--text-secondary)",
                fontSize: "0.875rem",
              }}
            >
              Email
            </strong>
            <p style={{ marginTop: "0.5rem", fontSize: "1rem" }}>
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
              Credit Score
            </strong>
            <p
              style={{
                marginTop: "0.5rem",
                fontSize: "1.25rem",
                fontWeight: "600",
                color: customerDetails?.creditScore
                  ? getCreditScoreColor(customerDetails.creditScore)
                  : "inherit",
              }}
            >
              {customerDetails?.creditScore || "N/A"}
            </p>
          </div>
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
                marginTop: "0.5rem",
                fontSize: "1.25rem",
                fontWeight: "600",
              }}
            >
              ₹{customerDetails?.income?.toLocaleString() || "N/A"}
            </p>
          </div>
        </div>

        {customerDetails && customerDetails.creditScore && (
          <div
            style={{
              marginTop: "2rem",
              padding: "1.5rem",
              backgroundColor: "var(--background)",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--border-color)",
            }}
          >
            <h3 style={{ marginBottom: "1rem" }}>Eligibility Assessment</h3>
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
                  Credit Score Rating
                </strong>
                <p style={{ marginTop: "0.5rem" }}>
                  {customerDetails.creditScore >= 750
                    ? "Excellent"
                    : customerDetails.creditScore >= 650
                    ? "Good"
                    : customerDetails.creditScore >= 550
                    ? "Fair"
                    : "Poor"}
                </p>
              </div>
              <div>
                <strong
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "0.875rem",
                  }}
                >
                  Debt-to-Income Ratio
                </strong>
                <p style={{ marginTop: "0.5rem" }}>
                  {customerDetails.income
                    ? (
                        loan.amountRequested /
                        loan.tenureMonths /
                        customerDetails.income
                      ).toFixed(2) + "x"
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {loan.status === "PENDING" && (
        <div className="card">
          <h2 style={{ marginBottom: "1.5rem" }}>Review Decision</h2>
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

          {reviewData.action === "APPROVE" && (
            <div className="form-group">
              <label>
                Interest Rate (%){" "}
                <span
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "0.875rem",
                  }}
                >
                  (Optional - will be auto-calculated if not provided)
                </span>
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={reviewData.interestRate}
                onChange={(e) =>
                  setReviewData({
                    ...reviewData,
                    interestRate: e.target.value,
                  })
                }
                placeholder="e.g., 8.5"
              />
              {monthlyPayment && (
                <p
                  style={{
                    marginTop: "0.5rem",
                    color: "var(--text-secondary)",
                    fontSize: "0.875rem",
                  }}
                >
                  Estimated monthly payment: ₹{monthlyPayment.toFixed(2)}
                </p>
              )}
            </div>
          )}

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
              rows="6"
            />
          </div>

          <div style={{ display: "flex", gap: "1rem", marginTop: "1.5rem" }}>
            <button
              className={`btn ${
                reviewData.action === "APPROVE" ? "btn-success" : "btn-danger"
              }`}
              onClick={handleReview}
              disabled={reviewing}
            >
              {reviewing
                ? "Processing..."
                : `${
                    reviewData.action === "APPROVE" ? "Approve" : "Reject"
                  } Application`}
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => navigate("/officer/loans")}
              disabled={reviewing}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {loan.status !== "PENDING" && loan.reviewNotes && (
        <div className="card">
          <h2 style={{ marginBottom: "1rem" }}>Review Details</h2>
          <div>
            <strong
              style={{
                color: "var(--text-secondary)",
                fontSize: "0.875rem",
              }}
            >
              Review Notes
            </strong>
            <p style={{ marginTop: "0.5rem", whiteSpace: "pre-wrap" }}>
              {loan.reviewNotes}
            </p>
          </div>
          {loan.interestRate && (
            <div style={{ marginTop: "1rem" }}>
              <strong
                style={{
                  color: "var(--text-secondary)",
                  fontSize: "0.875rem",
                }}
              >
                Interest Rate
              </strong>
              <p style={{ marginTop: "0.5rem", fontSize: "1.1rem" }}>
                {loan.interestRate}%
              </p>
            </div>
          )}
          {loan.reviewedAt && (
            <div style={{ marginTop: "1rem" }}>
              <strong
                style={{
                  color: "var(--text-secondary)",
                  fontSize: "0.875rem",
                }}
              >
                Reviewed At
              </strong>
              <p style={{ marginTop: "0.5rem" }}>
                {new Date(loan.reviewedAt).toLocaleString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OfficerLoanReview;
