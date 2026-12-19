import {
  Alert,
  Avatar,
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

function getInitials(name: string): string {
  const parts = name
    .replace(/[^A-Za-z\s]/g, '')
    .trim()
    .split(/\s+/);
  if (parts.length === 0) return 'NM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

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
          {query.data?.map((member, index) => {
            const avatarStyles = [
              { bgcolor: '#064E3B', color: '#FFFFFF' },
              { bgcolor: '#126653', color: '#FFFFFF' },
              { bgcolor: '#D1AD55', color: '#251A00' },
            ][index % 3];

            return (
              <Grid item xs={12} sm={6} md={4} key={member.id}>
                <Paper sx={{ p: 3, height: '100%' }}>
                  <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1.75 }}>
                    <Avatar
                      src={
                        member.name.toLowerCase().includes('basheer')
                          ? '/images/usthad-basheer-baqawi.jpg'
                          : undefined
                      }
                      alt={member.name}
                      sx={{ width: 52, height: 52, fontWeight: 700, ...avatarStyles }}
                    >
                      {getInitials(member.name)}
                    </Avatar>
                    <div>
                      <Chip
                        size="small"
                        label={member.termLabel}
                        sx={{ bgcolor: '#F5F2E6', color: '#58605B', mb: 0.5 }}
                      />
                      <Typography variant="subtitle1" fontWeight={700}>
                        {locale === 'ml' && member.nameMl ? member.nameMl : member.name}
                      </Typography>
                      <Typography variant="body2" color="#064E3B" fontWeight={600}>
                        {locale === 'ml' && member.roleTitleMl
                          ? member.roleTitleMl
                          : member.roleTitle}
                      </Typography>
                    </div>
                  </Stack>
                  <Stack spacing={0.75} color="text.secondary">
                    {member.phonePublic ? (
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Phone size={14} />
                        <Typography variant="caption" className="tabular-nums">
                          {member.phonePublic}
                        </Typography>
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
            );
          })}
        </Grid>
      )}
    </Stack>
  );
}
