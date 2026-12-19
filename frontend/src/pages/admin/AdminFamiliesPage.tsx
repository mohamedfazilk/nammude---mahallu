import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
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
import { AxiosError } from 'axios';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { PageHeader } from '../../components/PageHeader';
import { StatusChip } from '../../components/StatusChip';
import {
  createAdminFamily,
  deleteAdminFamily,
  getAdminFamilies,
  updateAdminFamily,
  type AdminFamilyItem,
} from '../../services/admin';

const familySchema = z.object({
  familyCode: z.string().min(2, 'Family code is required'),
  houseName: z.string().min(2, 'House name is required'),
  houseNameMl: z.string().optional(),
  wardName: z.string().min(2, 'Ward is required'),
  addressLine: z.string().min(4, 'Address is required'),
  rationCategory: z.string().optional(),
  monthlyVari: z.coerce.number().min(0, 'Monthly vari must be 0 or more'),
  status: z.enum(['ACTIVE', 'INACTIVE']),
});

type FamilyFormValues = z.infer<typeof familySchema>;

export function AdminFamiliesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminFamilyItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminFamilyItem | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['admin', 'families'],
    queryFn: getAdminFamilies,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FamilyFormValues>({
    resolver: zodResolver(familySchema),
    defaultValues: {
      familyCode: '',
      houseName: '',
      houseNameMl: '',
      wardName: '',
      addressLine: '',
      rationCategory: 'APL',
      monthlyVari: 250,
      status: 'ACTIVE',
    },
  });

  const invalidateAll = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin', 'families'] });
    await queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    await queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
  };

  const saveMutation = useMutation({
    mutationFn: (values: FamilyFormValues) => {
      const payload = {
        familyCode: values.familyCode,
        houseName: values.houseName,
        houseNameMl: values.houseNameMl || undefined,
        wardName: values.wardName,
        addressLine: values.addressLine,
        rationCategory: values.rationCategory || undefined,
        monthlyVari: values.monthlyVari,
        status: values.status,
      };
      return editing ? updateAdminFamily(editing.id, payload) : createAdminFamily(payload);
    },
    onSuccess: async () => {
      setDialogOpen(false);
      setEditing(null);
      setErrorMessage(null);
      await invalidateAll();
    },
    onError: (err) => {
      if (err instanceof AxiosError) {
        const msg = (err.response?.data as { error?: { message?: string } })?.error?.message;
        setErrorMessage(typeof msg === 'string' ? msg : 'Unable to save family.');
        return;
      }
      setErrorMessage('Unable to save family.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAdminFamily(id),
    onSuccess: async () => {
      setDeleteTarget(null);
      await invalidateAll();
    },
  });

  const openCreate = () => {
    setEditing(null);
    setErrorMessage(null);
    reset({
      familyCode: '',
      houseName: '',
      houseNameMl: '',
      wardName: '',
      addressLine: '',
      rationCategory: 'APL',
      monthlyVari: 250,
      status: 'ACTIVE',
    });
    setDialogOpen(true);
  };

  const openEdit = (fam: AdminFamilyItem) => {
    setEditing(fam);
    setErrorMessage(null);
    reset({
      familyCode: fam.familyCode,
      houseName: fam.houseName,
      houseNameMl: fam.houseNameMl ?? '',
      wardName: fam.wardName,
      addressLine: fam.addressLine,
      rationCategory: fam.rationCategory ?? '',
      monthlyVari: fam.monthlyVari,
      status: fam.status,
    });
    setDialogOpen(true);
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return query.data ?? [];
    return (query.data ?? []).filter(
      (f) =>
        f.familyCode.toLowerCase().includes(term) ||
        f.houseName.toLowerCase().includes(term) ||
        f.wardName.toLowerCase().includes(term) ||
        f.headName.toLowerCase().includes(term),
    );
  }, [query.data, search]);

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="HOUSEHOLD REGISTRY"
        title="Families"
        subtitle="Create, edit, and manage Mahallu households, ward assignments, and monthly Vari rates."
        action={
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={openCreate}>
            Add Family
          </Button>
        }
      />

      <TextField
        size="small"
        label="Search by family code, house name, ward, or head"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ maxWidth: 420, bgcolor: '#ffffff' }}
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={240} />
      ) : query.isError ? (
        <Alert severity="error" variant="outlined">
          Unable to load families.
        </Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Family Code</TableCell>
                <TableCell>House Name</TableCell>
                <TableCell>Family Head</TableCell>
                <TableCell>Ward</TableCell>
                <TableCell align="right">Members</TableCell>
                <TableCell align="right">Monthly Vari</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((fam) => (
                <TableRow key={fam.id}>
                  <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>
                    {fam.familyCode}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {fam.houseName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {fam.addressLine}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{fam.headName}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {fam.headPhone ?? '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>{fam.wardName}</TableCell>
                  <TableCell align="right">{fam.memberCount}</TableCell>
                  <TableCell align="right">₹{fam.monthlyVari.toLocaleString('en-IN')}</TableCell>
                  <TableCell>
                    <StatusChip status={fam.status} />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit family">
                      <IconButton size="small" onClick={() => openEdit(fam)}>
                        <Pencil size={16} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Archive family">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setDeleteTarget(fam)}
                      >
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
        <DialogTitle>{editing ? `Edit Family (${editing.familyCode})` : 'Add New Family'}</DialogTitle>
        <DialogContent dividers>
          {errorMessage ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage}
            </Alert>
          ) : null}
          <Stack
            id="family-form"
            component="form"
            spacing={2}
            sx={{ pt: 1 }}
            onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
          >
            <Grid container spacing={2}>
              <Grid item xs={12} sm={5}>
                <TextField
                  fullWidth
                  label="Family Code"
                  placeholder="PM-104"
                  {...register('familyCode')}
                  error={Boolean(errors.familyCode)}
                  helperText={errors.familyCode?.message}
                />
              </Grid>
              <Grid item xs={12} sm={7}>
                <TextField
                  fullWidth
                  label="House Name"
                  {...register('houseName')}
                  error={Boolean(errors.houseName)}
                  helperText={errors.houseName?.message}
                />
              </Grid>
            </Grid>
            <TextField
              fullWidth
              label="House Name (Malayalam · optional)"
              {...register('houseNameMl')}
            />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Ward Name"
                  placeholder="Ward 1 · Market Junction"
                  {...register('wardName')}
                  error={Boolean(errors.wardName)}
                  helperText={errors.wardName?.message}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Ration Category"
                  placeholder="APL / BPL"
                  {...register('rationCategory')}
                />
              </Grid>
            </Grid>
            <TextField
              fullWidth
              label="Address"
              {...register('addressLine')}
              error={Boolean(errors.addressLine)}
              helperText={errors.addressLine?.message}
            />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Monthly Vari (₹)"
                  {...register('monthlyVari')}
                  error={Boolean(errors.monthlyVari)}
                  helperText={errors.monthlyVari?.message}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField select fullWidth label="Status" defaultValue="ACTIVE" {...register('status')}>
                  <MenuItem value="ACTIVE">Active</MenuItem>
                  <MenuItem value="INACTIVE">Inactive</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            type="submit"
            form="family-form"
            variant="contained"
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending ? 'Saving…' : 'Save Family'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Archive Family?</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            Archive <strong>{deleteTarget?.houseName}</strong> ({deleteTarget?.familyCode}) and its
            household members? Financial receipts remain preserved in audit logs.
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
            {deleteMutation.isPending ? 'Archiving…' : 'Archive'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
