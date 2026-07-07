// Mirror of backend types — kept in sync manually.
// In production: extract to packages/shared-types for compile-time guarantee.

export type LeadStatus = 'new' | 'called' | 'qualified' | 'disqualified' | 'booked';

export interface Lead {
  id: string;
  name: string;
  company: string;
  title: string;
  phone: string;
  email: string;
  company_size: string;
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
  lead_name: string;
  lead_company: string;
  slot: string;
  agent_name: string;
  created_at: string;
}

export interface VoiceAgentConfig {
  name: string;
  firstMessage: string;
  systemPrompt: string;
  icpCriteria: IcpCriterion[];
  qualificationQuestions: QualificationQuestion[];
  bookingPrompt: string;
  qualificationThreshold: number;
}

export interface IcpCriterion {
  field: 'title' | 'company_size' | 'industry';
  values: string[];
  weight: number;
}

export interface QualificationQuestion {
  question: string;
  topic: string;
  qualifyingKeywords: string[];
  weight: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
