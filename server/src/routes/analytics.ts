import { Router, Request, Response } from 'express';
import { AnalyticsService } from '../services/analyticsService';
import { broadcastEvent } from '../websocket/handler';

const router = Router();
const service = new AnalyticsService();

router.post('/events', (req: Request, res: Response) => {
  try {
    const { event_type, event_name, user_id, session_id, page_url, properties, timestamp } = req.body;
    if (!event_type || !event_name || !user_id || !session_id) {
      res.status(400).json({ error: 'Missing required fields: event_type, event_name, user_id, session_id' });
      return;
    }
    const event = service.trackEvent({
      event_type,
      event_name,
      user_id,
      session_id,
      page_url,
      properties: properties ? JSON.stringify(properties) : undefined,
      timestamp,
    });
    broadcastEvent(event);
    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/summary', (req: Request, res: Response) => {
  try {
    const hours = parseInt(req.query.hours as string) || 24;
    const summary = service.getEventsSummary(hours);
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/top-pages', (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const pages = service.getTopPages(limit);
    res.json(pages);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/users', (_req: Request, res: Response) => {
  try {
    const metrics = service.getUserMetrics();
    res.json(metrics);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/realtime', (_req: Request, res: Response) => {
  try {
    const metrics = service.getRealtimeMetrics();
    res.json(metrics);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
