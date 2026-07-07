import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config';
import { logger } from '../logger';
import type { VoiceAgentConfig, ChatMessage } from '../types';

const anthropic = new Anthropic({ apiKey: config.anthropicApiKey });

// The system prompt that makes Claude understand it's building a voice AI agent.
// Decision: detailed system prompt with JSON schema example so Claude returns
// parseable output reliably. In production, use structured outputs / tool_use.
const BUILDER_SYSTEM_PROMPT = `You are an expert voice AI agent configurator for a GTM (Go-To-Market) sales platform called Alta.

Your job is to help users build AI voice agents that call leads, qualify them, and book meetings.
When the user describes what they want, you MUST:
1. Ask one clarifying question if something is critical and unclear
2. Generate a complete VoiceAgentConfig JSON when you have enough information

Alta's agents qualify leads based on ICP (Ideal Customer Profile) criteria:
- Title/seniority (VP, Director, C-level = high value)
- Company size (larger = higher deal value for B2B SaaS)
- Industry fit
- Budget signals, urgency, and pain points from the conversation

When ready to generate, output EXACTLY this JSON format (no markdown, just JSON):
{
  "name": "Agent name",
  "firstMessage": "Opening line the agent says when the call starts",
  "systemPrompt": "Full persona and instructions for the voice agent during the call",
  "icpCriteria": [
    { "field": "title", "values": ["VP", "Director", "C-level", "Head of"], "weight": 0.35 },
    { "field": "company_size", "values": ["200-500", "500-1000", "1000-10000", "10000+"], "weight": 0.25 },
    { "field": "industry", "values": ["SaaS", "Fintech", "Technology"], "weight": 0.15 }
  ],
  "qualificationQuestions": [
    { "question": "What does your current sales process look like?", "topic": "pain_point", "qualifyingKeywords": ["manual", "spreadsheet", "inefficient", "scaling", "growth"], "weight": 0.15 },
    { "question": "Are you evaluating any tools to improve your team's performance?", "topic": "urgency", "qualifyingKeywords": ["yes", "actively", "budget", "Q1", "Q2", "this quarter", "approved"], "weight": 0.10 }
  ],
  "bookingPrompt": "I'd love to set up a quick 30-minute call with our team to show you how Alta can help. Does [day] at [time] work for you?",
  "qualificationThreshold": 65
}

If the user's message is conversational (not yet requesting generation), respond naturally in 1-2 sentences and ask a targeted clarifying question. Keep it concise.`;

export async function generateAgentConfig(
  messages: ChatMessage[]
): Promise<{ reply: string; config: VoiceAgentConfig | null }> {
  logger.info('Calling Claude for agent generation', { messageCount: messages.length });

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 2048,
    system: BUILDER_SYSTEM_PROMPT,
    messages: messages.map(m => ({ role: m.role, content: m.content })),
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '';

  // Try to extract JSON from the response
  let parsedConfig: VoiceAgentConfig | null = null;
  try {
    // Handle both raw JSON and JSON in code blocks
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/(\{[\s\S]*\})/);
    if (jsonMatch) {
      parsedConfig = JSON.parse(jsonMatch[1]) as VoiceAgentConfig;
      logger.info('Agent config generated', { name: parsedConfig.name });
    }
  } catch {
    // Response is conversational, not a config yet
  }

  return { reply: text, config: parsedConfig };
}
