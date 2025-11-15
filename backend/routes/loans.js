const express = require('express');
const { body, validationResult } = require('express-validator');
const LoanApplication = require('../models/LoanApplication');
const Customer = require('../models/Customer');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const { evaluateLoan } = require('../services/loanService');

const router = express.Router();

// All routes require authentication
router.use(protect);

// @route   POST /loans/apply
// @desc    Create a new loan application
// @access  Private (Customer)
router.post('/apply', [
  body('amountRequested').isFloat({ min: 1000, max: 1000000 }).withMessage('Amount must be between 1000 and 1,000,000'),
  body('tenureMonths').isInt({ min: 1, max: 60 }).withMessage('Tenure must be between 1 and 60 months')
], authorize('CUSTOMER'), async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { amountRequested, tenureMonths } = req.body;

    // Get customer record for logged-in user
    const customer = await Customer.findOne({ userId: req.user._id });
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer record not found. Please complete your profile.'
      });
    }

    // Create loan application
    const loanApplication = await LoanApplication.create({
      customerId: customer._id,
      amountRequested,
      tenureMonths,
      status: 'PENDING'
    });

    // Evaluate loan eligibility
    await evaluateLoan(loanApplication._id);

    // Refresh to get updated eligibility score
    const updatedLoan = await LoanApplication.findById(loanApplication._id);

    res.status(201).json({
      loanId: updatedLoan._id,
      message: 'Loan application submitted.'
    });
  } catch (error) {
    console.error('Create loan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /loans/:id/status
// @desc    Fetch status and eligibility score
// @access  Private
router.get('/:id/status', async (req, res) => {
  try {
    const loanApplication = await LoanApplication.findById(req.params.id)
      .populate({
        path: 'customerId',
        populate: {
          path: 'userId',
          select: 'name email'
        }
      });

    if (!loanApplication) {
      return res.status(404).json({
        success: false,
        message: 'Loan application not found'
      });
    }

    // Check authorization
    if (req.user.role === 'CUSTOMER') {
      const customer = await Customer.findOne({ userId: req.user._id });
      if (!customer || customer._id.toString() !== loanApplication.customerId._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Unauthorized access'
        });
      }
    }

    res.json({
      status: loanApplication.status,
      eligibilityScore: loanApplication.eligibilityScore
    });
  } catch (error) {
    console.error('Get loan status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /loans
// @desc    Get all loans (for customers: their own, for officers: all)
// @access  Private
router.get('/', async (req, res) => {
  try {
    let loans;
    
    if (req.user.role === 'OFFICER') {
      // Officers can see all loans
      loans = await LoanApplication.find()
        .populate({
          path: 'customerId',
          populate: {
            path: 'userId',
            select: 'name email'
          }
        })
        .populate({
          path: 'officerId',
          populate: {
            path: 'userId',
            select: 'name email'
          }
        })
        .sort({ createdAt: -1 });
    } else {
      // Customers can only see their own loans
      const customer = await Customer.findOne({ userId: req.user._id });
      if (!customer) {
        return res.json({
          success: true,
          count: 0,
          loans: []
        });
      }
      loans = await LoanApplication.find({ customerId: customer._id })
        .populate({
          path: 'officerId',
          populate: {
            path: 'userId',
            select: 'name email'
          }
        })
        .sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      count: loans.length,
      loans
    });
  } catch (error) {
    console.error('Get loans error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
