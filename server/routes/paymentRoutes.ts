import { Router } from 'express';
import { paymentAgent } from '../agents/paymentAgent';
import { growthAgent } from '../agents/growthAgent';

const router = Router();

/**
 * Creates a server-verified Razorpay Order
 * Strictly requires explicit user authorization flag
 */
router.post('/payment/create-order', async (req, res) => {
  try {
    const { items, discount = 0, shipping = 0, authorizedByCustomer = false, actorId = 'Customer #8812' } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Cart must contain valid items to initiate checkout.' });
    }

    const { order, razorpayData } = await paymentAgent.createOrder(
      items,
      discount,
      shipping,
      authorizedByCustomer,
      actorId
    );

    res.json({
      orderId: order.id,
      orderNumber: order.orderNumber,
      total: order.total,
      currency: order.currency,
      subtotal: order.subtotal,
      discount: order.discount,
      shipping: order.shipping,
      incrementalCrossSell: order.incrementalCrossSell,
      razorpayOrder: razorpayData,
    });
  } catch (error: any) {
    console.error('Create order error:', error);
    res.status(400).json({
      error: error?.message || 'Unable to create payment order. Please ensure authorization is approved.',
    });
  }
});

/**
 * Cryptographically verifies Razorpay payment signature
 */
router.post('/payment/verify', (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      actorId = 'Customer #8812',
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        error: 'Missing Razorpay signature verification parameters (order_id, payment_id, signature).',
      });
    }

    const result = paymentAgent.verifyPayment(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      actorId
    );

    if (!result.verified || !result.order) {
      return res.status(400).json({
        success: false,
        error: result.reason || 'Cryptographic payment verification failed.',
        orderStatus: result.order?.status || 'PENDING',
      });
    }

    // Update merchant growth analytics
    growthAgent.recordPaidOrder(
      result.order.total,
      result.order.aiAssisted,
      result.order.incrementalCrossSell
    );

    res.json({
      success: true,
      orderId: result.order.id,
      orderNumber: result.order.orderNumber,
      status: result.order.status,
      total: result.order.total,
      currency: result.order.currency,
      paidAt: result.order.paidAt,
      razorpayPaymentId: result.order.razorpayPaymentId,
      aiAssisted: result.order.aiAssisted,
      incrementalCrossSell: result.order.incrementalCrossSell,
      message: 'Payment verified successfully via Razorpay signature verification.',
    });
  } catch (error: any) {
    console.error('Payment verify error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal verification failure: ' + error.message,
    });
  }
});

/**
 * Demo failure simulator endpoint to demonstrate graceful recovery and zero loss
 */
router.post('/payment/simulate-failure', (req, res) => {
  try {
    const { razorpay_order_id, actorId = 'Customer #8812' } = req.body;
    const result = paymentAgent.simulateFailure(razorpay_order_id || 'test_fail_order', actorId);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/payment/:orderId/status', (req, res) => {
  const order = paymentAgent.getOrder(req.params.orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json(order);
});

export default router;
