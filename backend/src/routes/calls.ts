import { Router } from 'express';
import { validate } from '../middleware/validate';
import { qualifyCallSchema } from '../schemas';
import { queries } from '../db/queries';
import { scoreLead } from '../services/qualification';
import { extractBookingFromTranscript } from '../services/transcriptAnalyzer';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../logger';
import type { Request, Response, NextFunction } from 'express';
import type { VoiceAgentConfig } from '../types';

export const callsRouter = Router();

// POST /api/calls/qualify — end-of-call processing pipeline:
//   1. Score the lead against ICP + qualification keywords
//   2. Use Claude to extract booking intent from the transcript
//   3. If qualified AND booking detected → create the meeting automatically
//   4. Update lead status accordingly
callsRouter.post('/qualify', validate(qualifyCallSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { lead_id, transcript, agent_config, meeting_slot: manualSlot } = req.body as {
      lead_id: string;
      transcript: string;
      agent_config: VoiceAgentConfig;
      meeting_slot?: string;
    };

    const lead = queries.getLeadById(lead_id);
    if (!lead) { res.status(404).json({ error: 'Lead not found' }); return; }

    // Phase 1: Score
    const { score, breakdown } = scoreLead(lead, agent_config, transcript);
    const qualified = score >= agent_config.qualificationThreshold;

    // Phase 2: Extract booking intent from transcript (Claude Haiku)
    const bookingIntent = qualified
      ? await extractBookingFromTranscript(transcript)
      : { wantsToBook: false, slot: null, reasoning: 'Not qualified' };

    // Prefer AI-extracted slot; fall back to manually-set slot from UI
    const finalSlot = bookingIntent.slot ?? manualSlot ?? null;

    logger.info('Call qualified', { lead_id, score, qualified, bookingIntent, finalSlot });

    // Phase 3: Update lead + create meeting if applicable
    let meetingBooked = false;
    if (qualified && bookingIntent.wantsToBook && finalSlot) {
      queries.insertMeeting({
        id: uuidv4(),
        lead_id,
        slot: finalSlot,
        agent_name: agent_config.name,
      });
      queries.updateLead(lead_id, { status: 'booked', qualification_score: score });
      meetingBooked = true;
    } else {
      queries.updateLead(lead_id, {
        status: qualified ? 'qualified' : 'disqualified',
        qualification_score: score,
      });
    }

    // Record the call
    queries.insertCallRecord({
      id: uuidv4(),
      lead_id,
      agent_config_id: null,
      transcript,
      qualification_score: score,
      qualified: qualified ? 1 : 0,
      meeting_slot: finalSlot,
    } as any);

    res.json({
      score,
      qualified,
      breakdown,
      booking: {
        detected: bookingIntent.wantsToBook,
        slot: finalSlot,
        reasoning: bookingIntent.reasoning,
        booked: meetingBooked,
      },
    });
  } catch (err) {
    next(err);
  }
});
