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
  TextField,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { PendingIntegrationBanner } from '../../components/PendingIntegrationBanner';
import { getAdminMembers } from '../../services/admin';

export function AdminMembersPage() {
  const [search, setSearch] = useState('');
  const query = useQuery({
    queryKey: ['admin', 'members'],
    queryFn: getAdminMembers,
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return query.data ?? [];
    return (query.data ?? []).filter(
      (m) =>
        m.fullName.toLowerCase().includes(term) ||
        m.family.familyCode.toLowerCase().includes(term) ||
        m.family.houseName.toLowerCase().includes(term),
    );
  }, [query.data, search]);

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="COMMUNITY DIRECTORY"
        title="Members"
        subtitle="Individual Mahallu residents linked to registered households."
      />

      <PendingIntegrationBanner
        title="Member registration & transfer workflow pending"
        description="This directory displays live PostgreSQL records. Adding/editing individual members and issuing login credentials will be wired in the member management phase."
      />

      <TextField
        size="small"
        label="Search by member name, family code, or house"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ maxWidth: 420, bgcolor: '#ffffff' }}
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={240} />
      ) : query.isError ? (
        <Alert severity="error" variant="outlined">
          Unable to load members.
        </Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Member Name</TableCell>
                <TableCell>Family</TableCell>
                <TableCell>Relation</TableCell>
                <TableCell>Gender / Age</TableCell>
                <TableCell>Occupation</TableCell>
                <TableCell>Blood Group</TableCell>
                <TableCell>Phone</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {m.fullName}
                    </Typography>
                    {m.isHead ? (
                      <Chip size="small" label="Head" color="primary" variant="outlined" sx={{ mt: 0.5 }} />
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {m.family.familyCode} · {m.family.houseName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {m.family.wardName}
                    </Typography>
                  </TableCell>
                  <TableCell>{m.relationToHead}</TableCell>
                  <TableCell>
                    {m.gender}
                    {m.age ? ` · ${m.age}` : ''}
                  </TableCell>
                  <TableCell>{m.occupation ?? '—'}</TableCell>
                  <TableCell>{m.bloodGroup ?? '—'}</TableCell>
                  <TableCell>{m.phone ?? '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Stack>
  );
}
