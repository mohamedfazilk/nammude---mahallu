import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#176344',
      dark: '#0f4c33',
      light: '#e8f2ed',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#3d4a44',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f7f9f8',
      paper: '#ffffff',
    },
    text: {
      primary: '#1e2421',
      secondary: '#525c57',
    },
    divider: '#e0e7e3',
    success: {
      main: '#176344',
    },
    warning: {
      main: '#9a5b13',
    },
    error: {
      main: '#b42318',
    },
  },
  typography: {
    fontFamily: '"Inter", "Noto Sans Malayalam", system-ui, -apple-system, sans-serif',
    h1: {
      fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      lineHeight: 1.2,
      color: '#1e2421',
    },
    h2: {
      fontSize: 'clamp(1.35rem, 2.2vw, 1.85rem)',
      fontWeight: 700,
      letterSpacing: '-0.015em',
      lineHeight: 1.25,
      color: '#1e2421',
    },
    h3: {
      fontSize: '1.15rem',
      fontWeight: 600,
      lineHeight: 1.35,
      color: '#1e2421',
    },
    subtitle1: {
      fontSize: '1rem',
      fontWeight: 500,
      color: '#525c57',
    },
    body1: {
      fontSize: '0.95rem',
      lineHeight: 1.65,
      color: '#1e2421',
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.55,
      color: '#525c57',
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
          paddingInline: 16,
          paddingBlock: 8,
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: '1px solid #e0e7e3',
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          border: '1px solid #e0e7e3',
          backgroundColor: '#ffffff',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          color: '#1e2421',
          backgroundColor: '#f3f6f4',
          borderBottom: '1px solid #e0e7e3',
        },
        body: {
          borderBottom: '1px solid #edf2ef',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
        },
      },
    },
  },
});
