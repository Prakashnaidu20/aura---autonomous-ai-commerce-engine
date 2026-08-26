import { Router } from 'express';
import { priceAlertService } from '../services/priceAlertService';

const router = Router();

// GET all price alerts
router.get('/price-alerts', (req, res) => {
  const { productId } = req.query;
  const alerts = priceAlertService.getAllAlerts(productId ? String(productId) : undefined);
  res.json({ alerts, count: alerts.length });
});

// POST create price alert
router.post('/price-alerts', (req, res) => {
  try {
    const { productId, thresholdPrice, userEmail } = req.body;
    if (!productId || !thresholdPrice) {
      return res.status(400).json({ error: 'productId and thresholdPrice are required' });
    }
    const alert = priceAlertService.createAlert({
      productId: String(productId),
      thresholdPrice: Number(thresholdPrice),
      userEmail: userEmail ? String(userEmail) : undefined,
    });
    res.status(201).json({ alert, success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to create price alert' });
  }
});

// POST simulate / evaluate price drop detection
router.post('/price-alerts/evaluate-drop', async (req, res) => {
  try {
    const { alertId, productId, simulatedPrice } = req.body;
    const result = await priceAlertService.evaluatePriceDrop({
      alertId: alertId ? String(alertId) : undefined,
      productId: productId ? String(productId) : undefined,
      simulatedPrice: simulatedPrice ? Number(simulatedPrice) : undefined,
    });
    res.json({
      success: true,
      alert: result.alert,
      notification: result.notification,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to evaluate price drop' });
  }
});

// DELETE price alert
router.delete('/price-alerts/:id', (req, res) => {
  const success = priceAlertService.deleteAlert(req.params.id);
  res.json({ success });
});

// GET merchant notifications
router.get('/merchant/notifications', (req, res) => {
  const notifications = priceAlertService.getMerchantNotifications();
  const unreadCount = notifications.filter((n) => n.status === 'UNREAD').length;
  res.json({ notifications, unreadCount });
});

// PATCH update notification status
router.patch('/merchant/notifications/:id', (req, res) => {
  const { status } = req.body;
  if (!['UNREAD', 'ACTIONED', 'DISMISSED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const notif = priceAlertService.updateNotificationStatus(req.params.id, status);
  if (!notif) {
    return res.status(404).json({ error: 'Notification not found' });
  }
  res.json({ notification: notif, success: true });
});

export default router;
