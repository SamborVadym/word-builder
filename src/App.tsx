import { Game } from './components/Game';
import { SettingsButton } from './components/SettingsButton';
import { SettingsScreen } from './components/SettingsScreen';
import { LearnerContext } from './hooks/useLearner';
import { useApp } from './hooks/useApp';

export const App = () => {
  const app = useApp();
  const { dictionary, settings } = app;

  return (
    <LearnerContext value={settings.level}>
    <main className="relative mx-auto flex min-h-dvh max-w-3xl flex-col items-center gap-8 pt-[max(2.5rem,calc(env(safe-area-inset-top)+1rem))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(2.5rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] text-slate-100">
      <SettingsButton disabled={app.playing} open={app.page === 'settings'} onClick={app.toggleSettings} />
      <h1 className="text-4xl font-bold tracking-tight text-amber-400">Word Builder</h1>
      {app.page === 'settings' && (
        <SettingsScreen settings={settings} onChange={app.updateSettings} onBack={app.closeSettings} />
      )}
      {app.page === 'game' && dictionary.status === 'loading' && <p className="text-slate-400">Loading dictionary…</p>}
      {app.page === 'game' && dictionary.status === 'error' && (
        <p role="alert" className="text-rose-400">
          Could not load the dictionary. Please reload the page.
        </p>
      )}
      {app.page === 'game' && dictionary.status === 'ready' && (
        <Game
          dictionary={dictionary.words}
          durationSeconds={settings.durationMinutes * 60}
          minLength={settings.minWordLength}
          sound={settings.sound}
          animations={settings.animations}
          onPlayingChange={app.onPlayingChange}
        />
      )}
    </main>
    </LearnerContext>
  );
};
