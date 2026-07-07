import { Router } from 'express';
import { validate } from '../middleware/validate';
import { chatSchema } from '../schemas';
import { generateAgentConfig } from '../services/agentService';
import type { Request, Response, NextFunction } from 'express';

export const agentRouter = Router();

// POST /api/agent/chat — send conversation history, get back a reply and optionally a generated config
agentRouter.post('/chat', validate(chatSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { messages } = req.body;
    const result = await generateAgentConfig(messages);
    res.json({ reply: result.reply, config: result.config });
  } catch (err) {
    next(err);
  }
});
