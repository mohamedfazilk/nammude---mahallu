import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Button,
  Grid,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { PageHeader } from '../../components/PageHeader';
import { PendingIntegrationBanner } from '../../components/PendingIntegrationBanner';
import { getMemberProfile, updateMemberProfile } from '../../services/member';

const profileSchema = z.object({
  phone: z.string().min(7, 'Enter a valid phone number'),
  occupation: z.string().max(120).optional(),
  bloodGroup: z.string().max(10).optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function MyProfilePage() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['member', 'profile'],
    queryFn: getMemberProfile,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { phone: '', occupation: '', bloodGroup: '' },
  });

  useEffect(() => {
    if (query.data) {
      reset({
        phone: query.data.phone ?? query.data.member?.phone ?? '',
        occupation: query.data.member?.occupation ?? '',
        bloodGroup: query.data.member?.bloodGroup ?? '',
      });
    }
  }, [query.data, reset]);

  const mutation = useMutation({
    mutationFn: updateMemberProfile,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['member', 'profile'] });
      await queryClient.invalidateQueries({ queryKey: ['member', 'family'] });
    },
  });

  const profile = query.data;

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="ACCOUNT & PROFILE"
        title="My Profile"
        subtitle="Manage your personal contact information within your Mahallu membership account."
      />

      <PendingIntegrationBanner
        title="Password change & email updates"
        description="Contact detail updates (phone, occupation, blood group) save directly to PostgreSQL. Self-service password reset and identity verification workflows are scheduled for the next phase."
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={240} />
      ) : query.isError || !profile ? (
        <Alert severity="error" variant="outlined">
          Unable to load your profile.
        </Alert>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={5}>
            <Paper sx={{ p: 3, height: '100%' }}>
              <Typography variant="h3" gutterBottom>
                Registered Identity
              </Typography>
              <Stack spacing={1.5} sx={{ mt: 2 }}>
                <div>
                  <Typography variant="caption" color="text.secondary">
                    Full Name
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {profile.fullName}
                  </Typography>
                </div>
                <div>
                  <Typography variant="caption" color="text.secondary">
                    Login Email
                  </Typography>
                  <Typography variant="body2">{profile.email}</Typography>
                </div>
                <div>
                  <Typography variant="caption" color="text.secondary">
                    Mahallu
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {profile.mahallu.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Reg: {profile.mahallu.registrationNumber}
                  </Typography>
                </div>
                {profile.member ? (
                  <div>
                    <Typography variant="caption" color="text.secondary">
                      Household
                    </Typography>
                    <Typography variant="body2">
                      {profile.member.family.houseName} ({profile.member.family.familyCode}) ·{' '}
                      {profile.member.family.wardName}
                    </Typography>
                  </div>
                ) : null}
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={7}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h3" gutterBottom>
                Update Contact Details
              </Typography>
              {mutation.isSuccess ? (
                <Alert severity="success" sx={{ mb: 2 }}>
                  Profile changes saved successfully.
                </Alert>
              ) : null}
              {mutation.isError ? (
                <Alert severity="error" sx={{ mb: 2 }}>
                  Unable to update profile.
                </Alert>
              ) : null}

              <Stack
                component="form"
                spacing={2}
                sx={{ mt: 2 }}
                onSubmit={handleSubmit((values) => mutation.mutate(values))}
              >
                <TextField
                  fullWidth
                  label="Phone Number"
                  {...register('phone')}
                  error={Boolean(errors.phone)}
                  helperText={errors.phone?.message}
                />
                <TextField
                  fullWidth
                  label="Occupation"
                  {...register('occupation')}
                  error={Boolean(errors.occupation)}
                  helperText={errors.occupation?.message}
                />
                <TextField
                  fullWidth
                  label="Blood Group"
                  {...register('bloodGroup')}
                  error={Boolean(errors.bloodGroup)}
                  helperText={errors.bloodGroup?.message}
                />
                <div>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={mutation.isPending}
                    startIcon={<Save size={16} />}
                  >
                    {mutation.isPending ? 'Saving…' : 'Save Changes'}
                  </Button>
                </div>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Stack>
  );
}
