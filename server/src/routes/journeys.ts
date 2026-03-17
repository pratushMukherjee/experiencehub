import { Router, Request, Response } from 'express';
import { JourneyService } from '../services/journeyService';

const router = Router();
const service = new JourneyService();

router.post('/', (req: Request, res: Response) => {
  try {
    const journey = service.createJourney(req.body);
    res.status(201).json(journey);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/', (_req: Request, res: Response) => {
  try {
    const journeys = service.listJourneys();
    res.json(journeys);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const journey = service.getJourney(parseInt(req.params.id));
    if (!journey) {
      res.status(404).json({ error: 'Journey not found' });
      return;
    }
    res.json(journey);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/:id/funnel', (req: Request, res: Response) => {
  try {
    const journey = service.getJourney(parseInt(req.params.id));
    if (!journey) {
      res.status(404).json({ error: 'Journey not found' });
      return;
    }
    const funnel = service.getJourneyFunnel(parseInt(req.params.id));
    res.json(funnel);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.put('/:id/steps/:stepIndex', (req: Request, res: Response) => {
  try {
    const journeyId = parseInt(req.params.id);
    const stepIndex = parseInt(req.params.stepIndex);
    const journey = service.getJourney(journeyId);
    if (!journey) {
      res.status(404).json({ error: 'Journey not found' });
      return;
    }
    const metric = service.updateStepMetrics(journeyId, stepIndex, req.body);
    res.json(metric);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
