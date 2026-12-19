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
import { getMemberContributions } from '../../services/member';

export function MyContributionsPage() {
  const query = useQuery({
    queryKey: ['member', 'contributions'],
    queryFn: getMemberContributions,
  });

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="FINANCIAL LEDGER"
        title="My Contributions"
        subtitle="Monthly Mahallu Vari, Madrasa dues, and community fund assessments for your household."
      />

      <PendingIntegrationBanner
        title="Online payment gateway not yet connected"
        description="Contribution records are synced live from PostgreSQL. Online UPI/card checkout is deferred pending Mahallu accounting approval; payments may be settled at the Mahallu office counter."
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={220} />
      ) : query.isError ? (
        <Alert severity="error" variant="outlined">
          Unable to load contributions.
        </Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Contribution</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Period</TableCell>
                <TableCell align="right">Assessed</TableCell>
                <TableCell align="right">Paid</TableCell>
                <TableCell align="right">Balance</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(query.data ?? []).map((item) => (
                <TableRow key={item.id}>
                  <TableCell sx={{ fontWeight: 600 }}>{item.title}</TableCell>
                  <TableCell>{item.type.replace(/_/g, ' ')}</TableCell>
                  <TableCell>{item.periodLabel}</TableCell>
                  <TableCell align="right">₹{item.amount.toLocaleString('en-IN')}</TableCell>
                  <TableCell align="right">₹{item.paidAmount.toLocaleString('en-IN')}</TableCell>
                  <TableCell align="right">
                    <Typography
                      variant="body2"
                      fontWeight={700}
                      color={item.balance > 0 ? 'warning.main' : 'primary.main'}
                    >
                      ₹{item.balance.toLocaleString('en-IN')}
                    </Typography>
                  </TableCell>
                  <TableCell>{new Date(item.dueDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <StatusChip status={item.status} />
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
