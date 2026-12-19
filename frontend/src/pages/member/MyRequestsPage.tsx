import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Button,
  Grid,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { PageHeader } from '../../components/PageHeader';
import { StatusChip } from '../../components/StatusChip';
import { createMemberRequest, getMemberRequests } from '../../services/member';

const CATEGORIES = [
  'Marriage Certificate',
  'Mahallu Membership Letter',
  'Welfare Assistance',
  'Death / Burial Assistance',
  'Madrasa Verification',
  'General Request',
] as const;

const requestSchema = z.object({
  category: z.enum(CATEGORIES),
  subject: z.string().min(4, 'Subject must be at least 4 characters'),
  description: z.string().min(10, 'Please describe your request (min 10 characters)'),
});

type RequestFormValues = z.infer<typeof requestSchema>;

export function MyRequestsPage() {
  const queryClient = useQueryClient();

  const requestsQuery = useQuery({
    queryKey: ['member', 'requests'],
    queryFn: getMemberRequests,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RequestFormValues>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      category: 'Mahallu Membership Letter',
      subject: '',
      description: '',
    },
  });

  const mutation = useMutation({
    mutationFn: createMemberRequest,
    onSuccess: async () => {
      reset();
      await queryClient.invalidateQueries({ queryKey: ['member', 'requests'] });
      await queryClient.invalidateQueries({ queryKey: ['member', 'overview'] });
    },
  });

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="MEMBER SERVICES"
        title="My Service Requests"
        subtitle="Submit certificate, verification, or welfare requests directly to the Mahallu committee."
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h3" gutterBottom>
              New Service Request
            </Typography>
            {mutation.isSuccess ? (
              <Alert severity="success" sx={{ mb: 2 }}>
                Request submitted to the Mahallu office queue.
              </Alert>
            ) : null}
            {mutation.isError ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                Unable to submit request. Please try again.
              </Alert>
            ) : null}

            <Stack
              component="form"
              spacing={2}
              onSubmit={handleSubmit((values) => mutation.mutate(values))}
            >
              <TextField
                select
                fullWidth
                label="Category"
                defaultValue="Mahallu Membership Letter"
                {...register('category')}
                error={Boolean(errors.category)}
                helperText={errors.category?.message}
              >
                {CATEGORIES.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                fullWidth
                label="Subject"
                {...register('subject')}
                error={Boolean(errors.subject)}
                helperText={errors.subject?.message}
              />

              <TextField
                fullWidth
                multiline
                rows={4}
                label="Details"
                {...register('description')}
                error={Boolean(errors.description)}
                helperText={errors.description?.message}
              />

              <Button
                type="submit"
                variant="contained"
                disabled={mutation.isPending}
                startIcon={<Send size={16} />}
              >
                {mutation.isPending ? 'Submitting…' : 'Submit Request'}
              </Button>
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h3" sx={{ mb: 2 }}>
              Submitted Requests
            </Typography>
            {requestsQuery.isLoading ? (
              <Skeleton variant="rounded" height={200} />
            ) : requestsQuery.isError ? (
              <Alert severity="error" variant="outlined">
                Unable to load your service requests.
              </Alert>
            ) : (requestsQuery.data?.length ?? 0) === 0 ? (
              <Typography variant="body2" color="text.secondary">
                You have not submitted any service requests yet.
              </Typography>
            ) : (
              <Stack spacing={2}>
                {requestsQuery.data?.map((item) => (
                  <Paper key={item.id} sx={{ p: 2, bgcolor: '#fafcfb' }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                      <Typography variant="caption" color="primary.main" fontWeight={600}>
                        {item.category} · {new Date(item.createdAt).toLocaleDateString()}
                      </Typography>
                      <StatusChip status={item.status} />
                    </Stack>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {item.subject}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {item.description}
                    </Typography>
                    {item.resolutionNote ? (
                      <Alert severity="success" variant="outlined" sx={{ mt: 1.5, py: 0.5 }}>
                        <strong>Office Note:</strong> {item.resolutionNote}
                      </Alert>
                    ) : null}
                  </Paper>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
}
