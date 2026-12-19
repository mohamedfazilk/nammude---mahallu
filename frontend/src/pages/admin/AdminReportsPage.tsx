import {
  Alert,
  Grid,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '../../components/PageHeader';
import { PendingIntegrationBanner } from '../../components/PendingIntegrationBanner';
import { getAdminReports } from '../../services/admin';

export function AdminReportsPage() {
  const query = useQuery({
    queryKey: ['admin', 'reports'],
    queryFn: getAdminReports,
  });

  const data = query.data;

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="ANALYTICS & AUDIT"
        title="Reports"
        subtitle="Real-time aggregations across contribution funds, payment methods, wards, and service requests."
      />

      <PendingIntegrationBanner
        title="CSV / PDF report exports pending"
        description="Report summaries below are computed live from PostgreSQL. Downloadable CSV/PDF audit statements will be added in the reporting export milestone."
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={240} />
      ) : query.isError || !data ? (
        <Alert severity="error" variant="outlined">
          Unable to load reports.
        </Alert>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, height: '100%' }}>
              <Typography variant="h3" sx={{ mb: 2 }}>
                Collections by Contribution Fund
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Fund Type</TableCell>
                    <TableCell align="right">Items</TableCell>
                    <TableCell align="right">Assessed</TableCell>
                    <TableCell align="right">Collected</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {Object.entries(data.byContributionType).map(([type, bucket]) => (
                    <TableRow key={type}>
                      <TableCell sx={{ fontWeight: 600 }}>{type.replace(/_/g, ' ')}</TableCell>
                      <TableCell align="right">{bucket.count}</TableCell>
                      <TableCell align="right">₹{bucket.assessed.toLocaleString('en-IN')}</TableCell>
                      <TableCell align="right" sx={{ color: 'primary.main', fontWeight: 600 }}>
                        ₹{bucket.collected.toLocaleString('en-IN')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, height: '100%' }}>
              <Typography variant="h3" sx={{ mb: 2 }}>
                Collections by Payment Method
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Method</TableCell>
                    <TableCell align="right">Transactions</TableCell>
                    <TableCell align="right">Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {Object.entries(data.byPaymentMethod).map(([method, bucket]) => (
                    <TableRow key={method}>
                      <TableCell sx={{ fontWeight: 600 }}>{method.replace(/_/g, ' ')}</TableCell>
                      <TableCell align="right">{bucket.count}</TableCell>
                      <TableCell align="right" sx={{ color: 'primary.main', fontWeight: 600 }}>
                        ₹{bucket.total.toLocaleString('en-IN')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h3" sx={{ mb: 2 }}>
                Families by Ward
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Ward</TableCell>
                    <TableCell align="right">Registered Families</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {Object.entries(data.byWard).map(([ward, count]) => (
                    <TableRow key={ward}>
                      <TableCell>{ward}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        {count}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h3" sx={{ mb: 2 }}>
                Service Requests by Status
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Count</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {Object.entries(data.byRequestStatus).map(([status, count]) => (
                    <TableRow key={status}>
                      <TableCell>{status.replace(/_/g, ' ')}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        {count}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Stack>
  );
}
