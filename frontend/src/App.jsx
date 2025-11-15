import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerDashboard from './pages/CustomerDashboard';
import LoanApplication from './pages/LoanApplication';
import LoanDetails from './pages/LoanDetails';
import OfficerDashboard from './pages/OfficerDashboard';
import OfficerLoans from './pages/OfficerLoans';
import OfficerLoanReview from './pages/OfficerLoanReview';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <ToastContainer position="top-right" autoClose={3000} />
          <div className="container">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/customer/dashboard"
                element={
                  <PrivateRoute>
                    <CustomerDashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/customer/apply"
                element={
                  <PrivateRoute>
                    <LoanApplication />
                  </PrivateRoute>
                }
              />
              <Route
                path="/customer/loans/:id"
                element={
                  <PrivateRoute>
                    <LoanDetails />
                  </PrivateRoute>
                }
              />
              <Route
                path="/officer/dashboard"
                element={
                  <PrivateRoute>
                    <OfficerDashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/officer/loans"
                element={
                  <PrivateRoute>
                    <OfficerLoans />
                  </PrivateRoute>
                }
              />
              <Route
                path="/officer/loans/:id/review"
                element={
                  <PrivateRoute>
                    <OfficerLoanReview />
                  </PrivateRoute>
                }
              />
              <Route path="/" element={<Navigate to="/login" replace />} />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

