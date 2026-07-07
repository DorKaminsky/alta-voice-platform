import { useState } from 'react';
import { ChatInterface } from '../components/agent/ChatInterface';
import { AgentConfigPreview } from '../components/agent/AgentConfigPreview';
import { useAgentConfig } from '../hooks/useAgentConfig';
import type { VoiceAgentConfig } from '../types';

// Decision: split-pane layout — chat on left, live config preview on right.
// This mirrors how Alta's own builder UX would work: describe → see result instantly.
export function AgentBuilderPage() {
  const { config, setConfig } = useAgentConfig();
  const [localConfig, setLocalConfig] = useState<VoiceAgentConfig | null>(config);

  const handleGenerated = (c: VoiceAgentConfig) => {
    setLocalConfig(c);
    setConfig(c);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Agent Builder</h1>
        <p className="page-subtitle">
          Describe your ideal voice AI agent in plain English. Claude will generate a structured configuration.
        </p>
      </div>

      <div className="two-col" style={{ height: 'calc(100vh - 160px)' }}>
        {/* Left: chat */}
        <div className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: 13 }}>
            💬 Chat with Agent Builder
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <ChatInterface onConfigGenerated={handleGenerated} />
          </div>
        </div>

        {/* Right: config preview */}
        <div className="card card-glow" style={{ overflow: 'auto' }}>
          <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 16 }}>
            ⚙️ Agent Configuration
          </div>
          {localConfig ? (
            <AgentConfigPreview config={localConfig} />
          ) : (
            <div className="empty-state" style={{ paddingTop: 80 }}>
              <div className="empty-icon">🤖</div>
              <div>No agent configured yet</div>
              <div className="hint" style={{ marginTop: 8 }}>
                Describe your agent in the chat to generate a configuration.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
