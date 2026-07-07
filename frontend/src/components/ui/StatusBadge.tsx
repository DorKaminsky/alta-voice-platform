import type { LeadStatus } from '../../types';

const MAP: Record<LeadStatus, string> = {
  new: 'badge badge-new',
  called: 'badge badge-called',
  qualified: 'badge badge-qualified',
  disqualified: 'badge badge-disqualified',
  booked: 'badge badge-booked',
};

const ICON: Record<LeadStatus, string> = {
  new: '○', called: '📞', qualified: '✓', disqualified: '✗', booked: '📅',
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return <span className={MAP[status]}>{ICON[status]} {status}</span>;
}
