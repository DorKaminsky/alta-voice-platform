import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useVapi } from '../../hooks/useVapi';
import { useCreateMeeting } from '../../hooks/useMeetings';
import { api } from '../../lib/api';
import { StatusBadge } from '../ui/StatusBadge';
import type { Lead, VoiceAgentConfig } from '../../types';

interface Props {
  lead: Lead;
  config: VoiceAgentConfig;
  onClose: () => void;
}

// The live demo component — shows the active call UI.
// Vapi handles TTS/STT; we collect the transcript and score it on call end.
export function VoiceCallPanel({ lead, config, onClose }: Props) {
  const { status, transcript, errorMessage, isMuted, startCall, endCall, toggleMute } = useVapi();
  const [callStarted, setCallStarted] = useState(false);
  const [meetingSlot, setMeetingSlot] = useState('');
  const [result, setResult] = useState<{
    score: number;
    qualified: boolean;
    breakdown: Record<string, number>;
    booking: { detected: boolean; slot: string | null; reasoning: string; booked: boolean };
  } | null>(null);
  const qc = useQueryClient();
  const createMeeting = useCreateMeeting();

  const qualifyMutation = useMutation({
    mutationFn: () =>
      api.post(
        '/calls/qualify',
        { lead_id: lead.id, transcript, agent_config: config, meeting_slot: meetingSlot || null }
      ).then(r => r.data),
    onSuccess: (data) => {
      setResult(data);
      qc.invalidateQueries({ queryKey: ['leads'] });
      qc.invalidateQueries({ queryKey: ['meetings'] });
    },
  });

  const handleStart = async () => {
    setCallStarted(true);
    await startCall(lead.name, config);
  };

  const handleEnd = async () => {
    endCall();
    // Small delay so Vapi flushes the final transcript chunk before we send it to the backend
    await new Promise(r => setTimeout(r, 600));
    await qualifyMutation.mutateAsync();
  };

  const handleBookMeeting = () => {
    if (!meetingSlot || !result?.qualified) return;
    createMeeting.mutate({ lead_id: lead.id, slot: meetingSlot, agent_name: config.name });
  };

  const statusLabel: Record<string, string> = {
    idle: 'Ready to call',
    connecting: 'Connecting...',
    active: 'Call in progress',
    ended: 'Call ended',
    error: 'Call failed',
  };

  const orbActive = status === 'active' || status === 'connecting';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Lead info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
        <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16 }}>
          {lead.name[0]}
        </div>
        <div>
          <div style={{ fontWeight: 600 }}>{lead.name}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{lead.title} · {lead.company}</div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <StatusBadge status={lead.status} />
        </div>
      </div>

      {/* Call orb */}
      <div className="call-panel">
        <div className={`call-orb ${orbActive ? 'active' : ''}`}>
          {status === 'active' ? '🎙️' : status === 'ended' ? '✓' : '📞'}
        </div>
        <div style={{ fontWeight: 600, fontSize: 15 }}>{statusLabel[status]}</div>
        <div className="call-status">{config.name}</div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 20 }}>
          {!callStarted ? (
            <button className="btn btn-primary" onClick={handleStart}>
              Start Call
            </button>
          ) : status === 'active' ? (
            <>
              <button className="btn btn-ghost btn-sm" onClick={toggleMute}>
                {isMuted ? '🔇 Unmute' : '🎤 Mute'}
              </button>
              <button className="btn btn-danger btn-sm" onClick={handleEnd} disabled={qualifyMutation.isPending}>
                {qualifyMutation.isPending ? <span className="spinner" /> : 'End & Qualify'}
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* Error banner */}
      {errorMessage && (
        <div style={{ background: '#2b0d0d', border: '1px solid #7f1d1d', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: '#fca5a5' }}>
          <strong>Call error:</strong> {errorMessage}
        </div>
      )}

      {/* Transcript */}
      {(transcript || status === 'active') && (
        <div>
          <span className="label">Live Transcript</span>
          <div className="transcript-box">{transcript || 'Waiting for speech...'}</div>
        </div>
      )}

      {/* Qualification result */}
      {result && (
        <div style={{ background: result.qualified ? '#0d2b1a' : '#2b0d0d', border: `1px solid ${result.qualified ? '#064e3b' : '#450a0a'}`, borderRadius: 10, padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ fontWeight: 600, color: result.qualified ? 'var(--success)' : 'var(--danger)' }}>
              {result.qualified ? '✓ Lead Qualified' : '✗ Not Qualified'}
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: result.qualified ? 'var(--success)' : 'var(--danger)' }}>
              {result.score}/100
            </div>
          </div>
          <div className="score-bar-track" style={{ marginBottom: 12 }}>
            <div className="score-bar-fill" style={{ width: `${result.score}%`, background: result.qualified ? 'var(--success)' : 'var(--danger)' }} />
          </div>

          {result.qualified && (
            <>
              {/* Auto-booking result */}
              {result.booking.booked && result.booking.slot ? (
                <div style={{ background: '#0a1a3a', border: '1px solid #1e3a8a', borderRadius: 8, padding: 12, marginBottom: 10 }}>
                  <div style={{ fontSize: 13, color: '#93c5fd', fontWeight: 600, marginBottom: 4 }}>
                    🤖 Meeting auto-booked by AI
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text)' }}>
                    <strong>{new Date(result.booking.slot).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' })}</strong>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4, fontStyle: 'italic' }}>
                    Claude extracted this from the transcript: "{result.booking.reasoning}"
                  </div>
                </div>
              ) : result.booking.detected && !result.booking.slot ? (
                <div style={{ background: '#2a1a00', border: '1px solid #854d0e', borderRadius: 8, padding: 10, marginBottom: 10, fontSize: 12, color: '#fbbf24' }}>
                  🤖 Lead agreed to book, but no specific slot was mentioned. Set one below:
                </div>
              ) : null}

              {/* Manual booking fallback */}
              {!result.booking.booked && (
                <div>
                  <span className="label">Book Meeting Slot (manual)</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="datetime-local"
                      className="input"
                      value={meetingSlot}
                      onChange={e => setMeetingSlot(e.target.value)}
                      min={new Date().toISOString().slice(0, 16)}
                    />
                    <button
                      className="btn btn-primary"
                      onClick={handleBookMeeting}
                      disabled={!meetingSlot || createMeeting.isPending}
                    >
                      {createMeeting.isPending ? <span className="spinner" /> : 'Book'}
                    </button>
                  </div>
                  {createMeeting.isSuccess && (
                    <div style={{ marginTop: 8, fontSize: 12, color: 'var(--success)' }}>
                      ✓ Meeting booked! Check the Meetings tab.
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      <button className="btn btn-ghost" onClick={onClose} style={{ alignSelf: 'flex-start' }}>
        ← Back to Leads
      </button>
    </div>
  );
}
