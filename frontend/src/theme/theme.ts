import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#064E3B',
      dark: '#04382B',
      light: '#E6F4EF',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#126653',
      light: '#EAF3EC',
      contrastText: '#FFFFFF',
    },
    warning: {
      main: '#D1AD55',
      light: '#FFEFD1',
      dark: '#927320',
      contrastText: '#251A00',
    },
    error: {
      main: '#BA1A1A',
      light: '#FFDAD6',
      contrastText: '#FFFFFF',
    },
    success: {
      main: '#0B513D',
      light: '#E9F3EC',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#FAF8F0',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#252D29',
      secondary: '#58605B',
    },
    divider: '#DCE5DE',
  },
  typography: {
    fontFamily: '"Inter", "Noto Sans Malayalam", system-ui, -apple-system, sans-serif',
    h1: {
      fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      lineHeight: 1.18,
      color: '#252D29',
    },
    h2: {
      fontSize: 'clamp(1.375rem, 2.2vw, 2rem)',
      fontWeight: 700,
      letterSpacing: '-0.015em',
      lineHeight: 1.25,
      color: '#252D29',
    },
    h3: {
      fontSize: '1.125rem',
      fontWeight: 600,
      lineHeight: 1.4,
      color: '#252D29',
    },
    subtitle1: {
      fontSize: '1rem',
      fontWeight: 500,
      color: '#58605B',
    },
    subtitle2: {
      fontSize: '0.95rem',
      fontWeight: 600,
      color: '#252D29',
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.62,
      color: '#252D29',
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.57,
      color: '#58605B',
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
          paddingInline: 18,
          paddingBlock: 9,
          transition: 'all 120ms ease-out',
        },
        containedPrimary: {
          backgroundColor: '#064E3B',
          '&:hover': {
            backgroundColor: '#126653',
          },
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
          border: '1px solid #DCE5DE',
          borderRadius: 12,
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          border: '1px solid #DCE5DE',
          borderRadius: 12,
          backgroundColor: '#FFFFFF',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          color: '#58605B',
          backgroundColor: '#F5F2E6',
          borderBottom: '1px solid #DCE5DE',
        },
        body: {
          borderBottom: '1px solid #EFECE0',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
        },
      },
    },
  },
});
