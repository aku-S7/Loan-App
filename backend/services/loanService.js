const LoanApplication = require("../models/LoanApplication");
const Customer = require("../models/Customer");

/**
 * Evaluate loan application eligibility
 *
 * Eligibility Score Formula:
 * score = (0.6 * creditScoreNorm) + (0.4 * incomeNorm)
 *
 * Where:
 * - creditScoreNorm = customer's creditScore normalized to 0–1 (range: 300-850)
 * - incomeNorm = customer's income normalized to 0–1
 * - score = final eligibilityScore stored in DB (range: 0-1)
 *
 * Approval Condition:
 * IF eligibilityScore >= threshold → APPROVED
 * ELSE → REJECTED
 *
 * @param {String} applicationId - Loan application ID
 * @returns {Object} Updated loan application with eligibility score and status
 */
const evaluateLoan = async (applicationId) => {
  try {
    // Fetch application with customer data
    const application = await LoanApplication.findById(applicationId).populate({
      path: "customerId",
      populate: {
        path: "userId",
        select: "name email",
      },
    });

    if (!application) {
      throw new Error("Loan application not found");
    }

    // Get customer financial data
    const customer = await Customer.findById(application.customerId._id);
    if (!customer) {
      throw new Error("Customer not found");
    }

    const creditScore = customer.creditScore || 0;
    const income = customer.income || 0;

    // Normalize credit score to 0-1 scale (range: 300-850)
    const creditScoreMin = 300;
    const creditScoreMax = 850;
    const creditScoreNorm = Math.max(
      0,
      Math.min(
        1,
        (creditScore - creditScoreMin) / (creditScoreMax - creditScoreMin)
      )
    );

    // Normalize income to 0-1 scale
    // Using a reasonable max income of 500000 per month for normalization
    // This can be adjusted based on business requirements
    const incomeMin = 0;
    const incomeMax = 500000;
    const incomeNorm = Math.max(
      0,
      Math.min(1, (income - incomeMin) / (incomeMax - incomeMin))
    );

    // Compute eligibility score: 60% credit score + 40% income
    const eligibilityScore = 0.6 * creditScoreNorm + 0.4 * incomeNorm;

    // Get threshold from environment variable or use default
    // Threshold determines the minimum eligibility score for approval
    const threshold = parseFloat(process.env.LOAN_APPROVAL_THRESHOLD) || 0.5;

    // Update application with eligibility score
    application.eligibilityScore = eligibilityScore;

    // Apply approval condition: IF eligibilityScore >= threshold → APPROVED, ELSE → REJECTED
    // Only auto-approve/reject if status is still PENDING (don't override manual decisions)
    if (application.status === "PENDING") {
      application.status =
        eligibilityScore >= threshold ? "APPROVED" : "REJECTED";
    }

    await application.save();

    return application;
  } catch (error) {
    console.error("Error evaluating loan:", error);
    throw error;
  }
};

module.exports = {
  evaluateLoan,
};
