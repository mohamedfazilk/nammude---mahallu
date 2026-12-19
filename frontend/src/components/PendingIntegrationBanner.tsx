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
        bgcolor: '#F5F2E6',
        borderColor: '#DCE5DE',
        color: '#252D29',
        '& .MuiAlert-icon': { color: '#064E3B' },
      }}
    >
      <AlertTitle sx={{ fontWeight: 600, fontSize: '0.9rem' }}>{title}</AlertTitle>
      {description}
    </Alert>
  );
}
