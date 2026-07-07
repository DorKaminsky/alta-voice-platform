import { useMeetings } from '../../hooks/useMeetings';

export function MeetingsTable() {
  const { data: meetings, isLoading } = useMeetings();

  if (isLoading) return <div className="empty-state"><span className="spinner" /></div>;
  if (!meetings?.length) return (
    <div className="empty-state">
      <div className="empty-icon">📅</div>
      <div>No meetings booked yet.</div>
      <div style={{ fontSize: 12, marginTop: 6, color: 'var(--text-dim)' }}>
        Meetings appear here after a qualified lead books a slot during a call.
      </div>
    </div>
  );

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Lead</th>
            <th>Company</th>
            <th>Scheduled</th>
            <th>Agent</th>
            <th>Booked</th>
          </tr>
        </thead>
        <tbody>
          {meetings.map(m => (
            <tr key={m.id}>
              <td style={{ fontWeight: 500 }}>{m.lead_name}</td>
              <td style={{ color: 'var(--text-muted)' }}>{m.lead_company}</td>
              <td>
                <span style={{ color: 'var(--accent)', fontWeight: 500 }}>
                  {new Date(m.slot).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </td>
              <td style={{ color: 'var(--text-muted)' }}>{m.agent_name}</td>
              <td style={{ color: 'var(--text-dim)', fontSize: 12 }}>
                {new Date(m.created_at).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
