import { useState } from 'react';
import { LeadsTable } from '../components/leads/LeadsTable';
import { VoiceCallPanel } from '../components/demo/VoiceCallPanel';
import { useAgentConfig } from '../hooks/useAgentConfig';
import type { Lead } from '../types';

export function LeadsPage() {
  const { config } = useAgentConfig();
  const [activeLead, setActiveLead] = useState<Lead | null>(null);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Leads</h1>
        <p className="page-subtitle">20 demo leads — click Call to start a voice qualification call.</p>
      </div>

      {!config && (
        <div style={{ background: '#1a1a00', border: '1px solid #854d0e', borderRadius: 10, padding: '12px 16px', marginBottom: 20, fontSize: 13, color: '#fbbf24' }}>
          ⚠️ No agent configured yet — go to <strong>Agent Builder</strong> first to generate your agent config.
        </div>
      )}

      <div className="two-col" style={{ alignItems: 'start' }}>
        <div className="card">
          <LeadsTable
            onCallLead={config ? setActiveLead : undefined}
            activeLeadId={activeLead?.id}
          />
        </div>

        <div>
          {activeLead && config ? (
            <div className="card card-glow">
              <VoiceCallPanel
                lead={activeLead}
                config={config}
                onClose={() => setActiveLead(null)}
              />
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📞</div>
              <div style={{ color: 'var(--text-muted)' }}>
                {config ? 'Click "Call" on any lead to start a voice qualification call' : 'Configure an agent first'}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
