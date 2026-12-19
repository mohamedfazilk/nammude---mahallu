import {
  AppBar,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Bell,
  Building2,
  Calendar,
  Clock,
  Home,
  Languages,
  LogIn,
  LogOut,
  Menu as MenuIcon,
  Phone,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ApiStatusIndicator } from '../components/ApiStatusIndicator';
import { PwaInstallButton } from '../components/PwaInstallButton';
import { useLanguage } from '../i18n/LanguageContext';

interface NavItem {
  path: string;
  label: string;
  icon: ReactNode;
}

export function PublicLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const navigate = useNavigate();
  const { t, locale, toggleLocale } = useLanguage();
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems: NavItem[] = [
    { path: '/', label: t.nav.home, icon: <Home size={18} /> },
    { path: '/about', label: t.nav.about, icon: <Building2 size={18} /> },
    { path: '/committee', label: t.nav.committee, icon: <Users size={18} /> },
    { path: '/prayer-timings', label: t.nav.prayerTimings, icon: <Clock size={18} /> },
    { path: '/announcements', label: t.nav.announcements, icon: <Bell size={18} /> },
    { path: '/events', label: t.nav.events, icon: <Calendar size={18} /> },
    { path: '/contact', label: t.nav.contact, icon: <Phone size={18} /> },
  ];

  const bottomNavPaths = ['/', '/prayer-timings', '/announcements', '/events'];
  const activeBottomValue = bottomNavPaths.includes(location.pathname) ? location.pathname : 'more';

  const handleLogout = async () => {
    await logout();
    setDrawerOpen(false);
    navigate('/');
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{
          bgcolor: '#ffffff',
          borderBottom: '1px solid #e0e7e3',
          borderTop: 'none',
          borderLeft: 'none',
          borderRight: 'none',
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: 64, justifyContent: 'space-between', gap: 1.5 }}>
            <Stack
              component={RouterLink}
              to="/"
              direction="row"
              alignItems="center"
              spacing={1.25}
              sx={{ textDecoration: 'none', color: 'inherit', flexShrink: 0 }}
            >
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 1.5,
                  bgcolor: 'primary.main',
                  color: '#ffffff',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                }}
              >
                NM
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.15 }}>
                  {t.brandTitle}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.1 }}>
                  {t.brandSubtitle}
                </Typography>
              </Box>
            </Stack>

            {!isMobile ? (
              <Stack direction="row" spacing={0.5} alignItems="center" sx={{ flexWrap: 'wrap' }}>
                {navItems.map((item) => {
                  const active = location.pathname === item.path;
                  return (
                    <Button
                      key={item.path}
                      component={RouterLink}
                      to={item.path}
                      size="small"
                      sx={{
                        px: 1.25,
                        py: 0.75,
                        color: active ? 'primary.main' : 'text.secondary',
                        bgcolor: active ? '#edf5f1' : 'transparent',
                        fontWeight: active ? 600 : 500,
                        '&:hover': { bgcolor: '#f2f6f4', color: 'primary.main' },
                      }}
                    >
                      {item.label}
                    </Button>
                  );
                })}
              </Stack>
            ) : null}

            <Stack direction="row" spacing={1} alignItems="center">
              {!isMobile ? <ApiStatusIndicator compact /> : null}
              {!isMobile ? <PwaInstallButton /> : null}
              <Button
                size="small"
                variant="outlined"
                startIcon={<Languages size={15} />}
                onClick={toggleLocale}
                sx={{ borderColor: '#d4dfd9', color: 'text.primary', minWidth: 'auto', px: 1.25 }}
              >
                {locale === 'en' ? 'മലയാളം' : 'EN'}
              </Button>

              {!isMobile ? (
                isAuthenticated ? (
                  <Stack direction="row" spacing={1}>
                    <Button
                      component={RouterLink}
                      to="/member"
                      size="small"
                      variant="outlined"
                      startIcon={<UserCheck size={15} />}
                    >
                      {t.nav.memberPortal}
                    </Button>
                    {isAdmin ? (
                      <Button
                        component={RouterLink}
                        to="/admin"
                        size="small"
                        variant="contained"
                        startIcon={<ShieldCheck size={15} />}
                      >
                        {t.nav.adminPortal}
                      </Button>
                    ) : null}
                  </Stack>
                ) : (
                  <Button
                    component={RouterLink}
                    to="/login"
                    size="small"
                    variant="contained"
                    startIcon={<LogIn size={15} />}
                  >
                    {t.nav.login}
                  </Button>
                )
              ) : (
                <IconButton
                  aria-label="Open navigation menu"
                  onClick={() => setDrawerOpen(true)}
                  size="small"
                  sx={{ border: '1px solid #d4dfd9' }}
                >
                  <MenuIcon size={20} />
                </IconButton>
              )}
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="main" sx={{ flex: 1, py: { xs: 3, md: 4 }, pb: { xs: 10, md: 5 } }}>
        <Container maxWidth="lg">
          <Outlet />
        </Container>
      </Box>

      <Box
        component="footer"
        sx={{
          bgcolor: '#ffffff',
          borderTop: '1px solid #e0e7e3',
          py: 3,
          mb: { xs: 7, md: 0 },
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={2}
          >
            <Box>
              <Typography variant="subtitle2" fontWeight={700}>
                Nammude Mahallu · നമ്മുടെ മഹല്ല്
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Fictional sample Mahallu data displayed for public community & portal demonstration.
              </Typography>
            </Box>
            <ApiStatusIndicator />
          </Stack>
        </Container>
      </Box>

      {isMobile ? (
        <Paper
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: (muiTheme) => muiTheme.zIndex.appBar,
            borderRadius: 0,
            borderLeft: 'none',
            borderRight: 'none',
            borderBottom: 'none',
            borderTop: '1px solid #dce5e0',
          }}
        >
          <BottomNavigation
            showLabels
            value={activeBottomValue}
            onChange={(_event, newValue: string) => {
              if (newValue === 'more') {
                setDrawerOpen(true);
                return;
              }
              navigate(newValue);
            }}
            sx={{ height: 60 }}
          >
            <BottomNavigationAction label={t.nav.home} value="/" icon={<Home size={18} />} />
            <BottomNavigationAction
              label={t.nav.prayerTimings}
              value="/prayer-timings"
              icon={<Clock size={18} />}
            />
            <BottomNavigationAction
              label={t.nav.announcements}
              value="/announcements"
              icon={<Bell size={18} />}
            />
            <BottomNavigationAction
              label={t.nav.events}
              value="/events"
              icon={<Calendar size={18} />}
            />
            <BottomNavigationAction
              label={t.nav.more}
              value="more"
              icon={<MenuIcon size={18} />}
            />
          </BottomNavigation>
        </Paper>
      ) : null}

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 280, p: 2 }} role="presentation">
          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
            {t.brandTitle}
          </Typography>
          <Box sx={{ mb: 2 }}>
            <Stack spacing={1}>
              <ApiStatusIndicator />
              <PwaInstallButton fullWidth onAction={() => setDrawerOpen(false)} />
            </Stack>
          </Box>
          <Divider sx={{ mb: 1 }} />
          <List dense>
            {navItems.map((item) => (
              <ListItemButton
                key={item.path}
                component={RouterLink}
                to={item.path}
                selected={location.pathname === item.path}
                onClick={() => setDrawerOpen(false)}
              >
                <ListItemIcon sx={{ minWidth: 34 }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            ))}
          </List>
          <Divider sx={{ my: 1.5 }} />
          {isAuthenticated && user ? (
            <Stack spacing={1}>
              <Typography variant="caption" color="text.secondary" sx={{ px: 1 }}>
                Signed in as {user.fullName} ({user.role})
              </Typography>
              <Button
                component={RouterLink}
                to="/member"
                variant="outlined"
                fullWidth
                startIcon={<UserCheck size={16} />}
                onClick={() => setDrawerOpen(false)}
              >
                {t.nav.memberPortal}
              </Button>
              {isAdmin ? (
                <Button
                  component={RouterLink}
                  to="/admin"
                  variant="contained"
                  fullWidth
                  startIcon={<ShieldCheck size={16} />}
                  onClick={() => setDrawerOpen(false)}
                >
                  {t.nav.adminPortal}
                </Button>
              ) : null}
              <Button
                variant="text"
                color="error"
                fullWidth
                startIcon={<LogOut size={16} />}
                onClick={handleLogout}
              >
                {t.nav.logout}
              </Button>
            </Stack>
          ) : (
            <Button
              component={RouterLink}
              to="/login"
              variant="contained"
              fullWidth
              startIcon={<LogIn size={16} />}
              onClick={() => setDrawerOpen(false)}
            >
              {t.nav.login}
            </Button>
          )}
        </Box>
      </Drawer>
    </Box>
  );
}
