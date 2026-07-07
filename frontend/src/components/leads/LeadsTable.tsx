import { useLeads, useUpdateLead } from '../../hooks/useLeads';
import { StatusBadge } from '../ui/StatusBadge';
import type { Lead } from '../../types';

interface Props {
  onCallLead?: (lead: Lead) => void;
  activeLeadId?: string;
}

export function LeadsTable({ onCallLead, activeLeadId }: Props) {
  const { data: leads, isLoading } = useLeads();
  const updateLead = useUpdateLead();

  if (isLoading) return <div className="empty-state"><span className="spinner" /></div>;
  if (!leads?.length) return <div className="empty-state"><div className="empty-icon">👥</div>No leads yet.</div>;

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Company</th>
            <th>Title</th>
            <th>Industry</th>
            <th>Size</th>
            <th>Score</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {leads.map(lead => (
            <tr key={lead.id} style={lead.id === activeLeadId ? { background: '#0d1f38' } : undefined}>
              <td style={{ fontWeight: 500 }}>{lead.name}</td>
              <td style={{ color: 'var(--text-muted)' }}>{lead.company}</td>
              <td style={{ color: 'var(--text-muted)' }}>{lead.title}</td>
              <td><span className="tag">{lead.industry}</span></td>
              <td style={{ color: 'var(--text-dim)', fontSize: 12 }}>{lead.company_size}</td>
              <td>
                {lead.qualification_score != null
                  ? <ScoreBar score={lead.qualification_score} />
                  : <span style={{ color: 'var(--text-dim)' }}>—</span>}
              </td>
              <td><StatusBadge status={lead.status} /></td>
              <td>
                <div style={{ display: 'flex', gap: 6 }}>
                  {onCallLead && (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => onCallLead(lead)}
                      disabled={lead.id === activeLeadId}
                    >
                      📞 Call
                    </button>
                  )}
                  {lead.status !== 'new' && (
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => updateLead.mutate({ id: lead.id, updates: { status: 'new', qualification_score: null } })}
                    >
                      Reset
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ScoreBar({ score }: { score: number }) {
  const color = score >= 70 ? 'var(--success)' : score >= 45 ? 'var(--warning)' : 'var(--danger)';
  return (
    <div style={{ minWidth: 80 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>
        <span>{score}</span>
      </div>
      <div className="score-bar-track">
        <div className="score-bar-fill" style={{ width: `${score}%`, background: color }} />
      </div>
    </div>
  );
}
