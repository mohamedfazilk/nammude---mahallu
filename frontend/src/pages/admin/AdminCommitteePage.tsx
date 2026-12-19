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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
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
  createAdminCommitteeMember,
  deleteAdminCommitteeMember,
  getAdminCommittee,
  updateAdminCommitteeMember,
  type AdminCommitteeItem,
} from '../../services/admin';

const committeeSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  nameMl: z.string().optional(),
  roleTitle: z.string().min(2, 'Role title is required'),
  roleTitleMl: z.string().optional(),
  termLabel: z.string().min(2, 'Term is required'),
  phonePublic: z.string().optional(),
  emailPublic: z.string().email('Enter a valid email').optional().or(z.literal('')),
  isPublic: z.boolean(),
  sortOrder: z.coerce.number().min(0),
});

type CommitteeFormValues = z.infer<typeof committeeSchema>;

export function AdminCommitteePage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCommitteeItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCommitteeItem | null>(null);

  const query = useQuery({
    queryKey: ['admin', 'committee'],
    queryFn: getAdminCommittee,
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommitteeFormValues>({
    resolver: zodResolver(committeeSchema),
    defaultValues: {
      name: '',
      nameMl: '',
      roleTitle: '',
      roleTitleMl: '',
      termLabel: '2025 – 2028',
      phonePublic: '',
      emailPublic: '',
      isPublic: true,
      sortOrder: 10,
    },
  });

  const invalidateAll = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin', 'committee'] });
    await queryClient.invalidateQueries({ queryKey: ['public', 'committee'] });
    await queryClient.invalidateQueries({ queryKey: ['public', 'mahallu'] });
  };

  const saveMutation = useMutation({
    mutationFn: (values: CommitteeFormValues) => {
      const payload = {
        name: values.name,
        nameMl: values.nameMl || undefined,
        roleTitle: values.roleTitle,
        roleTitleMl: values.roleTitleMl || undefined,
        termLabel: values.termLabel,
        phonePublic: values.phonePublic || undefined,
        emailPublic: values.emailPublic || undefined,
        isPublic: values.isPublic,
        sortOrder: values.sortOrder,
      };
      return editing
        ? updateAdminCommitteeMember(editing.id, payload)
        : createAdminCommitteeMember(payload);
    },
    onSuccess: async () => {
      setDialogOpen(false);
      setEditing(null);
      await invalidateAll();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAdminCommitteeMember(id),
    onSuccess: async () => {
      setDeleteTarget(null);
      await invalidateAll();
    },
  });

  const openCreate = () => {
    setEditing(null);
    reset({
      name: '',
      nameMl: '',
      roleTitle: '',
      roleTitleMl: '',
      termLabel: '2025 – 2028',
      phonePublic: '',
      emailPublic: '',
      isPublic: true,
      sortOrder: (query.data?.length ?? 0) + 1,
    });
    setDialogOpen(true);
  };

  const openEdit = (item: AdminCommitteeItem) => {
    setEditing(item);
    reset({
      name: item.name,
      nameMl: item.nameMl ?? '',
      roleTitle: item.roleTitle,
      roleTitleMl: item.roleTitleMl ?? '',
      termLabel: item.termLabel,
      phonePublic: item.phonePublic ?? '',
      emailPublic: item.emailPublic ?? '',
      isPublic: item.isPublic,
      sortOrder: item.sortOrder,
    });
    setDialogOpen(true);
  };

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="GOVERNANCE"
        title="Committee"
        subtitle="Manage Mahallu executive committee appointments, term spans, and public directory visibility."
        action={
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={openCreate}>
            Add Committee Member
          </Button>
        }
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={220} />
      ) : query.isError ? (
        <Alert severity="error" variant="outlined">
          Unable to load committee records.
        </Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Order</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Role Title</TableCell>
                <TableCell>Term</TableCell>
                <TableCell>Public Contact</TableCell>
                <TableCell>Visibility</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(query.data ?? []).map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.sortOrder}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {item.name}
                    </Typography>
                    {item.nameMl ? (
                      <Typography variant="caption" color="text.secondary">
                        {item.nameMl}
                      </Typography>
                    ) : null}
                  </TableCell>
                  <TableCell>{item.roleTitle}</TableCell>
                  <TableCell>{item.termLabel}</TableCell>
                  <TableCell>
                    <Typography variant="caption" display="block">
                      {item.phonePublic ?? '—'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.emailPublic ?? ''}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={item.isPublic ? 'Public' : 'Hidden'}
                      color={item.isPublic ? 'success' : 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit">
                      <IconButton size="small" onClick={() => openEdit(item)}>
                        <Pencil size={16} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Remove">
                      <IconButton size="small" color="error" onClick={() => setDeleteTarget(item)}>
                        <Trash2 size={16} />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Edit Committee Member' : 'Add Committee Member'}</DialogTitle>
        <DialogContent dividers>
          <Stack
            id="committee-form"
            component="form"
            spacing={2}
            sx={{ pt: 1 }}
            onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
          >
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Name (English)"
                  {...register('name')}
                  error={Boolean(errors.name)}
                  helperText={errors.name?.message}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Name (Malayalam · optional)" {...register('nameMl')} />
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Role Title (English)"
                  {...register('roleTitle')}
                  error={Boolean(errors.roleTitle)}
                  helperText={errors.roleTitle?.message}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Role Title (Malayalam · optional)"
                  {...register('roleTitleMl')}
                />
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Term Label"
                  {...register('termLabel')}
                  error={Boolean(errors.termLabel)}
                  helperText={errors.termLabel?.message}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth type="number" label="Display Order" {...register('sortOrder')} />
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Public Phone (opt-in)" {...register('phonePublic')} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Public Email (opt-in)"
                  {...register('emailPublic')}
                  error={Boolean(errors.emailPublic)}
                  helperText={errors.emailPublic?.message}
                />
              </Grid>
            </Grid>
            <Controller
              name="isPublic"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={field.onChange} />}
                  label="Show on public Committee page"
                />
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            type="submit"
            form="committee-form"
            variant="contained"
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Remove Committee Member?</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            Remove <strong>{deleteTarget?.name}</strong> from the committee roster?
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
            {deleteMutation.isPending ? 'Removing…' : 'Remove'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
