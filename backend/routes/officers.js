const express = require('express');
const { body, validationResult } = require('express-validator');
const LoanApplication = require('../models/LoanApplication');
const LoanOfficer = require('../models/LoanOfficer');
const Customer = require('../models/Customer');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication and officer role
router.use(protect);
router.use(authorize('OFFICER'));

// @route   GET /officer/loans/pending
// @desc    Get all pending loan applications
// @access  Private (Officer)
router.get('/loans/pending', async (req, res) => {
  try {
    const loans = await LoanApplication.find({ status: 'PENDING' })
      .populate({
        path: 'customerId',
        populate: {
          path: 'userId',
          select: 'name email'
        }
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: loans.length,
      loans
    });
  } catch (error) {
    console.error('Get pending loans error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /officer/loans/:id
// @desc    Get single loan application with full customer details for review
// @access  Private (Officer)
router.get('/loans/:id', async (req, res) => {
  try {
    const loanApplication = await LoanApplication.findById(req.params.id)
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
      });

    if (!loanApplication) {
      return res.status(404).json({
        success: false,
        message: 'Loan application not found'
      });
    }

    // Get customer financial details
    const customer = await Customer.findById(loanApplication.customerId._id);

    res.json({
      success: true,
      loan: loanApplication,
      customerDetails: {
        creditScore: customer.creditScore,
        income: customer.income
      }
    });
  } catch (error) {
    console.error('Get loan details error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /officer/loans/:id/review
// @desc    Approve/Reject loan with review notes and interest rate
// @access  Private (Officer)
router.post('/loans/:id/review', [
  body('action').isIn(['APPROVE', 'REJECT']).withMessage('Action must be APPROVE or REJECT'),
  body('reviewNotes').optional().trim(),
  body('interestRate').optional().isFloat({ min: 0, max: 100 }).withMessage('Interest rate must be between 0 and 100')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { action, reviewNotes, interestRate } = req.body;

    // Get officer record
    const officer = await LoanOfficer.findOne({ userId: req.user._id });
    if (!officer) {
      return res.status(404).json({
        success: false,
        message: 'Loan officer record not found'
      });
    }

    const loanApplication = await LoanApplication.findById(req.params.id);
    if (!loanApplication) {
      return res.status(404).json({
        success: false,
        message: 'Loan application not found'
      });
    }

    if (loanApplication.status !== 'PENDING') {
      return res.status(400).json({
        success: false,
        message: 'Loan application has already been reviewed'
      });
    }

    // Update application
    loanApplication.officerId = officer._id;
    loanApplication.status = action === 'APPROVE' ? 'APPROVED' : 'REJECTED';
    loanApplication.reviewNotes = reviewNotes || null;
    loanApplication.reviewedAt = new Date();
    
    // Set interest rate if provided (typically for approved loans)
    if (interestRate !== undefined && interestRate !== null) {
      loanApplication.interestRate = interestRate;
    } else if (action === 'APPROVE' && !loanApplication.interestRate) {
      // Default interest rate based on eligibility score if not provided
      // Higher eligibility score = lower interest rate
      const baseRate = 12; // Base interest rate of 12%
      const score = loanApplication.eligibilityScore || 0.5;
      loanApplication.interestRate = Math.max(6, baseRate - (score * 4)); // Range: 6-12%
    }

    await loanApplication.save();

    await loanApplication.populate({
      path: 'customerId',
      populate: {
        path: 'userId',
        select: 'name email'
      }
    });

    res.json({
      success: true,
      message: `Loan application ${action === 'APPROVE' ? 'approved' : 'rejected'} successfully`,
      loan: loanApplication
    });
  } catch (error) {
    console.error('Review loan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /officer/loans
// @desc    Get all loans assigned to the current officer
// @access  Private (Officer)
router.get('/loans', async (req, res) => {
  try {
    const officer = await LoanOfficer.findOne({ userId: req.user._id });
    if (!officer) {
      return res.json({
        success: true,
        count: 0,
        loans: []
      });
    }

    const loans = await LoanApplication.find({ officerId: officer._id })
      .populate({
        path: 'customerId',
        populate: {
          path: 'userId',
          select: 'name email'
        }
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: loans.length,
      loans
    });
  } catch (error) {
    console.error('Get officer loans error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
