const { createId } = require("../utils/id");
const { runDecisionEngine } = require("../services/decisionEngine");
const { saveApplication } = require("../db/postgres");
const { saveAuditLog } = require("../db/mongo");

const businessProfiles = new Map();
const loanApplications = new Map();

async function createBusinessProfile(req, res, next) {
  try {
    const id = createId();
    const data = { id, ...req.validatedBody, createdAt: new Date().toISOString() };
    businessProfiles.set(id, data);

    await saveAuditLog({
      event: "BUSINESS_PROFILE_CREATED",
      businessProfileId: id,
      payload: req.validatedBody,
    });

    return res.status(201).json({
      success: true,
      data: { businessProfileId: id },
    });
  } catch (error) {
    return next(error);
  }
}

async function createLoanApplication(req, res, next) {
  try {
    const businessProfile = businessProfiles.get(req.validatedBody.businessProfileId);
    if (!businessProfile) {
      return res.status(404).json({
        success: false,
        error: {
          code: "BUSINESS_PROFILE_NOT_FOUND",
          message: "Business profile not found",
        },
      });
    }

    const id = createId();
    const data = {
      id,
      businessProfileId: req.validatedBody.businessProfileId,
      requestedAmount: req.validatedBody.requestedAmount,
      tenureMonths: req.validatedBody.tenureMonths,
      loanPurpose: req.validatedBody.loanPurpose,
      createdAt: new Date().toISOString(),
    };

    loanApplications.set(id, data);

    await saveApplication({
      id,
      ownerName: businessProfile.ownerName,
      pan: businessProfile.pan,
      businessType: businessProfile.businessType,
      monthlyRevenue: businessProfile.monthlyRevenue,
      requestedAmount: data.requestedAmount,
      tenureMonths: data.tenureMonths,
      loanPurpose: data.loanPurpose,
    });
    await saveAuditLog({
      event: "LOAN_APPLICATION_CREATED",
      applicationId: id,
      payload: req.validatedBody,
    });

    return res.status(201).json({
      success: true,
      data: { loanApplicationId: id },
    });
  } catch (error) {
    return next(error);
  }
}

async function getDecision(req, res, next) {
  try {
    const loanApplication = loanApplications.get(req.params.applicationId);
    if (!loanApplication) {
      return res.status(404).json({
        success: false,
        error: {
          code: "NOT_FOUND",
          message: "Application not found",
        },
      });
    }

    const businessProfile = businessProfiles.get(loanApplication.businessProfileId);
    const decision = runDecisionEngine({
      ...businessProfile,
      ...loanApplication,
    });
    await saveAuditLog({
      event: "DECISION_GENERATED",
      applicationId: req.params.applicationId,
      payload: decision,
    });

    return res.json({
      success: true,
      data: {
        applicationId: req.params.applicationId,
        ...decision,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createBusinessProfile,
  createLoanApplication,
  getDecision,
};
