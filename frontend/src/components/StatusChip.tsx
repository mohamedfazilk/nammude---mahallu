import { Chip } from '@mui/material';

const STATUS_STYLES: Record<
  string,
  { label: string; color: 'default' | 'success' | 'warning' | 'error' | 'info' }
> = {
  PAID: { label: 'Paid', color: 'success' },
  COMPLETED: { label: 'Completed', color: 'success' },
  ACTIVE: { label: 'Active', color: 'success' },
  APPROVED: { label: 'Approved', color: 'success' },
  PARTIAL: { label: 'Partial', color: 'warning' },
  PENDING: { label: 'Pending', color: 'warning' },
  IN_REVIEW: { label: 'In Review', color: 'info' },
  SUBMITTED: { label: 'Submitted', color: 'info' },
  EXEMPT: { label: 'Exempt', color: 'default' },
  INACTIVE: { label: 'Inactive', color: 'default' },
  REJECTED: { label: 'Rejected', color: 'error' },
  REVERSED: { label: 'Reversed', color: 'error' },
};

export function StatusChip({ status }: { status: string }) {
  const mapped = STATUS_STYLES[status] ?? { label: status, color: 'default' as const };
  return <Chip size="small" label={mapped.label} color={mapped.color} variant="outlined" />;
}
