import { Alert, Grid, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '../../components/PageHeader';
import { PendingIntegrationBanner } from '../../components/PendingIntegrationBanner';
import { getAdminSettings } from '../../services/admin';

export function AdminSettingsPage() {
  const query = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: getAdminSettings,
  });

  const data = query.data;

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow="TENANT CONFIGURATION"
        title="Settings"
        subtitle="Mahallu tenant profile, office details, and masjid prayer timetable configuration."
      />

      <PendingIntegrationBanner
        title="Settings & prayer timetable editor pending"
        description="Tenant configuration is loaded live from PostgreSQL. Editing Mahallu profile fields, prayer times, and RBAC permission matrices will be enabled in the configuration phase."
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={240} />
      ) : query.isError || !data ? (
        <Alert severity="error" variant="outlined">
          Unable to load tenant settings.
        </Alert>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, height: '100%' }}>
              <Typography variant="h3" gutterBottom>
                Mahallu Profile
              </Typography>
              <Stack spacing={1.25} sx={{ mt: 2 }}>
                <Typography variant="body2">
                  <strong>English Name:</strong> {data.name}
                </Typography>
                <Typography variant="body2">
                  <strong>Malayalam Name:</strong> {data.nameMl}
                </Typography>
                <Typography variant="body2">
                  <strong>Tenant Slug:</strong> {data.slug}
                </Typography>
                <Typography variant="body2">
                  <strong>Registration No.:</strong> {data.registrationNumber}
                </Typography>
                <Typography variant="body2">
                  <strong>Central Masjid:</strong> {data.masjidName}
                </Typography>
                <Typography variant="body2">
                  <strong>Chief Khatheeb:</strong> {data.khatheebName}
                </Typography>
                <Typography variant="body2">
                  <strong>Address:</strong> {data.address}, {data.district} – {data.pincode}
                </Typography>
                <Typography variant="body2">
                  <strong>Office Hours:</strong> {data.officeHours}
                </Typography>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, height: '100%' }}>
              <Typography variant="h3" gutterBottom>
                Active Prayer Timetable
              </Typography>
              {data.prayerTiming ? (
                <Stack spacing={1.25} sx={{ mt: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    {data.prayerTiming.effectiveLabel}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Fajr:</strong> {data.prayerTiming.fajrAdhan} /{' '}
                    {data.prayerTiming.fajrIqamah}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Dhuhr:</strong> {data.prayerTiming.dhuhrAdhan} /{' '}
                    {data.prayerTiming.dhuhrIqamah}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Asr:</strong> {data.prayerTiming.asrAdhan} /{' '}
                    {data.prayerTiming.asrIqamah}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Maghrib:</strong> {data.prayerTiming.maghribAdhan} /{' '}
                    {data.prayerTiming.maghribIqamah}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Isha:</strong> {data.prayerTiming.ishaAdhan} /{' '}
                    {data.prayerTiming.ishaIqamah}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Jumu&apos;ah:</strong> {data.prayerTiming.jumuahKhutbah} /{' '}
                    {data.prayerTiming.jumuahIqamah}
                  </Typography>
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No prayer timetable configured.
                </Typography>
              )}
            </Paper>
          </Grid>
        </Grid>
      )}
    </Stack>
  );
}
