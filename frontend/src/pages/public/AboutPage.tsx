import { Alert, Grid, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '../../components/PageHeader';
import { useLanguage } from '../../i18n/LanguageContext';
import { getPublicMahallu } from '../../services/public';

export function AboutPage() {
  const { locale } = useLanguage();
  const query = useQuery({
    queryKey: ['public', 'mahallu'],
    queryFn: getPublicMahallu,
  });

  const mahallu = query.data?.mahallu;

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow={locale === 'ml' ? 'മഹല്ല് വിവരണം' : 'ABOUT MAHALLU'}
        title={mahallu ? (locale === 'ml' ? mahallu.nameMl : mahallu.name) : 'About Mahallu'}
        subtitle={mahallu?.tagline}
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={220} />
      ) : query.isError || !mahallu ? (
        <Alert severity="warning" variant="outlined">
          Unable to load Mahallu profile from the backend API.
        </Alert>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h3" gutterBottom>
                Community Heritage & Mission
              </Typography>
              <Typography variant="body1" paragraph>
                {mahallu.aboutSummary}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {mahallu.aboutHistory}
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h3" gutterBottom>
                Institution Profile
              </Typography>
              <Stack spacing={1.5}>
                <div>
                  <Typography variant="caption" color="text.secondary">
                    Central Masjid
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {mahallu.masjidName}
                  </Typography>
                </div>
                <div>
                  <Typography variant="caption" color="text.secondary">
                    Chief Khatheeb
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {mahallu.khatheebName}
                  </Typography>
                </div>
                <div>
                  <Typography variant="caption" color="text.secondary">
                    Wakf / Registration No.
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {mahallu.registrationNumber}
                  </Typography>
                </div>
                <div>
                  <Typography variant="caption" color="text.secondary">
                    District & Pincode
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {mahallu.district}, Kerala – {mahallu.pincode}
                  </Typography>
                </div>
                <div>
                  <Typography variant="caption" color="text.secondary">
                    Office Hours
                  </Typography>
                  <Typography variant="body2">{mahallu.officeHours}</Typography>
                </div>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Stack>
  );
}
