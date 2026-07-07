import { Router } from 'express';
import { validate } from '../middleware/validate';
import { updateLeadSchema } from '../schemas';
import { queries } from '../db/queries';
import type { Request, Response, NextFunction } from 'express';

export const leadsRouter = Router();

leadsRouter.get('/', (_req: Request, res: Response) => {
  res.json(queries.getLeads());
});

leadsRouter.get('/:id', (req: Request, res: Response) => {
  const lead = queries.getLeadById(req.params.id);
  if (!lead) { res.status(404).json({ error: 'Lead not found' }); return; }
  res.json(lead);
});

leadsRouter.patch('/:id', validate(updateLeadSchema), (req: Request, res: Response, next: NextFunction) => {
  try {
    const lead = queries.getLeadById(req.params.id);
    if (!lead) { res.status(404).json({ error: 'Lead not found' }); return; }
    queries.updateLead(req.params.id, req.body);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
