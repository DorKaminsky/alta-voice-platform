import { Router } from 'express';
import { validate } from '../middleware/validate';
import { createMeetingSchema } from '../schemas';
import { queries } from '../db/queries';
import { v4 as uuidv4 } from 'uuid';
import type { Request, Response, NextFunction } from 'express';

export const meetingsRouter = Router();

meetingsRouter.get('/', (_req: Request, res: Response) => {
  res.json(queries.getMeetings());
});

meetingsRouter.post('/', validate(createMeetingSchema), (req: Request, res: Response, next: NextFunction) => {
  try {
    const { lead_id, slot, agent_name = 'AI Agent' } = req.body;
    const lead = queries.getLeadById(lead_id);
    if (!lead) { res.status(404).json({ error: 'Lead not found' }); return; }

    queries.insertMeeting({ id: uuidv4(), lead_id, slot, agent_name });
    queries.updateLead(lead_id, { status: 'booked' });
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});
