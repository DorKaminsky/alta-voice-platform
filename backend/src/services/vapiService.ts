import { config } from '../config';
import { logger } from '../logger';
import type { VoiceAgentConfig } from '../types';

// Vapi REST API wrapper — creates assistants server-side using the private key.
// Decision: use Vapi's default provider credentials (they include OpenAI + a voice on free tier)
// rather than requiring the user to configure their own API keys in Vapi.

const VAPI_BASE = 'https://api.vapi.ai';

interface CreateAssistantParams {
  name: string;
  firstMessage: string;
  systemPrompt: string;
  qualificationQuestions: VoiceAgentConfig['qualificationQuestions'];
  bookingPrompt: string;
  leadName: string;
}

export async function createVapiAssistant(params: CreateAssistantParams): Promise<string> {
  const fullSystemPrompt = `${params.systemPrompt}

You are calling ${params.leadName}. Your qualification criteria:
${params.qualificationQuestions.map(q => `- ${q.question} (looking for: ${q.qualifyingKeywords.join(', ')})`).join('\n')}

When appropriate, offer to book a meeting using this language: "${params.bookingPrompt}"
Keep responses concise — this is a voice call, not a chat. Answer in 1-2 sentences.`;

  const body = {
    name: params.name,
    firstMessage: params.firstMessage.replace('{{name}}', params.leadName),
    model: {
      provider: 'openai',
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: fullSystemPrompt }],
      maxTokens: 250,
      temperature: 0.7,
    },
    voice: { provider: 'vapi', voiceId: 'Elliot' },   // Current Vapi built-in voice (free tier)
    transcriber: { provider: 'deepgram', model: 'nova-2', language: 'en' },
    silenceTimeoutSeconds: 120,          // 2 min of silence before auto-hangup
    maxDurationSeconds: 600,
    backgroundDenoisingEnabled: true,
    startSpeakingPlan: { waitSeconds: 0.4 },  // wait a bit before agent responds so user can finish talking
  };

  const res = await fetch(`${VAPI_BASE}/assistant`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.vapiPrivateKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    logger.error('Vapi assistant create failed', { status: res.status, text });
    throw new Error(`Vapi create assistant failed: ${text}`);
  }

  const data = await res.json() as { id: string };
  logger.info('Vapi assistant created', { id: data.id, name: params.name });
  return data.id;
}
