import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link
          to={
            user
              ? user.role === "CUSTOMER"
                ? "/customer/dashboard"
                : "/officer/dashboard"
              : "/login"
          }
          className="navbar-brand"
        >
          Loan Management System
        </Link>
        {user && (
          <div className="navbar-links">
            {user.role === "CUSTOMER" && (
              <>
                <Link to="/customer/dashboard">Dashboard</Link>
                <Link to="/customer/apply">Apply for Loan</Link>
              </>
            )}
            {user.role === "OFFICER" && (
              <>
                <Link to="/officer/dashboard">Dashboard</Link>
                <Link to="/officer/loans">Review Loans</Link>
              </>
            )}
            <span
              style={{
                color: "rgba(255, 255, 255, 0.9)",
                padding: "0.5rem 1rem",
                fontSize: "0.9rem",
              }}
            >
              {user.name} <span style={{ opacity: 0.7 }}>({user.role})</span>
            </span>
            <button
              onClick={handleLogout}
              className="btn btn-secondary"
              style={{ marginLeft: "0" }}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
