import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { AuthContext } from "../context/AuthContext";
import "react-toastify/dist/ReactToastify.css";

const LoanApplication = () => {
  const { user } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    amountRequested: "",
    tenureMonths: "",
  });
  const [customerInfo, setCustomerInfo] = useState({
    income: "",
    creditScore: "",
  });
  const [loading, setLoading] = useState(false);
  const [fetchingCustomer, setFetchingCustomer] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCustomerInfo();
  }, []);

  const fetchCustomerInfo = async () => {
    try {
      const response = await axios.get("/customers/profile");
      if (response.data.customer) {
        setCustomerInfo({
          income: response.data.customer.income || "",
          creditScore: response.data.customer.creditScore || "",
        });
      }
    } catch (error) {
      // Customer profile might not exist yet, that's okay
      // Only log if it's not a 404 (expected) or 401 (auth issue)
      if (error.response?.status !== 404 && error.response?.status !== 401) {
        console.error("Error fetching customer profile:", error);
      }
    } finally {
      setFetchingCustomer(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCustomerInfoChange = (e) => {
    setCustomerInfo({
      ...customerInfo,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (!customerInfo.income || !customerInfo.creditScore) {
      toast.error("Please provide both income and credit score");
      return;
    }

    setLoading(true);

    try {
      // First, update customer info
      await axios.put("/customers/profile", {
        income: parseFloat(customerInfo.income),
        creditScore: parseInt(customerInfo.creditScore),
      });

      const response = await axios.post("/loans/apply", {
        amountRequested: parseFloat(formData.amountRequested),
        tenureMonths: parseInt(formData.tenureMonths),
      });

      toast.success("Loan application submitted successfully!");
      navigate("/customer/dashboard");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to submit loan application"
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetchingCustomer) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="card" style={{ maxWidth: "600px", margin: "0 auto" }}>
      <h2>Apply for Loan</h2>
      <form onSubmit={handleSubmit}>
        <h3 style={{ marginTop: "20px", marginBottom: "15px" }}>
          Financial Information
        </h3>
        <div className="form-group">
          <label>
            Monthly Income (₹) <span style={{ color: "red" }}>*</span>
          </label>
          <input
            type="number"
            name="income"
            value={customerInfo.income}
            onChange={handleCustomerInfoChange}
            placeholder="Enter your monthly income"
            min="0"
            required
          />
          <small style={{ color: "#666" }}>
            Required for eligibility calculation
          </small>
        </div>
        <div className="form-group">
          <label>
            Credit Score <span style={{ color: "red" }}>*</span>
          </label>
          <input
            type="number"
            name="creditScore"
            value={customerInfo.creditScore}
            onChange={handleCustomerInfoChange}
            placeholder="Enter your credit score (300-850)"
            min="300"
            max="850"
            required
          />
          <small style={{ color: "#666" }}>
            Required for eligibility calculation
          </small>
        </div>

        <h3 style={{ marginTop: "30px", marginBottom: "15px" }}>
          Loan Details
        </h3>
        <div className="form-group">
          <label>Amount Requested (₹)</label>
          <input
            type="number"
            name="amountRequested"
            value={formData.amountRequested}
            onChange={handleChange}
            required
            min="1000"
            max="1000000"
            step="1000"
          />
        </div>
        <div className="form-group">
          <label>Tenure (Months)</label>
          <input
            type="number"
            name="tenureMonths"
            value={formData.tenureMonths}
            onChange={handleChange}
            required
            min="1"
            max="60"
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: "100%" }}
          disabled={loading}
        >
          {loading ? "Submitting..." : "Submit Application"}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ width: "100%", marginTop: "10px" }}
          onClick={() => navigate("/customer/dashboard")}
        >
          Cancel
        </button>
      </form>
    </div>
  );
};

export default LoanApplication;
