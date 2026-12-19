import {
  AppBar,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Button,
  Chip,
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
import { Globe, LogOut, Menu as MenuIcon, ShieldCheck, UserCheck } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ApiStatusIndicator } from '../components/ApiStatusIndicator';
import { MosqueIcon } from '../components/MosqueIcon';
import { PwaInstallButton } from '../components/PwaInstallButton';

export interface PortalNavItem {
  path: string;
  label: string;
  icon: ReactNode;
}

interface PortalLayoutProps {
  portalTitle: string;
  portalSubtitle: string;
  navItems: PortalNavItem[];
  mobilePrimaryCount?: number;
}

const DRAWER_WIDTH = 260;

export function PortalLayout({
  portalTitle,
  portalSubtitle,
  navItems,
  mobilePrimaryCount = 4,
}: PortalLayoutProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const primaryBottomItems = navItems.slice(0, mobilePrimaryCount);
  const activeBottom = primaryBottomItems.some((item) => item.path === location.pathname)
    ? location.pathname
    : 'more';

  const sidebarContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 2, bgcolor: '#FFFFFF' }}>
      <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 1.5 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '10px',
            bgcolor: '#064E3B',
            color: '#FFFFFF',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <MosqueIcon size={18} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" fontWeight={700} color="#064E3B" noWrap>
            {portalTitle}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
            {portalSubtitle}
          </Typography>
        </Box>
      </Stack>

      {user ? (
        <Chip
          size="small"
          label={`${user.fullName} · ${user.role}`}
          sx={{
            mb: 1.5,
            maxWidth: '100%',
            bgcolor: '#E6F4EF',
            color: '#002117',
            justifyContent: 'flex-start',
          }}
        />
      ) : null}

      <Divider sx={{ mb: 1.5 }} />

      <List dense sx={{ flex: 1 }}>
        {navItems.map((item) => {
          const selected = location.pathname === item.path;
          return (
            <ListItemButton
              key={item.path}
              component={RouterLink}
              to={item.path}
              selected={selected}
              onClick={() => setMobileDrawerOpen(false)}
              sx={{
                borderRadius: 1.5,
                mb: 0.5,
                '&.Mui-selected': {
                  bgcolor: '#E6F4EF',
                  color: '#064E3B',
                  '& .MuiListItemIcon-root': { color: '#064E3B' },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 34, color: '#58605B' }}>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontSize: '0.88rem', fontWeight: selected ? 600 : 500 }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Divider sx={{ my: 1.5 }} />

      <Stack spacing={1}>
        <ApiStatusIndicator />
        <PwaInstallButton fullWidth onAction={() => setMobileDrawerOpen(false)} />
        <Button
          component={RouterLink}
          to="/"
          size="small"
          variant="outlined"
          startIcon={<Globe size={15} />}
          onClick={() => setMobileDrawerOpen(false)}
        >
          Public Website
        </Button>
        {isAdmin && !location.pathname.startsWith('/admin') ? (
          <Button
            component={RouterLink}
            to="/admin"
            size="small"
            variant="outlined"
            startIcon={<ShieldCheck size={15} />}
            onClick={() => setMobileDrawerOpen(false)}
          >
            Switch to Admin Portal
          </Button>
        ) : null}
        {location.pathname.startsWith('/admin') ? (
          <Button
            component={RouterLink}
            to="/member"
            size="small"
            variant="outlined"
            startIcon={<UserCheck size={15} />}
            onClick={() => setMobileDrawerOpen(false)}
          >
            Switch to Member Portal
          </Button>
        ) : null}
        <Button
          size="small"
          color="error"
          variant="text"
          startIcon={<LogOut size={15} />}
          onClick={handleLogout}
          sx={{ justifyContent: 'flex-start' }}
        >
          Sign Out
        </Button>
      </Stack>
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', bgcolor: '#FAF8F0' }}>
      {!isMobile ? (
        <Drawer
          variant="permanent"
          sx={{
            width: DRAWER_WIDTH,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: DRAWER_WIDTH,
              boxSizing: 'border-box',
              bgcolor: '#FFFFFF',
              borderRight: '1px solid #DCE5DE',
              borderRadius: 0,
            },
          }}
        >
          {sidebarContent}
        </Drawer>
      ) : null}

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {isMobile ? (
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
            <Toolbar sx={{ justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="subtitle2" fontWeight={700} color="#064E3B">
                  {portalTitle}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {user?.fullName}
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <ApiStatusIndicator compact />
                <IconButton
                  aria-label="Open portal navigation"
                  onClick={() => setMobileDrawerOpen(true)}
                  size="small"
                  sx={{ border: '1px solid #DCE5DE', bgcolor: '#F5F2E6' }}
                >
                  <MenuIcon size={20} />
                </IconButton>
              </Stack>
            </Toolbar>
          </AppBar>
        ) : null}

        <Box
          component="main"
          sx={{
            flex: 1,
            p: { xs: 2, sm: 3, md: 4 },
            pb: { xs: 10, md: 4 },
            maxWidth: 1200,
            width: '100%',
            mx: 'auto',
          }}
        >
          <Outlet />
        </Box>
      </Box>

      {isMobile ? (
        <>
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
            }}
          >
            <BottomNavigation
              showLabels
              value={activeBottom}
              onChange={(_event, newValue: string) => {
                if (newValue === 'more') {
                  setMobileDrawerOpen(true);
                  return;
                }
                navigate(newValue);
              }}
              sx={{ height: 60, '& .Mui-selected': { color: '#064E3B' } }}
            >
              {primaryBottomItems.map((item) => (
                <BottomNavigationAction
                  key={item.path}
                  label={item.label}
                  value={item.path}
                  icon={item.icon}
                />
              ))}
              <BottomNavigationAction label="Menu" value="more" icon={<MenuIcon size={18} />} />
            </BottomNavigation>
          </Paper>

          <Drawer
            anchor="left"
            open={mobileDrawerOpen}
            onClose={() => setMobileDrawerOpen(false)}
          >
            <Box sx={{ width: DRAWER_WIDTH, height: '100%' }}>{sidebarContent}</Box>
          </Drawer>
        </>
      ) : null}
    </Box>
  );
}
