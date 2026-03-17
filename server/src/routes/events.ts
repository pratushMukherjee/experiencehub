import { Router, Request, Response } from 'express';
import { AnalyticsService } from '../services/analyticsService';

const router = Router();
const service = new AnalyticsService();

router.get('/stream', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Send initial batch of recent events
  const recentEvents = service.getRecentEvents(10);
  res.write(`data: ${JSON.stringify({ type: 'initial', events: recentEvents })}\n\n`);

  // Send periodic updates
  const interval = setInterval(() => {
    try {
      const events = service.getRecentEvents(5);
      res.write(`data: ${JSON.stringify({ type: 'update', events })}\n\n`);
    } catch {
      clearInterval(interval);
    }
  }, 5000);

  res.on('close', () => {
    clearInterval(interval);
  });
});

export default router;
