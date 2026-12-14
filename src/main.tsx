import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { loadDictionary, warmLazyChunks } from './data/words';
import './index.css';
import { registerServiceWorker } from './utils/pwa';
import { applySettings, loadSettings } from './utils/settings';
import { migrateFromSession } from './utils/storage';

migrateFromSession();
// Before the first render, so a light-theme player never sees a dark flash.
applySettings(loadSettings());

// Start the dictionary download now, in parallel with the first render.
void loadDictionary().catch(() => undefined);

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
  void registerServiceWorker({ enabled: import.meta.env.PROD, base: import.meta.env.BASE_URL, warm: warmLazyChunks });
};

if (document.readyState === 'complete') {
  register();
} else {
  window.addEventListener('load', register, { once: true });
}
