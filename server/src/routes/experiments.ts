import { Router, Request, Response } from 'express';
import { ExperimentService } from '../services/experimentService';
import { broadcastExperimentUpdate } from '../websocket/handler';

const router = Router();
const service = new ExperimentService();

router.post('/', (req: Request, res: Response) => {
  try {
    const experiment = service.createExperiment(req.body);
    res.status(201).json(experiment);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/', (_req: Request, res: Response) => {
  try {
    const experiments = service.listExperiments();
    res.json(experiments);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const experiment = service.getExperiment(parseInt(req.params.id));
    if (!experiment) {
      res.status(404).json({ error: 'Experiment not found' });
      return;
    }
    res.json(experiment);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.put('/:id', (req: Request, res: Response) => {
  try {
    const experiment = service.updateExperiment(parseInt(req.params.id), req.body);
    if (!experiment) {
      res.status(404).json({ error: 'Experiment not found' });
      return;
    }
    broadcastExperimentUpdate(experiment);
    res.json(experiment);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post('/:id/impression', (req: Request, res: Response) => {
  try {
    const { variant } = req.body;
    if (!variant || !['a', 'b'].includes(variant)) {
      res.status(400).json({ error: 'variant must be "a" or "b"' });
      return;
    }
    const experiment = service.recordImpression(parseInt(req.params.id), variant);
    if (!experiment) {
      res.status(404).json({ error: 'Experiment not found' });
      return;
    }
    res.json(experiment);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post('/:id/conversion', (req: Request, res: Response) => {
  try {
    const { variant } = req.body;
    if (!variant || !['a', 'b'].includes(variant)) {
      res.status(400).json({ error: 'variant must be "a" or "b"' });
      return;
    }
    const experiment = service.recordConversion(parseInt(req.params.id), variant);
    if (!experiment) {
      res.status(404).json({ error: 'Experiment not found' });
      return;
    }
    broadcastExperimentUpdate(experiment);
    res.json(experiment);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/:id/results', (req: Request, res: Response) => {
  try {
    const results = service.getResults(parseInt(req.params.id));
    if (!results) {
      res.status(404).json({ error: 'Experiment not found' });
      return;
    }
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
