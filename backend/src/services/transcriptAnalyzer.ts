import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config';
import { logger } from '../logger';

const anthropic = new Anthropic({ apiKey: config.anthropicApiKey });

// Post-call transcript analyzer.
// Decision (documented for interview): parse booking intent from the transcript AFTER the call ends,
// rather than using a mid-call Vapi tool/function webhook.
//
// Trade-off:
//   Chosen (post-call parsing):
//     ✓ Works fully local — no ngrok / public URL / deployed backend required
//     ✓ Simpler demo — one process, no tunneling setup
//     ✓ Also lets us do richer analysis (sentiment, objection detection, next-best-action)
//         in the same pass
//     ✗ Meeting is booked ~1s AFTER the call ends, not in-real-time during the conversation
//     ✗ If the agent's booking language is ambiguous, we might miss/misparse the slot
//
//   Not chosen (Vapi mid-call function tool):
//     ✓ Real-time booking — the meeting appears the moment the agent confirms it
//     ✓ The AI can programmatically check calendar availability before confirming
//     ✗ Requires a public HTTPS webhook (ngrok, deployed backend, or Vapi's private hosting)
//     ✗ Function schema errors mid-call are hard to debug
//     ✗ More coupling to Vapi-specific tool-call format
//
// In production: use mid-call function tools + a real calendar API (Google/Calendly).
// For a local demo, post-call parsing is the pragmatic choice.

export interface BookingIntent {
  wantsToBook: boolean;
  slot: string | null;              // ISO datetime string if extractable
  reasoning: string;
}

export async function extractBookingFromTranscript(transcript: string): Promise<BookingIntent> {
  if (!transcript.trim()) {
    return { wantsToBook: false, slot: null, reasoning: 'Empty transcript' };
  }

  const now = new Date();
  const nowIso = now.toISOString();

  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5',
    max_tokens: 400,
    system: `You analyze sales call transcripts to detect meeting booking intent.

Current date/time: ${nowIso} (${now.toString()})

Extract whether the user (Lead) agreed to book a meeting. If yes, extract the exact slot mentioned as an ISO 8601 datetime string.

Rules:
- "Monday 10 AM" means the NEXT upcoming Monday at 10:00 local time
- "Next Tuesday at 2pm" means the Tuesday after this week
- "This afternoon" means today after 12:00
- If the user vaguely agrees ("sure", "sounds good") but no time was mentioned, wantsToBook=true but slot=null
- If the user clearly declined ("not interested", "no thanks"), wantsToBook=false

Respond with ONLY valid JSON, no markdown:
{
  "wantsToBook": boolean,
  "slot": "YYYY-MM-DDTHH:MM:SS" or null,
  "reasoning": "one short sentence explaining what you extracted"
}`,
    messages: [{ role: 'user', content: `Transcript:\n\n${transcript}` }],
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  try {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('No JSON found');
    const parsed = JSON.parse(match[0]) as BookingIntent;
    logger.info('Booking intent extracted', parsed);
    return parsed;
  } catch (err) {
    logger.warn('Failed to parse booking intent', { text });
    return { wantsToBook: false, slot: null, reasoning: 'Parse failure' };
  }
}
