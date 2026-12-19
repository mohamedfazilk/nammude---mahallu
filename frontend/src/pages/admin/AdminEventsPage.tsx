import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Button,
  Checkbox,
  Chip,
  FormControlLabel,
  Grid,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { PageHeader } from '../../components/PageHeader';
import { createAdminEvent, getAdminEvents } from '../../services/admin';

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

export function AdminEventsPage() {
  const queryClient = useQueryClient();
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

  const mutation = useMutation({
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
      await queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
      await queryClient.invalidateQueries({ queryKey: ['public', 'events'] });
    },
  });

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="COMMUNITY CALENDAR"
        title="Events"
        subtitle="Create and manage Mahallu programmes, general body meetings, and community camps."
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h3" gutterBottom>
              Schedule Event
            </Typography>
            {mutation.isSuccess ? (
              <Alert severity="success" sx={{ mb: 2 }}>
                Event created in PostgreSQL.
              </Alert>
            ) : null}
            {mutation.isError ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                Failed to create event.
              </Alert>
            ) : null}

            <Stack
              component="form"
              spacing={2}
              onSubmit={handleSubmit((values) => mutation.mutate(values))}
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
                disabled={mutation.isPending}
                startIcon={<Plus size={16} />}
              >
                {mutation.isPending ? 'Saving…' : 'Create Event'}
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
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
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
    </Stack>
  );
}
