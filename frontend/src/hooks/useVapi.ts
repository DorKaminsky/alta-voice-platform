import { useEffect, useRef, useState, useCallback } from 'react';
import Vapi from '@vapi-ai/web';
import { api } from '../lib/api';
import type { VoiceAgentConfig } from '../types';

// Vapi public key — safe to expose (like a Stripe publishable key).
const VAPI_PUBLIC_KEY = '002d1fd9-0bfa-4217-a81f-d662da49cb6e';

export type CallStatus = 'idle' | 'connecting' | 'active' | 'ended' | 'error';

export interface UseVapiReturn {
  status: CallStatus;
  transcript: string;
  errorMessage: string;
  isMuted: boolean;
  startCall: (leadName: string, config: VoiceAgentConfig) => Promise<void>;
  endCall: () => void;
  toggleMute: () => void;
}

// Decision: server creates the Vapi assistant with the private key, then the browser
// starts the call by assistant ID. This way Vapi validates provider credentials
// server-side using the account's built-in defaults (voice="vapi", model="openai").
// Inline browser configs fail on free tier because they require user-attached provider keys.
export function useVapi(): UseVapiReturn {
  const vapiRef = useRef<Vapi | null>(null);
  const [status, setStatus] = useState<CallStatus>('idle');
  const [transcript, setTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    vapiRef.current = new Vapi(VAPI_PUBLIC_KEY);
    const v = vapiRef.current;

    v.on('call-start', () => { setStatus('active'); setErrorMessage(''); });
    v.on('call-end',   () => setStatus('ended'));
    v.on('error', (e: any) => {
      console.error('Vapi error:', e);
      const msg = e?.error?.message ?? e?.message ?? JSON.stringify(e);
      setErrorMessage(msg);
      setStatus('error');
    });

    v.on('message', (msg: any) => {
      if (msg.type === 'transcript' && msg.transcriptType === 'final') {
        const speaker = msg.role === 'user' ? 'Lead' : 'Agent';
        setTranscript(prev => {
          const line = `\n${speaker}: ${msg.transcript}`;
          const next = prev + line;
          return next.length > 4000 ? next.slice(-4000) : next;
        });
      }
    });

    return () => { v.stop(); };
  }, []);

  const startCall = useCallback(async (leadName: string, config: VoiceAgentConfig) => {
    if (!vapiRef.current) return;
    setTranscript('');
    setErrorMessage('');
    setStatus('connecting');

    try {
      // Step 1: create the assistant server-side (uses Vapi's default provider keys)
      const { data } = await api.post<{ assistantId: string }>('/vapi/assistant', {
        name: config.name,
        firstMessage: config.firstMessage,
        systemPrompt: config.systemPrompt,
        qualificationQuestions: config.qualificationQuestions,
        bookingPrompt: config.bookingPrompt,
        leadName,
      });

      // Step 2: start the browser call using the assistant ID
      await vapiRef.current.start(data.assistantId);
    } catch (err: any) {
      console.error('Start call failed:', err);
      setErrorMessage(err.message ?? 'Failed to start call');
      setStatus('error');
    }
  }, []);

  const endCall = useCallback(() => {
    vapiRef.current?.stop();
    setStatus('ended');
  }, []);

  const toggleMute = useCallback(() => {
    if (!vapiRef.current) return;
    const muted = vapiRef.current.isMuted();
    vapiRef.current.setMuted(!muted);
    setIsMuted(!muted);
  }, []);

  return { status, transcript, errorMessage, isMuted, startCall, endCall, toggleMute };
}
