import { CommerceIntent, Product } from '../../src/types';
import { SEED_PRODUCTS } from '../db/data';
import { auditService } from '../services/auditService';

export class CatalogAgent {
  async searchCandidates(intent: CommerceIntent): Promise<Product[]> {
    let filtered = SEED_PRODUCTS.filter((p) => p.active);

    // Category filtering
    if (intent.category && intent.category !== 'all') {
      filtered = filtered.filter((p) => p.category === intent.category);
    }

    // Availability filtering (Never recommend OUT_OF_STOCK items as primary purchasable)
    filtered = filtered.filter((p) => p.availability !== 'OUT_OF_STOCK');

    // Budget filtering if specified (allow slight +10% flexibility if high match)
    if (intent.budget && intent.budget > 0) {
      const budgetCap = intent.budget * 1.15;
      const budgetMatches = filtered.filter((p) => p.price <= budgetCap);
      if (budgetMatches.length > 0) {
        filtered = budgetMatches;
      }
    }

    auditService.record({
      actor: 'System',
      agent: 'Catalog Agent',
      action: 'CATALOG_SEARCH',
      entityType: 'ProductCollection',
      entityId: 'catalog_search',
      authorizationRequired: false,
      authorized: true,
      status: 'SUCCESS',
      reason: `Evaluated ${SEED_PRODUCTS.length} products, selected ${filtered.length} candidates matching ${intent.category} under ₹${intent.budget?.toLocaleString('en-IN')}`,
      metadata: { candidateCount: filtered.length },
    });

    return filtered;
  }

  getProductById(id: string): Product | undefined {
    return SEED_PRODUCTS.find((p) => p.id === id);
  }

  getAllProducts(): Product[] {
    return SEED_PRODUCTS;
  }
}

export const catalogAgent = new CatalogAgent();
