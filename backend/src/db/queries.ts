import { db } from './database';
import type { Lead, Meeting, CallRecord } from '../types';

// Typed query helpers — all SQL lives here, nowhere else.
// Decision: no ORM. Raw SQL is readable, debuggable, and zero magic.
export const queries = {
  // Leads
  getLeads: (): Lead[] =>
    db.prepare('SELECT * FROM leads ORDER BY created_at DESC').all() as Lead[],

  getLeadById: (id: string): Lead | undefined =>
    db.prepare('SELECT * FROM leads WHERE id = ?').get(id) as Lead | undefined,

  updateLead: (id: string, fields: Partial<Lead>): void => {
    const allowed: (keyof Lead)[] = ['status', 'qualification_score', 'notes'];
    const updates = Object.entries(fields).filter(([k]) => allowed.includes(k as keyof Lead));
    if (!updates.length) return;
    const set = updates.map(([k]) => `${k} = @${k}`).join(', ');
    db.prepare(`UPDATE leads SET ${set}, updated_at = datetime('now') WHERE id = @id`)
      .run({ id, ...Object.fromEntries(updates) });
  },

  insertLead: (lead: Omit<Lead, 'created_at' | 'updated_at'>): void => {
    db.prepare(`
      INSERT INTO leads (id, name, company, title, phone, email, company_size, industry, status, qualification_score, notes)
      VALUES (@id, @name, @company, @title, @phone, @email, @company_size, @industry, @status, @qualification_score, @notes)
    `).run(lead);
  },

  // Meetings
  getMeetings: (): Meeting[] =>
    db.prepare(`
      SELECT m.*, l.name AS lead_name, l.company AS lead_company
      FROM meetings m JOIN leads l ON m.lead_id = l.id
      ORDER BY m.created_at DESC
    `).all() as Meeting[],

  insertMeeting: (meeting: Omit<Meeting, 'created_at' | 'lead_name' | 'lead_company'>): void => {
    db.prepare(`
      INSERT INTO meetings (id, lead_id, slot, agent_name)
      VALUES (@id, @lead_id, @slot, @agent_name)
    `).run(meeting);
  },

  // Calls
  insertCallRecord: (call: Omit<CallRecord, 'created_at'>): void => {
    db.prepare(`
      INSERT INTO call_records (id, lead_id, agent_config_id, transcript, qualification_score, qualified, meeting_slot)
      VALUES (@id, @lead_id, @agent_config_id, @transcript, @qualification_score, @qualified, @meeting_slot)
    `).run(call);
  },
};
