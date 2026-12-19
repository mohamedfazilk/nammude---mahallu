import {
  Alert,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '../../components/PageHeader';
import { PendingIntegrationBanner } from '../../components/PendingIntegrationBanner';
import { StatusChip } from '../../components/StatusChip';
import { getAdminPayments } from '../../services/admin';

export function AdminPaymentsPage() {
  const query = useQuery({
    queryKey: ['admin', 'payments'],
    queryFn: getAdminPayments,
  });

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="RECEIPTS & COLLECTIONS"
        title="Payments"
        subtitle="Immutable payment ledger and issued receipt numbers."
      />

      <PendingIntegrationBanner
        title="Counter payment recording & reversal endpoints pending"
        description="Payment history and receipt numbers are fetched live from PostgreSQL. Recording new counter payments and transactional reversals will be enabled after receipt sequence rules are finalized."
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={240} />
      ) : query.isError ? (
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
              </TableRow>
            </TableHead>
            <TableBody>
              {(query.data ?? []).map((pay) => (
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Stack>
  );
}
