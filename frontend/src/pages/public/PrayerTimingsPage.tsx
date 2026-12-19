import {
  Alert,
  Box,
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
import { Clock, Sunrise } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { useLanguage } from '../../i18n/LanguageContext';
import { getPublicMahallu } from '../../services/public';

export function PrayerTimingsPage() {
  const { locale } = useLanguage();
  const query = useQuery({
    queryKey: ['public', 'mahallu'],
    queryFn: getPublicMahallu,
  });

  const prayer = query.data?.prayerTiming;
  const mahallu = query.data?.mahallu;

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow={locale === 'ml' ? 'ജമാഅത്ത് സമയം' : 'DAILY CONGREGATION'}
        title={locale === 'ml' ? 'നിസ്കാര സമയപ്പട്ടിക' : 'Masjid Prayer Timings'}
        subtitle={
          mahallu
            ? `${mahallu.masjidName} · ${prayer?.effectiveLabel ?? ''}`
            : 'Daily Adhan and Iqamah schedule'
        }
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={280} />
      ) : query.isError || !prayer ? (
        <Alert severity="warning" variant="outlined">
          Unable to load prayer timings from the backend API.
        </Alert>
      ) : (
        <Stack spacing={2.5}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2.5,
              py: 1.75,
              borderRadius: '10px',
              bgcolor: '#FFEFD1',
              border: '1px solid #EBD7A7',
              color: '#3E2E00',
            }}
          >
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Sunrise size={20} />
              <Typography variant="subtitle1" sx={{ color: '#3E2E00', fontWeight: 700 }}>
                Sunrise (ഉദയം)
              </Typography>
            </Stack>
            <Typography
              variant="subtitle1"
              className="tabular-nums"
              sx={{ color: '#3E2E00', fontWeight: 700 }}
            >
              06:34 AM
            </Typography>
          </Box>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Prayer</TableCell>
                  <TableCell>Malayalam</TableCell>
                  <TableCell>Adhan / Khutbah</TableCell>
                  <TableCell>Iqamah</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {[
                  ['Fajr', 'സുബ്ഹി', prayer.fajrAdhan, prayer.fajrIqamah],
                  ['Dhuhr', 'ളുഹ്ർ', prayer.dhuhrAdhan, prayer.dhuhrIqamah],
                  ['Asr', 'അസർ', prayer.asrAdhan, prayer.asrIqamah],
                  ['Maghrib', 'മഗ്‌രിബ്', prayer.maghribAdhan, prayer.maghribIqamah],
                  ['Isha', 'ഇശാ', prayer.ishaAdhan, prayer.ishaIqamah],
                  ["Jumu'ah (Friday)", 'ജുമുഅ', prayer.jumuahKhutbah, prayer.jumuahIqamah],
                ].map(([name, mlName, adhan, iqamah]) => (
                  <TableRow key={name}>
                    <TableCell sx={{ fontWeight: 600 }}>{name}</TableCell>
                    <TableCell sx={{ fontFamily: '"Noto Sans Malayalam", sans-serif' }}>
                      {mlName}
                    </TableCell>
                    <TableCell className="tabular-nums">{adhan}</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.75} alignItems="center" color="#064E3B">
                        <Clock size={15} />
                        <Typography
                          variant="body2"
                          fontWeight={700}
                          color="#064E3B"
                          className="tabular-nums"
                        >
                          {iqamah}
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Stack>
      )}
    </Stack>
  );
}
