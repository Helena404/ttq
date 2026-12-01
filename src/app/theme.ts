import { createTheme } from '@mui/material/styles';
export const theme = createTheme({
  palette: {
    mode: 'light',

    primary: {
      main: '#760943',
      light: '#A64D7B',
      dark: '#4D062C',
      contrastText: '#ffffff',
    },

    secondary: {
      main: '#FFB6C1',
      contrastText: '#760943',
    },

    background: {
      default: '#f5aab9',
      paper: '#ffffff',
    },

    text: {
      primary: '#2D1722',
      secondary: '#806B75',
    },

    success: {
      main: '#388E3C',
    },

    error: {
      main: '#D32F2F',
    },
  },

  shape: {
    borderRadius: 12,
  },

  typography: {
    fontFamily: 'Roboto, Arial, sans-serif',
  },
});