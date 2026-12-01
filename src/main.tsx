import React from 'react';
import ReactDOM from 'react-dom/client';

import { theme } from './app/theme';

import './index.css';
import { ThemeProvider } from '@mui/material/styles';
import App from './App';
import { CssBaseline } from '@mui/material';

ReactDOM.createRoot(
  document.getElementById('root')!,
).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>,
);