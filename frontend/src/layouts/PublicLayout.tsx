import {
  AppBar,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  Grid,
  IconButton,
  Link,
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
import { useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ApiStatusIndicator } from '../components/ApiStatusIndicator';
import { MosqueIcon } from '../components/MosqueIcon';
import { PwaInstallButton } from '../components/PwaInstallButton';
import { useLanguage } from '../i18n/LanguageContext';
import { usePwaInstall } from '../pwa/usePwaInstall';
import { getPublicMahallu } from '../services/public';

interface NavItem {
  path: string;
  label: string;
  icon: ReactNode;
}

export function PublicLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const navigate = useNavigate();
  const { t, locale, toggleLocale } = useLanguage();
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { canInstallNatively, promptInstall } = usePwaInstall();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const mahalluQuery = useQuery({
    queryKey: ['public', 'mahallu'],
    queryFn: getPublicMahallu,
  });
  const mahallu = mahalluQuery.data?.mahallu;

  const navItems: NavItem[] = [
    { path: '/', label: t.nav.home, icon: <Home size={18} /> },
    { path: '/prayer-timings', label: t.nav.prayerTimings, icon: <Clock size={18} /> },
    { path: '/announcements', label: t.nav.announcements, icon: <Bell size={18} /> },
    { path: '/events', label: t.nav.events, icon: <Calendar size={18} /> },
    { path: '/about', label: t.nav.about, icon: <Building2 size={18} /> },
    { path: '/committee', label: t.nav.committee, icon: <Users size={18} /> },
    { path: '/contact', label: t.nav.contact, icon: <Phone size={18} /> },
  ];

  const bottomNavPaths = ['/', '/prayer-timings', '/announcements', '/events'];
  const activeBottomValue = bottomNavPaths.includes(location.pathname) ? location.pathname : 'more';
  const isHomePage = location.pathname === '/';

  const handleLogout = async () => {
    await logout();
    setDrawerOpen(false);
    navigate('/');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#FAF8F0',
        color: '#252D29',
      }}
    >
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{
          bgcolor: '#FFFFFF',
          borderBottom: '1px solid #DCE5DE',
          borderTop: 'none',
          borderLeft: 'none',
          borderRight: 'none',
          borderRadius: 0,
        }}
      >
        <Container maxWidth="lg">
          <Toolbar
            disableGutters
            sx={{ minHeight: 72, justifyContent: 'space-between', gap: 2, py: 1 }}
          >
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
                  width: 40,
                  height: 40,
                  borderRadius: '10px',
                  bgcolor: '#064E3B',
                  color: '#FFFFFF',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <MosqueIcon size={22} />
              </Box>
              <Box>
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 700, lineHeight: 1.15, color: '#064E3B' }}
                >
                  {mahallu?.masjidName ?? 'Alloor Juma Masjid'}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: '#58605B',
                    display: 'block',
                    lineHeight: 1.2,
                    fontFamily: '"Noto Sans Malayalam", sans-serif',
                  }}
                >
                  നമ്മുടെ മഹല്ല് • അല്ലൂർ
                </Typography>
              </Box>
            </Stack>

            {!isMobile ? (
              <Stack direction="row" spacing={2.25} alignItems="center">
                {navItems.map((item) => {
                  const active = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      component={RouterLink}
                      to={item.path}
                      underline="none"
                      sx={{
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        py: 0.5,
                        color: active ? '#064E3B' : '#58605B',
                        borderBottom: active ? '2px solid #064E3B' : '2px solid transparent',
                        transition: 'color 120ms ease-out, border-color 120ms ease-out',
                        '&:hover': { color: '#064E3B' },
                      }}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </Stack>
            ) : null}

            <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
              {!isSmallScreen ? <PwaInstallButton /> : null}

              <Button
                size="small"
                variant="outlined"
                startIcon={<Languages size={15} />}
                onClick={toggleLocale}
                sx={{
                  bgcolor: '#F5F2E6',
                  borderColor: '#DCE5DE',
                  color: '#252D29',
                  minHeight: 38,
                  px: 1.5,
                  '&:hover': { bgcolor: '#EFECE0', borderColor: '#8A938D' },
                }}
              >
                {locale === 'en' ? 'മലയാളം / EN' : 'EN / മലയാളം'}
              </Button>

              {!isSmallScreen ? (
                isAuthenticated ? (
                  <Stack direction="row" spacing={1}>
                    <Button
                      component={RouterLink}
                      to="/member"
                      size="small"
                      variant="outlined"
                      startIcon={<UserCheck size={15} />}
                      sx={{ minHeight: 40 }}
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
                        sx={{ minHeight: 40 }}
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
                    startIcon={<LogIn size={16} />}
                    sx={{ minHeight: 40, px: 2 }}
                  >
                    {t.nav.login}
                  </Button>
                )
              ) : null}

              {isMobile ? (
                <IconButton
                  aria-label="Open navigation menu"
                  onClick={() => setDrawerOpen(true)}
                  size="small"
                  sx={{ border: '1px solid #DCE5DE', bgcolor: '#F5F2E6', borderRadius: 1.5 }}
                >
                  <MenuIcon size={20} color="#252D29" />
                </IconButton>
              ) : null}
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="main" sx={{ flex: 1 }}>
        {isHomePage ? (
          <Outlet />
        ) : (
          <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 }, pb: { xs: 10, md: 6 } }}>
            <Outlet />
          </Container>
        )}
      </Box>

      <Box
        component="footer"
        sx={{
          bgcolor: '#064E3B',
          color: '#FFFFFF',
          py: { xs: 4, md: 5 },
          mb: { xs: 7.5, md: 0 },
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Stack spacing={1.25}>
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <MosqueIcon size={24} />
                  <Typography variant="h3" sx={{ color: '#FFFFFF', fontWeight: 700 }}>
                    {mahallu?.masjidName ?? 'Alloor Juma Masjid'}
                  </Typography>
                </Stack>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.88)' }}>
                  {mahallu
                    ? `${mahallu.name}, ${mahallu.address}, ${mahallu.district} ${mahallu.pincode}`
                    : 'Alloor Juma Masjid & Mahallu Jama-ath, Masjid Road, Alloor PO, Malappuram, Kerala 676109'}
                </Typography>
                <Box sx={{ pt: 0.5 }}>
                  <ApiStatusIndicator onDark />
                </Box>
              </Stack>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <Stack spacing={0.75}>
                <Typography variant="subtitle2" sx={{ color: '#D1AD55', fontWeight: 700, mb: 0.5 }}>
                  Office Hours &amp; Contact
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.88)' }}>
                  {mahallu?.officeHours ?? 'Sat – Thu: 9:30 AM – 1:00 PM & 4:30 PM – 6:30 PM'}
                </Typography>
                <Typography
                  variant="body2"
                  className="tabular-nums"
                  sx={{ color: 'rgba(255,255,255,0.88)' }}
                >
                  Office: {mahallu?.phone ?? '+91 494 242 5108'}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.88)' }}>
                  {mahallu?.email ?? 'office@alloormahallu.example.org'}
                </Typography>
              </Stack>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <Stack spacing={0.75}>
                <Typography variant="subtitle2" sx={{ color: '#D1AD55', fontWeight: 700, mb: 0.5 }}>
                  Portals &amp; App
                </Typography>
                <Link
                  component={RouterLink}
                  to={isAuthenticated ? '/member' : '/login'}
                  underline="hover"
                  sx={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.875rem' }}
                >
                  Member Portal Login
                </Link>
                <Link
                  component={RouterLink}
                  to={isAuthenticated && isAdmin ? '/admin' : '/login'}
                  underline="hover"
                  sx={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.875rem' }}
                >
                  Committee Admin Login
                </Link>
                <Link
                  component={RouterLink}
                  to="/contact"
                  underline="hover"
                  sx={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.875rem' }}
                >
                  Contact Mahallu Office
                </Link>
                {canInstallNatively ? (
                  <Link
                    component="button"
                    type="button"
                    onClick={() => void promptInstall()}
                    underline="hover"
                    sx={{
                      color: '#D1AD55',
                      fontSize: '0.875rem',
                      textAlign: 'left',
                      fontWeight: 600,
                    }}
                  >
                    Install Mobile App (PWA)
                  </Link>
                ) : null}
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {isSmallScreen ? (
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
            borderTop: '1px solid #DCE5DE',
            bgcolor: '#FFFFFF',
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
            sx={{
              height: 62,
              bgcolor: '#FFFFFF',
              '& .Mui-selected': { color: '#064E3B' },
            }}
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
        <Box sx={{ width: 288, p: 2.5, bgcolor: '#FAF8F0', height: '100%' }} role="presentation">
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 1.5,
                bgcolor: '#064E3B',
                color: '#FFFFFF',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <MosqueIcon size={18} />
            </Box>
            <div>
              <Typography variant="subtitle2" fontWeight={700} color="#064E3B">
                {t.brandTitle}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                നമ്മുടെ മഹല്ല്
              </Typography>
            </div>
          </Stack>

          <Stack spacing={1} sx={{ mb: 2 }}>
            <ApiStatusIndicator />
            <PwaInstallButton fullWidth onAction={() => setDrawerOpen(false)} />
          </Stack>

          <Divider sx={{ mb: 1 }} />
          <List dense>
            {navItems.map((item) => (
              <ListItemButton
                key={item.path}
                component={RouterLink}
                to={item.path}
                selected={location.pathname === item.path}
                onClick={() => setDrawerOpen(false)}
                sx={{
                  borderRadius: 1.5,
                  mb: 0.25,
                  '&.Mui-selected': {
                    bgcolor: '#E6F4EF',
                    color: '#064E3B',
                    '& .MuiListItemIcon-root': { color: '#064E3B' },
                  },
                }}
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
