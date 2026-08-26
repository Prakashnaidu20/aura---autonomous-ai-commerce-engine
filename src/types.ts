export type ProductAvailability = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

export interface ProductRelationship {
  upsell: string[];
  crossSell: string[];
  accessories?: string[];
  bundles?: string[];
}

export interface Product {
  id: string;
  merchantId: string;
  name: string;
  description: string;
  category: 'laptops' | 'smartphones' | 'audio' | 'cameras' | 'tablets' | 'gaming' | 'accessories';
  price: number;
  currency: string;
  availability: ProductAvailability;
  stock: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  useCases: string[];
  specifications: Record<string, string>;
  relationships: ProductRelationship;
  imageUrl: string;
  active: boolean;
  featured?: boolean;
}

export interface CommerceIntent {
  category: string;
  budget?: number;
  currency: string;
  useCases: string[];
  priorities: string[];
  constraints: string[];
  rawQuery: string;
}

export interface ScoredProduct {
  product: Product;
  matchScore: number;
  badge?: 'Best Overall' | 'Best Value' | 'Best Performance';
  rationale: string;
  scoreBreakdown: {
    intentMatch: number;
    budgetMatch: number;
    specification: number;
    rating: number;
    inventory: number;
    value: number;
  };
}

export interface UpsellOpportunity {
  currentProduct: Product;
  suggestedProduct: Product;
  priceDifference: number;
  rationale: string;
  highlightSpecs: string[];
}

export interface CrossSellOpportunity {
  parentProductId: string;
  product: Product;
  rationale: string;
  benefit: string;
  discountPercentage?: number;
}

export interface ConversionSignals {
  purchaseIntent: number; // 0 - 100
  priceSensitivity: number; // 0 - 100
  abandonmentRisk: number; // 0 - 100
  intentLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

export type IncentiveType =
  | 'NO_INCENTIVE'
  | 'FREE_SHIPPING'
  | 'FIXED_DISCOUNT'
  | 'PERCENT_DISCOUNT'
  | 'BUNDLE'
  | 'LOYALTY_REWARD';

export interface OfferDecision {
  type: IncentiveType;
  discountAmount: number;
  discountPercentage: number;
  shippingDiscount: number;
  appliedCode?: string;
  decisionReason: string;
  growthStrategy: string;
  requiresAuthorization: boolean;
}

export interface AgentActivityStep {
  id: string;
  agent: string;
  name: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'BLOCKED' | 'FAILED';
  startedAt: number;
  latencyMs?: number;
  summary: string;
  detail?: any;
}

export interface CartItem {
  product: Product;
  quantity: number;
  isUpsell?: boolean;
  isCrossSell?: boolean;
  selectedSpecs?: Record<string, string>;
}

export interface CartState {
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  currency: string;
  appliedOffer?: OfferDecision;
  validationPolicy?: {
    valid: boolean;
    messages: string[];
  };
}

export interface RazorpayOrderData {
  orderId: string;
  amount: number;
  currency: string;
  receipt: string;
  status: 'created' | 'attempted' | 'paid';
  keyId: string;
  notes?: Record<string, string>;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  agent?: string;
  action: string;
  entityType: string;
  entityId: string;
  amount?: number;
  currency?: string;
  authorizationRequired: boolean;
  authorized: boolean;
  status: 'SUCCESS' | 'FAILED' | 'PENDING' | 'BLOCKED';
  reason?: string;
  metadata?: any;
}

export interface GrowthMetrics {
  totalRevenue: number;
  aiAssistedRevenue: number;
  upsellRevenue: number;
  crossSellRevenue: number;
  conversionRate: number;
  averageOrderValue: number;
  cartAbandonmentRate: number;
  totalOrders: number;
  aiOrders: number;
  attachRate: number;
  revenueByDay: Array<{
    date: string;
    revenue: number;
    aiRevenue: number;
    orders: number;
  }>;
  categoryDistribution: Array<{
    name: string;
    value: number;
    revenue: number;
  }>;
  agentMetrics: Array<{
    agentName: string;
    runs: number;
    successRate: number;
    avgLatencyMs: number;
    status: 'OPTIMAL' | 'ACTIVE' | 'IDLE';
  }>;
}

export interface GrowthInsight {
  id: string;
  title: string;
  observation: string;
  opportunity: string;
  currentMetric: string;
  targetMetric: string;
  potentialRevenueMonthly: string;
  category: 'ATTACH_RATE' | 'ABANDONMENT' | 'UPSELL' | 'PRICING';
  recommendedAction: string;
}

export interface Campaign {
  id: string;
  name: string;
  objective: string;
  targetAudience: string;
  trigger: string;
  strategy: string;
  maxIncentive: number;
  budgetLimit: number;
  currentSpend: number;
  status: 'DRAFT' | 'APPROVED' | 'ACTIVE' | 'PAUSED';
  expectedOutcome: string;
  createdAt: string;
  approvedAt?: string;
}

export interface PriceAlert {
  id: string;
  productId: string;
  productName: string;
  productImageUrl: string;
  category: string;
  currentPrice: number;
  thresholdPrice: number;
  userEmail: string;
  status: 'ACTIVE' | 'TRIGGERED' | 'DISMISSED';
  createdAt: string;
  triggeredAt?: string;
  detectedPrice?: number;
  aiInsight?: string;
}

export interface MerchantNotification {
  id: string;
  alertId: string;
  productId: string;
  productName: string;
  productImageUrl: string;
  originalPrice: number;
  thresholdPrice: number;
  detectedPrice: number;
  dropPercentage: number;
  userEmail: string;
  aiInsight: string;
  recommendedAction: string;
  status: 'UNREAD' | 'ACTIONED' | 'DISMISSED';
  createdAt: string;
}
