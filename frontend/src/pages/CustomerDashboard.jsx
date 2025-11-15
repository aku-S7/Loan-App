import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { AuthContext } from "../context/AuthContext";
import "react-toastify/dist/ReactToastify.css";

const CustomerDashboard = () => {
  const { user } = useContext(AuthContext);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      const response = await axios.get("/loans");
      setLoans(response.data.loans || []);
    } catch (error) {
      toast.error("Failed to fetch loans");
    } finally {
      setLoading(false);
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

  const totalLoans = loans.length;
  const pendingLoans = loans.filter((l) => l.status === "PENDING").length;
  const approvedLoans = loans.filter((l) => l.status === "APPROVED").length;

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1>Welcome back, {user?.name || "Customer"}!</h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "0.5rem" }}>
            Manage your loan applications and track their status
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => navigate("/customer/apply")}
        >
          + Apply for Loan
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Applications</h3>
          <div className="stat-value">{totalLoans}</div>
        </div>
        <div className="stat-card">
          <h3>Pending</h3>
          <div className="stat-value">{pendingLoans}</div>
        </div>
        <div className="stat-card">
          <h3>Approved</h3>
          <div className="stat-value">{approvedLoans}</div>
        </div>
      </div>

      <div className="card">
        <h2>My Loan Applications</h2>
        {loans.length === 0 ? (
          <div className="empty-state">
            <h3>No loan applications yet</h3>
            <p>Get started by applying for your first loan</p>
            <button
              className="btn btn-primary"
              onClick={() => navigate("/customer/apply")}
            >
              Apply for Loan
            </button>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Amount</th>
                <th>Tenure</th>
                <th>Status</th>
                <th>Eligibility Score</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => (
                <tr key={loan._id}>
                  <td>₹{loan.amountRequested?.toLocaleString()}</td>
                  <td>{loan.tenureMonths} months</td>
                  <td>{getStatusBadge(loan.status)}</td>
                  <td>
                    {loan.eligibilityScore !== null &&
                    loan.eligibilityScore !== undefined
                      ? (loan.eligibilityScore * 100).toFixed(2) + "%"
                      : "N/A"}
                  </td>
                  <td>{new Date(loan.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button
                      className="btn btn-secondary"
                      onClick={() => navigate(`/customer/loans/${loan._id}`)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;
