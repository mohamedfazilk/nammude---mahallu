import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  Grid,
  Link,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  Clock,
  FileText,
  GraduationCap,
  HeartHandshake,
  Headset,
  MapPin,
  Sunrise,
  Timer,
  Wallet,
} from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  getPublicAnnouncements,
  getPublicCommittee,
  getPublicEvents,
  getPublicMahallu,
} from '../../services/public';

function parseTimeToMinutes(timeStr: string): number | null {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(timeStr.trim());
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

function getNextPrayerInfo(
  rows: Array<{ key: string; label: string; adhan: string; iqamah: string }>,
): { key: string; label: string; adhan: string; minutesAway: number } | null {
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  for (const row of rows) {
    const mins = parseTimeToMinutes(row.adhan);
    if (mins !== null && mins > nowMinutes) {
      return { key: row.key, label: row.label, adhan: row.adhan, minutesAway: mins - nowMinutes };
    }
  }
  const first = rows[0];
  const firstMins = first ? parseTimeToMinutes(first.adhan) : null;
  if (first && firstMins !== null) {
    return {
      key: first.key,
      label: first.label,
      adhan: first.adhan,
      minutesAway: 24 * 60 - nowMinutes + firstMins,
    };
  }
  return null;
}

function getInitials(name: string): string {
  const parts = name
    .replace(/[^A-Za-z\s]/g, '')
    .trim()
    .split(/\s+/);
  if (parts.length === 0) return 'NM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function HomePage() {
  const { locale } = useLanguage();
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

  const committeeQuery = useQuery({
    queryKey: ['public', 'committee'],
    queryFn: getPublicCommittee,
  });

  const mahallu = overviewQuery.data?.mahallu;
  const prayer = overviewQuery.data?.prayerTiming;

  const prayerRows = prayer
    ? [
      { key: 'fajr', label: 'Fajr • സുബ്ഹി', adhan: prayer.fajrAdhan, iqamah: prayer.fajrIqamah },
      {
        key: 'dhuhr',
        label: 'Dhuhr • ളുഹ്ർ',
        adhan: prayer.dhuhrAdhan,
        iqamah: prayer.dhuhrIqamah,
      },
      { key: 'asr', label: 'Asr • അസർ', adhan: prayer.asrAdhan, iqamah: prayer.asrIqamah },
      {
        key: 'maghrib',
        label: 'Maghrib • മഗ്രിബ്',
        adhan: prayer.maghribAdhan,
        iqamah: prayer.maghribIqamah,
      },
      { key: 'isha', label: 'Isha • ഇശാ', adhan: prayer.ishaAdhan, iqamah: prayer.ishaIqamah },
    ]
    : [];

  const nextPrayer = getNextPrayerInfo(prayerRows);
  const formattedToday = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const serviceCards = [
    {
      title: 'Pay Monthly Vari (മാസവരി)',
      description: 'View monthly household contributions and download instant Mahallu receipts.',
      to: isAuthenticated ? '/member/contributions' : '/login',
      icon: <Wallet size={20} />,
      accent: 'green' as const,
    },
    {
      title: 'Certificates (സർട്ടിഫിക്കറ്റുകൾ)',
      description: 'Apply for Nikah, Membership, Residency, or verification letters from the committee.',
      to: isAuthenticated ? '/member/requests' : '/login',
      icon: <FileText size={20} />,
      accent: 'green' as const,
    },
    {
      title: 'Madrasa Information (മദ്രസ)',
      description: 'Class timings, admission calendar, and academic notices for Darul Huda Madrasa.',
      to: '/announcements',
      icon: <GraduationCap size={20} />,
      accent: 'green' as const,
    },
    {
      title: 'Welfare Fund (ക്ഷേമനിധി)',
      description: 'Support medical aid, marriage assistance, and community food relief drives.',
      to: isAuthenticated ? '/member/requests' : '/contact',
      icon: <HeartHandshake size={20} />,
      accent: 'gold' as const,
    },
    {
      title: 'Assistance Requests',
      description: 'Confidentially request educational or medical support for registered families.',
      to: isAuthenticated ? '/member/requests' : '/login',
      icon: <Headset size={20} />,
      accent: 'green' as const,
    },
    {
      title: 'New Family Registration',
      description: 'Contact the Mahallu office to register your household in the digital register.',
      to: '/contact',
      icon: <BadgeCheck size={20} />,
      accent: 'green' as const,
    },
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Box
        component="section"
        sx={{
          bgcolor: '#F5F2E6',
          borderBottom: '1px solid #DCE5DE',
          py: { xs: 4, md: 6 },
        }}
      >
        <Container maxWidth="lg">
          {overviewQuery.isError ? (
            <Alert severity="warning" variant="outlined" sx={{ mb: 3 }}>
              Unable to reach the backend API right now. Live Mahallu records will appear once the
              API server and PostgreSQL database are connected.
            </Alert>
          ) : null}

          <Grid container spacing={{ xs: 4, md: 5 }} alignItems="center">
            <Grid item xs={12} lg={6}>
              <Stack spacing={2}>
                <Box>
                  <Chip
                    size="small"
                    icon={<MapPin size={14} color="#002117" />}
                    label={
                      mahallu
                        ? `${mahallu.masjidName} • ${mahallu.district}, Kerala`
                        : 'Alloor Juma Masjid • Malappuram, Kerala'
                    }
                    sx={{
                      bgcolor: '#E6F4EF',
                      color: '#002117',
                      fontWeight: 600,
                      px: 0.75,
                    }}
                  />
                </Box>

                <Typography variant="h1">
                  വിശ്വാസത്തിൽ ഒരുമിച്ച്, നന്മയിൽ കൈകോർക്കാം.
                </Typography>

                <Typography
                  sx={{
                    fontSize: '1.3rem',
                    fontWeight: 700,
                    color: '#064E3B',
                    fontFamily: '"Noto Sans Malayalam", sans-serif',
                    lineHeight: 1.5,
                  }}
                >
                  {mahallu?.nameMl ?? 'നമ്മുടെ മഹല്ല്'} — വിശ്വാസത്തിലും സേവനത്തിലും ഒരുമിച്ച്
                </Typography>

                <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 560 }}>
                  {mahallu?.aboutSummary ??
                    'Access daily prayer schedules, verified Mahallu announcements, certificate requests, and household contribution records in one trusted digital home.'}
                </Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 1 }}>
                  <Button
                    component={RouterLink}
                    to={isAuthenticated ? (isAdmin ? '/admin' : '/member') : '/login'}
                    variant="contained"
                    size="large"
                    endIcon={<ArrowRight size={17} />}
                    sx={{ minHeight: 46 }}
                  >
                    {isAuthenticated ? 'Open My Portal' : 'Explore Mahallu Services'}
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/prayer-timings"
                    variant="outlined"
                    size="large"
                    startIcon={<Clock size={17} />}
                    sx={{
                      minHeight: 46,
                      bgcolor: '#FFFFFF',
                      borderColor: '#DCE5DE',
                      color: '#064E3B',
                      '&:hover': { bgcolor: '#E6F4EF', borderColor: '#064E3B' },
                    }}
                  >
                    Today&apos;s Prayer Times
                  </Button>
                </Stack>
              </Stack>
            </Grid>

            <Grid item xs={12} lg={6}>
              <Paper sx={{ p: 1.25, bgcolor: '#FFFFFF', borderRadius: '16px' }}>
                <Box
                  component="img"
                  src="/images/alloor-juma-masjid.jpg"
                  alt={
                    mahallu
                      ? `${mahallu.masjidName} exterior view`
                      : 'Alloor Juma Masjid exterior view'
                  }
                  sx={{
                    width: '100%',
                    height: { xs: 240, sm: 320, md: 360 },
                    objectFit: 'cover',
                    borderRadius: '10px',
                    display: 'block',
                  }}
                />
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Daily Prayer Times & Jumu'ah Khutbah */}
      <Box component="section" sx={{ py: { xs: 5, md: 7 } }}>
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'flex-end' }}
            spacing={2}
            sx={{ mb: 4 }}
          >
            <div>
              <Typography variant="h2" gutterBottom>
                Daily Prayer Timings
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {formattedToday} •{' '}
                <Box component="span" sx={{ fontFamily: '"Noto Sans Malayalam", sans-serif' }}>
                  ഇന്നത്തെ നമസ്കാര സമയങ്ങൾ
                </Box>
              </Typography>
            </div>

            {nextPrayer ? (
              <Chip
                icon={<Timer size={16} color="#002018" />}
                label={`Next Prayer: ${nextPrayer.label.split('•')[0].trim()} in ${nextPrayer.minutesAway >= 60
                  ? `${Math.floor(nextPrayer.minutesAway / 60)}h ${nextPrayer.minutesAway % 60}m`
                  : `${nextPrayer.minutesAway} mins`
                  } (${nextPrayer.adhan})`}
                className="tabular-nums"
                sx={{
                  bgcolor: '#EAF3EC',
                  color: '#002018',
                  fontWeight: 600,
                  height: 36,
                  px: 0.75,
                }}
              />
            ) : null}
          </Stack>

          <Grid container spacing={3} alignItems="stretch">
            <Grid item xs={12} lg={7}>
              <Paper sx={{ p: { xs: 2, sm: 3 }, height: '100%' }}>
                <Stack spacing={1.5}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      px: 2,
                      py: 1.5,
                      borderRadius: '8px',
                      bgcolor: '#FFEFD1',
                      color: '#3E2E00',
                    }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Sunrise size={18} />
                      <Typography variant="subtitle2" sx={{ color: '#3E2E00', fontWeight: 600 }}>
                        Sunrise (ഉദയം)
                      </Typography>
                    </Stack>
                    <Typography
                      variant="subtitle2"
                      className="tabular-nums"
                      sx={{ color: '#3E2E00', fontWeight: 700 }}
                    >
                      06:34 AM
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: '1.3fr 1fr 1fr',
                      px: 2,
                      pt: 0.5,
                      color: 'text.secondary',
                    }}
                  >
                    <Typography variant="caption" fontWeight={600}>
                      Prayer (നമസ്കാരം)
                    </Typography>
                    <Typography variant="caption" fontWeight={600} align="center">
                      Adhan (ബാങ്ക്)
                    </Typography>
                    <Typography variant="caption" fontWeight={600} align="right">
                      Iqamah (ഇഖാമത്ത്)
                    </Typography>
                  </Box>

                  {overviewQuery.isLoading ? (
                    <Skeleton variant="rounded" height={240} />
                  ) : prayerRows.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
                      Prayer timings are currently unavailable.
                    </Typography>
                  ) : (
                    <Stack spacing={1}>
                      {prayerRows.map((row) => {
                        const isNext = nextPrayer?.key === row.key;
                        return (
                          <Box
                            key={row.key}
                            sx={{
                              display: 'grid',
                              gridTemplateColumns: '1.3fr 1fr 1fr',
                              alignItems: 'center',
                              px: 2,
                              py: 1.5,
                              borderRadius: '8px',
                              bgcolor: isNext ? '#126653' : '#F5F2E6',
                              color: isNext ? '#FFFFFF' : '#252D29',
                            }}
                          >
                            <Typography
                              variant="subtitle2"
                              sx={{ color: isNext ? '#FFFFFF' : '#252D29', fontWeight: 600 }}
                            >
                              {row.label}
                            </Typography>
                            <Typography
                              variant="body2"
                              align="center"
                              className="tabular-nums"
                              sx={{ color: isNext ? 'rgba(255,255,255,0.92)' : '#58605B' }}
                            >
                              {row.adhan}
                            </Typography>
                            <Typography
                              variant="subtitle2"
                              align="right"
                              className="tabular-nums"
                              sx={{ color: isNext ? '#FFFFFF' : '#252D29', fontWeight: 700 }}
                            >
                              {row.iqamah}
                            </Typography>
                          </Box>
                        );
                      })}
                    </Stack>
                  )}
                </Stack>
              </Paper>
            </Grid>

            <Grid item xs={12} lg={5}>
              <Paper
                sx={{
                  p: { xs: 3, sm: 3.5 },
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 2.5,
                }}
              >
                <Stack spacing={1.25} alignItems="center">
                  <Chip
                    size="small"
                    label="This Friday's Jumma Khutbah"
                    sx={{ bgcolor: '#E6F4EF', color: '#002117', fontWeight: 600 }}
                  />
                  <Typography variant="h3" sx={{ fontSize: '1.25rem' }}>
                    Building Compassionate Neighbourhoods
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ fontFamily: '"Noto Sans Malayalam", sans-serif', color: '#58605B' }}
                  >
                    അയൽവാസികളോടുള്ള കടമകളും സാമൂഹിക ഐക്യവും
                  </Typography>
                </Stack>

                <Stack spacing={1} alignItems="center">
                  <Avatar
                    src="/images/usthad-basheer-baqawi.jpg"
                    alt={mahallu?.khatheebName ?? 'Usthad Basheer Baqawi'}
                    sx={{
                      width: 96,
                      height: 96,
                      bgcolor: '#E6F4EF',
                      color: '#064E3B',
                      fontWeight: 700,
                      fontSize: '1.5rem',
                      border: '2px solid #D1AD55',
                    }}
                  >
                    {getInitials(mahallu?.khatheebName ?? 'Usthad Basheer Baqawi')}
                  </Avatar>
                  <div>
                    <Typography variant="subtitle1" fontWeight={700} color="#252D29">
                      {mahallu?.khatheebName ?? 'Usthad Basheer Baqawi'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Chief Imam &amp; Khatib, {mahallu?.masjidName ?? 'Alloor Juma Masjid'}
                    </Typography>
                  </div>
                </Stack>

                <Box
                  sx={{
                    width: '100%',
                    bgcolor: '#064E3B',
                    color: '#FFFFFF',
                    borderRadius: '10px',
                    px: 2.5,
                    py: 1.75,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Typography variant="subtitle2" sx={{ color: '#FFFFFF' }}>
                    Jumma Khutbah Begins
                  </Typography>
                  <Typography
                    variant="h3"
                    className="tabular-nums"
                    sx={{ color: '#D1AD55', fontWeight: 700 }}
                  >
                    {prayer?.jumuahKhutbah ?? '12:30 PM'}
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Mahallu Services & Quick Links */}
      <Box
        component="section"
        sx={{
          bgcolor: '#F5F2E6',
          borderTop: '1px solid #DCE5DE',
          borderBottom: '1px solid #DCE5DE',
          py: { xs: 5, md: 7 },
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ mb: 4 }}>
            <Typography variant="h2" gutterBottom>
              Mahallu Services &amp; Quick Links
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Essential services for registered Mahallu families —{' '}
              <Box component="span" sx={{ fontFamily: '"Noto Sans Malayalam", sans-serif' }}>
                പ്രധാന സേവനങ്ങൾ
              </Box>
            </Typography>
          </Box>

          <Grid container spacing={2.5} alignItems="stretch">
            {serviceCards.map((service) => (
              <Grid item xs={12} sm={6} lg={4} key={service.title}>
                <Paper
                  component={RouterLink}
                  to={service.to}
                  sx={{
                    p: 3,
                    height: '100%',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 2,
                    textDecoration: 'none',
                    color: 'inherit',
                    transition: 'border-color 120ms ease-out',
                    '&:hover': { borderColor: '#064E3B' },
                  }}
                >
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: '8px',
                      bgcolor: service.accent === 'gold' ? '#FFEFD1' : '#E6F4EF',
                      color: service.accent === 'gold' ? '#3E2E00' : '#064E3B',
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {service.icon}
                  </Box>
                  <div>
                    <Typography variant="subtitle1" fontWeight={600} color="#252D29" gutterBottom>
                      {service.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {service.description}
                    </Typography>
                  </div>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Latest Announcements & Upcoming Events */}
      <Box component="section" sx={{ py: { xs: 5, md: 7 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} lg={6}>
              <Stack spacing={2.5}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="h2" sx={{ fontSize: '1.5rem' }}>
                    Latest Announcements (അറിയിപ്പുകൾ)
                  </Typography>
                  <Link
                    component={RouterLink}
                    to="/announcements"
                    underline="hover"
                    sx={{ fontWeight: 600, fontSize: '0.875rem', color: '#064E3B' }}
                  >
                    View all
                  </Link>
                </Stack>

                {announcementsQuery.isLoading ? (
                  <Skeleton variant="rounded" height={220} />
                ) : (announcementsQuery.data?.length ?? 0) === 0 ? (
                  <Paper sx={{ p: 3 }}>
                    <Typography variant="body2" color="text.secondary">
                      No public announcements available.
                    </Typography>
                  </Paper>
                ) : (
                  <Stack spacing={2}>
                    {announcementsQuery.data?.slice(0, 2).map((item) => (
                      <Paper key={item.id} sx={{ p: 3 }}>
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          sx={{ mb: 1 }}
                        >
                          <Chip
                            size="small"
                            label={item.isPinned ? 'Important Notice' : item.category}
                            sx={{
                              bgcolor: item.isPinned ? '#FFEFD1' : '#E9F3EC',
                              color: item.isPinned ? '#3E2E00' : '#002117',
                              fontWeight: 600,
                            }}
                          />
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            className="tabular-nums"
                          >
                            {new Date(item.publishedAt).toLocaleDateString()}
                          </Typography>
                        </Stack>
                        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                          {locale === 'ml' && item.titleMl ? item.titleMl : item.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {item.summary}
                        </Typography>
                      </Paper>
                    ))}
                  </Stack>
                )}
              </Stack>
            </Grid>

            <Grid item xs={12} lg={6}>
              <Stack spacing={2.5}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="h2" sx={{ fontSize: '1.5rem' }}>
                    Upcoming Events (പരിപാടികൾ)
                  </Typography>
                  <Link
                    component={RouterLink}
                    to="/events"
                    underline="hover"
                    sx={{ fontWeight: 600, fontSize: '0.875rem', color: '#064E3B' }}
                  >
                    View calendar
                  </Link>
                </Stack>

                {eventsQuery.isLoading ? (
                  <Skeleton variant="rounded" height={220} />
                ) : (eventsQuery.data?.length ?? 0) === 0 ? (
                  <Paper sx={{ p: 3 }}>
                    <Typography variant="body2" color="text.secondary">
                      No upcoming public events scheduled.
                    </Typography>
                  </Paper>
                ) : (
                  <Grid container spacing={2} alignItems="stretch">
                    {eventsQuery.data?.slice(0, 2).map((ev) => (
                      <Grid item xs={12} sm={6} key={ev.id}>
                        <Paper
                          sx={{
                            p: 2.5,
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            gap: 1.5,
                          }}
                        >
                          <div>
                            <Stack
                              direction="row"
                              spacing={0.75}
                              alignItems="center"
                              sx={{ color: '#064E3B', mb: 1 }}
                            >
                              <Calendar size={15} />
                              <Typography
                                variant="caption"
                                fontWeight={700}
                                color="#064E3B"
                                className="tabular-nums"
                              >
                                {new Date(ev.startsAt).toLocaleDateString()} •{' '}
                                {new Date(ev.startsAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </Typography>
                            </Stack>
                            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                              {locale === 'ml' && ev.titleMl ? ev.titleMl : ev.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {ev.description}
                            </Typography>
                          </div>
                          <Stack
                            direction="row"
                            spacing={0.75}
                            alignItems="center"
                            sx={{ pt: 1, borderTop: '1px solid #EFECE0', color: 'text.secondary' }}
                          >
                            <MapPin size={14} color="#064E3B" />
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
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Executive Committee Preview */}
      <Box
        component="section"
        sx={{
          bgcolor: '#F5F2E6',
          borderTop: '1px solid #DCE5DE',
          py: { xs: 5, md: 7 },
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'flex-end' }}
            spacing={2}
            sx={{ mb: 4 }}
          >
            <div>
              <Typography variant="h2" gutterBottom>
                Mahallu Executive Committee
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Term 2025 – 2028 • Elected Office Bearers
              </Typography>
            </div>
            <Button component={RouterLink} to="/committee" variant="outlined" sx={{ bgcolor: '#FFFFFF' }}>
              All Committee Members
            </Button>
          </Stack>

          {committeeQuery.isLoading ? (
            <Skeleton variant="rounded" height={120} />
          ) : (
            <Grid container spacing={2.5} alignItems="stretch">
              {committeeQuery.data?.slice(0, 3).map((member, index) => {
                const avatarStyles = [
                  { bgcolor: '#064E3B', color: '#FFFFFF' },
                  { bgcolor: '#126653', color: '#FFFFFF' },
                  { bgcolor: '#D1AD55', color: '#251A00' },
                ][index % 3];

                return (
                  <Grid item xs={12} md={4} key={member.id}>
                    <Paper
                      sx={{
                        p: 2.5,
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 48,
                          height: 48,
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          ...avatarStyles,
                        }}
                      >
                        {getInitials(member.name)}
                      </Avatar>
                      <div>
                        <Typography variant="caption" color="#064E3B" fontWeight={700}>
                          {locale === 'ml' && member.roleTitleMl
                            ? member.roleTitleMl
                            : member.roleTitle}
                        </Typography>
                        <Typography variant="subtitle1" fontWeight={600}>
                          {locale === 'ml' && member.nameMl ? member.nameMl : member.name}
                        </Typography>
                        {member.phonePublic ? (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            className="tabular-nums"
                          >
                            {member.phonePublic}
                          </Typography>
                        ) : null}
                      </div>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </Container>
      </Box>
    </Box>
  );
}
