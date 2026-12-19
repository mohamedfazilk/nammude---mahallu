import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { StatusChip } from '../../components/StatusChip';
import {
  getAdminRequests,
  updateAdminRequestStatus,
  type AdminRequestItem,
} from '../../services/admin';
import type { ServiceRequestStatus } from '../../types/api';

const REQUEST_STATUSES: ServiceRequestStatus[] = [
  'SUBMITTED',
  'IN_REVIEW',
  'APPROVED',
  'COMPLETED',
  'REJECTED',
];

export function AdminRequestsPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<AdminRequestItem | null>(null);
  const [nextStatus, setNextStatus] = useState<ServiceRequestStatus>('IN_REVIEW');
  const [resolutionNote, setResolutionNote] = useState('');

  const query = useQuery({
    queryKey: ['admin', 'requests'],
    queryFn: getAdminRequests,
  });

  const mutation = useMutation({
    mutationFn: (payload: { id: string; status: ServiceRequestStatus; resolutionNote?: string }) =>
      updateAdminRequestStatus(payload.id, {
        status: payload.status,
        resolutionNote: payload.resolutionNote,
      }),
    onSuccess: async () => {
      setEditing(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'requests'] });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    },
  });

  const openEditor = (item: AdminRequestItem) => {
    setEditing(item);
    setNextStatus(item.status);
    setResolutionNote(item.resolutionNote ?? '');
  };

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="MEMBER SUPPORT"
        title="Service Requests"
        subtitle="Review, approve, or resolve certificate and welfare requests submitted by households."
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={240} />
      ) : query.isError ? (
        <Alert severity="error" variant="outlined">
          Unable to load service requests.
        </Alert>
      ) : (
        <Stack spacing={2}>
          {(query.data ?? []).map((item) => (
            <Paper key={item.id} sx={{ p: 3 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={1.5}
                sx={{ mb: 1 }}
              >
                <div>
                  <Typography variant="caption" color="primary.main" fontWeight={700}>
                    {item.familyCode} · {item.houseName} ({item.wardName}) · {item.category}
                  </Typography>
                  <Typography variant="h3">{item.subject}</Typography>
                </div>
                <Stack direction="row" spacing={1} alignItems="center">
                  <StatusChip status={item.status} />
                  <Button size="small" variant="outlined" onClick={() => openEditor(item)}>
                    Update Status
                  </Button>
                </Stack>
              </Stack>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                {item.description}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                Requested by {item.requesterName} on {new Date(item.createdAt).toLocaleDateString()}
                {item.assignedTo ? ` · Handled by ${item.assignedTo}` : ''}
              </Typography>

              {item.resolutionNote ? (
                <Alert severity="info" variant="outlined" sx={{ mt: 1.5, py: 0.5 }}>
                  <strong>Office Note:</strong> {item.resolutionNote}
                </Alert>
              ) : null}
            </Paper>
          ))}
        </Stack>
      )}

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Update Service Request Status</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="subtitle2" fontWeight={600}>
              {editing?.subject}
            </Typography>
            <TextField
              select
              fullWidth
              label="Status"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value as ServiceRequestStatus)}
            >
              {REQUEST_STATUSES.map((status) => (
                <MenuItem key={status} value={status}>
                  {status.replace(/_/g, ' ')}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Resolution / Office Note"
              value={resolutionNote}
              onChange={(e) => setResolutionNote(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditing(null)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={mutation.isPending || !editing}
            onClick={() => {
              if (!editing) return;
              mutation.mutate({
                id: editing.id,
                status: nextStatus,
                resolutionNote,
              });
            }}
          >
            {mutation.isPending ? 'Saving…' : 'Save Status'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
