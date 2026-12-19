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
import { Layers, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { PageHeader } from '../../components/PageHeader';
import { StatusChip } from '../../components/StatusChip';
import {
  createAdminContribution,
  deleteAdminContribution,
  generateMonthlyVariContributions,
  getAdminContributions,
  getAdminFamilies,
  updateAdminContribution,
  type AdminContributionItem,
} from '../../services/admin';

const CONTRIBUTION_TYPES = [
  'MONTHLY_VARI',
  'ZAKAT',
  'SADAQAH',
  'WELFARE_FUND',
  'MADRASA_FEE',
  'BUILDING_FUND',
] as const;

const createSchema = z.object({
  familyId: z.string().min(1, 'Select a family'),
  title: z.string().min(3, 'Title is required'),
  type: z.enum(CONTRIBUTION_TYPES),
  periodLabel: z.string().min(2, 'Period is required'),
  amount: z.coerce.number().min(1, 'Amount must be at least 1'),
  dueDate: z.string().min(10, 'Due date is required'),
});

const batchSchema = z.object({
  periodLabel: z.string().min(2, 'Period label is required'),
  dueDate: z.string().min(10, 'Due date is required'),
  title: z.string().optional(),
});

type CreateValues = z.infer<typeof createSchema>;
type BatchValues = z.infer<typeof batchSchema>;

export function AdminContributionsPage() {
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [batchOpen, setBatchOpen] = useState(false);
  const [editing, setEditing] = useState<AdminContributionItem | null>(null);
  const [editAmount, setEditAmount] = useState('0');
  const [editStatus, setEditStatus] = useState<'PENDING' | 'PARTIAL' | 'PAID' | 'EXEMPT'>('PENDING');
  const [batchResult, setBatchResult] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['admin', 'contributions'],
    queryFn: getAdminContributions,
  });

  const familiesQuery = useQuery({
    queryKey: ['admin', 'families'],
    queryFn: getAdminFamilies,
  });

  const createForm = useForm<CreateValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      familyId: '',
      title: '',
      type: 'MONTHLY_VARI',
      periodLabel: 'Jan 2027',
      amount: 250,
      dueDate: '2027-01-31',
    },
  });

  const batchForm = useForm<BatchValues>({
    resolver: zodResolver(batchSchema),
    defaultValues: {
      periodLabel: 'Jan 2027',
      dueDate: '2027-01-31',
      title: 'Monthly Mahallu Vari – Jan 2027',
    },
  });

  const invalidateAll = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin', 'contributions'] });
    await queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    await queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
  };

  const createMutation = useMutation({
    mutationFn: (values: CreateValues) =>
      createAdminContribution({
        ...values,
        dueDate: new Date(values.dueDate).toISOString(),
      }),
    onSuccess: async () => {
      setCreateOpen(false);
      setErrorMsg(null);
      await invalidateAll();
    },
  });

  const batchMutation = useMutation({
    mutationFn: (values: BatchValues) =>
      generateMonthlyVariContributions({
        periodLabel: values.periodLabel,
        dueDate: new Date(values.dueDate).toISOString(),
        title: values.title || undefined,
      }),
    onSuccess: async (res) => {
      setBatchOpen(false);
      setBatchResult(
        `Generated ${res.createdCount} Monthly Vari assessments (${res.skippedCount} skipped as already assessed or zero).`,
      );
      await invalidateAll();
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload: {
      id: string;
      amount: number;
      status: 'PENDING' | 'PARTIAL' | 'PAID' | 'EXEMPT';
    }) => updateAdminContribution(payload.id, { amount: payload.amount, status: payload.status }),
    onSuccess: async () => {
      setEditing(null);
      setErrorMsg(null);
      await invalidateAll();
    },
    onError: (err) => {
      if (err instanceof AxiosError) {
        const msg = (err.response?.data as { error?: { message?: string } })?.error?.message;
        setErrorMsg(typeof msg === 'string' ? msg : 'Unable to update contribution.');
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAdminContribution(id),
    onSuccess: async () => {
      setErrorMsg(null);
      await invalidateAll();
    },
    onError: (err) => {
      if (err instanceof AxiosError) {
        const msg = (err.response?.data as { error?: { message?: string } })?.error?.message;
        setErrorMsg(typeof msg === 'string' ? msg : 'Cannot delete contribution.');
      }
    },
  });

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="DUES & FUNDS"
        title="Contributions"
        subtitle="Assess individual dues, generate Monthly Vari batches for all active households, or adjust/exempt assessments."
        action={
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<Layers size={16} />}
              onClick={() => setBatchOpen(true)}
            >
              Generate Monthly Vari
            </Button>
            <Button
              variant="contained"
              startIcon={<Plus size={16} />}
              onClick={() => {
                createForm.reset({
                  familyId: familiesQuery.data?.[0]?.id ?? '',
                  title: '',
                  type: 'MONTHLY_VARI',
                  periodLabel: 'Jan 2027',
                  amount: 250,
                  dueDate: '2027-01-31',
                });
                setCreateOpen(true);
              }}
              disabled={(familiesQuery.data?.length ?? 0) === 0}
            >
              Add Assessment
            </Button>
          </Stack>
        }
      />

      {batchResult ? (
        <Alert severity="success" onClose={() => setBatchResult(null)}>
          {batchResult}
        </Alert>
      ) : null}

      {errorMsg ? (
        <Alert severity="error" onClose={() => setErrorMsg(null)}>
          {errorMsg}
        </Alert>
      ) : null}

      {query.isLoading ? (
        <Skeleton variant="rounded" height={240} />
      ) : query.isError ? (
        <Alert severity="error" variant="outlined">
          Unable to load contributions.
        </Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Family</TableCell>
                <TableCell>Title</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Period</TableCell>
                <TableCell align="right">Assessed</TableCell>
                <TableCell align="right">Paid</TableCell>
                <TableCell align="right">Balance</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(query.data ?? []).map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {item.familyCode} · {item.houseName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.wardName}
                    </Typography>
                  </TableCell>
                  <TableCell>{item.title}</TableCell>
                  <TableCell>{item.type.replace(/_/g, ' ')}</TableCell>
                  <TableCell>{item.periodLabel}</TableCell>
                  <TableCell align="right">₹{item.amount.toLocaleString('en-IN')}</TableCell>
                  <TableCell align="right">₹{item.paidAmount.toLocaleString('en-IN')}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    ₹{item.balance.toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell>
                    <StatusChip status={item.status} />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit / Exempt">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setEditing(item);
                          setEditAmount(String(item.amount));
                          setEditStatus(item.status);
                        }}
                      >
                        <Pencil size={16} />
                      </IconButton>
                    </Tooltip>
                    {item.paidAmount === 0 ? (
                      <Tooltip title="Delete unpaid assessment">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => deleteMutation.mutate(item.id)}
                        >
                          <Trash2 size={16} />
                        </IconButton>
                      </Tooltip>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Individual Create Dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create Contribution Assessment</DialogTitle>
        <DialogContent dividers>
          <Stack
            id="contrib-create-form"
            component="form"
            spacing={2}
            sx={{ pt: 1 }}
            onSubmit={createForm.handleSubmit((values) => createMutation.mutate(values))}
          >
            <Controller
              name="familyId"
              control={createForm.control}
              render={({ field }) => (
                <TextField select fullWidth label="Family" value={field.value} onChange={field.onChange}>
                  {(familiesQuery.data ?? []).map((f) => (
                    <MenuItem key={f.id} value={f.id}>
                      {f.familyCode} · {f.houseName}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <TextField
              fullWidth
              label="Title"
              placeholder="Building Fund Contribution"
              {...createForm.register('title')}
              error={Boolean(createForm.formState.errors.title)}
              helperText={createForm.formState.errors.title?.message}
            />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="type"
                  control={createForm.control}
                  render={({ field }) => (
                    <TextField select fullWidth label="Fund Type" value={field.value} onChange={field.onChange}>
                      {CONTRIBUTION_TYPES.map((t) => (
                        <MenuItem key={t} value={t}>
                          {t.replace(/_/g, ' ')}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Period Label"
                  {...createForm.register('periodLabel')}
                  error={Boolean(createForm.formState.errors.periodLabel)}
                  helperText={createForm.formState.errors.periodLabel?.message}
                />
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Amount (₹)"
                  {...createForm.register('amount')}
                  error={Boolean(createForm.formState.errors.amount)}
                  helperText={createForm.formState.errors.amount?.message}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="Due Date"
                  InputLabelProps={{ shrink: true }}
                  {...createForm.register('dueDate')}
                />
              </Grid>
            </Grid>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button
            type="submit"
            form="contrib-create-form"
            variant="contained"
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? 'Saving…' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Batch Generate Dialog */}
      <Dialog open={batchOpen} onClose={() => setBatchOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Generate Monthly Vari Batch</DialogTitle>
        <DialogContent dividers>
          <Stack
            id="contrib-batch-form"
            component="form"
            spacing={2}
            sx={{ pt: 1 }}
            onSubmit={batchForm.handleSubmit((values) => batchMutation.mutate(values))}
          >
            <Typography variant="body2" color="text.secondary">
              Creates a Monthly Vari due for every active household using its configured rate.
              Already-assessed households for this period are safely skipped.
            </Typography>
            <TextField
              fullWidth
              label="Period Label"
              placeholder="Jan 2027"
              {...batchForm.register('periodLabel')}
            />
            <TextField fullWidth label="Title" {...batchForm.register('title')} />
            <TextField
              fullWidth
              type="date"
              label="Due Date"
              InputLabelProps={{ shrink: true }}
              {...batchForm.register('dueDate')}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBatchOpen(false)}>Cancel</Button>
          <Button
            type="submit"
            form="contrib-batch-form"
            variant="contained"
            disabled={batchMutation.isPending}
          >
            {batchMutation.isPending ? 'Generating…' : 'Generate Batch'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Update Contribution</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="subtitle2" fontWeight={600}>
              {editing?.familyCode} · {editing?.title}
            </Typography>
            <TextField
              fullWidth
              type="number"
              label="Assessed Amount (₹)"
              value={editAmount}
              onChange={(e) => setEditAmount(e.target.value)}
            />
            <TextField
              select
              fullWidth
              label="Status"
              value={editStatus}
              onChange={(e) =>
                setEditStatus(e.target.value as 'PENDING' | 'PARTIAL' | 'PAID' | 'EXEMPT')
              }
            >
              <MenuItem value="PENDING">Pending</MenuItem>
              <MenuItem value="PARTIAL">Partial</MenuItem>
              <MenuItem value="PAID">Paid</MenuItem>
              <MenuItem value="EXEMPT">Exempt</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditing(null)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={updateMutation.isPending || !editing}
            onClick={() =>
              editing &&
              updateMutation.mutate({
                id: editing.id,
                amount: Number(editAmount),
                status: editStatus,
              })
            }
          >
            {updateMutation.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
