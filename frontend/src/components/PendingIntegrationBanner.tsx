import { Alert, AlertTitle } from '@mui/material';

interface PendingIntegrationBannerProps {
  title: string;
  description: string;
}

export function PendingIntegrationBanner({ title, description }: PendingIntegrationBannerProps) {
  return (
    <Alert
      severity="info"
      variant="outlined"
      sx={{
        mb: 3,
        bgcolor: '#f3f7f5',
        borderColor: '#c5dad0',
        color: '#1e2421',
      }}
    >
      <AlertTitle sx={{ fontWeight: 600, fontSize: '0.9rem' }}>{title}</AlertTitle>
      {description}
    </Alert>
  );
}
