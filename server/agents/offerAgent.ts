import { ConversionSignals, OfferDecision, CartItem } from '../../src/types';
import { CommercePolicyEngine, COMMERCE_POLICY } from '../policies/commercePolicy';
import { auditService } from '../services/auditService';

export class OfferAgent {
  evaluateOffer(
    signals: ConversionSignals,
    cartItems: CartItem[],
    subtotal: number
  ): OfferDecision {
    // Default outcome: Protect merchant margins
    let decision: OfferDecision = {
      type: 'NO_INCENTIVE',
      discountAmount: 0,
      discountPercentage: 0,
      shippingDiscount: 0,
      decisionReason: 'Customer demonstrates high purchase intent (91%+). No discount required.',
      growthStrategy: 'Focus on high-utility accessory cross-sell to expand basket size without sacrificing gross margin.',
      requiresAuthorization: false,
    };

    // If purchase intent is HIGH (>80%), do NOT hand out cash discounts
    if (signals.purchaseIntent >= 80) {
      decision = {
        type: 'NO_INCENTIVE',
        discountAmount: 0,
        discountPercentage: 0,
        shippingDiscount: 0,
        decisionReason: `High purchase intent (${signals.purchaseIntent}%) detected. Customer is ready to transact at full catalog value.`,
        growthStrategy: 'Cross-sell complementary accessories (e.g. 1TB NVMe SSD) to maximize merchant AOV.',
        requiresAuthorization: false,
      };
    } else if (signals.priceSensitivity > 75 && signals.abandonmentRisk > 50) {
      // Price sensitive with high cart abandonment risk -> provide bounded free shipping or small fixed incentive
      const candidateDiscount = Math.min(1000, Math.round(subtotal * 0.05));
      const policyCheck = CommercePolicyEngine.validateOffer(subtotal, candidateDiscount, 5);

      if (policyCheck.allowed) {
        decision = {
          type: 'FREE_SHIPPING',
          discountAmount: 0,
          discountPercentage: 0,
          shippingDiscount: 250,
          appliedCode: 'EXPRESS_FREE',
          decisionReason: `High price sensitivity (${signals.priceSensitivity}%) and abandonment risk (${signals.abandonmentRisk}%). Bounded shipping incentive applied to close sale.`,
          growthStrategy: 'Offer free expedited delivery to eliminate friction without diminishing product list price.',
          requiresAuthorization: false,
        };
      }
    }

    // Double check policy bounds
    const validation = CommercePolicyEngine.validateOffer(
      subtotal,
      decision.discountAmount,
      decision.discountPercentage
    );

    if (!validation.allowed) {
      decision = {
        type: 'NO_INCENTIVE',
        discountAmount: 0,
        discountPercentage: 0,
        shippingDiscount: 0,
        decisionReason: `Incentive blocked by merchant policy engine: ${validation.violationReason}`,
        growthStrategy: 'Adhere to merchant safety constraints.',
        requiresAuthorization: false,
      };
    }

    auditService.record({
      actor: 'System',
      agent: 'Offer Agent',
      action: 'OFFER_EVALUATED',
      entityType: 'OfferDecision',
      entityId: `offer_${Date.now()}`,
      amount: decision.discountAmount,
      currency: 'INR',
      authorizationRequired: false,
      authorized: true,
      status: 'SUCCESS',
      reason: `Evaluated offer for ₹${subtotal.toLocaleString('en-IN')} basket. Decision: ${decision.type}. Reason: ${decision.decisionReason}`,
      metadata: { decision, signals },
    });

    return decision;
  }
}

export const offerAgent = new OfferAgent();
