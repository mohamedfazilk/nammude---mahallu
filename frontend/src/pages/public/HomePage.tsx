import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Bell, Calendar, Clock, MapPin, Phone, Users } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  getPublicAnnouncements,
  getPublicEvents,
  getPublicMahallu,
} from '../../services/public';

export function HomePage() {
  const { t, locale } = useLanguage();
  const { isAuthenticated, isAdmin } = useAuth();

  const overviewQuery = useQuery({
    queryKey: ['public', 'mahallu'],
    queryFn: getPublicMahallu,
  });

  const announcementsQuery = useQuery({
    queryKey: ['public', 'announcements'],
    queryFn: getPublicAnnouncements,
  });

  const eventsQuery = useQuery({
    queryKey: ['public', 'events'],
    queryFn: getPublicEvents,
  });

  const mahallu = overviewQuery.data?.mahallu;
  const prayer = overviewQuery.data?.prayerTiming;
  const stats = overviewQuery.data?.publicStats;

  return (
    <Stack spacing={4}>
      <Paper sx={{ p: { xs: 3, md: 4.5 }, bgcolor: '#ffffff' }}>
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            color: 'primary.main',
            fontWeight: 700,
            letterSpacing: '0.08em',
            mb: 1,
          }}
        >
          {t.home.eyebrow} · {locale === 'ml' ? 'കേരളം' : 'KERALA'}
        </Typography>

        {overviewQuery.isLoading ? (
          <Stack spacing={1.5}>
            <Skeleton variant="text" width="70%" height={44} />
            <Skeleton variant="text" width="90%" height={24} />
          </Stack>
        ) : overviewQuery.isError || !mahallu ? (
          <Alert severity="warning" variant="outlined">
            Unable to load Mahallu details from the backend API right now. Please verify the API
            server and PostgreSQL database connection.
          </Alert>
        ) : (
          <>
            <Typography variant="h1" sx={{ mb: 1 }}>
              {locale === 'ml' ? mahallu.nameMl : mahallu.name}
            </Typography>
            <Typography variant="subtitle1" sx={{ mb: 2, color: 'text.secondary', maxWidth: 740 }}>
              {locale === 'ml' ? mahallu.taglineMl : mahallu.tagline}
            </Typography>
            <Typography variant="body1" sx={{ mb: 3, maxWidth: 780, color: 'text.secondary' }}>
              {mahallu.aboutSummary}
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 3 }}>
              <Button
                component={RouterLink}
                to={isAuthenticated ? (isAdmin ? '/admin' : '/member') : '/login'}
                variant="contained"
                endIcon={<ArrowRight size={16} />}
              >
                {isAuthenticated
                  ? isAdmin
                    ? t.nav.adminPortal
                    : t.nav.memberPortal
                  : t.home.portalCta}
              </Button>
              <Button
                component={RouterLink}
                to="/contact"
                variant="outlined"
                startIcon={<Phone size={16} />}
              >
                {t.home.contactCta}
              </Button>
            </Stack>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2.5}
              sx={{ pt: 2.5, borderTop: '1px solid #edf2ef', color: 'text.secondary' }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <MapPin size={16} color="#176344" />
                <Typography variant="body2">
                  {mahallu.address} – {mahallu.pincode}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <Users size={16} color="#176344" />
                <Typography variant="body2">
                  Reg: {mahallu.registrationNumber} · {stats?.committeeMembers ?? 0} Committee Members
                </Typography>
              </Stack>
            </Stack>
          </>
        )}
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Clock size={18} color="#176344" />
                <Typography variant="h3">{t.home.prayerTitle}</Typography>
              </Stack>
              <Button component={RouterLink} to="/prayer-timings" size="small">
                {t.home.viewAll}
              </Button>
            </Stack>

            {prayer ? (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Prayer</TableCell>
                    <TableCell>Adhan</TableCell>
                    <TableCell>Iqamah</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[
                    ['Fajr', prayer.fajrAdhan, prayer.fajrIqamah],
                    ['Dhuhr', prayer.dhuhrAdhan, prayer.dhuhrIqamah],
                    ['Asr', prayer.asrAdhan, prayer.asrIqamah],
                    ['Maghrib', prayer.maghribAdhan, prayer.maghribIqamah],
                    ['Isha', prayer.ishaAdhan, prayer.ishaIqamah],
                    ["Jumu'ah", prayer.jumuahKhutbah, prayer.jumuahIqamah],
                  ].map(([name, adhan, iqamah]) => (
                    <TableRow key={name}>
                      <TableCell sx={{ fontWeight: 600 }}>{name}</TableCell>
                      <TableCell>{adhan}</TableCell>
                      <TableCell sx={{ color: 'primary.main', fontWeight: 600 }}>{iqamah}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Prayer timetable unavailable.
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Bell size={18} color="#176344" />
                <Typography variant="h3">{t.home.announcementsTitle}</Typography>
              </Stack>
              <Button component={RouterLink} to="/announcements" size="small">
                {t.home.viewAll}
              </Button>
            </Stack>

            {announcementsQuery.isLoading ? (
              <Skeleton variant="rounded" height={140} />
            ) : (announcementsQuery.data?.length ?? 0) === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No public announcements available.
              </Typography>
            ) : (
              <Stack spacing={2}>
                {announcementsQuery.data?.slice(0, 3).map((item) => (
                  <Box
                    key={item.id}
                    sx={{ pb: 2, borderBottom: '1px solid #edf2ef', '&:last-child': { pb: 0, borderBottom: 'none' } }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                      <Chip size="small" label={item.category} variant="outlined" />
                      <Typography variant="caption" color="text.secondary">
                        {new Date(item.publishedAt).toLocaleDateString()}
                      </Typography>
                    </Stack>
                    <Typography variant="subtitle2" fontWeight={600}>
                      {locale === 'ml' && item.titleMl ? item.titleMl : item.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item.summary}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Calendar size={18} color="#176344" />
            <Typography variant="h3">{t.home.eventsTitle}</Typography>
          </Stack>
          <Button component={RouterLink} to="/events" size="small">
            {t.home.viewAll}
          </Button>
        </Stack>

        {eventsQuery.isLoading ? (
          <Skeleton variant="rounded" height={100} />
        ) : (eventsQuery.data?.length ?? 0) === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No upcoming public events scheduled.
          </Typography>
        ) : (
          <Grid container spacing={2}>
            {eventsQuery.data?.slice(0, 3).map((ev) => (
              <Grid item xs={12} md={4} key={ev.id}>
                <Box sx={{ p: 2, border: '1px solid #e6ede9', borderRadius: 2, height: '100%' }}>
                  <Typography variant="caption" color="primary.main" fontWeight={600}>
                    {new Date(ev.startsAt).toLocaleDateString()} ·{' '}
                    {new Date(ev.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 0.5, mb: 0.75 }}>
                    {locale === 'ml' && ev.titleMl ? ev.titleMl : ev.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {ev.description}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Venue: {ev.venue}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        )}
      </Paper>
    </Stack>
  );
}
