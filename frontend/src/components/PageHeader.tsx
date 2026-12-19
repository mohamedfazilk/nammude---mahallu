import { Box, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function PageHeader({ eyebrow, title, subtitle, action }: PageHeaderProps) {
  return (
    <Box sx={{ mb: 3, pb: 2, borderBottom: '1px solid #DCE5DE' }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'flex-end' }}
        spacing={2}
      >
        <Box>
          {eyebrow ? (
            <Typography
              variant="caption"
              sx={{
                display: 'inline-block',
                px: 1.25,
                py: 0.35,
                borderRadius: 99,
                bgcolor: '#E6F4EF',
                color: '#002117',
                fontWeight: 600,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                mb: 1,
              }}
            >
              {eyebrow}
            </Typography>
          ) : null}
          <Typography variant="h1">{title}</Typography>
          {subtitle ? (
            <Typography variant="body2" sx={{ mt: 0.75, maxWidth: 680 }}>
              {subtitle}
            </Typography>
          ) : null}
        </Box>
        {action ? <Box sx={{ flexShrink: 0 }}>{action}</Box> : null}
      </Stack>
    </Box>
  );
}
