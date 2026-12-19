import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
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
import { Eye } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { PendingIntegrationBanner } from '../../components/PendingIntegrationBanner';
import { StatusChip } from '../../components/StatusChip';
import { getMemberReceipts } from '../../services/member';
import type { MemberReceipt } from '../../types/api';

export function MyReceiptsPage() {
  const [selectedReceipt, setSelectedReceipt] = useState<MemberReceipt | null>(null);
  const query = useQuery({
    queryKey: ['member', 'receipts'],
    queryFn: getMemberReceipts,
  });

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="OFFICIAL RECEIPTS"
        title="My Receipts"
        subtitle="Immutable payment receipts issued to your household."
      />

      <PendingIntegrationBanner
        title="PDF download endpoint pending"
        description="Receipt records are loaded from the live database and can be inspected below. Signed server-side PDF receipt downloads will be added in the next phase."
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={220} />
      ) : query.isError ? (
        <Alert severity="error" variant="outlined">
          Unable to load receipts.
        </Alert>
      ) : (query.data?.length ?? 0) === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            No receipts have been issued yet.
          </Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Receipt No.</TableCell>
                <TableCell>Contribution</TableCell>
                <TableCell>Method & Ref</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell>Issued Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">View</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(query.data ?? []).map((rec) => (
                <TableRow key={rec.id}>
                  <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>
                    {rec.receiptNumber}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {rec.contributionTitle}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {rec.periodLabel}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {rec.method.replace(/_/g, ' ')} · {rec.referenceNo}
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    ₹{rec.amount.toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell>{new Date(rec.issuedAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <StatusChip status={rec.status} />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      startIcon={<Eye size={14} />}
                      onClick={() => setSelectedReceipt(rec)}
                    >
                      Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog
        open={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Official Mahallu Payment Receipt</DialogTitle>
        <DialogContent dividers>
          {selectedReceipt ? (
            <Stack spacing={1.5}>
              <Typography variant="subtitle1" fontWeight={700} color="primary.main">
                {selectedReceipt.receiptNumber}
              </Typography>
              <Divider />
              <Typography variant="body2">
                <strong>Household:</strong> {selectedReceipt.houseName} ({selectedReceipt.familyCode})
              </Typography>
              <Typography variant="body2">
                <strong>Contribution:</strong> {selectedReceipt.contributionTitle} (
                {selectedReceipt.periodLabel})
              </Typography>
              <Typography variant="body2">
                <strong>Amount Paid:</strong> ₹{selectedReceipt.amount.toLocaleString('en-IN')}
              </Typography>
              <Typography variant="body2">
                <strong>Payment Method:</strong> {selectedReceipt.method.replace(/_/g, ' ')} (Ref:{' '}
                {selectedReceipt.referenceNo})
              </Typography>
              <Typography variant="body2">
                <strong>Issued At:</strong> {new Date(selectedReceipt.issuedAt).toLocaleString()}
              </Typography>
            </Stack>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedReceipt(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
