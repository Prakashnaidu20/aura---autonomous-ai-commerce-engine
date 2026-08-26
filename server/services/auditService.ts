import { AuditEvent } from '../../src/types';

class AuditService {
  private events: AuditEvent[] = [];

  constructor() {
    this.seedInitialAudits();
  }

  public record(event: Omit<AuditEvent, 'id' | 'timestamp'>): AuditEvent {
    const newEvent: AuditEvent = {
      id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      ...event,
    };
    this.events.unshift(newEvent); // newest first
    // Limit to latest 1000 events
    if (this.events.length > 1000) {
      this.events.pop();
    }
    return newEvent;
  }

  public getEvents(filter?: string, limit = 50): AuditEvent[] {
    let filtered = [...this.events];

    if (filter && filter !== 'All') {
      const lower = filter.toLowerCase();
      if (lower === 'ai actions') {
        filtered = filtered.filter((e) =>
          ['INTENT_DETECTED', 'CATALOG_SEARCH', 'PRODUCT_RECOMMENDED', 'UPSELL_RECOMMENDED', 'CROSS_SELL_RECOMMENDED', 'OFFER_EVALUATED'].includes(e.action)
        );
      } else if (lower === 'money actions') {
        filtered = filtered.filter((e) =>
          ['PAYMENT_AUTHORIZATION', 'RAZORPAY_ORDER_CREATED', 'PAYMENT_SUCCESS', 'PAYMENT_FAILED', 'OFFER_APPLIED'].includes(e.action) || (e.amount && e.amount > 0)
        );
      } else if (lower === 'payments') {
        filtered = filtered.filter((e) =>
          ['RAZORPAY_ORDER_CREATED', 'PAYMENT_SUCCESS', 'PAYMENT_FAILED', 'PAYMENT_AUTHORIZATION'].includes(e.action)
        );
      } else if (lower === 'campaigns') {
        filtered = filtered.filter((e) =>
          ['CAMPAIGN_GENERATED', 'CAMPAIGN_APPROVED', 'CAMPAIGN_ACTIVATED'].includes(e.action)
        );
      } else if (lower === 'failures') {
        filtered = filtered.filter((e) => e.status === 'FAILED' || e.status === 'BLOCKED');
      }
    }

    return filtered.slice(0, limit);
  }

  private seedInitialAudits() {
    const pastMinutes = [120, 95, 80, 65, 45, 30, 15, 8, 3, 1];
    const initialEvents: Omit<AuditEvent, 'id'>[] = [
      {
        timestamp: new Date(Date.now() - 120 * 60000).toISOString(),
        actor: 'Customer #8812',
        agent: 'Intent Agent',
        action: 'INTENT_DETECTED',
        entityType: 'CommerceIntent',
        entityId: 'intent_8812',
        authorizationRequired: false,
        authorized: true,
        status: 'SUCCESS',
        reason: 'Extracted high-intent query for AI development laptop with 32GB RAM under ₹80k',
        metadata: { category: 'laptop', budget: 80000 },
      },
      {
        timestamp: new Date(Date.now() - 118 * 60000).toISOString(),
        actor: 'System',
        agent: 'Catalog Agent',
        action: 'CATALOG_SEARCH',
        entityType: 'Catalog',
        entityId: 'merchant_demo',
        authorizationRequired: false,
        authorized: true,
        status: 'SUCCESS',
        reason: 'Evaluated 52 products across stock, hardware specs, and budget constraints',
      },
      {
        timestamp: new Date(Date.now() - 117 * 60000).toISOString(),
        actor: 'System',
        agent: 'Recommendation Agent',
        action: 'PRODUCT_RECOMMENDED',
        entityType: 'Product',
        entityId: 'prod_laptop_01',
        authorizationRequired: false,
        authorized: true,
        status: 'SUCCESS',
        reason: 'Ranked AURA Pro AI Laptop as Best Overall (Match Score: 96%)',
        metadata: { price: 74999, matchScore: 96 },
      },
      {
        timestamp: new Date(Date.now() - 116 * 60000).toISOString(),
        actor: 'System',
        agent: 'CrossSell Agent',
        action: 'CROSS_SELL_RECOMMENDED',
        entityType: 'Product',
        entityId: 'prod_ssd_01',
        amount: 4999,
        currency: 'INR',
        authorizationRequired: false,
        authorized: true,
        status: 'SUCCESS',
        reason: 'Identified 1TB High-Speed SSD accessory attach opportunity for dataset caching',
      },
      {
        timestamp: new Date(Date.now() - 115 * 60000).toISOString(),
        actor: 'System',
        agent: 'Offer Agent',
        action: 'OFFER_EVALUATED',
        entityType: 'Offer',
        entityId: 'offer_eval_01',
        authorizationRequired: false,
        authorized: true,
        status: 'SUCCESS',
        reason: 'Decision: NO_DISCOUNT. Purchase intent high (94%), preserved 100% merchant gross margin',
      },
      {
        timestamp: new Date(Date.now() - 114 * 60000).toISOString(),
        actor: 'Customer #8812',
        agent: 'Payment Agent',
        action: 'PAYMENT_AUTHORIZATION',
        entityType: 'Order',
        entityId: 'ord_rzp_demo_01',
        amount: 79998,
        currency: 'INR',
        authorizationRequired: true,
        authorized: true,
        status: 'SUCCESS',
        reason: 'Explicit customer approval granted via Confirm & Pay',
      },
      {
        timestamp: new Date(Date.now() - 113 * 60000).toISOString(),
        actor: 'System',
        agent: 'Payment Agent',
        action: 'RAZORPAY_ORDER_CREATED',
        entityType: 'RazorpayOrder',
        entityId: 'order_Nxk89sK2918a',
        amount: 79998,
        currency: 'INR',
        authorizationRequired: true,
        authorized: true,
        status: 'SUCCESS',
        reason: 'Razorpay server order created with verified server-side totals',
      },
      {
        timestamp: new Date(Date.now() - 112 * 60000).toISOString(),
        actor: 'Razorpay Gateway',
        agent: 'Payment Agent',
        action: 'PAYMENT_SUCCESS',
        entityType: 'Payment',
        entityId: 'pay_Nxk918371927',
        amount: 79998,
        currency: 'INR',
        authorizationRequired: true,
        authorized: true,
        status: 'SUCCESS',
        reason: 'Payment signature verified with HMAC SHA256. Order state marked PAID',
        metadata: { aiAssisted: true, incrementalCrossSell: 4999 },
      },
      {
        timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
        actor: 'Merchant Admin',
        agent: 'Campaign Agent',
        action: 'CAMPAIGN_APPROVED',
        entityType: 'Campaign',
        entityId: 'camp_laptop_acc_01',
        amount: 25000,
        currency: 'INR',
        authorizationRequired: true,
        authorized: true,
        status: 'SUCCESS',
        reason: 'Merchant approved AI Builder Accessory Attach campaign with bounded budget limit of ₹25,000',
      },
    ];

    this.events = initialEvents.map((item, idx) => ({
      ...item,
      id: `audit_seed_${idx + 1}`,
    }));
  }
}

export const auditService = new AuditService();
