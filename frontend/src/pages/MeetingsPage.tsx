import { MeetingsTable } from '../components/meetings/MeetingsTable';
import { useMeetings } from '../hooks/useMeetings';

export function MeetingsPage() {
  const { data: meetings } = useMeetings();

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Booked Meetings</h1>
          <p className="page-subtitle">Meetings booked after a lead was qualified by the voice agent.</p>
        </div>
        {(meetings?.length ?? 0) > 0 && (
          <div style={{ background: '#064e3b', borderRadius: 8, padding: '8px 14px', fontSize: 13, color: '#6ee7b7', fontWeight: 600 }}>
            {meetings!.length} meeting{meetings!.length !== 1 ? 's' : ''} booked
          </div>
        )}
      </div>

      <div className="card">
        <MeetingsTable />
      </div>
    </div>
  );
}
