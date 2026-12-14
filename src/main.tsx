import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';
import { registerServiceWorker } from './utils/pwa';
import { migrateFromSession } from './utils/storage';

migrateFromSession();

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root not found');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// After the page has loaded, so the dictionary chunk is in the list of files to cache for offline play.
const register = (): void => {
  void registerServiceWorker({ enabled: import.meta.env.PROD, base: import.meta.env.BASE_URL });
};

if (document.readyState === 'complete') {
  register();
} else {
  window.addEventListener('load', register, { once: true });
}
