import { useState } from 'react';
import { useDictionary } from './useDictionary';
import { useSettings } from './useSettings';

/** Top-level state: dictionary, settings, and whether the settings page is open. */
export const useApp = () => {
  const dictionary = useDictionary();
  const { settings, update } = useSettings();
  const [page, setPage] = useState<'game' | 'settings'>('game');
  const [playing, setPlaying] = useState(false);

  return {
    dictionary,
    settings,
    updateSettings: update,
    page,
    playing,
    onPlayingChange: setPlaying,
    closeSettings: () => setPage('game'),
    /** The gear opens settings, and closes them when they are open. */
    toggleSettings: () => setPage((current) => (current === 'settings' ? 'game' : 'settings')),
  };
};
