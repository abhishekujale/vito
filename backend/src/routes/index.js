const express = require("express");
const {
  createBusinessProfile,
  createLoanApplication,
  getDecision,
} = require("../controllers/applicationController");
const {
  validateBusinessProfile,
  validateLoanApplication,
} = require("../middleware/validation");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({
    success: true,
    data: {
      status: "ok",
      timestamp: new Date().toISOString(),
    },
  });
});

router.post("/business-profiles", validateBusinessProfile, createBusinessProfile);
router.post("/loan-applications", validateLoanApplication, createLoanApplication);
router.get("/decisions/:applicationId", getDecision);

module.exports = router;
