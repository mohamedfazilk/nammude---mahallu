import {
  Alert,
  Chip,
  Grid,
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
import { getMemberFamily } from '../../services/member';

export function MyFamilyPage() {
  const query = useQuery({
    queryKey: ['member', 'family'],
    queryFn: getMemberFamily,
  });

  const family = query.data;

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="HOUSEHOLD REGISTRY"
        title="My Family"
        subtitle="Verified household information and registered members under your Mahallu family code."
      />

      <PendingIntegrationBanner
        title="Member addition & family transfer requests"
        description="Adding new family members, updating ration categories, or changing the family head requires office verification and is managed by the Mahallu secretary."
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={240} />
      ) : query.isError || !family ? (
        <Alert severity="error" variant="outlined">
          Unable to load your family record.
        </Alert>
      ) : (
        <>
          <Paper sx={{ p: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="caption" color="text.secondary">
                  Family Code
                </Typography>
                <Typography variant="h3">{family.familyCode}</Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="caption" color="text.secondary">
                  House Name
                </Typography>
                <Typography variant="h3">{family.houseName}</Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="caption" color="text.secondary">
                  Ward & Address
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {family.wardName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {family.addressLine}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="caption" color="text.secondary">
                  Monthly Vari & Status
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                  <Typography variant="body1" fontWeight={700}>
                    ₹{family.monthlyVari.toLocaleString('en-IN')}
                  </Typography>
                  <StatusChip status={family.status} />
                </Stack>
              </Grid>
            </Grid>
          </Paper>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Full Name</TableCell>
                  <TableCell>Relation</TableCell>
                  <TableCell>Gender / Age</TableCell>
                  <TableCell>Occupation</TableCell>
                  <TableCell>Blood Group</TableCell>
                  <TableCell>Phone</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {family.members.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {member.fullName}
                      </Typography>
                      {member.isHead ? (
                        <Chip size="small" label="Family Head" color="primary" variant="outlined" sx={{ mt: 0.5 }} />
                      ) : null}
                    </TableCell>
                    <TableCell>{member.relationToHead}</TableCell>
                    <TableCell>
                      {member.gender}
                      {member.age ? ` · ${member.age} yrs` : ''}
                    </TableCell>
                    <TableCell>{member.occupation ?? '—'}</TableCell>
                    <TableCell>{member.bloodGroup ?? '—'}</TableCell>
                    <TableCell>{member.phone ?? '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </Stack>
  );
}
