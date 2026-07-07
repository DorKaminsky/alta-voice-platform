import { useLeads } from '../hooks/useLeads';
import { useMeetings } from '../hooks/useMeetings';
import { useAgentConfig } from '../hooks/useAgentConfig';
import { useNavigate } from 'react-router-dom';

export function DashboardPage() {
  const { data: leads } = useLeads();
  const { data: meetings } = useMeetings();
  const { config } = useAgentConfig();
  const navigate = useNavigate();

  const qualified = leads?.filter(l => l.status === 'qualified' || l.status === 'booked').length ?? 0;
  const called = leads?.filter(l => l.status !== 'new').length ?? 0;
  const convRate = called > 0 ? Math.round((qualified / called) * 100) : 0;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">
          {config ? `Active agent: ${config.name}` : 'No agent configured — start in Agent Builder'}
        </p>
      </div>

      {/* Stats */}
      <div className="three-col" style={{ marginBottom: 28 }}>
        <div className="card stat-card">
          <div className="stat-label">Total Leads</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>{leads?.length ?? 0}</div>
          <div className="stat-delta" style={{ color: 'var(--text-dim)' }}>demo pipeline</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Qualified Leads</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{qualified}</div>
          <div className="stat-delta" style={{ color: called > 0 ? 'var(--success)' : 'var(--text-dim)' }}>
            {called > 0 ? `${convRate}% conv. rate` : 'No calls yet'}
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Meetings Booked</div>
          <div className="stat-value" style={{ color: 'var(--primary-h)' }}>{meetings?.length ?? 0}</div>
          <div className="stat-delta" style={{ color: 'var(--text-dim)' }}>via voice agent</div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="two-col">
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: 12 }}>Quick Start</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Step
              n={1}
              done={!!config}
              label="Build your agent"
              hint="Describe it in plain English → Claude generates the config"
              action={() => navigate('/builder')}
              actionLabel="Go to Builder →"
            />
            <Step
              n={2}
              done={called > 0}
              label="Call a lead"
              hint="Pick any lead and start a browser voice call"
              action={() => navigate('/leads')}
              actionLabel="Go to Leads →"
            />
            <Step
              n={3}
              done={(meetings?.length ?? 0) > 0}
              label="Book a meeting"
              hint="Qualified leads can book a meeting slot during the call"
              action={() => navigate('/meetings')}
              actionLabel="See Meetings →"
            />
          </div>
        </div>

        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: 12 }}>How it works</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.8 }}>
            <p style={{ marginBottom: 8 }}>
              <strong style={{ color: 'var(--text)' }}>1. Agent Builder</strong> — Chat with Claude to describe your ICP and qualification criteria. Claude generates a structured <code style={{ fontSize: 11, background: 'var(--bg)', padding: '1px 5px', borderRadius: 4 }}>VoiceAgentConfig</code>.
            </p>
            <p style={{ marginBottom: 8 }}>
              <strong style={{ color: 'var(--text)' }}>2. Voice Call</strong> — The config is loaded into Vapi's browser SDK. You speak as the "lead"; the agent qualifies you in real time using your criteria.
            </p>
            <p>
              <strong style={{ color: 'var(--text)' }}>3. Qualify & Book</strong> — The transcript is scored against ICP criteria and qualification keywords. Qualified leads can book a meeting slot, which is saved to the DB.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Step({ n, done, label, hint, action, actionLabel }: {
  n: number; done: boolean; label: string; hint: string; action: () => void; actionLabel: string;
}) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '10px 12px', background: done ? '#0d2b1a' : 'var(--bg)', borderRadius: 8, border: `1px solid ${done ? '#064e3b' : 'var(--border)'}` }}>
      <div style={{ width: 24, height: 24, borderRadius: '50%', background: done ? 'var(--success)' : 'var(--border)', color: done ? '#fff' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
        {done ? '✓' : n}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 500, fontSize: 13 }}>{label}</div>
        <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>{hint}</div>
      </div>
      {!done && (
        <button className="btn btn-ghost btn-sm" onClick={action}>{actionLabel}</button>
      )}
    </div>
  );
}
