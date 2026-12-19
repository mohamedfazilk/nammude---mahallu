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
import { getMemberOverview } from '../../services/member';

export function MemberDashboardPage() {
  const query = useQuery({
    queryKey: ['member', 'overview'],
    queryFn: getMemberOverview,
  });

  const data = query.data;

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="MEMBER PORTAL"
        title={data ? `${data.family.houseName} (${data.family.familyCode})` : 'Member Dashboard'}
        subtitle={
          data
            ? `${data.family.wardName} · ${data.family.memberCount} registered family members`
            : 'Overview of your family profile, contributions, receipts, and service requests'
        }
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={220} />
      ) : query.isError || !data ? (
        <Alert severity="error" variant="outlined">
          Unable to load your member dashboard. Ensure your account is linked to an active family.
        </Alert>
      ) : (
        <>
          <Grid container spacing={2}>
            {[
              {
                label: 'Pending Contributions',
                value: `₹${data.summary.pendingBalance.toLocaleString('en-IN')}`,
                actionTo: '/member/contributions',
              },
              {
                label: 'Total Contributed',
                value: `₹${data.summary.totalPaid.toLocaleString('en-IN')}`,
                actionTo: '/member/receipts',
              },
              {
                label: 'Open Service Requests',
                value: String(data.summary.openRequests),
                actionTo: '/member/requests',
              },
              {
                label: 'Household Members',
                value: String(data.family.memberCount),
                actionTo: '/member/family',
              },
            ].map((item) => (
              <Grid item xs={6} md={3} key={item.label}>
                <Paper sx={{ p: 2.5, height: '100%' }}>
                  <Typography variant="caption" color="text.secondary">
                    {item.label}
                  </Typography>
                  <Typography variant="h2" sx={{ my: 0.75, color: 'primary.main' }}>
                    {item.value}
                  </Typography>
                  <Button
                    component={RouterLink}
                    to={item.actionTo}
                    size="small"
                    endIcon={<ArrowRight size={14} />}
                    sx={{ px: 0 }}
                  >
                    Open
                  </Button>
                </Paper>
              </Grid>
            ))}
          </Grid>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, height: '100%' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Typography variant="h3">Recent Receipts</Typography>
                  <Button component={RouterLink} to="/member/receipts" size="small">
                    View all
                  </Button>
                </Stack>
                {data.recentReceipts.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No receipts recorded yet.
                  </Typography>
                ) : (
                  <Stack spacing={1.5}>
                    {data.recentReceipts.map((rec) => (
                      <Box
                        key={rec.id}
                        sx={{
                          pb: 1.5,
                          borderBottom: '1px solid #edf2ef',
                          '&:last-child': { pb: 0, borderBottom: 'none' },
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="subtitle2" fontWeight={600}>
                            {rec.receiptNumber}
                          </Typography>
                          <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                            ₹{rec.amount.toLocaleString('en-IN')}
                          </Typography>
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                          {rec.contributionTitle} · {new Date(rec.issuedAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                )}
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, height: '100%' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Typography variant="h3">Recent Service Requests</Typography>
                  <Button component={RouterLink} to="/member/requests" size="small">
                    Submit / View
                  </Button>
                </Stack>
                {data.recentRequests.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No service requests submitted yet.
                  </Typography>
                ) : (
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
                          {req.category} · {new Date(req.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                )}
              </Paper>
            </Grid>
          </Grid>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h3" sx={{ mb: 2 }}>
              Mahallu Notices (Public & Member)
            </Typography>
            <Stack spacing={1.5}>
              {data.announcements.map((item) => (
                <Box
                  key={item.id}
                  sx={{
                    pb: 1.5,
                    borderBottom: '1px solid #edf2ef',
                    '&:last-child': { pb: 0, borderBottom: 'none' },
                  }}
                >
                  <Typography variant="subtitle2" fontWeight={600}>
                    {item.title}{' '}
                    {!item.isPublic ? (
                      <Typography component="span" variant="caption" color="primary.main">
                        (Members Only)
                      </Typography>
                    ) : null}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {item.summary}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Paper>
        </>
      )}
    </Stack>
  );
}
