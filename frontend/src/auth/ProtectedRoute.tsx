import { Box, Button, CircularProgress, Paper, Typography } from '@mui/material';
import { ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link as RouterLink, Navigate, useLocation } from 'react-router-dom';
import type { UserRole } from '../types/api';
import { useAuth } from './AuthContext';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <Box
        sx={{
          minHeight: '60vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
        }}
      >
        <CircularProgress size={32} color="primary" />
        <Typography variant="body2">Verifying session…</Typography>
      </Box>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <Box sx={{ maxWidth: 520, mx: 'auto', my: 8, px: 2 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Box sx={{ color: 'error.main', mb: 1.5, display: 'inline-flex' }}>
            <ShieldAlert size={36} />
          </Box>
          <Typography variant="h2" gutterBottom>
            Access Restricted
          </Typography>
          <Typography variant="body2" sx={{ mb: 3 }}>
            Your account role ({user.role}) does not have permission to open this portal section.
          </Typography>
          <Button component={RouterLink} to="/member" variant="contained">
            Return to Member Portal
          </Button>
        </Paper>
      </Box>
    );
  }

  return <>{children}</>;
}
