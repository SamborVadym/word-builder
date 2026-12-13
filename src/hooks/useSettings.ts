import { useEffect, useState } from 'react';
import type { Settings } from '../types/settings';
import { loadSettings, saveSettings } from '../utils/settings';

/** Player settings, kept in sessionStorage; the theme is applied to the page as `data-theme`. */
export const useSettings = () => {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());

  useEffect(() => {
    document.documentElement.dataset['theme'] = settings.theme;
    saveSettings(settings);
  }, [settings]);

  const update = (change: Partial<Settings>) => setSettings((current) => ({ ...current, ...change }));

  return { settings, update };
};
