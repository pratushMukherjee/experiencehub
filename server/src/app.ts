import express from 'express';
import cors from 'cors';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler } from './middleware/errorHandler';
import analyticsRoutes from './routes/analytics';
import experimentsRoutes from './routes/experiments';
import journeysRoutes from './routes/journeys';
import eventsRoutes from './routes/events';

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use('/api/analytics', analyticsRoutes);
app.use('/api/experiments', experimentsRoutes);
app.use('/api/journeys', journeysRoutes);
app.use('/api/events', eventsRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

export default app;
