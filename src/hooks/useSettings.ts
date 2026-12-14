import { useEffect, useState } from 'react';
import type { Settings } from '../types/settings';
import { applySettings, loadSettings, saveSettings } from '../utils/settings';

/** Player settings, kept in localStorage. */
export const useSettings = () => {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());

  useEffect(() => {
    applySettings(settings);
    saveSettings(settings);
  }, [settings]);

  const update = (change: Partial<Settings>) => setSettings((current) => ({ ...current, ...change }));

  return { settings, update };
};
