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
  TextField,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { PendingIntegrationBanner } from '../../components/PendingIntegrationBanner';
import { StatusChip } from '../../components/StatusChip';
import { getAdminFamilies } from '../../services/admin';

export function AdminFamiliesPage() {
  const [search, setSearch] = useState('');
  const query = useQuery({
    queryKey: ['admin', 'families'],
    queryFn: getAdminFamilies,
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return query.data ?? [];
    return (query.data ?? []).filter(
      (f) =>
        f.familyCode.toLowerCase().includes(term) ||
        f.houseName.toLowerCase().includes(term) ||
        f.wardName.toLowerCase().includes(term) ||
        f.headName.toLowerCase().includes(term),
    );
  }, [query.data, search]);

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="HOUSEHOLD REGISTRY"
        title="Families"
        subtitle="Mahallu household register with ward classification, monthly vari, and family head contact."
      />

      <PendingIntegrationBanner
        title="Create / edit / merge family mutations pending"
        description="Family listings are loaded live from PostgreSQL. Creating, editing, or merging family records awaits final stakeholder approval in docs/OPEN-DECISIONS.md."
      />

      <TextField
        size="small"
        label="Search by family code, house name, ward, or head"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ maxWidth: 420, bgcolor: '#ffffff' }}
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={240} />
      ) : query.isError ? (
        <Alert severity="error" variant="outlined">
          Unable to load families.
        </Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Family Code</TableCell>
                <TableCell>House Name</TableCell>
                <TableCell>Family Head</TableCell>
                <TableCell>Ward</TableCell>
                <TableCell align="right">Members</TableCell>
                <TableCell align="right">Monthly Vari</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((fam) => (
                <TableRow key={fam.id}>
                  <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>
                    {fam.familyCode}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {fam.houseName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {fam.addressLine}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{fam.headName}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {fam.headPhone ?? '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>{fam.wardName}</TableCell>
                  <TableCell align="right">{fam.memberCount}</TableCell>
                  <TableCell align="right">₹{fam.monthlyVari.toLocaleString('en-IN')}</TableCell>
                  <TableCell>
                    <StatusChip status={fam.status} />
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
