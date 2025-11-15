import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const OfficerDashboard = () => {
  const [stats, setStats] = useState({
    totalLoans: 0,
    pendingLoans: 0,
    approvedLoans: 0,
    rejectedLoans: 0,
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get("/loans");
      const loans = response.data.loans || [];

      setStats({
        totalLoans: loans.length,
        pendingLoans: loans.filter((l) => l.status === "PENDING").length,
        approvedLoans: loans.filter((l) => l.status === "APPROVED").length,
        rejectedLoans: loans.filter((l) => l.status === "REJECTED").length,
      });
    } catch (error) {
      toast.error("Failed to fetch statistics");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1>Loan Officer Dashboard</h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "0.5rem" }}>
            Review and manage loan applications
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => navigate("/officer/loans")}
        >
          Review Pending Loans
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Loans</h3>
          <div className="stat-value">{stats.totalLoans}</div>
        </div>
        <div className="stat-card">
          <h3>Pending Review</h3>
          <div className="stat-value" style={{ color: "var(--pending-color)" }}>
            {stats.pendingLoans}
          </div>
        </div>
        <div className="stat-card">
          <h3>Approved</h3>
          <div
            className="stat-value"
            style={{ color: "var(--approved-color)" }}
          >
            {stats.approvedLoans}
          </div>
        </div>
        <div className="stat-card">
          <h3>Rejected</h3>
          <div
            className="stat-value"
            style={{ color: "var(--rejected-color)" }}
          >
            {stats.rejectedLoans}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfficerDashboard;
