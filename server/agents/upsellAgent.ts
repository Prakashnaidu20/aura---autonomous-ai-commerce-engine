import { Product, UpsellOpportunity, CommerceIntent } from '../../src/types';
import { catalogAgent } from './catalogAgent';
import { aiProvider } from '../ai/providerFactory';
import { auditService } from '../services/auditService';

export class UpsellAgent {
  async evaluate(selectedProduct: Product, intent?: CommerceIntent): Promise<UpsellOpportunity | null> {
    if (!selectedProduct.relationships?.upsell || selectedProduct.relationships.upsell.length === 0) {
      return null;
    }

    const candidateId = selectedProduct.relationships.upsell[0];
    const candidate = catalogAgent.getProductById(candidateId);

    if (!candidate || candidate.availability === 'OUT_OF_STOCK') {
      return null;
    }

    // Check if candidate is within reasonable budget constraint (at most +15% over initial budget)
    if (intent?.budget && candidate.price > intent.budget * 1.15) {
      return null;
    }

    const priceDiff = candidate.price - selectedProduct.price;
    if (priceDiff <= 0) return null;

    const rationale = await aiProvider.evaluateUpsell(selectedProduct, candidate);

    const highlightSpecs: string[] = [];
    if (candidate.specifications.ram !== selectedProduct.specifications.ram) {
      highlightSpecs.push(`RAM: ${candidate.specifications.ram}`);
    }
    if (candidate.specifications.gpu !== selectedProduct.specifications.gpu) {
      highlightSpecs.push(`GPU: ${candidate.specifications.gpu}`);
    }
    if (candidate.specifications.storage !== selectedProduct.specifications.storage) {
      highlightSpecs.push(`Storage: ${candidate.specifications.storage}`);
    }
    if (highlightSpecs.length === 0) {
      highlightSpecs.push('Enhanced Performance & Thermal Headroom');
    }

    const opportunity: UpsellOpportunity = {
      currentProduct: selectedProduct,
      suggestedProduct: candidate,
      priceDifference: priceDiff,
      rationale,
      highlightSpecs,
    };

    auditService.record({
      actor: 'System',
      agent: 'Upsell Agent',
      action: 'UPSELL_RECOMMENDED',
      entityType: 'Product',
      entityId: candidate.id,
      amount: priceDiff,
      currency: candidate.currency,
      authorizationRequired: false,
      authorized: true,
      status: 'SUCCESS',
      reason: `Evaluated upsell: ${selectedProduct.name} (₹${selectedProduct.price}) -> ${candidate.name} (₹${candidate.price}, +₹${priceDiff})`,
      metadata: { fromId: selectedProduct.id, toId: candidate.id, priceDiff },
    });

    return opportunity;
  }
}

export const upsellAgent = new UpsellAgent();
