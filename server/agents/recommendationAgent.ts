import { CommerceIntent, Product, ScoredProduct } from '../../src/types';
import { aiProvider } from '../ai/providerFactory';
import { auditService } from '../services/auditService';

export class RecommendationAgent {
  async rankProducts(intent: CommerceIntent, candidates: Product[]): Promise<ScoredProduct[]> {
    if (candidates.length === 0) return [];

    const scored: ScoredProduct[] = [];

    for (const product of candidates) {
      // 1. Intent match (35%)
      let intentMatchScore = 70;
      const lowerTags = product.tags.map((t) => t.toLowerCase());
      const lowerUseCases = product.useCases.map((u) => u.toLowerCase());
      const allTerms = [...lowerTags, ...lowerUseCases, product.name.toLowerCase()];

      let matches = 0;
      for (const uc of intent.useCases) {
        if (allTerms.some((t) => t.includes(uc.toLowerCase()))) matches++;
      }
      for (const pr of intent.priorities) {
        if (allTerms.some((t) => t.includes(pr.toLowerCase()))) matches++;
      }
      intentMatchScore = Math.min(100, 60 + matches * 12);

      // 2. Budget match (20%)
      let budgetScore = 80;
      if (intent.budget) {
        if (product.price <= intent.budget) {
          // Ideal range is 80% - 98% of budget
          const ratio = product.price / intent.budget;
          if (ratio >= 0.75 && ratio <= 1.0) {
            budgetScore = 98;
          } else if (ratio < 0.75) {
            budgetScore = 85;
          }
        } else {
          // Slight penalty if over budget
          const overage = (product.price - intent.budget) / intent.budget;
          budgetScore = Math.max(40, 100 - overage * 200);
        }
      }

      // 3. Specification score (20%)
      let specScore = 75;
      const specStr = JSON.stringify(product.specifications).toLowerCase();
      if (specStr.includes('32gb') || specStr.includes('64gb')) specScore += 12;
      if (specStr.includes('rtx') || specStr.includes('dedicated') || specStr.includes('npu')) specScore += 10;
      if (specStr.includes('1tb') || specStr.includes('2tb')) specScore += 5;
      specScore = Math.min(100, specScore);

      // 4. Rating (10%)
      const ratingScore = Math.round((product.rating / 5.0) * 100);

      // 5. Inventory (5%)
      const inventoryScore = product.stock > 10 ? 100 : product.stock > 3 ? 80 : 50;

      // 6. Value (10%)
      const valueScore = Math.min(100, Math.round((product.rating * 200000) / (product.price || 1)));

      // Calculate composite 0-100 score
      const totalScore = Math.round(
        intentMatchScore * 0.35 +
        budgetScore * 0.20 +
        specScore * 0.20 +
        ratingScore * 0.10 +
        inventoryScore * 0.05 +
        valueScore * 0.10
      );

      const scoredItem: ScoredProduct = {
        product,
        matchScore: Math.min(99, Math.max(65, totalScore)),
        rationale: '',
        scoreBreakdown: {
          intentMatch: Math.round(intentMatchScore),
          budgetMatch: Math.round(budgetScore),
          specification: Math.round(specScore),
          rating: Math.round(ratingScore),
          inventory: Math.round(inventoryScore),
          value: Math.round(valueScore),
        },
      };

      scored.push(scoredItem);
    }

    // Sort descending by matchScore
    scored.sort((a, b) => b.matchScore - a.matchScore);

    // Assign Badges
    if (scored.length > 0) scored[0].badge = 'Best Overall';

    // Best Value = highest (rating/price ratio)
    const bestValueIdx = scored.reduce(
      (bestIdx, item, idx) =>
        item.scoreBreakdown.value > scored[bestIdx].scoreBreakdown.value && idx !== 0 ? idx : bestIdx,
      1 < scored.length ? 1 : 0
    );
    if (bestValueIdx < scored.length && bestValueIdx !== 0) {
      scored[bestValueIdx].badge = 'Best Value';
    }

    // Best Performance = highest spec score
    const bestPerfIdx = scored.reduce(
      (bestIdx, item, idx) =>
        item.scoreBreakdown.specification > scored[bestIdx].scoreBreakdown.specification && item.badge === undefined
          ? idx
          : bestIdx,
      0
    );
    if (bestPerfIdx < scored.length && scored[bestPerfIdx].badge === undefined) {
      scored[bestPerfIdx].badge = 'Best Performance';
    }

    // Generate concise explanations
    for (const item of scored.slice(0, 3)) {
      item.rationale = await aiProvider.generateExplanation(intent.rawQuery, item);
    }

    if (scored[0]) {
      auditService.record({
        actor: 'System',
        agent: 'Recommendation Agent',
        action: 'PRODUCT_RECOMMENDED',
        entityType: 'Product',
        entityId: scored[0].product.id,
        amount: scored[0].product.price,
        currency: scored[0].product.currency,
        authorizationRequired: false,
        authorized: true,
        status: 'SUCCESS',
        reason: `Ranked ${scored[0].product.name} as Best Overall with ${scored[0].matchScore}% match score`,
        metadata: { topProduct: scored[0].product.name, score: scored[0].matchScore },
      });
    }

    return scored;
  }
}

export const recommendationAgent = new RecommendationAgent();
