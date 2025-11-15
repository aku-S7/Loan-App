const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Customer is required']
  },
  officer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  amount: {
    type: Number,
    required: [true, 'Loan amount is required'],
    min: [1000, 'Minimum loan amount is 1000'],
    max: [1000000, 'Maximum loan amount is 1,000,000']
  },
  purpose: {
    type: String,
    required: [true, 'Loan purpose is required'],
    trim: true
  },
  duration: {
    type: Number,
    required: [true, 'Loan duration is required'],
    min: [1, 'Minimum duration is 1 month'],
    max: [60, 'Maximum duration is 60 months']
  },
  // Financial information for eligibility
  monthlyIncome: {
    type: Number,
    required: [true, 'Monthly income is required'],
    min: [0, 'Monthly income cannot be negative']
  },
  creditScore: {
    type: Number,
    required: [true, 'Credit score is required'],
    min: [300, 'Credit score must be between 300 and 850'],
    max: [850, 'Credit score must be between 300 and 850']
  },
  existingDebt: {
    type: Number,
    default: 0,
    min: [0, 'Existing debt cannot be negative']
  },
  // Eligibility calculation
  eligibilityScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  isEligible: {
    type: Boolean,
    default: false
  },
  eligibilityReason: {
    type: String,
    default: ''
  },
  // Application status
  status: {
    type: String,
    enum: ['pending', 'under_review', 'approved', 'rejected', 'disbursed'],
    default: 'pending'
  },
  // Officer actions
  reviewNotes: {
    type: String,
    default: ''
  },
  reviewedAt: {
    type: Date
  },
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
loanSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Calculate eligibility before saving
loanSchema.pre('save', function(next) {
  if (this.isNew || this.isModified(['monthlyIncome', 'creditScore', 'existingDebt', 'amount', 'duration'])) {
    this.calculateEligibility();
  }
  next();
});

// Eligibility calculation method
loanSchema.methods.calculateEligibility = function() {
  let score = 0;
  const reasons = [];

  // Credit Score (40 points max)
  if (this.creditScore >= 750) {
    score += 40;
  } else if (this.creditScore >= 700) {
    score += 30;
  } else if (this.creditScore >= 650) {
    score += 20;
  } else if (this.creditScore >= 600) {
    score += 10;
  } else {
    reasons.push('Credit score below 600');
  }

  // Debt-to-Income Ratio (30 points max)
  const monthlyDebtPayment = (this.existingDebt / 12) || 0;
  const totalMonthlyObligations = monthlyDebtPayment + (this.amount / this.duration);
  const debtToIncomeRatio = (totalMonthlyObligations / this.monthlyIncome) * 100;

  if (debtToIncomeRatio <= 30) {
    score += 30;
  } else if (debtToIncomeRatio <= 40) {
    score += 20;
  } else if (debtToIncomeRatio <= 50) {
    score += 10;
  } else {
    reasons.push(`Debt-to-income ratio too high (${debtToIncomeRatio.toFixed(1)}%)`);
  }

  // Income Stability (20 points max)
  const monthlyPayment = this.amount / this.duration;
  if (this.monthlyIncome >= monthlyPayment * 3) {
    score += 20;
  } else if (this.monthlyIncome >= monthlyPayment * 2) {
    score += 15;
  } else if (this.monthlyIncome >= monthlyPayment * 1.5) {
    score += 10;
  } else {
    reasons.push('Income insufficient for loan repayment');
  }

  // Loan Amount Reasonableness (10 points max)
  if (this.amount <= this.monthlyIncome * 12) {
    score += 10;
  } else if (this.amount <= this.monthlyIncome * 24) {
    score += 5;
  } else {
    reasons.push('Loan amount exceeds reasonable limits');
  }

  this.eligibilityScore = Math.min(score, 100);
  this.isEligible = score >= 50; // Minimum 50% score for eligibility
  this.eligibilityReason = reasons.length > 0 ? reasons.join('; ') : 'Application meets eligibility criteria';
};

module.exports = mongoose.model('Loan', loanSchema);

