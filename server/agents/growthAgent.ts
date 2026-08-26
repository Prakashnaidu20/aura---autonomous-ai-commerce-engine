import { GrowthMetrics, GrowthInsight } from '../../src/types';
import { INITIAL_GROWTH_METRICS, SEED_GROWTH_INSIGHTS } from '../db/data';
import { aiProvider } from '../ai/providerFactory';
import { auditService } from '../services/auditService';

export class GrowthAgent {
  private metrics: GrowthMetrics = { ...INITIAL_GROWTH_METRICS };
  private insights: GrowthInsight[] = [...SEED_GROWTH_INSIGHTS];

  getMetrics(): GrowthMetrics {
    return this.metrics;
  }

  getInsights(): GrowthInsight[] {
    return this.insights;
  }

  async answerQuestion(question: string): Promise<string> {
    const answer = await aiProvider.evaluateGrowthInsight(question, {
      metrics: this.metrics,
      insights: this.insights,
    });

    auditService.record({
      actor: 'Merchant Admin',
      agent: 'Growth Agent',
      action: 'GROWTH_INSIGHT_QUERIED',
      entityType: 'GrowthInsight',
      entityId: `growth_q_${Date.now()}`,
      authorizationRequired: false,
      authorized: true,
      status: 'SUCCESS',
      reason: `Merchant queried Growth Agent: "${question}"`,
      metadata: { question, answerSnippet: answer.slice(0, 100) },
    });

    return answer;
  }

  /**
   * Updates metrics when new order is paid
   */
  recordPaidOrder(orderTotal: number, aiAssisted: boolean, crossSellAmount: number, upsellAmount = 0) {
    this.metrics.totalRevenue += orderTotal;
    this.metrics.totalOrders += 1;

    if (aiAssisted) {
      this.metrics.aiAssistedRevenue += orderTotal;
      this.metrics.aiOrders += 1;
    }
    if (crossSellAmount > 0) {
      this.metrics.crossSellRevenue += crossSellAmount;
      this.metrics.attachRate = Math.min(25, Number((this.metrics.attachRate + 0.2).toFixed(1)));
    }
    if (upsellAmount > 0) {
      this.metrics.upsellRevenue += upsellAmount;
    }

    this.metrics.averageOrderValue = Math.round(this.metrics.totalRevenue / this.metrics.totalOrders);
  }
}

export const growthAgent = new GrowthAgent();
