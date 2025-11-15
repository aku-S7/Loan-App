const express = require("express");
const { body, validationResult } = require("express-validator");
const Customer = require("../models/Customer");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// All routes require authentication
router.use(protect);
router.use(authorize("CUSTOMER"));

// @route   PUT /customers/profile
// @desc    Update customer financial information
// @access  Private (Customer)
router.put(
  "/profile",
  [
    body("income")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Income must be a positive number"),
    body("creditScore")
      .optional()
      .isInt({ min: 300, max: 850 })
      .withMessage("Credit score must be between 300 and 850"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const { income, creditScore } = req.body;
      let customer = await Customer.findOne({ userId: req.user._id });

      // Create customer record if it doesn't exist
      if (!customer) {
        customer = await Customer.create({
          userId: req.user._id,
          income: income || 0,
          creditScore: creditScore || 650,
        });
      } else {
        if (income !== undefined) customer.income = income;
        if (creditScore !== undefined) customer.creditScore = creditScore;
        await customer.save();
      }

      res.json({
        success: true,
        customer: {
          id: customer._id,
          income: customer.income,
          creditScore: customer.creditScore,
        },
      });
    } catch (error) {
      console.error("Update customer profile error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
        error: error.message,
      });
    }
  }
);

// @route   GET /customers/profile
// @desc    Get customer profile
// @access  Private (Customer)
router.get("/profile", async (req, res) => {
  try {
    const customer = await Customer.findOne({ userId: req.user._id });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer record not found",
      });
    }

    res.json({
      success: true,
      customer: {
        id: customer._id,
        income: customer.income,
        creditScore: customer.creditScore,
      },
    });
  } catch (error) {
    console.error("Get customer profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

module.exports = router;
