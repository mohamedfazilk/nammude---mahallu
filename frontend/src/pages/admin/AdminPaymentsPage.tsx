import { zodResolver } from '@hookform/resolvers/zod';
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { Plus, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { PageHeader } from '../../components/PageHeader';
import { StatusChip } from '../../components/StatusChip';
import {
  getAdminContributions,
  getAdminPayments,
  recordAdminPayment,
  reverseAdminPayment,
  type AdminPaymentItem,
} from '../../services/admin';

const PAYMENT_METHODS = ['CASH', 'UPI_MANUAL', 'BANK_TRANSFER', 'CHEQUE'] as const;

const paymentSchema = z.object({
  contributionId: z.string().min(1, 'Select a pending contribution'),
  amount: z.coerce.number().min(1, 'Amount must be at least ₹1'),
  method: z.enum(PAYMENT_METHODS),
  referenceNo: z.string().min(2, 'Enter receipt/counter reference'),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

export function AdminPaymentsPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reverseTarget, setReverseTarget] = useState<AdminPaymentItem | null>(null);
  const [receiptBanner, setReceiptBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const paymentsQuery = useQuery({
    queryKey: ['admin', 'payments'],
    queryFn: getAdminPayments,
  });

  const contributionsQuery = useQuery({
    queryKey: ['admin', 'contributions'],
    queryFn: getAdminContributions,
  });

  const payableContributions = useMemo(
    () =>
      (contributionsQuery.data ?? []).filter(
        (c) => c.status !== 'PAID' && c.status !== 'EXEMPT' && c.balance > 0,
      ),
    [contributionsQuery.data],
  );

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      contributionId: '',
      amount: 0,
      method: 'CASH',
      referenceNo: '',
    },
  });

  const invalidateAll = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin', 'payments'] });
    await queryClient.invalidateQueries({ queryKey: ['admin', 'contributions'] });
    await queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    await queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
  };

  const recordMutation = useMutation({
    mutationFn: (values: PaymentFormValues) => recordAdminPayment(values),
    onSuccess: async (res) => {
      setDialogOpen(false);
      setErrorMsg(null);
      setReceiptBanner(
        `Payment of ₹${res.amount.toLocaleString('en-IN')} recorded. Receipt issued: ${res.receiptNumber ?? 'N/A'}`,
      );
      await invalidateAll();
    },
    onError: (err) => {
      if (err instanceof AxiosError) {
        const msg = (err.response?.data as { error?: { message?: string } })?.error?.message;
        setErrorMsg(typeof msg === 'string' ? msg : 'Unable to record payment.');
      }
    },
  });

  const reverseMutation = useMutation({
    mutationFn: (id: string) => reverseAdminPayment(id),
    onSuccess: async () => {
      setReverseTarget(null);
      await invalidateAll();
    },
  });

  const openRecordModal = () => {
    const first = payableContributions[0];
    setErrorMsg(null);
    reset({
      contributionId: first?.id ?? '',
      amount: first?.balance ?? 0,
      method: 'CASH',
      referenceNo: `OFF-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`,
    });
    setDialogOpen(true);
  };

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="RECEIPTS & COLLECTIONS"
        title="Payments & Receipts"
        subtitle="Record counter/UPI/bank payments with atomic receipt generation and audit-safe reversals."
        action={
          <Button
            variant="contained"
            startIcon={<Plus size={16} />}
            onClick={openRecordModal}
            disabled={payableContributions.length === 0}
          >
            Record Payment
          </Button>
        }
      />

      {receiptBanner ? (
        <Alert severity="success" onClose={() => setReceiptBanner(null)}>
          {receiptBanner}
        </Alert>
      ) : null}

      {paymentsQuery.isLoading ? (
        <Skeleton variant="rounded" height={240} />
      ) : paymentsQuery.isError ? (
        <Alert severity="error" variant="outlined">
          Unable to load payment records.
        </Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Receipt No.</TableCell>
                <TableCell>Family</TableCell>
                <TableCell>Contribution</TableCell>
                <TableCell>Method & Reference</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell>Paid Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(paymentsQuery.data ?? []).map((pay) => (
                <TableRow key={pay.id}>
                  <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>
                    {pay.receiptNumber ?? '—'}
                  </TableCell>
                  <TableCell>
                    {pay.familyCode} · {pay.houseName}
                  </TableCell>
                  <TableCell>{pay.contributionTitle}</TableCell>
                  <TableCell>
                    {pay.method.replace(/_/g, ' ')} ·{' '}
                    <Typography component="span" variant="caption" color="text.secondary">
                      {pay.referenceNo}
                    </Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    ₹{pay.amount.toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell>{new Date(pay.paidAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <StatusChip status={pay.status} />
                  </TableCell>
                  <TableCell align="right">
                    {pay.status === 'COMPLETED' ? (
                      <Button
                        size="small"
                        color="error"
                        startIcon={<RotateCcw size={14} />}
                        onClick={() => setReverseTarget(pay)}
                      >
                        Reverse
                      </Button>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Record Counter / Bank Payment</DialogTitle>
        <DialogContent dividers>
          {errorMsg ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMsg}
            </Alert>
          ) : null}
          <Stack
            id="payment-form"
            component="form"
            spacing={2}
            sx={{ pt: 1 }}
            onSubmit={handleSubmit((values) => recordMutation.mutate(values))}
          >
            <Controller
              name="contributionId"
              control={control}
              render={({ field }) => (
                <TextField
                  select
                  fullWidth
                  label="Pending Contribution"
                  value={field.value}
                  onChange={(e) => {
                    field.onChange(e.target.value);
                    const picked = payableContributions.find((c) => c.id === e.target.value);
                    if (picked) {
                      setValue('amount', picked.balance);
                    }
                  }}
                  error={Boolean(errors.contributionId)}
                  helperText={errors.contributionId?.message}
                >
                  {payableContributions.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.familyCode} · {c.houseName} — {c.title} (Bal: ₹{c.balance})
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <TextField
              fullWidth
              type="number"
              label="Amount Received (₹)"
              {...register('amount')}
              error={Boolean(errors.amount)}
              helperText={errors.amount?.message}
            />

            <Controller
              name="method"
              control={control}
              render={({ field }) => (
                <TextField select fullWidth label="Payment Method" value={field.value} onChange={field.onChange}>
                  {PAYMENT_METHODS.map((m) => (
                    <MenuItem key={m} value={m}>
                      {m.replace(/_/g, ' ')}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <TextField
              fullWidth
              label="Counter / Transaction Reference"
              {...register('referenceNo')}
              error={Boolean(errors.referenceNo)}
              helperText={errors.referenceNo?.message}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            type="submit"
            form="payment-form"
            variant="contained"
            disabled={recordMutation.isPending}
          >
            {recordMutation.isPending ? 'Recording…' : 'Record & Issue Receipt'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(reverseTarget)} onClose={() => setReverseTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Reverse Payment?</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            Reverse receipt <strong>{reverseTarget?.receiptNumber}</strong> (₹
            {reverseTarget?.amount.toLocaleString('en-IN')})? The historical entry stays in the
            audit log as Reversed and the family&apos;s pending balance will be restored.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReverseTarget(null)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            disabled={reverseMutation.isPending}
            onClick={() => reverseTarget && reverseMutation.mutate(reverseTarget.id)}
          >
            {reverseMutation.isPending ? 'Reversing…' : 'Confirm Reversal'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
