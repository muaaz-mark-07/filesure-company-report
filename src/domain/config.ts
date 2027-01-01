/** Review thresholds. They decide what gets highlighted, never what a figure is. */
export const config = {
  /** Revenue change that is worth pointing out. */
  notableFallPct: -50,
  notableRisePct: 200,
  /** Revenue change that should be checked against the filing. */
  reviewFallPct: -90,
  reviewRisePct: 900,
  /** Profit margin range outside which a year is highlighted. */
  marginReview: { min: -50, max: 50 },
  /**
   * Unit check: a year is questioned when it is at least `outlierFactor` times away from both
   * neighbours, but the same number in another supported unit is within `fitFactor` of both.
   */
  unitCheck: { outlierFactor: 10, fitFactor: 3 },
  /** Fields that identify a loan. Only these can link a repayment to a registration. */
  loanReferenceFields: ["charge_id", "loan_id"],
} as const;
