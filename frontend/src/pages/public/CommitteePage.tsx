import {
  Alert,
  Chip,
  Grid,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Mail, Phone } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { useLanguage } from '../../i18n/LanguageContext';
import { getPublicCommittee } from '../../services/public';

export function CommitteePage() {
  const { locale } = useLanguage();
  const query = useQuery({
    queryKey: ['public', 'committee'],
    queryFn: getPublicCommittee,
  });

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow={locale === 'ml' ? 'ഭരണസമിതി' : 'GOVERNANCE'}
        title={locale === 'ml' ? 'മഹല്ല് കമ്മിറ്റി അംഗങ്ങൾ' : 'Mahallu Committee Members'}
        subtitle="Elected office bearers and conveners serving the Mahallu community. Only publicly opt-in office contacts are displayed."
      />

      {query.isLoading ? (
        <Skeleton variant="rounded" height={240} />
      ) : query.isError ? (
        <Alert severity="warning" variant="outlined">
          Unable to load committee directory from the backend API.
        </Alert>
      ) : (
        <Grid container spacing={2.5}>
          {query.data?.map((member) => (
            <Grid item xs={12} sm={6} md={4} key={member.id}>
              <Paper sx={{ p: 2.5, height: '100%' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                  <Chip size="small" label={member.termLabel} variant="outlined" />
                </Stack>
                <Typography variant="h3" sx={{ mt: 1 }}>
                  {locale === 'ml' && member.nameMl ? member.nameMl : member.name}
                </Typography>
                <Typography variant="body2" color="primary.main" fontWeight={600} sx={{ mb: 1.5 }}>
                  {locale === 'ml' && member.roleTitleMl ? member.roleTitleMl : member.roleTitle}
                </Typography>
                <Stack spacing={0.75} color="text.secondary">
                  {member.phonePublic ? (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Phone size={14} />
                      <Typography variant="caption">{member.phonePublic}</Typography>
                    </Stack>
                  ) : null}
                  {member.emailPublic ? (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Mail size={14} />
                      <Typography variant="caption">{member.emailPublic}</Typography>
                    </Stack>
                  ) : null}
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </Stack>
  );
}
