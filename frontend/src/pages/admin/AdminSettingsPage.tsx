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
import { PageHeader } from '../../components/PageHeader';
import {
  getAdminSettings,
  updateAdminPrayerTimings,
  updateAdminSettings,
} from '../../services/admin';

interface ProfileFormValues {
  name: string;
  nameMl: string;
  tagline: string;
  taglineMl: string;
  masjidName: string;
  khatheebName: string;
  address: string;
  district: string;
  pincode: string;
  phone: string;
  email: string;
  officeHours: string;
}

interface PrayerFormValues {
  fajrAdhan: string;
  fajrIqamah: string;
  dhuhrAdhan: string;
  dhuhrIqamah: string;
  asrAdhan: string;
  asrIqamah: string;
  maghribAdhan: string;
  maghribIqamah: string;
  ishaAdhan: string;
  ishaIqamah: string;
  jumuahKhutbah: string;
  jumuahIqamah: string;
  effectiveLabel: string;
}

export function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: getAdminSettings,
  });

  const profileForm = useForm<ProfileFormValues>({
    defaultValues: {
      name: '',
      nameMl: '',
      tagline: '',
      taglineMl: '',
      masjidName: '',
      khatheebName: '',
      address: '',
      district: '',
      pincode: '',
      phone: '',
      email: '',
      officeHours: '',
    },
  });

  const prayerForm = useForm<PrayerFormValues>({
    defaultValues: {
      fajrAdhan: '',
      fajrIqamah: '',
      dhuhrAdhan: '',
      dhuhrIqamah: '',
      asrAdhan: '',
      asrIqamah: '',
      maghribAdhan: '',
      maghribIqamah: '',
      ishaAdhan: '',
      ishaIqamah: '',
      jumuahKhutbah: '',
      jumuahIqamah: '',
      effectiveLabel: '',
    },
  });

  useEffect(() => {
    if (query.data) {
      profileForm.reset({
        name: query.data.name,
        nameMl: query.data.nameMl,
        tagline: query.data.tagline,
        taglineMl: query.data.taglineMl,
        masjidName: query.data.masjidName,
        khatheebName: query.data.khatheebName,
        address: query.data.address,
        district: query.data.district,
        pincode: query.data.pincode,
        phone: query.data.phone,
        email: query.data.email,
        officeHours: query.data.officeHours,
      });
      if (query.data.prayerTiming) {
        prayerForm.reset({
          fajrAdhan: query.data.prayerTiming.fajrAdhan,
          fajrIqamah: query.data.prayerTiming.fajrIqamah,
          dhuhrAdhan: query.data.prayerTiming.dhuhrAdhan,
          dhuhrIqamah: query.data.prayerTiming.dhuhrIqamah,
          asrAdhan: query.data.prayerTiming.asrAdhan,
          asrIqamah: query.data.prayerTiming.asrIqamah,
          maghribAdhan: query.data.prayerTiming.maghribAdhan,
          maghribIqamah: query.data.prayerTiming.maghribIqamah,
          ishaAdhan: query.data.prayerTiming.ishaAdhan,
          ishaIqamah: query.data.prayerTiming.ishaIqamah,
          jumuahKhutbah: query.data.prayerTiming.jumuahKhutbah,
          jumuahIqamah: query.data.prayerTiming.jumuahIqamah,
          effectiveLabel: query.data.prayerTiming.effectiveLabel,
        });
      }
    }
  }, [query.data, profileForm, prayerForm]);

  const invalidateAll = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
    await queryClient.invalidateQueries({ queryKey: ['public', 'mahallu'] });
  };

  const saveProfileMutation = useMutation({
    mutationFn: updateAdminSettings,
    onSuccess: invalidateAll,
  });

  const savePrayerMutation = useMutation({
    mutationFn: updateAdminPrayerTimings,
    onSuccess: invalidateAll,
  });

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="TENANT CONFIGURATION"
        title="Settings & Prayer Timings"
        subtitle="Update your Mahallu public profile, office details, and daily masjid Adhan/Iqamah schedule."
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={240} />
      ) : query.isError || !query.data ? (
        <Alert severity="error" variant="outlined">
          Unable to load tenant settings.
        </Alert>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h3" gutterBottom>
                Mahallu Profile &amp; Contact
              </Typography>
              {saveProfileMutation.isSuccess ? (
                <Alert severity="success" sx={{ mb: 2 }}>
                  Mahallu profile saved.
                </Alert>
              ) : null}
              <Stack
                component="form"
                spacing={2}
                sx={{ mt: 2 }}
                onSubmit={profileForm.handleSubmit((values) => saveProfileMutation.mutate(values))}
              >
                <TextField fullWidth size="small" label="Mahallu Name (EN)" {...profileForm.register('name')} />
                <TextField fullWidth size="small" label="Mahallu Name (ML)" {...profileForm.register('nameMl')} />
                <TextField fullWidth size="small" label="Tagline (EN)" {...profileForm.register('tagline')} />
                <TextField fullWidth size="small" label="Tagline (ML)" {...profileForm.register('taglineMl')} />
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth size="small" label="Masjid Name" {...profileForm.register('masjidName')} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth size="small" label="Chief Khatheeb" {...profileForm.register('khatheebName')} />
                  </Grid>
                </Grid>
                <TextField fullWidth size="small" label="Address" {...profileForm.register('address')} />
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth size="small" label="District" {...profileForm.register('district')} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth size="small" label="Pincode" {...profileForm.register('pincode')} />
                  </Grid>
                </Grid>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth size="small" label="Office Phone" {...profileForm.register('phone')} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth size="small" label="Office Email" {...profileForm.register('email')} />
                  </Grid>
                </Grid>
                <TextField fullWidth size="small" label="Office Hours" {...profileForm.register('officeHours')} />
                <div>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={saveProfileMutation.isPending}
                    startIcon={<Save size={16} />}
                  >
                    {saveProfileMutation.isPending ? 'Saving…' : 'Save Mahallu Profile'}
                  </Button>
                </div>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h3" gutterBottom>
                Masjid Prayer Timetable
              </Typography>
              {savePrayerMutation.isSuccess ? (
                <Alert severity="success" sx={{ mb: 2 }}>
                  Prayer timings updated live on public website.
                </Alert>
              ) : null}
              <Stack
                component="form"
                spacing={2}
                sx={{ mt: 2 }}
                onSubmit={prayerForm.handleSubmit((values) => savePrayerMutation.mutate(values))}
              >
                <TextField
                  fullWidth
                  size="small"
                  label="Effective Schedule Note"
                  {...prayerForm.register('effectiveLabel')}
                />
                {(
                  [
                    ['Fajr', 'fajrAdhan', 'fajrIqamah'],
                    ['Dhuhr', 'dhuhrAdhan', 'dhuhrIqamah'],
                    ['Asr', 'asrAdhan', 'asrIqamah'],
                    ['Maghrib', 'maghribAdhan', 'maghribIqamah'],
                    ['Isha', 'ishaAdhan', 'ishaIqamah'],
                    ["Jumu'ah", 'jumuahKhutbah', 'jumuahIqamah'],
                  ] as const
                ).map(([label, adhanField, iqamahField]) => (
                  <Grid container spacing={2} key={label}>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        size="small"
                        label={`${label} ${label === "Jumu'ah" ? 'Khutbah' : 'Adhan'}`}
                        {...prayerForm.register(adhanField)}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        size="small"
                        label={`${label} Iqamah`}
                        {...prayerForm.register(iqamahField)}
                      />
                    </Grid>
                  </Grid>
                ))}
                <div>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={savePrayerMutation.isPending}
                    startIcon={<Save size={16} />}
                  >
                    {savePrayerMutation.isPending ? 'Saving…' : 'Save Prayer Timings'}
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
