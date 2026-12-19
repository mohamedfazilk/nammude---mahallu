import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Box,
  Button,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { AxiosError } from 'axios';
import { Lock } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../../auth/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { t } = useLanguage();
  const { login, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/member'} replace />;
  }

  const fromPath = (location.state as { from?: string } | null)?.from;

  const onSubmit = async (values: LoginFormValues) => {
    setErrorMessage(null);
    try {
      const authenticatedUser = await login(values.email, values.password);
      if (fromPath && fromPath !== '/login') {
        navigate(fromPath, { replace: true });
        return;
      }
      navigate(
        authenticatedUser.role === 'ADMIN' || authenticatedUser.role === 'SUPER_ADMIN'
          ? '/admin'
          : '/member',
        { replace: true },
      );
    } catch (error) {
      if (error instanceof AxiosError && error.response?.status === 401) {
        setErrorMessage('Invalid email or password.');
        return;
      }
      setErrorMessage('Unable to reach the authentication service. Please verify API connectivity.');
    }
  };

  return (
    <Box sx={{ maxWidth: 460, mx: 'auto', my: { xs: 2, md: 5 } }}>
      <Paper sx={{ p: { xs: 3, sm: 4 } }}>
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 1.5,
              bgcolor: '#edf5f1',
              color: 'primary.main',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Lock size={18} />
          </Box>
          <Typography variant="h2">{t.auth.title}</Typography>
        </Stack>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {t.auth.subtitle}
        </Typography>

        {errorMessage ? (
          <Alert severity="error" sx={{ mb: 2.5 }}>
            {errorMessage}
          </Alert>
        ) : null}

        <Stack component="form" spacing={2.25} onSubmit={handleSubmit(onSubmit)}>
          <TextField
            fullWidth
            label={t.auth.emailLabel}
            type="email"
            autoComplete="email"
            {...register('email')}
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
          />

          <TextField
            fullWidth
            label={t.auth.passwordLabel}
            type="password"
            autoComplete="current-password"
            {...register('password')}
            error={Boolean(errors.password)}
            helperText={errors.password?.message}
          />

          <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
            {isSubmitting ? t.auth.signingIn : t.auth.signIn}
          </Button>
        </Stack>

        <Alert severity="info" variant="outlined" sx={{ mt: 3, bgcolor: '#f7faf8' }}>
          {t.auth.accountNotice}
        </Alert>
      </Paper>
    </Box>
  );
}
