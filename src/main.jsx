import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ThemeSettingsProvider } from './theme/ThemeSettings';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <ThemeSettingsProvider>
    <App />
  </ThemeSettingsProvider>
);
