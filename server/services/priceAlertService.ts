import { PriceAlert, MerchantNotification } from '../../src/types';
import { catalogAgent } from '../agents/catalogAgent';
import { aiProvider } from '../ai/providerFactory';
import { auditService } from './auditService';

class PriceAlertService {
  private alerts: PriceAlert[] = [];
  private notifications: MerchantNotification[] = [];

  constructor() {
    this.seedInitialData();
  }

  private seedInitialData() {
    // Seed an initial alert & triggered notification for immediate demo clarity
    const alert1: PriceAlert = {
      id: 'alert_seed_01',
      productId: 'prod_laptop_01',
      productName: 'AURA Pro AI Laptop 16"',
      productImageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=60',
      category: 'laptops',
      currentPrice: 74999,
      thresholdPrice: 70000,
      userEmail: 'dev.shopper@nexus.io',
      status: 'TRIGGERED',
      createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
      triggeredAt: new Date(Date.now() - 45 * 60000).toISOString(),
      detectedPrice: 68999,
      aiInsight: 'AI Market Intelligence detected a 8% supplier component discount index drop. Price dropped below customer threshold of ₹70,000.',
    };

    const notif1: MerchantNotification = {
      id: 'notif_seed_01',
      alertId: alert1.id,
      productId: alert1.productId,
      productName: alert1.productName,
      productImageUrl: alert1.productImageUrl,
      originalPrice: 74999,
      thresholdPrice: 70000,
      detectedPrice: 68999,
      dropPercentage: 8,
      userEmail: alert1.userEmail,
      aiInsight: 'AI Market Intelligence detected a supply index shift on NVIDIA RTX 4050 mobile dies. Competitor pricing dropped to ₹68,999, breaching buyer target ₹70,000.',
      recommendedAction: 'Trigger automated notification to 18 waiting buyers with a limited 24-hr price match voucher.',
      status: 'UNREAD',
      createdAt: new Date(Date.now() - 45 * 60000).toISOString(),
    };

    const alert2: PriceAlert = {
      id: 'alert_seed_02',
      productId: 'prod_laptop_02',
      productName: 'AURA Pro AI Laptop MAX 16" (Studio Edition)',
      productImageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=60',
      category: 'laptops',
      currentPrice: 79999,
      thresholdPrice: 75000,
      userEmail: 'ml.researcher@ai.lab',
      status: 'ACTIVE',
      createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    };

    this.alerts.push(alert1, alert2);
    this.notifications.push(notif1);
  }

  public getAllAlerts(productId?: string): PriceAlert[] {
    if (productId) {
      return this.alerts.filter((a) => a.productId === productId);
    }
    return this.alerts;
  }

  public getAlertById(id: string): PriceAlert | undefined {
    return this.alerts.find((a) => a.id === id);
  }

  public createAlert(params: {
    productId: string;
    thresholdPrice: number;
    userEmail?: string;
  }): PriceAlert {
    const product = catalogAgent.getProductById(params.productId);
    if (!product) {
      throw new Error(`Product ${params.productId} not found`);
    }

    const newAlert: PriceAlert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      productId: product.id,
      productName: product.name,
      productImageUrl: product.imageUrl,
      category: product.category,
      currentPrice: product.price,
      thresholdPrice: params.thresholdPrice,
      userEmail: params.userEmail || 'customer@aura.ai',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    this.alerts.unshift(newAlert);

    // Audit
    auditService.record({
      actor: newAlert.userEmail,
      agent: 'Price Alert Agent',
      action: 'PRICE_ALERT_CREATED',
      entityType: 'PRICE_ALERT',
      entityId: newAlert.id,
      amount: newAlert.thresholdPrice,
      currency: 'INR',
      authorizationRequired: false,
      authorized: true,
      status: 'SUCCESS',
      reason: `Customer configured price alert at threshold ₹${newAlert.thresholdPrice.toLocaleString('en-IN')} for ${product.name} (Current: ₹${product.price.toLocaleString('en-IN')})`,
      metadata: {
        productId: product.id,
        currentPrice: product.price,
        thresholdPrice: newAlert.thresholdPrice,
      },
    });

    return newAlert;
  }

  public async evaluatePriceDrop(params: {
    alertId?: string;
    productId?: string;
    simulatedPrice?: number;
  }): Promise<{ alert: PriceAlert; notification: MerchantNotification }> {
    let alert: PriceAlert | undefined;
    if (params.alertId) {
      alert = this.getAlertById(params.alertId);
    } else if (params.productId) {
      alert = this.alerts.find((a) => a.productId === params.productId && a.status === 'ACTIVE');
    }

    if (!alert) {
      // If no active alert found for product, create a sample one
      const prod = catalogAgent.getProductById(params.productId || 'prod_laptop_01');
      if (!prod) throw new Error('Product not found for price drop evaluation');
      alert = this.createAlert({
        productId: prod.id,
        thresholdPrice: Math.round(prod.price * 0.9),
      });
    }

    const product = catalogAgent.getProductById(alert.productId);
    if (!product) throw new Error('Product not found');

    const simulatedDropPrice =
      params.simulatedPrice || Math.round(alert.thresholdPrice * 0.95);

    const isBelowThreshold = simulatedDropPrice <= alert.thresholdPrice;

    // Use AI Provider to evaluate market impact & merchant recommendation
    const aiAnalysis = await aiProvider.evaluatePriceDrop(
      product,
      alert.thresholdPrice,
      simulatedDropPrice
    );

    alert.status = 'TRIGGERED';
    alert.triggeredAt = new Date().toISOString();
    alert.detectedPrice = simulatedDropPrice;
    alert.aiInsight = aiAnalysis.insight;

    const dropPct = Math.round(((product.price - simulatedDropPrice) / product.price) * 100);

    const notification: MerchantNotification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      alertId: alert.id,
      productId: product.id,
      productName: product.name,
      productImageUrl: product.imageUrl,
      originalPrice: product.price,
      thresholdPrice: alert.thresholdPrice,
      detectedPrice: simulatedDropPrice,
      dropPercentage: dropPct,
      userEmail: alert.userEmail,
      aiInsight: aiAnalysis.insight,
      recommendedAction: aiAnalysis.recommendedAction,
      status: 'UNREAD',
      createdAt: new Date().toISOString(),
    };

    this.notifications.unshift(notification);

    // Record audit event for Merchant Growth Intelligence
    auditService.record({
      actor: 'AI Price Intelligence',
      agent: 'Price Alert Agent',
      action: 'AI_PRICE_DROP_DETECTED',
      entityType: 'MERCHANT_NOTIFICATION',
      entityId: notification.id,
      amount: simulatedDropPrice,
      currency: 'INR',
      authorizationRequired: false,
      authorized: true,
      status: 'SUCCESS',
      reason: `AI detected price drop for ${product.name} to ₹${simulatedDropPrice.toLocaleString('en-IN')} (-${dropPct}%), breaching customer alert target ₹${alert.thresholdPrice.toLocaleString('en-IN')}`,
      metadata: {
        alertId: alert.id,
        originalPrice: product.price,
        detectedPrice: simulatedDropPrice,
        thresholdPrice: alert.thresholdPrice,
        userEmail: alert.userEmail,
        recommendedAction: aiAnalysis.recommendedAction,
      },
    });

    return { alert, notification };
  }

  public getMerchantNotifications(): MerchantNotification[] {
    return this.notifications;
  }

  public updateNotificationStatus(
    id: string,
    status: 'UNREAD' | 'ACTIONED' | 'DISMISSED'
  ): MerchantNotification | undefined {
    const notif = this.notifications.find((n) => n.id === id);
    if (notif) {
      notif.status = status;
      auditService.record({
        actor: 'Merchant Operator',
        agent: 'Growth Agent',
        action: `NOTIFICATION_${status}`,
        entityType: 'MERCHANT_NOTIFICATION',
        entityId: notif.id,
        authorizationRequired: false,
        authorized: true,
        status: 'SUCCESS',
        reason: `Merchant updated price alert notification status to ${status} for ${notif.productName}`,
      });
    }
    return notif;
  }

  public deleteAlert(id: string): boolean {
    const idx = this.alerts.findIndex((a) => a.id === id);
    if (idx !== -1) {
      this.alerts.splice(idx, 1);
      return true;
    }
    return false;
  }
}

export const priceAlertService = new PriceAlertService();
