import { Alert, Chip, Grid, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Calendar, MapPin } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { useLanguage } from '../../i18n/LanguageContext';
import { getPublicEvents } from '../../services/public';

export function EventsPage() {
  const { locale } = useLanguage();
  const query = useQuery({
    queryKey: ['public', 'events'],
    queryFn: getPublicEvents,
  });

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow={locale === 'ml' ? 'പരിപാടികൾ' : 'COMMUNITY CALENDAR'}
        title={locale === 'ml' ? 'വരാനിരിക്കുന്ന പരിപാടികൾ' : 'Mahallu Events'}
        subtitle="Community gatherings, workshops, health camps, and general body meetings."
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={220} />
      ) : query.isError ? (
        <Alert severity="warning" variant="outlined">
          Unable to load events from the backend API.
        </Alert>
      ) : (query.data?.length ?? 0) === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            No public events scheduled at this time.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={2.5}>
          {query.data?.map((ev) => (
            <Grid item xs={12} md={6} key={ev.id}>
              <Paper sx={{ p: 3, height: '100%' }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                  <Chip
                    size="small"
                    icon={<Calendar size={13} />}
                    label={new Date(ev.startsAt).toLocaleDateString()}
                    color="primary"
                    variant="outlined"
                  />
                  <Typography variant="caption" color="text.secondary">
                    {new Date(ev.startsAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    –{' '}
                    {new Date(ev.endsAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Typography>
                </Stack>
                <Typography variant="h3" gutterBottom>
                  {locale === 'ml' && ev.titleMl ? ev.titleMl : ev.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {ev.description}
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center" color="text.secondary">
                  <MapPin size={15} color="#176344" />
                  <Typography variant="caption" fontWeight={600}>
                    {ev.venue}
                  </Typography>
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </Stack>
  );
}
