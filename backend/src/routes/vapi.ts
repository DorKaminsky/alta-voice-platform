import { Router } from 'express';
import { createVapiAssistant } from '../services/vapiService';
import type { Request, Response, NextFunction } from 'express';

export const vapiRouter = Router();

// POST /api/vapi/assistant — create a Vapi assistant server-side, return its id
// The frontend then uses the id to start a call via the Web SDK
vapiRouter.post('/assistant', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, firstMessage, systemPrompt, qualificationQuestions, bookingPrompt, leadName } = req.body;
    const id = await createVapiAssistant({
      name, firstMessage, systemPrompt, qualificationQuestions, bookingPrompt, leadName,
    });
    res.json({ assistantId: id });
  } catch (err) {
    next(err);
  }
});
