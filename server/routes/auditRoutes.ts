import { Router } from 'express';
import { auditAgent } from '../agents/auditAgent';
import { growthAgent } from '../agents/growthAgent';

const router = Router();

router.get('/audit', (req, res) => {
  const { filter, limit } = req.query;
  const logs = auditAgent.getLogs(
    filter ? String(filter) : undefined,
    limit ? Number(limit) : 50
  );
  res.json({ logs, total: logs.length });
});

router.get('/agents/status', (req, res) => {
  const metrics = growthAgent.getMetrics();
  res.json({ agents: metrics.agentMetrics });
});

export default router;
