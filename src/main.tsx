import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { ensureLatestVersion } from './lib/freshness';
import { keepFocusedFieldVisible } from './lib/focusIntoView';
import { disablePageZoom } from './lib/disableZoom';

ensureLatestVersion();
keepFocusedFieldVisible();
disablePageZoom();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
