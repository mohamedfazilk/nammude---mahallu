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
import { getAdminContributions } from '../../services/admin';

export function AdminContributionsPage() {
  const query = useQuery({
    queryKey: ['admin', 'contributions'],
    queryFn: getAdminContributions,
  });

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="DUES & FUNDS"
        title="Contributions"
        subtitle="Household assessments across Monthly Vari, Madrasa, Zakat, and Welfare funds."
      />

      <PendingIntegrationBanner
        title="Batch assessment & exemption rules pending"
        description="Viewing existing assessments is connected to PostgreSQL. Monthly batch generation and exemption rule editors await Mahallu accounting rule sign-off."
      />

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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Stack>
  );
}
