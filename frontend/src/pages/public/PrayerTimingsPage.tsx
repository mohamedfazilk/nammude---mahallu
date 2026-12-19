import {
  Alert,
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
import { Clock } from 'lucide-react';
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
                  <TableCell>{mlName}</TableCell>
                  <TableCell>{adhan}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.75} alignItems="center" color="primary.main">
                      <Clock size={15} />
                      <Typography variant="body2" fontWeight={700} color="primary.main">
                        {iqamah}
                      </Typography>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Stack>
  );
}
