import { Router } from 'express';
import { paymentAgent } from '../agents/paymentAgent';
import { CommercePolicyEngine } from '../policies/commercePolicy';

const router = Router();

router.post('/cart/validate', (req, res) => {
  try {
    const { items, discount = 0, shipping = 0 } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Cart must contain at least 1 item' });
    }

    const calculated = paymentAgent.calculateServerVerifiedTotal(items, discount, shipping);
    const offerPolicy = CommercePolicyEngine.validateOffer(
      calculated.subtotal,
      calculated.discount,
      (calculated.discount / (calculated.subtotal || 1)) * 100
    );

    res.json({
      ...calculated,
      valid: offerPolicy.allowed,
      policyMessages: offerPolicy.allowed ? ['Cart conforms to merchant safety policies'] : [offerPolicy.violationReason || 'Policy constraint exceeded'],
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
