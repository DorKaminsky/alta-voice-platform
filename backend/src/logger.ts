import winston from 'winston';
import { config } from './config';

export const logger = winston.createLogger({
  level: 'info',
  format: config.nodeEnv === 'development'
    ? winston.format.combine(winston.format.colorize(), winston.format.simple())
    : winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()],
});
