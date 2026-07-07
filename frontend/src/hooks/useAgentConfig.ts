import { useState, useCallback } from 'react';
import type { VoiceAgentConfig } from '../types';

const STORAGE_KEY = 'alta_agent_config';

// Decision: localStorage for persistence across page refreshes.
// In production: store in DB with versioning and rollback capability.
export function useAgentConfig() {
  const [config, setConfigState] = useState<VoiceAgentConfig | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  });

  const setConfig = useCallback((c: VoiceAgentConfig | null) => {
    setConfigState(c);
    if (c) localStorage.setItem(STORAGE_KEY, JSON.stringify(c));
    else localStorage.removeItem(STORAGE_KEY);
  }, []);

  return { config, setConfig };
}
