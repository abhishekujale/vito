const APPROVAL_THRESHOLD = 65;

function computeMonthlyEmi(requestedAmount, tenureMonths) {
  return requestedAmount / tenureMonths;
}

function runDecisionEngine(input) {
  let score = 100;
  const reasons = [];

  const monthlyEmi = computeMonthlyEmi(input.requestedAmount, input.tenureMonths);
  const revenueToEmiRatio = input.monthlyRevenue / monthlyEmi;
  const loanToRevenueMultiple = input.requestedAmount / input.monthlyRevenue;

  if (revenueToEmiRatio < 1.75) {
    score -= 35;
    reasons.push("LOW_REVENUE");
  } else if (revenueToEmiRatio < 2.25) {
    score -= 20;
    reasons.push("TIGHT_CASHFLOW");
  }

  if (loanToRevenueMultiple > 12) {
    score -= 30;
    reasons.push("HIGH_LOAN_RATIO");
  } else if (loanToRevenueMultiple > 8) {
    score -= 18;
    reasons.push("ELEVATED_LOAN_RATIO");
  }

  if (input.tenureMonths < 6) {
    score -= 20;
    reasons.push("VERY_SHORT_TENURE");
  } else if (input.tenureMonths > 60) {
    score -= 12;
    reasons.push("VERY_LONG_TENURE");
  }

  if (input.monthlyRevenue >= 1000000 && input.requestedAmount >= 50000000) {
    score -= 35;
    reasons.push("DATA_INCONSISTENCY");
  }

  if (input.requestedAmount > input.monthlyRevenue * 20) {
    score -= 30;
    if (!reasons.includes("DATA_INCONSISTENCY")) {
      reasons.push("DATA_INCONSISTENCY");
    }
  }

  score = Math.max(0, Math.min(100, Math.round(score)));
  const decision = score >= APPROVAL_THRESHOLD ? "Approved" : "Rejected";

  return {
    decision,
    score,
    reasons: reasons.length ? reasons : ["NO_RISK_FLAGS"],
    metrics: {
      monthlyEmi: Number(monthlyEmi.toFixed(2)),
      revenueToEmiRatio: Number(revenueToEmiRatio.toFixed(2)),
      loanToRevenueMultiple: Number(loanToRevenueMultiple.toFixed(2)),
    },
  };
}

module.exports = {
  runDecisionEngine,
};
