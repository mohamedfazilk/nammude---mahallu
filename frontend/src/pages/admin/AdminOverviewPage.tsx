import {
  Alert,
  Box,
  Button,
  Grid,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { StatusChip } from '../../components/StatusChip';
import { getAdminOverview } from '../../services/admin';

export function AdminOverviewPage() {
  const query = useQuery({
    queryKey: ['admin', 'overview'],
    queryFn: getAdminOverview,
  });

  const data = query.data;

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="MAHALLU ADMINISTRATION"
        title="Admin Overview"
        subtitle="Tenant-scoped operational summary of families, collections, and pending member requests."
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={240} />
      ) : query.isError || !data ? (
        <Alert severity="error" variant="outlined">
          Unable to load administrative metrics.
        </Alert>
      ) : (
        <>
          <Grid container spacing={2}>
            {[
              {
                label: 'Registered Families',
                value: String(data.metrics.familiesCount),
                to: '/admin/families',
              },
              {
                label: 'Total Members',
                value: String(data.metrics.membersCount),
                to: '/admin/members',
              },
              {
                label: 'Total Collected',
                value: `₹${data.metrics.totalCollected.toLocaleString('en-IN')}`,
                to: '/admin/payments',
              },
              {
                label: 'Pending Arrears',
                value: `₹${data.metrics.pendingArrears.toLocaleString('en-IN')}`,
                to: '/admin/contributions',
              },
              {
                label: 'Open Requests',
                value: String(data.metrics.openRequestsCount),
                to: '/admin/requests',
              },
              {
                label: 'Total Assessed',
                value: `₹${data.metrics.totalAssessed.toLocaleString('en-IN')}`,
                to: '/admin/reports',
              },
            ].map((card) => (
              <Grid item xs={6} sm={4} md={2} key={card.label}>
                <Paper sx={{ p: 2, height: '100%' }}>
                  <Typography variant="caption" color="text.secondary">
                    {card.label}
                  </Typography>
                  <Typography variant="h3" sx={{ my: 0.75, color: 'primary.main' }}>
                    {card.value}
                  </Typography>
                  <Button
                    component={RouterLink}
                    to={card.to}
                    size="small"
                    endIcon={<ArrowRight size={13} />}
                    sx={{ px: 0, fontSize: '0.75rem' }}
                  >
                    Manage
                  </Button>
                </Paper>
              </Grid>
            ))}
          </Grid>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, height: '100%' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Typography variant="h3">Recent Service Requests</Typography>
                  <Button component={RouterLink} to="/admin/requests" size="small">
                    View all
                  </Button>
                </Stack>
                <Stack spacing={1.5}>
                  {data.recentRequests.map((req) => (
                    <Box
                      key={req.id}
                      sx={{
                        pb: 1.5,
                        borderBottom: '1px solid #edf2ef',
                        '&:last-child': { pb: 0, borderBottom: 'none' },
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="subtitle2" fontWeight={600}>
                          {req.subject}
                        </Typography>
                        <StatusChip status={req.status} />
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        {req.houseName} ({req.familyCode}) · {req.category}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, height: '100%' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Typography variant="h3">Recent Recorded Payments</Typography>
                  <Button component={RouterLink} to="/admin/payments" size="small">
                    View all
                  </Button>
                </Stack>
                <Stack spacing={1.5}>
                  {data.recentPayments.map((pay) => (
                    <Box
                      key={pay.id}
                      sx={{
                        pb: 1.5,
                        borderBottom: '1px solid #edf2ef',
                        '&:last-child': { pb: 0, borderBottom: 'none' },
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="subtitle2" fontWeight={600}>
                          {pay.houseName} ({pay.familyCode})
                        </Typography>
                        <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                          ₹{pay.amount.toLocaleString('en-IN')}
                        </Typography>
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        {pay.receiptNumber ?? 'Pending receipt'} · {pay.contributionTitle}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        </>
      )}
    </Stack>
  );
}
