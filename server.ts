import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

import catalogRoutes from './server/routes/catalogRoutes';
import aiRoutes from './server/routes/aiRoutes';
import cartRoutes from './server/routes/cartRoutes';
import paymentRoutes from './server/routes/paymentRoutes';
import growthRoutes from './server/routes/growthRoutes';
import auditRoutes from './server/routes/auditRoutes';
import priceAlertRoutes from './server/routes/priceAlertRoutes';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      engine: 'AURA - Autonomous Revenue & Agentic Commerce Engine',
      version: '1.0.0',
      track: 'Razorpay AI Buildathon 2026 - Track 01',
      timestamp: new Date().toISOString(),
    });
  });

  // API Routes Mount
  app.use('/api', catalogRoutes);
  app.use('/api', aiRoutes);
  app.use('/api', cartRoutes);
  app.use('/api', paymentRoutes);
  app.use('/api', growthRoutes);
  app.use('/api', auditRoutes);
  app.use('/api', priceAlertRoutes);

  // Catch-all for unhandled API endpoints so they always return JSON and never fall through to HTML
  app.all('/api/*', (req, res) => {
    res.status(404).json({
      error: `API route not found: ${req.method} ${req.originalUrl}`,
    });
  });

  // Global Error Handler for API
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Unhandled API Error:', err);
    if (req.originalUrl?.startsWith('/api') || req.path?.startsWith('/api') || res.headersSent) {
      if (!res.headersSent) {
        return res.status(500).json({
          error: "AURA couldn't complete that action. Your cart is safe. Please retry.",
          details: err?.message || String(err),
        });
      }
      return;
    }
    next(err);
  });

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[AURA] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal Server Startup Error:', err);
});
