import type { Request, Response, NextFunction } from 'express';
import type { Schema } from 'joi';

export function validate(schema: Schema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      res.status(400).json({ error: error.details.map(d => d.message).join(', ') });
      return;
    }
    req.body = value;
    next();
  };
}
