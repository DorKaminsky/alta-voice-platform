import Joi from 'joi';

export const chatSchema = Joi.object({
  messages: Joi.array().items(
    Joi.object({ role: Joi.string().valid('user', 'assistant').required(), content: Joi.string().required() })
  ).min(1).required(),
});

export const updateLeadSchema = Joi.object({
  status: Joi.string().valid('new', 'called', 'qualified', 'disqualified', 'booked').optional(),
  qualification_score: Joi.number().min(0).max(100).optional(),
  notes: Joi.string().allow('').optional(),
});

export const createMeetingSchema = Joi.object({
  lead_id: Joi.string().required(),
  slot: Joi.string().required(),
  agent_name: Joi.string().optional(),
});

export const qualifyCallSchema = Joi.object({
  lead_id: Joi.string().required(),
  transcript: Joi.string().allow('').required(),
  agent_config: Joi.object().required(),
  meeting_slot: Joi.string().optional().allow(null),
});
