import { Alert, Chip, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Pin } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { useLanguage } from '../../i18n/LanguageContext';
import { getPublicAnnouncements } from '../../services/public';

export function AnnouncementsPage() {
  const { locale } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const query = useQuery({
    queryKey: ['public', 'announcements'],
    queryFn: getPublicAnnouncements,
  });

  const categories = useMemo(() => {
    const unique = new Set((query.data ?? []).map((item) => item.category));
    return ['ALL', ...Array.from(unique)];
  }, [query.data]);

  const filtered = useMemo(() => {
    if (!query.data) return [];
    if (selectedCategory === 'ALL') return query.data;
    return query.data.filter((item) => item.category === selectedCategory);
  }, [query.data, selectedCategory]);

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow={locale === 'ml' ? 'പൊതു അറിയിപ്പുകൾ' : 'NOTICE BOARD'}
        title={locale === 'ml' ? 'മഹല്ല് അറിയിപ്പുകൾ' : 'Public Announcements'}
        subtitle="Official circulars, Madrasa updates, and community notices published by the Mahallu committee."
      />

      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {categories.map((cat) => (
          <Chip
            key={cat}
            label={cat === 'ALL' ? 'All Categories' : cat}
            onClick={() => setSelectedCategory(cat)}
            color={selectedCategory === cat ? 'primary' : 'default'}
            variant={selectedCategory === cat ? 'filled' : 'outlined'}
          />
        ))}
      </Stack>

      {query.isLoading ? (
        <Skeleton variant="rounded" height={220} />
      ) : query.isError ? (
        <Alert severity="warning" variant="outlined">
          Unable to load public announcements from the backend API.
        </Alert>
      ) : filtered.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            No announcements match the selected filter.
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={2}>
          {filtered.map((item) => (
            <Paper key={item.id} sx={{ p: 3 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <Chip
                  size="small"
                  label={item.category}
                  sx={{ bgcolor: '#E9F3EC', color: '#002117' }}
                />
                {item.isPinned ? (
                  <Chip
                    size="small"
                    icon={<Pin size={13} />}
                    label="Important Notice"
                    sx={{ bgcolor: '#FFEFD1', color: '#3E2E00' }}
                  />
                ) : null}
                <Typography variant="caption" color="text.secondary" className="tabular-nums">
                  Published {new Date(item.publishedAt).toLocaleDateString()}
                </Typography>
              </Stack>
              <Typography variant="h3" gutterBottom>
                {locale === 'ml' && item.titleMl ? item.titleMl : item.title}
              </Typography>
              <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                {item.summary}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {item.body}
              </Typography>
            </Paper>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
