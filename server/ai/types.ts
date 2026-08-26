import { CommerceIntent, ScoredProduct, UpsellOpportunity, CrossSellOpportunity, ConversionSignals, OfferDecision, Campaign, GrowthInsight } from '../../src/types';

export interface AIProvider {
  extractIntent(query: string): Promise<CommerceIntent>;
  generateExplanation(query: string, product: ScoredProduct): Promise<string>;
  evaluateUpsell(currentProduct: any, candidate: any): Promise<string>;
  evaluateCrossSell(parentProduct: any, accessory: any): Promise<string>;
  evaluateGrowthInsight(query: string, context: any): Promise<string>;
  generateCampaign(prompt: string, context: any): Promise<Campaign>;
  evaluatePriceDrop(product: any, thresholdPrice: number, simulatedPrice: number): Promise<{ insight: string; recommendedAction: string }>;
}
