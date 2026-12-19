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
import { createAdminAnnouncement, getAdminAnnouncements } from '../../services/admin';

const announcementSchema = z.object({
  title: z.string().min(4, 'Title is required'),
  titleMl: z.string().optional(),
  category: z.string().min(2, 'Category is required'),
  summary: z.string().min(6, 'Summary is required'),
  body: z.string().min(10, 'Body is required'),
  isPublic: z.boolean(),
  isPinned: z.boolean(),
});

type AnnouncementFormValues = z.infer<typeof announcementSchema>;

export function AdminAnnouncementsPage() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['admin', 'announcements'],
    queryFn: getAdminAnnouncements,
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AnnouncementFormValues>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      title: '',
      titleMl: '',
      category: 'General',
      summary: '',
      body: '',
      isPublic: true,
      isPinned: false,
    },
  });

  const mutation = useMutation({
    mutationFn: (values: AnnouncementFormValues) =>
      createAdminAnnouncement({
        title: values.title,
        titleMl: values.titleMl || undefined,
        category: values.category,
        summary: values.summary,
        body: values.body,
        isPublic: values.isPublic,
        isPinned: values.isPinned,
      }),
    onSuccess: async () => {
      reset();
      await queryClient.invalidateQueries({ queryKey: ['admin', 'announcements'] });
      await queryClient.invalidateQueries({ queryKey: ['public', 'announcements'] });
    },
  });

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="COMMUNICATIONS"
        title="Announcements"
        subtitle="Publish public community circulars or internal member-only notices."
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h3" gutterBottom>
              Publish Announcement
            </Typography>
            {mutation.isSuccess ? (
              <Alert severity="success" sx={{ mb: 2 }}>
                Announcement published to PostgreSQL.
              </Alert>
            ) : null}
            {mutation.isError ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                Failed to publish announcement.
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
              <TextField
                fullWidth
                label="Title (Malayalam · optional)"
                {...register('titleMl')}
              />
              <TextField
                fullWidth
                label="Category"
                {...register('category')}
                error={Boolean(errors.category)}
                helperText={errors.category?.message}
              />
              <TextField
                fullWidth
                label="Short Summary"
                {...register('summary')}
                error={Boolean(errors.summary)}
                helperText={errors.summary?.message}
              />
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Full Notice"
                {...register('body')}
                error={Boolean(errors.body)}
                helperText={errors.body?.message}
              />
              <Stack direction="row" spacing={2}>
                <Controller
                  name="isPublic"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={<Checkbox checked={field.value} onChange={field.onChange} />}
                      label="Publicly visible"
                    />
                  )}
                />
                <Controller
                  name="isPinned"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={<Checkbox checked={field.value} onChange={field.onChange} />}
                      label="Pin notice"
                    />
                  )}
                />
              </Stack>
              <Button
                type="submit"
                variant="contained"
                disabled={mutation.isPending}
                startIcon={<Plus size={16} />}
              >
                {mutation.isPending ? 'Publishing…' : 'Publish Notice'}
              </Button>
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h3" sx={{ mb: 2 }}>
              Published Notices
            </Typography>
            {query.isLoading ? (
              <Skeleton variant="rounded" height={200} />
            ) : query.isError ? (
              <Alert severity="error" variant="outlined">
                Unable to load announcements.
              </Alert>
            ) : (
              <Stack spacing={2}>
                {(query.data ?? []).map((item) => (
                  <Paper key={item.id} sx={{ p: 2, bgcolor: '#fafcfb' }}>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
                      <Chip size="small" label={item.category} variant="outlined" />
                      <Chip
                        size="small"
                        label={item.isPublic ? 'Public' : 'Members Only'}
                        color={item.isPublic ? 'success' : 'default'}
                        variant="outlined"
                      />
                      <Typography variant="caption" color="text.secondary">
                        {new Date(item.publishedAt).toLocaleDateString()}
                      </Typography>
                    </Stack>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {item.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item.summary}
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
