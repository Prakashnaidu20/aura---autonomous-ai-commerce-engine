import { Router } from 'express';
import { orchestrator } from '../agents/orchestrator';
import { intentAgent } from '../agents/intentAgent';
import { recommendationAgent } from '../agents/recommendationAgent';
import { catalogAgent } from '../agents/catalogAgent';
import { upsellAgent } from '../agents/upsellAgent';
import { crossSellAgent } from '../agents/crossSellAgent';
import { offerAgent } from '../agents/offerAgent';
import { conversionAgent } from '../agents/conversionAgent';

const router = Router();

/**
 * Full Multi-Agent Orchestration endpoint
 */
router.post('/agents/orchestrate', async (req, res) => {
  try {
    const { query, actorId } = req.body;
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: 'Query string is required' });
    }

    const result = await orchestrator.processQuery(query, actorId || 'Customer #8812');
    res.json(result);
  } catch (error: any) {
    console.error('Orchestration error:', error);
    res.status(500).json({
      error: "AURA couldn't complete the full reasoning cycle. Please retry.",
      details: error?.message,
    });
  }
});

router.post('/ai/intent', async (req, res) => {
  try {
    const { query } = req.body;
    const intent = await intentAgent.run(query || '');
    res.json(intent);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/ai/recommend', async (req, res) => {
  try {
    const { intent } = req.body;
    const candidates = await catalogAgent.searchCandidates(intent);
    const ranked = await recommendationAgent.rankProducts(intent, candidates);
    res.json({ candidates, ranked });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/ai/upsell', async (req, res) => {
  try {
    const { product, intent } = req.body;
    const upsell = await upsellAgent.evaluate(product, intent);
    res.json({ upsell });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/ai/offer', async (req, res) => {
  try {
    const { intent, cartItems, subtotal } = req.body;
    const signals = conversionAgent.calculateSignals(intent, cartItems);
    const offer = offerAgent.evaluateOffer(signals, cartItems || [], subtotal || 0);
    res.json({ signals, offer });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
