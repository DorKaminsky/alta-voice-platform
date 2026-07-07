import './db/database';           // initialize DB and schema
import { seedIfEmpty } from './db/seed';
import { createApp } from './app';
import { config } from './config';
import { logger } from './logger';

seedIfEmpty();

const app = createApp();
app.listen(config.port, () => {
  logger.info(`Backend running on http://localhost:${config.port}`);
});
