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
  createAdminAnnouncement,
  deleteAdminAnnouncement,
  getAdminAnnouncements,
  updateAdminAnnouncement,
  type AdminAnnouncementItem,
} from '../../services/admin';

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
  const [editing, setEditing] = useState<AdminAnnouncementItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminAnnouncementItem | null>(null);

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

  const editForm = useForm<AnnouncementFormValues>({
    resolver: zodResolver(announcementSchema),
  });

  const invalidateAll = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin', 'announcements'] });
    await queryClient.invalidateQueries({ queryKey: ['public', 'announcements'] });
  };

  const createMutation = useMutation({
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
      await invalidateAll();
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload: { id: string; values: AnnouncementFormValues }) =>
      updateAdminAnnouncement(payload.id, {
        title: payload.values.title,
        titleMl: payload.values.titleMl || undefined,
        category: payload.values.category,
        summary: payload.values.summary,
        body: payload.values.body,
        isPublic: payload.values.isPublic,
        isPinned: payload.values.isPinned,
      }),
    onSuccess: async () => {
      setEditing(null);
      await invalidateAll();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAdminAnnouncement(id),
    onSuccess: async () => {
      setDeleteTarget(null);
      await invalidateAll();
    },
  });

  const openEdit = (item: AdminAnnouncementItem) => {
    setEditing(item);
    editForm.reset({
      title: item.title,
      titleMl: item.titleMl ?? '',
      category: item.category,
      summary: item.summary,
      body: item.body,
      isPublic: item.isPublic,
      isPinned: item.isPinned,
    });
  };

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="COMMUNICATIONS"
        title="Announcements"
        subtitle="Publish, edit, pin, or remove public circulars and internal member-only notices."
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h3" gutterBottom>
              Publish Announcement
            </Typography>
            {createMutation.isSuccess ? (
              <Alert severity="success" sx={{ mb: 2 }}>
                Announcement published to PostgreSQL.
              </Alert>
            ) : null}
            {createMutation.isError ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                Failed to publish announcement.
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
                disabled={createMutation.isPending}
                startIcon={<Plus size={16} />}
              >
                {createMutation.isPending ? 'Publishing…' : 'Publish Notice'}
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
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      sx={{ mb: 0.75 }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                        <Chip size="small" label={item.category} variant="outlined" />
                        <Chip
                          size="small"
                          label={item.isPublic ? 'Public' : 'Members Only'}
                          color={item.isPublic ? 'success' : 'default'}
                          variant="outlined"
                        />
                        {item.isPinned ? (
                          <Chip size="small" label="Pinned" color="warning" variant="outlined" />
                        ) : null}
                        <Typography variant="caption" color="text.secondary">
                          {new Date(item.publishedAt).toLocaleDateString()}
                        </Typography>
                      </Stack>
                      <Stack direction="row">
                        <Tooltip title="Edit announcement">
                          <IconButton size="small" onClick={() => openEdit(item)}>
                            <Pencil size={15} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete announcement">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => setDeleteTarget(item)}
                          >
                            <Trash2 size={15} />
                          </IconButton>
                        </Tooltip>
                      </Stack>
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

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Announcement</DialogTitle>
        <DialogContent dividers>
          <Stack
            id="edit-announcement-form"
            component="form"
            spacing={2}
            sx={{ pt: 1 }}
            onSubmit={editForm.handleSubmit(
              (values) => editing && updateMutation.mutate({ id: editing.id, values }),
            )}
          >
            <TextField fullWidth label="Title (English)" {...editForm.register('title')} />
            <TextField fullWidth label="Title (Malayalam)" {...editForm.register('titleMl')} />
            <TextField fullWidth label="Category" {...editForm.register('category')} />
            <TextField fullWidth label="Summary" {...editForm.register('summary')} />
            <TextField fullWidth multiline rows={4} label="Body" {...editForm.register('body')} />
            <Stack direction="row" spacing={2}>
              <Controller
                name="isPublic"
                control={editForm.control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox checked={field.value} onChange={field.onChange} />}
                    label="Publicly visible"
                  />
                )}
              />
              <Controller
                name="isPinned"
                control={editForm.control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox checked={field.value} onChange={field.onChange} />}
                    label="Pin notice"
                  />
                )}
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditing(null)}>Cancel</Button>
          <Button
            type="submit"
            form="edit-announcement-form"
            variant="contained"
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete Announcement?</DialogTitle>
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
