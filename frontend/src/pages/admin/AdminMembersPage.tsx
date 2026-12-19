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
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { PageHeader } from '../../components/PageHeader';
import {
  createAdminMember,
  deleteAdminMember,
  getAdminFamilies,
  getAdminMembers,
  updateAdminMember,
  type AdminMemberItem,
} from '../../services/admin';

const memberSchema = z.object({
  familyId: z.string().min(1, 'Select a family'),
  fullName: z.string().min(2, 'Full name is required'),
  fullNameMl: z.string().optional(),
  relationToHead: z.string().min(2, 'Relation is required'),
  gender: z.string().min(1, 'Gender is required'),
  age: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  occupation: z.string().optional(),
  bloodGroup: z.string().optional(),
  isHead: z.boolean(),
  portalPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .optional()
    .or(z.literal('')),
});

type MemberFormValues = z.infer<typeof memberSchema>;

export function AdminMembersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminMemberItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminMemberItem | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const membersQuery = useQuery({
    queryKey: ['admin', 'members'],
    queryFn: getAdminMembers,
  });

  const familiesQuery = useQuery({
    queryKey: ['admin', 'families'],
    queryFn: getAdminFamilies,
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      familyId: '',
      fullName: '',
      fullNameMl: '',
      relationToHead: 'Self',
      gender: 'Male',
      age: '',
      phone: '',
      email: '',
      occupation: '',
      bloodGroup: '',
      isHead: false,
      portalPassword: '',
    },
  });

  const invalidateAll = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin', 'members'] });
    await queryClient.invalidateQueries({ queryKey: ['admin', 'families'] });
    await queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
  };

  const saveMutation = useMutation({
    mutationFn: (values: MemberFormValues) => {
      const ageNum = values.age ? Number(values.age) : undefined;
      if (editing) {
        return updateAdminMember(editing.id, {
          familyId: values.familyId,
          fullName: values.fullName,
          fullNameMl: values.fullNameMl || undefined,
          relationToHead: values.relationToHead,
          gender: values.gender,
          age: Number.isFinite(ageNum) ? ageNum : undefined,
          phone: values.phone || undefined,
          email: values.email || undefined,
          occupation: values.occupation || undefined,
          bloodGroup: values.bloodGroup || undefined,
          isHead: values.isHead,
        });
      }
      return createAdminMember({
        familyId: values.familyId,
        fullName: values.fullName,
        fullNameMl: values.fullNameMl || undefined,
        relationToHead: values.relationToHead,
        gender: values.gender,
        age: Number.isFinite(ageNum) ? ageNum : undefined,
        phone: values.phone || undefined,
        email: values.email || undefined,
        occupation: values.occupation || undefined,
        bloodGroup: values.bloodGroup || undefined,
        isHead: values.isHead,
        portalPassword: values.portalPassword || undefined,
      });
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
        setErrorMessage(typeof msg === 'string' ? msg : 'Unable to save member.');
        return;
      }
      setErrorMessage('Unable to save member.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAdminMember(id),
    onSuccess: async () => {
      setDeleteTarget(null);
      await invalidateAll();
    },
  });

  const openCreate = () => {
    setEditing(null);
    setErrorMessage(null);
    reset({
      familyId: familiesQuery.data?.[0]?.id ?? '',
      fullName: '',
      fullNameMl: '',
      relationToHead: 'Member',
      gender: 'Male',
      age: '',
      phone: '',
      email: '',
      occupation: '',
      bloodGroup: '',
      isHead: false,
      portalPassword: '',
    });
    setDialogOpen(true);
  };

  const openEdit = (m: AdminMemberItem) => {
    setEditing(m);
    setErrorMessage(null);
    reset({
      familyId: m.family.id,
      fullName: m.fullName,
      fullNameMl: m.fullNameMl ?? '',
      relationToHead: m.relationToHead,
      gender: m.gender,
      age: m.age !== null ? String(m.age) : '',
      phone: m.phone ?? '',
      email: m.email ?? '',
      occupation: m.occupation ?? '',
      bloodGroup: m.bloodGroup ?? '',
      isHead: m.isHead,
      portalPassword: '',
    });
    setDialogOpen(true);
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return membersQuery.data ?? [];
    return (membersQuery.data ?? []).filter(
      (m) =>
        m.fullName.toLowerCase().includes(term) ||
        m.family.familyCode.toLowerCase().includes(term) ||
        m.family.houseName.toLowerCase().includes(term),
    );
  }, [membersQuery.data, search]);

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="COMMUNITY DIRECTORY"
        title="Members"
        subtitle="Add, edit, and manage residents linked to Mahallu households and optional Member Portal logins."
        action={
          <Button
            variant="contained"
            startIcon={<Plus size={16} />}
            onClick={openCreate}
            disabled={(familiesQuery.data?.length ?? 0) === 0}
          >
            Add Member
          </Button>
        }
      />

      <TextField
        size="small"
        label="Search by member name, family code, or house"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ maxWidth: 420, bgcolor: '#ffffff' }}
      />

      {membersQuery.isLoading ? (
        <Skeleton variant="rounded" height={240} />
      ) : membersQuery.isError ? (
        <Alert severity="error" variant="outlined">
          Unable to load members.
        </Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Member Name</TableCell>
                <TableCell>Family</TableCell>
                <TableCell>Relation</TableCell>
                <TableCell>Gender / Age</TableCell>
                <TableCell>Occupation</TableCell>
                <TableCell>Phone / Portal</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {m.fullName}
                    </Typography>
                    <Stack direction="row" spacing={0.5} sx={{ mt: 0.5 }}>
                      {m.isHead ? (
                        <Chip size="small" label="Head" color="primary" variant="outlined" />
                      ) : null}
                      {m.bloodGroup ? (
                        <Chip size="small" label={m.bloodGroup} variant="outlined" />
                      ) : null}
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {m.family.familyCode} · {m.family.houseName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {m.family.wardName}
                    </Typography>
                  </TableCell>
                  <TableCell>{m.relationToHead}</TableCell>
                  <TableCell>
                    {m.gender}
                    {m.age ? ` · ${m.age}` : ''}
                  </TableCell>
                  <TableCell>{m.occupation ?? '—'}</TableCell>
                  <TableCell>
                    <Typography variant="body2">{m.phone ?? '—'}</Typography>
                    {m.user ? (
                      <Chip size="small" label="Portal Login" color="success" variant="outlined" />
                    ) : null}
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit member">
                      <IconButton size="small" onClick={() => openEdit(m)}>
                        <Pencil size={16} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Archive member">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setDeleteTarget(m)}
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
        <DialogTitle>{editing ? `Edit Member (${editing.fullName})` : 'Add New Member'}</DialogTitle>
        <DialogContent dividers>
          {errorMessage ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage}
            </Alert>
          ) : null}
          <Stack
            id="member-form"
            component="form"
            spacing={2}
            sx={{ pt: 1 }}
            onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
          >
            <Controller
              name="familyId"
              control={control}
              render={({ field }) => (
                <TextField
                  select
                  fullWidth
                  label="Household Family"
                  value={field.value}
                  onChange={field.onChange}
                  error={Boolean(errors.familyId)}
                  helperText={errors.familyId?.message}
                >
                  {(familiesQuery.data ?? []).map((fam) => (
                    <MenuItem key={fam.id} value={fam.id}>
                      {fam.familyCode} · {fam.houseName}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <Grid container spacing={2}>
              <Grid item xs={12} sm={7}>
                <TextField
                  fullWidth
                  label="Full Name"
                  {...register('fullName')}
                  error={Boolean(errors.fullName)}
                  helperText={errors.fullName?.message}
                />
              </Grid>
              <Grid item xs={12} sm={5}>
                <TextField
                  fullWidth
                  label="Relation to Head"
                  placeholder="Self / Spouse / Son"
                  {...register('relationToHead')}
                  error={Boolean(errors.relationToHead)}
                  helperText={errors.relationToHead?.message}
                />
              </Grid>
            </Grid>

            <TextField
              fullWidth
              label="Full Name (Malayalam · optional)"
              {...register('fullNameMl')}
            />

            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <Controller
                  name="gender"
                  control={control}
                  render={({ field }) => (
                    <TextField select fullWidth label="Gender" value={field.value} onChange={field.onChange}>
                      <MenuItem value="Male">Male</MenuItem>
                      <MenuItem value="Female">Female</MenuItem>
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth type="number" label="Age" {...register('age')} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth label="Blood Group" placeholder="O+" {...register('bloodGroup')} />
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Phone" {...register('phone')} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Occupation" {...register('occupation')} />
              </Grid>
            </Grid>

            <TextField
              fullWidth
              label="Email (optional · required if creating portal login)"
              {...register('email')}
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
            />

            {!editing ? (
              <TextField
                fullWidth
                type="password"
                label="Initial Portal Password (optional · min 8 chars)"
                {...register('portalPassword')}
                error={Boolean(errors.portalPassword)}
                helperText={
                  errors.portalPassword?.message ??
                  'Leave blank to add resident without a login account'
                }
              />
            ) : null}

            <Controller
              name="isHead"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={field.onChange} />}
                  label="Set as Household Head"
                />
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            type="submit"
            form="member-form"
            variant="contained"
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending ? 'Saving…' : 'Save Member'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Archive Member?</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            Archive <strong>{deleteTarget?.fullName}</strong> from {deleteTarget?.family.houseName}?
            Any linked portal login will be deactivated.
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
