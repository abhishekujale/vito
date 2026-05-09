const Joi = require("joi");

const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

const businessProfileSchema = Joi.object({
  ownerName: Joi.string().trim().min(2).required(),
  pan: Joi.string().trim().uppercase().pattern(panRegex).required(),
  businessType: Joi.string()
    .valid("retail", "manufacturing", "services", "other")
    .required(),
  monthlyRevenue: Joi.number().positive().required(),
});

const loanApplicationSchema = Joi.object({
  businessProfileId: Joi.string().uuid().required(),
  requestedAmount: Joi.number().positive().required(),
  tenureMonths: Joi.number().integer().min(3).max(84).required(),
  loanPurpose: Joi.string().trim().min(3).required(),
});

function validateBusinessProfile(req, res, next) {
  const { error, value } = businessProfileSchema.validate(req.body, {
    abortEarly: false,
  });

  if (error) {
    return res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid request payload",
        details: error.details.map((d) => d.message),
      },
    });
  }

  req.validatedBody = value;
  next();
}

function validateLoanApplication(req, res, next) {
  const { error, value } = loanApplicationSchema.validate(req.body, {
    abortEarly: false,
  });

  if (error) {
    return res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid request payload",
        details: error.details.map((d) => d.message),
      },
    });
  }

  req.validatedBody = value;
  next();
}

module.exports = {
  validateBusinessProfile,
  validateLoanApplication,
};
