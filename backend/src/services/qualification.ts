import type { Lead, VoiceAgentConfig } from '../types';

// Lead qualification scoring engine.
// Decision: deterministic keyword scoring for demo — fast, explainable, debuggable.
// In production: use Claude to analyze the full transcript with few-shot examples.
// This scores 0-100 across ICP static data + qualification conversation keywords.

export function scoreLead(
  lead: Lead,
  config: VoiceAgentConfig,
  transcript: string
): { score: number; breakdown: Record<string, number> } {
  const breakdown: Record<string, number> = {};
  let totalScore = 0;

  // Phase 1: ICP criteria — static lead data
  for (const criterion of config.icpCriteria) {
    const fieldValue = (lead[criterion.field as keyof Lead] ?? '').toString().toLowerCase();
    const matched = criterion.values.some(v => fieldValue.includes(v.toLowerCase()));
    const contribution = matched ? criterion.weight * 100 : 0;
    breakdown[`icp_${criterion.field}`] = contribution;
    totalScore += contribution;
  }

  // Phase 2: Qualification questions — keyword matching in transcript
  for (const q of config.qualificationQuestions) {
    const transcriptLower = transcript.toLowerCase();
    const matched = q.qualifyingKeywords.some(kw => transcriptLower.includes(kw.toLowerCase()));
    const contribution = matched ? q.weight * 100 : 0;
    breakdown[`qual_${q.topic}`] = contribution;
    totalScore += contribution;
  }

  // Cap at 100
  return { score: Math.min(Math.round(totalScore), 100), breakdown };
}
