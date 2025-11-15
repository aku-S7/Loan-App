const mongoose = require('mongoose');

const loanApplicationSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  officerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LoanOfficer',
    default: null
  },
  amountRequested: {
    type: Number,
    required: true,
    min: [1000, 'Minimum loan amount is 1000'],
    max: [1000000, 'Maximum loan amount is 1,000,000']
  },
  tenureMonths: {
    type: Number,
    required: true,
    min: [1, 'Minimum tenure is 1 month'],
    max: [60, 'Maximum tenure is 60 months']
  },
  interestRate: {
    type: Number,
    default: null
  },
  status: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'REJECTED'],
    default: 'PENDING'
  },
  eligibilityScore: {
    type: Number,
    default: null,
    min: 0,
    max: 1
  },
  reviewNotes: {
    type: String,
    default: null,
    trim: true
  },
  reviewedAt: {
    type: Date,
    default: null
  }
}, { timestamps: true });

module.exports = mongoose.model('LoanApplication', loanApplicationSchema);

