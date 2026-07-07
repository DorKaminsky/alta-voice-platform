// Domain types — shared between routes, services, and controllers.
// Decision: inline here rather than a separate package to keep setup simple.
// In production: extract to packages/shared-types so frontend can import the same definitions.

export type LeadStatus = 'new' | 'called' | 'qualified' | 'disqualified' | 'booked';

export interface Lead {
  id: string;
  name: string;
  company: string;
  title: string;
  phone: string;
  email: string;
  company_size: string;       // e.g. "50-200", "200-1000"
  industry: string;
  status: LeadStatus;
  qualification_score: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Meeting {
  id: string;
  lead_id: string;
  lead_name?: string;          // joined from leads table
  lead_company?: string;
  slot: string;                // ISO datetime string
  agent_name: string;
  created_at: string;
}

export interface CallRecord {
  id: string;
  lead_id: string;
  agent_config_id: string | null;
  transcript: string;
  qualification_score: number;
  qualified: boolean;
  meeting_slot: string | null;
  created_at: string;
}

// The structured config Claude generates from a natural language prompt.
// Decision: flat JSON rather than nested — easier to serialize/display in the UI.
export interface VoiceAgentConfig {
  name: string;
  firstMessage: string;        // What the agent says when the call starts
  systemPrompt: string;        // Full persona + instructions for the AI
  // ICP: static lead data criteria (company size, title, industry)
  icpCriteria: IcpCriterion[];
  // Qualification: questions asked during the call to qualify the lead
  qualificationQuestions: QualificationQuestion[];
  // Booking: what the agent says when ready to book
  bookingPrompt: string;
  qualificationThreshold: number; // 0-100, score needed to be "qualified"
}

export interface IcpCriterion {
  field: 'title' | 'company_size' | 'industry';
  values: string[];            // e.g. ['VP', 'Director', 'C-level']
  weight: number;              // contribution to score (0-1)
}

export interface QualificationQuestion {
  question: string;
  topic: string;               // e.g. "budget", "urgency", "pain_point"
  qualifyingKeywords: string[]; // keywords in answer that count as positive
  weight: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
