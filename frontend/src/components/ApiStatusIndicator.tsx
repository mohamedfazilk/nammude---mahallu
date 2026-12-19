import { Box, Chip, Tooltip } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { AlertTriangle, CheckCircle2, Clock3 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getHealth } from '../services/health';

export function ApiStatusIndicator({
  compact = false,
  onDark = false,
}: {
  compact?: boolean;
  onDark?: boolean;
}) {
  const { t } = useLanguage();
  const health = useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
    refetchInterval: 30_000,
    retry: 1,
  });

  let label = t.status.checking;
  let color: 'default' | 'success' | 'warning' | 'error' = 'default';
  let icon = <Clock3 size={14} />;
  let tooltip = 'Verifying connection to backend API and PostgreSQL database';

  if (health.isSuccess) {
    label = t.status.connected;
    color = 'success';
    icon = <CheckCircle2 size={14} />;
    tooltip = `Connected · Last verified ${new Date(health.data.timestamp).toLocaleTimeString()}`;
  } else if (health.isError) {
    const err = health.error;
    const isServiceUnavailable = err instanceof AxiosError && err.response?.status === 503;
    label = isServiceUnavailable ? t.status.dbOffline : t.status.unavailable;
    color = isServiceUnavailable ? 'warning' : 'error';
    icon = <AlertTriangle size={14} />;
    tooltip = isServiceUnavailable
      ? 'Backend API responded, but PostgreSQL database connection failed'
      : 'Backend API server could not be reached';
  }

  return (
    <Tooltip title={tooltip}>
      <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center' }}>
        <Chip
          size="small"
          variant={health.isSuccess ? 'outlined' : 'filled'}
          color={color}
          icon={icon}
          label={compact && health.isSuccess ? 'Live' : label}
          sx={{
            fontSize: '0.75rem',
            height: 26,
            bgcolor: health.isSuccess
              ? onDark
                ? 'rgba(255,255,255,0.12)'
                : '#E9F3EC'
              : undefined,
            color: health.isSuccess && onDark ? '#FFFFFF' : undefined,
            borderColor: health.isSuccess
              ? onDark
                ? 'rgba(255,255,255,0.28)'
                : '#C2DBD0'
              : undefined,
            '& .MuiChip-icon': {
              color: health.isSuccess && onDark ? '#D1AD55' : undefined,
            },
          }}
        />
      </Box>
    </Tooltip>
  );
}
