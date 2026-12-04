import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { ensureLatestVersion } from './lib/freshness';
import { keepFocusedFieldVisible } from './lib/focusIntoView';

ensureLatestVersion();
keepFocusedFieldVisible();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
