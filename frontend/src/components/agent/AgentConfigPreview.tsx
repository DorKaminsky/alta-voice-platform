import { useState } from 'react';
import type { VoiceAgentConfig } from '../../types';

interface Props {
  config: VoiceAgentConfig;
}

export function AgentConfigPreview({ config }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(JSON.stringify(config, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{config.name}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
            Threshold: <strong style={{ color: 'var(--accent)' }}>{config.qualificationThreshold}</strong>
            {' · '}
            {config.icpCriteria.length} ICP criteria
            {' · '}
            {config.qualificationQuestions.length} questions
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={copy}>
          {copied ? '✓ Copied' : 'Copy JSON'}
        </button>
      </div>

      <div style={{ marginBottom: 12 }}>
        <span className="label">First Message</span>
        <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          {config.firstMessage}
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <span className="label">ICP Criteria</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {config.icpCriteria.map((c, i) => (
            <span key={i} className="tag">{c.field}: {c.values.join(', ')}</span>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <span className="label">Qualification Questions ({config.qualificationThreshold}+ to qualify)</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {config.qualificationQuestions.map((q, i) => (
            <div key={i} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 6, padding: '7px 10px', fontSize: 12 }}>
              <div style={{ color: 'var(--text)' }}>{q.question}</div>
              <div style={{ color: 'var(--text-dim)', marginTop: 3 }}>
                Keywords: {q.qualifyingKeywords.join(', ')} · weight {Math.round(q.weight * 100)}%
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <span className="label">Full Config JSON</span>
        <div className="config-preview">{JSON.stringify(config, null, 2)}</div>
      </div>
    </div>
  );
}
