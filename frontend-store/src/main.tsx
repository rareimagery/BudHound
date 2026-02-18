import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { storeConfig, applyStoreBranding } from './config/store-config';
import './index.css';

// Apply store-specific branding (colors, page title) before render
applyStoreBranding(storeConfig);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
