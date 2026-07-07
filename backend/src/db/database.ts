import Database from 'better-sqlite3';
import { config } from '../config';
import { logger } from '../logger';

// Decision: better-sqlite3 (synchronous) over pg/Prisma.
// Why: zero infrastructure for a demo, no async complexity, single-file portability.
// Trade-off: no concurrent writes — acceptable for a demo with one user.
export const db = new Database(config.dbPath);

db.pragma('journal_mode = WAL');   // better concurrent read performance
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS leads (
    id           TEXT PRIMARY KEY,
    name         TEXT NOT NULL,
    company      TEXT NOT NULL,
    title        TEXT NOT NULL,
    phone        TEXT NOT NULL,
    email        TEXT NOT NULL,
    company_size TEXT NOT NULL DEFAULT '10-50',
    industry     TEXT NOT NULL DEFAULT 'Technology',
    status       TEXT NOT NULL DEFAULT 'new',
    qualification_score INTEGER,
    notes        TEXT,
    created_at   TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS meetings (
    id           TEXT PRIMARY KEY,
    lead_id      TEXT NOT NULL REFERENCES leads(id),
    slot         TEXT NOT NULL,
    agent_name   TEXT NOT NULL DEFAULT 'AI Agent',
    created_at   TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS call_records (
    id                  TEXT PRIMARY KEY,
    lead_id             TEXT NOT NULL REFERENCES leads(id),
    agent_config_id     TEXT,
    transcript          TEXT NOT NULL DEFAULT '',
    qualification_score INTEGER NOT NULL DEFAULT 0,
    qualified           INTEGER NOT NULL DEFAULT 0,
    meeting_slot        TEXT,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
  CREATE INDEX IF NOT EXISTS idx_meetings_lead ON meetings(lead_id);
`);

logger.info('Database initialized', { path: config.dbPath });
