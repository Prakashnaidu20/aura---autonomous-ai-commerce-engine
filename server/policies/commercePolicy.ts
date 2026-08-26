export const COMMERCE_POLICY = {
  MAX_PERCENT_DISCOUNT: 10, // Max 10% discount allowed
  MAX_FIXED_DISCOUNT: 5000, // Max ₹5,000 discount per order
  MAX_CAMPAIGN_BUDGET: 50000, // Max ₹50,000 budget per campaign
  MAX_TRANSACTION_LIMIT: 250000, // Max ₹2,50,000 single transaction guardrail
  MIN_ORDER_FOR_DISCOUNT: 2000, // Min ₹2,000 order required for any financial discount
  REQUIRE_EXPLICIT_USER_AUTH: true,
  ALLOW_AUTO_CHARGE: false, // Strict safety: Never silently charge
};

export interface PolicyValidationResult {
  allowed: boolean;
  violationReason?: string;
  boundedValue?: number;
  metadata?: Record<string, any>;
}

export class CommercePolicyEngine {
  /**
   * Validate that an offer or discount is within bounded safety constraints
   */
  static validateOffer(
    subtotal: number,
    discountAmount: number,
    discountPercent: number
  ): PolicyValidationResult {
    if (discountAmount < 0 || discountPercent < 0) {
      return {
        allowed: false,
        violationReason: 'Negative discounts are strictly prohibited',
      };
    }

    if (discountAmount >= subtotal && subtotal > 0) {
      return {
        allowed: false,
        violationReason: 'Discount cannot be greater than or equal to subtotal',
      };
    }

    if (discountPercent > COMMERCE_POLICY.MAX_PERCENT_DISCOUNT) {
      return {
        allowed: false,
        violationReason: `Discount percentage (${discountPercent}%) exceeds merchant maximum policy ceiling of ${COMMERCE_POLICY.MAX_PERCENT_DISCOUNT}%`,
        boundedValue: (subtotal * COMMERCE_POLICY.MAX_PERCENT_DISCOUNT) / 100,
      };
    }

    if (discountAmount > COMMERCE_POLICY.MAX_FIXED_DISCOUNT) {
      return {
        allowed: false,
        violationReason: `Discount amount (₹${discountAmount.toLocaleString('en-IN')}) exceeds merchant maximum policy ceiling of ₹${COMMERCE_POLICY.MAX_FIXED_DISCOUNT.toLocaleString('en-IN')}`,
        boundedValue: COMMERCE_POLICY.MAX_FIXED_DISCOUNT,
      };
    }

    return { allowed: true };
  }

  /**
   * Validate campaign generation bounds
   */
  static validateCampaign(budgetLimit: number, maxIncentive: number): PolicyValidationResult {
    if (budgetLimit > COMMERCE_POLICY.MAX_CAMPAIGN_BUDGET) {
      return {
        allowed: false,
        violationReason: `Campaign budget ₹${budgetLimit.toLocaleString('en-IN')} exceeds merchant safeguard limit of ₹${COMMERCE_POLICY.MAX_CAMPAIGN_BUDGET.toLocaleString('en-IN')}`,
        boundedValue: COMMERCE_POLICY.MAX_CAMPAIGN_BUDGET,
      };
    }

    if (maxIncentive > COMMERCE_POLICY.MAX_FIXED_DISCOUNT) {
      return {
        allowed: false,
        violationReason: `Campaign max incentive ₹${maxIncentive.toLocaleString('en-IN')} exceeds allowable discount cap of ₹${COMMERCE_POLICY.MAX_FIXED_DISCOUNT.toLocaleString('en-IN')}`,
        boundedValue: COMMERCE_POLICY.MAX_FIXED_DISCOUNT,
      };
    }

    return { allowed: true };
  }

  /**
   * Validate checkout transaction bounds
   */
  static validateTransaction(total: number, authorizedByCustomer: boolean): PolicyValidationResult {
    if (!authorizedByCustomer) {
      return {
        allowed: false,
        violationReason: 'Money action blocked: Explicit user authorization is strictly required.',
      };
    }

    if (total <= 0) {
      return {
        allowed: false,
        violationReason: 'Transaction amount must be strictly positive',
      };
    }

    if (total > COMMERCE_POLICY.MAX_TRANSACTION_LIMIT) {
      return {
        allowed: false,
        violationReason: `Transaction amount ₹${total.toLocaleString('en-IN')} exceeds the single-transaction safeguard limit of ₹${COMMERCE_POLICY.MAX_TRANSACTION_LIMIT.toLocaleString('en-IN')}`,
      };
    }

    return { allowed: true };
  }
}
