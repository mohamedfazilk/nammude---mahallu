import {
  Alert,
  Chip,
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
import { getAdminCommittee } from '../../services/admin';

export function AdminCommitteePage() {
  const query = useQuery({
    queryKey: ['admin', 'committee'],
    queryFn: getAdminCommittee,
  });

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="GOVERNANCE"
        title="Committee"
        subtitle="Mahallu executive committee appointments, term spans, and public visibility flags."
      />

      <PendingIntegrationBanner
        title="Committee appointment editing pending"
        description="Committee members are fetched live from PostgreSQL. Adding/archiving term appointments and toggling public opt-in contacts will be connected in the next release."
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={220} />
      ) : query.isError ? (
        <Alert severity="error" variant="outlined">
          Unable to load committee records.
        </Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Order</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Role Title</TableCell>
                <TableCell>Term</TableCell>
                <TableCell>Public Contact</TableCell>
                <TableCell>Visibility</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(query.data ?? []).map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.sortOrder}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {item.name}
                    </Typography>
                    {item.nameMl ? (
                      <Typography variant="caption" color="text.secondary">
                        {item.nameMl}
                      </Typography>
                    ) : null}
                  </TableCell>
                  <TableCell>{item.roleTitle}</TableCell>
                  <TableCell>{item.termLabel}</TableCell>
                  <TableCell>
                    <Typography variant="caption" display="block">
                      {item.phonePublic ?? '—'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.emailPublic ?? ''}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={item.isPublic ? 'Public' : 'Hidden'}
                      color={item.isPublic ? 'success' : 'default'}
                      variant="outlined"
                    />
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
