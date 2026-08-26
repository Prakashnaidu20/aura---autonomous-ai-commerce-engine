import {
  CommerceIntent,
  ScoredProduct,
  UpsellOpportunity,
  CrossSellOpportunity,
  ConversionSignals,
  OfferDecision,
  AgentActivityStep,
} from '../../src/types';
import { intentAgent } from './intentAgent';
import { catalogAgent } from './catalogAgent';
import { recommendationAgent } from './recommendationAgent';
import { upsellAgent } from './upsellAgent';
import { crossSellAgent } from './crossSellAgent';
import { conversionAgent } from './conversionAgent';
import { offerAgent } from './offerAgent';

export interface OrchestrationResult {
  intent: CommerceIntent;
  recommendations: ScoredProduct[];
  topProduct?: ScoredProduct;
  upsell: UpsellOpportunity | null;
  crossSells: CrossSellOpportunity[];
  signals: ConversionSignals;
  offer: OfferDecision;
  steps: AgentActivityStep[];
}

export class AURAOrchestrator {
  async processQuery(query: string, actorId = 'Customer'): Promise<OrchestrationResult> {
    const steps: AgentActivityStep[] = [];

    // Step 0: Orchestrator Start
    const orchStart = Date.now();
    steps.push({
      id: 'step_orch',
      agent: 'AURA Orchestrator',
      name: 'Agentic Workflow Initialized',
      status: 'RUNNING',
      startedAt: orchStart,
      summary: `Processing natural language intent: "${query}"`,
    });

    // Step 1: Intent Agent
    const t1 = Date.now();
    const intent = await intentAgent.run(query, actorId);
    const intentLat = Date.now() - t1;
    steps.push({
      id: 'step_intent',
      agent: 'Intent Agent',
      name: 'Structured Intent Extraction',
      status: 'COMPLETED',
      startedAt: t1,
      latencyMs: intentLat,
      summary: `Target category: ${intent.category.toUpperCase()} | Budget: ₹${intent.budget?.toLocaleString('en-IN') || 'Auto'} | Priorities: ${intent.priorities.join(', ')}`,
      detail: intent,
    });

    // Step 2: Catalog Agent
    const t2 = Date.now();
    const candidates = await catalogAgent.searchCandidates(intent);
    const catLat = Date.now() - t2;
    steps.push({
      id: 'step_catalog',
      agent: 'Catalog Agent',
      name: 'Machine-Readable Catalog Query',
      status: 'COMPLETED',
      startedAt: t2,
      latencyMs: catLat,
      summary: `Analyzed 50+ merchant SKUs. Found ${candidates.length} in-stock matches with verified inventory.`,
      detail: { candidateCount: candidates.length },
    });

    // Step 3: Recommendation Agent
    const t3 = Date.now();
    const recommendations = await recommendationAgent.rankProducts(intent, candidates);
    const recLat = Date.now() - t3;
    const topProduct = recommendations[0];
    steps.push({
      id: 'step_rec',
      agent: 'Recommendation Agent',
      name: 'Deterministic Multi-Factor Scoring',
      status: 'COMPLETED',
      startedAt: t3,
      latencyMs: recLat,
      summary: topProduct
        ? `Ranked ${topProduct.product.name} as Best Overall with ${topProduct.matchScore}% match score.`
        : 'No direct products matched.',
      detail: { topProductScore: topProduct?.matchScore, scoreBreakdown: topProduct?.scoreBreakdown },
    });

    // Step 4: Upsell Agent
    let upsell: UpsellOpportunity | null = null;
    const t4 = Date.now();
    if (topProduct) {
      upsell = await upsellAgent.evaluate(topProduct.product, intent);
    }
    const upsellLat = Date.now() - t4;
    steps.push({
      id: 'step_upsell',
      agent: 'Upsell Agent',
      name: 'Bounded Upgrade Evaluation',
      status: 'COMPLETED',
      startedAt: t4,
      latencyMs: upsellLat,
      summary: upsell
        ? `Identified upgrade to ${upsell.suggestedProduct.name} (+₹${upsell.priceDifference.toLocaleString('en-IN')}) with superior RAM/GPU.`
        : 'No upsell candidates within policy budget constraints.',
      detail: upsell,
    });

    // Step 5: Cross-Sell Agent
    let crossSells: CrossSellOpportunity[] = [];
    const t5 = Date.now();
    if (topProduct) {
      crossSells = await crossSellAgent.evaluate(topProduct.product);
    }
    const crossLat = Date.now() - t5;
    steps.push({
      id: 'step_cross',
      agent: 'Cross-Sell Agent',
      name: 'Complementary Accessory Attachment',
      status: 'COMPLETED',
      startedAt: t5,
      latencyMs: crossLat,
      summary: crossSells.length > 0
        ? `Attached high-utility add-on: ${crossSells[0].product.name} (₹${crossSells[0].product.price.toLocaleString('en-IN')}) for dataset caching.`
        : 'No cross-sell attachments found.',
      detail: crossSells,
    });

    // Step 6: Conversion Agent
    const t6 = Date.now();
    const signals = conversionAgent.calculateSignals(intent, topProduct ? [{ product: topProduct.product, quantity: 1 }] : []);
    const convLat = Date.now() - t6;
    steps.push({
      id: 'step_conversion',
      agent: 'Conversion Agent',
      name: 'Purchase Intent & Margin Analytics',
      status: 'COMPLETED',
      startedAt: t6,
      latencyMs: convLat,
      summary: `Purchase Intent: ${signals.purchaseIntent}% | Price Sensitivity: ${signals.priceSensitivity}% | Abandonment Risk: ${signals.abandonmentRisk}%`,
      detail: signals,
    });

    // Step 7: Offer Agent
    const t7 = Date.now();
    const offer = offerAgent.evaluateOffer(signals, topProduct ? [{ product: topProduct.product, quantity: 1 }] : [], topProduct?.product.price || 0);
    const offerLat = Date.now() - t7;
    steps.push({
      id: 'step_offer',
      agent: 'Offer Agent',
      name: 'Policy-Governed Incentive Optimization',
      status: 'COMPLETED',
      startedAt: t7,
      latencyMs: offerLat,
      summary: `Decision: ${offer.type} (₹${offer.discountAmount} discount). Reason: ${offer.decisionReason}`,
      detail: offer,
    });

    // Mark orchestrator completed
    steps[0].status = 'COMPLETED';
    steps[0].latencyMs = Date.now() - orchStart;

    return {
      intent,
      recommendations,
      topProduct,
      upsell,
      crossSells,
      signals,
      offer,
      steps,
    };
  }
}

export const orchestrator = new AURAOrchestrator();
