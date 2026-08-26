import { Router } from 'express';
import { growthAgent } from '../agents/growthAgent';
import { campaignAgent } from '../agents/campaignAgent';

const router = Router();

router.get('/growth/overview', (req, res) => {
  const metrics = growthAgent.getMetrics();
  res.json(metrics);
});

router.get('/growth/insights', (req, res) => {
  const insights = growthAgent.getInsights();
  res.json({ insights });
});

router.post('/growth/ask', async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }
    const answer = await growthAgent.answerQuestion(question);
    res.json({ question, answer });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/campaigns', (req, res) => {
  const campaigns = campaignAgent.getCampaigns();
  res.json({ campaigns });
});

router.post('/campaigns/generate', async (req, res) => {
  try {
    const { prompt } = req.body;
    const campaign = await campaignAgent.generate(prompt || 'Increase overall basket attach rate');
    res.json({ campaign });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/campaigns/:id/approve', (req, res) => {
  try {
    const campaign = campaignAgent.approve(req.params.id);
    res.json({ campaign, message: 'Campaign approved and safely activated.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
