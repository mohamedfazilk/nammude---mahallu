import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { PageHeader } from '../../components/PageHeader';
import {
  createAdminEvent,
  deleteAdminEvent,
  getAdminEvents,
  updateAdminEvent,
  type AdminEventItem,
} from '../../services/admin';

const eventSchema = z.object({
  title: z.string().min(4, 'Event title is required'),
  titleMl: z.string().optional(),
  venue: z.string().min(3, 'Venue is required'),
  description: z.string().min(10, 'Description is required'),
  startsAt: z.string().min(10, 'Start date/time is required'),
  endsAt: z.string().min(10, 'End date/time is required'),
  isPublic: z.boolean(),
});

type EventFormValues = z.infer<typeof eventSchema>;

function toLocalDateTimeInput(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function AdminEventsPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<AdminEventItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminEventItem | null>(null);

  const query = useQuery({
    queryKey: ['admin', 'events'],
    queryFn: getAdminEvents,
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: '',
      titleMl: '',
      venue: '',
      description: '',
      startsAt: '2026-12-30T10:00',
      endsAt: '2026-12-30T12:30',
      isPublic: true,
    },
  });

  const editForm = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
  });

  const invalidateAll = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
    await queryClient.invalidateQueries({ queryKey: ['public', 'events'] });
  };

  const createMutation = useMutation({
    mutationFn: (values: EventFormValues) =>
      createAdminEvent({
        title: values.title,
        titleMl: values.titleMl || undefined,
        venue: values.venue,
        description: values.description,
        startsAt: new Date(values.startsAt).toISOString(),
        endsAt: new Date(values.endsAt).toISOString(),
        isPublic: values.isPublic,
      }),
    onSuccess: async () => {
      reset();
      await invalidateAll();
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload: { id: string; values: EventFormValues }) =>
      updateAdminEvent(payload.id, {
        title: payload.values.title,
        titleMl: payload.values.titleMl || undefined,
        venue: payload.values.venue,
        description: payload.values.description,
        startsAt: new Date(payload.values.startsAt).toISOString(),
        endsAt: new Date(payload.values.endsAt).toISOString(),
        isPublic: payload.values.isPublic,
      }),
    onSuccess: async () => {
      setEditing(null);
      await invalidateAll();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAdminEvent(id),
    onSuccess: async () => {
      setDeleteTarget(null);
      await invalidateAll();
    },
  });

  const openEdit = (ev: AdminEventItem) => {
    setEditing(ev);
    editForm.reset({
      title: ev.title,
      titleMl: ev.titleMl ?? '',
      venue: ev.venue,
      description: ev.description,
      startsAt: toLocalDateTimeInput(ev.startsAt),
      endsAt: toLocalDateTimeInput(ev.endsAt),
      isPublic: ev.isPublic,
    });
  };

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="COMMUNITY CALENDAR"
        title="Events"
        subtitle="Create, update, or remove Mahallu programmes, general body meetings, and community camps."
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h3" gutterBottom>
              Schedule Event
            </Typography>
            {createMutation.isSuccess ? (
              <Alert severity="success" sx={{ mb: 2 }}>
                Event created in PostgreSQL.
              </Alert>
            ) : null}
            {createMutation.isError ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                Failed to create event.
              </Alert>
            ) : null}

            <Stack
              component="form"
              spacing={2}
              onSubmit={handleSubmit((values) => createMutation.mutate(values))}
            >
              <TextField
                fullWidth
                label="Title (English)"
                {...register('title')}
                error={Boolean(errors.title)}
                helperText={errors.title?.message}
              />
              <TextField fullWidth label="Title (Malayalam · optional)" {...register('titleMl')} />
              <TextField
                fullWidth
                label="Venue"
                {...register('venue')}
                error={Boolean(errors.venue)}
                helperText={errors.venue?.message}
              />
              <TextField
                fullWidth
                type="datetime-local"
                label="Starts At"
                InputLabelProps={{ shrink: true }}
                {...register('startsAt')}
                error={Boolean(errors.startsAt)}
                helperText={errors.startsAt?.message}
              />
              <TextField
                fullWidth
                type="datetime-local"
                label="Ends At"
                InputLabelProps={{ shrink: true }}
                {...register('endsAt')}
                error={Boolean(errors.endsAt)}
                helperText={errors.endsAt?.message}
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                {...register('description')}
                error={Boolean(errors.description)}
                helperText={errors.description?.message}
              />
              <Controller
                name="isPublic"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox checked={field.value} onChange={field.onChange} />}
                    label="Show on public website"
                  />
                )}
              />
              <Button
                type="submit"
                variant="contained"
                disabled={createMutation.isPending}
                startIcon={<Plus size={16} />}
              >
                {createMutation.isPending ? 'Saving…' : 'Create Event'}
              </Button>
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h3" sx={{ mb: 2 }}>
              Scheduled Events
            </Typography>
            {query.isLoading ? (
              <Skeleton variant="rounded" height={200} />
            ) : query.isError ? (
              <Alert severity="error" variant="outlined">
                Unable to load events.
              </Alert>
            ) : (
              <Stack spacing={2}>
                {(query.data ?? []).map((ev) => (
                  <Paper key={ev.id} sx={{ p: 2, bgcolor: '#fafcfb' }}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      sx={{ mb: 0.75 }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip
                          size="small"
                          label={new Date(ev.startsAt).toLocaleDateString()}
                          variant="outlined"
                        />
                        <Chip
                          size="small"
                          label={ev.isPublic ? 'Public' : 'Internal'}
                          color={ev.isPublic ? 'success' : 'default'}
                          variant="outlined"
                        />
                      </Stack>
                      <Stack direction="row">
                        <Tooltip title="Edit event">
                          <IconButton size="small" onClick={() => openEdit(ev)}>
                            <Pencil size={15} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete event">
                          <IconButton size="small" color="error" onClick={() => setDeleteTarget(ev)}>
                            <Trash2 size={15} />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Stack>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {ev.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {ev.description}
                    </Typography>
                    <Typography variant="caption" color="primary.main" fontWeight={600}>
                      Venue: {ev.venue}
                    </Typography>
                  </Paper>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Event</DialogTitle>
        <DialogContent dividers>
          <Stack
            id="edit-event-form"
            component="form"
            spacing={2}
            sx={{ pt: 1 }}
            onSubmit={editForm.handleSubmit(
              (values) => editing && updateMutation.mutate({ id: editing.id, values }),
            )}
          >
            <TextField fullWidth label="Title (English)" {...editForm.register('title')} />
            <TextField fullWidth label="Title (Malayalam)" {...editForm.register('titleMl')} />
            <TextField fullWidth label="Venue" {...editForm.register('venue')} />
            <TextField
              fullWidth
              type="datetime-local"
              label="Starts At"
              InputLabelProps={{ shrink: true }}
              {...editForm.register('startsAt')}
            />
            <TextField
              fullWidth
              type="datetime-local"
              label="Ends At"
              InputLabelProps={{ shrink: true }}
              {...editForm.register('endsAt')}
            />
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Description"
              {...editForm.register('description')}
            />
            <Controller
              name="isPublic"
              control={editForm.control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={field.onChange} />}
                  label="Show on public website"
                />
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditing(null)}>Cancel</Button>
          <Button
            type="submit"
            form="edit-event-form"
            variant="contained"
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete Event?</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            Permanently delete <strong>{deleteTarget?.title}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            disabled={deleteMutation.isPending}
            onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
          >
            {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
