import { useEffect, useState } from 'react';
import type { Settings } from '../types/settings';
import { loadSettings, saveSettings } from '../utils/settings';

/** Player settings, kept in sessionStorage; the theme and animations switch are applied to the page as `data-theme` and `data-animations`. */
export const useSettings = () => {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());

  useEffect(() => {
    document.documentElement.dataset['theme'] = settings.theme;
    // Lets CSS drop button movement when the Animations switch is off.
    document.documentElement.dataset['animations'] = settings.animations ? 'on' : 'off';
    saveSettings(settings);
  }, [settings]);

  const update = (change: Partial<Settings>) => setSettings((current) => ({ ...current, ...change }));

  return { settings, update };
};
