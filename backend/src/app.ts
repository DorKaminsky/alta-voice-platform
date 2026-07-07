import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/errorHandler';
import { agentRouter } from './routes/agent';
import { leadsRouter } from './routes/leads';
import { meetingsRouter } from './routes/meetings';
import { callsRouter } from './routes/calls';
import { vapiRouter } from './routes/vapi';

export function createApp() {
  const app = express();

  app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'] }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/agent', agentRouter);
  app.use('/api/leads', leadsRouter);
  app.use('/api/meetings', meetingsRouter);
  app.use('/api/calls', callsRouter);
  app.use('/api/vapi', vapiRouter);

  app.use(errorHandler);
  return app;
}
