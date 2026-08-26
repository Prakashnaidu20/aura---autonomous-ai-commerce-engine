import { Product, CrossSellOpportunity } from '../../src/types';
import { catalogAgent } from './catalogAgent';
import { aiProvider } from '../ai/providerFactory';
import { auditService } from '../services/auditService';

export class CrossSellAgent {
  async evaluate(parentProduct: Product): Promise<CrossSellOpportunity[]> {
    if (!parentProduct.relationships?.crossSell || parentProduct.relationships.crossSell.length === 0) {
      return [];
    }

    const opportunities: CrossSellOpportunity[] = [];

    for (const crossId of parentProduct.relationships.crossSell) {
      const accessory = catalogAgent.getProductById(crossId);
      if (!accessory || accessory.availability === 'OUT_OF_STOCK') continue;

      const rationale = await aiProvider.evaluateCrossSell(parentProduct, accessory);

      let benefit = 'Enhances productivity and workflow speed';
      if (accessory.category === 'accessories' && accessory.id.includes('ssd')) {
        benefit = 'Useful for high-speed AI datasets and local model checkpoint storage';
      } else if (accessory.category === 'accessories' && accessory.id.includes('mouse')) {
        benefit = 'Ergonomic precision tracking for extended developer sessions';
      } else if (accessory.category === 'accessories' && accessory.id.includes('stand')) {
        benefit = 'Reduces laptop thermal throttling under heavy training loads';
      }

      opportunities.push({
        parentProductId: parentProduct.id,
        product: accessory,
        rationale,
        benefit,
      });
    }

    if (opportunities.length > 0) {
      auditService.record({
        actor: 'System',
        agent: 'CrossSell Agent',
        action: 'CROSS_SELL_RECOMMENDED',
        entityType: 'Product',
        entityId: opportunities[0].product.id,
        amount: opportunities[0].product.price,
        currency: opportunities[0].product.currency,
        authorizationRequired: false,
        authorized: true,
        status: 'SUCCESS',
        reason: `Identified ${opportunities.length} cross-sell add-on opportunities for ${parentProduct.name}`,
        metadata: { parentId: parentProduct.id, accessoryCount: opportunities.length },
      });
    }

    return opportunities;
  }
}

export const crossSellAgent = new CrossSellAgent();
