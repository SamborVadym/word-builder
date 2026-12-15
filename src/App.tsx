import { Game } from './components/Game';
import { MyWordsButton } from './components/MyWordsButton';
import { MyWordsScreen } from './components/MyWordsScreen';
import { SettingsButton } from './components/SettingsButton';
import { SettingsScreen } from './components/SettingsScreen';
import { LanguageContext } from './hooks/useI18n';
import { LearnerContext } from './hooks/useLearner';
import { useApp } from './hooks/useApp';
import { SavedWordsContext } from './hooks/useSavedWords';
import { translator } from './utils/i18n';

export const App = () => {
  const app = useApp();
  const { dictionary, settings } = app;
  // The providers are made here, so this component reads the language from the settings itself.
  const t = translator(settings.language);

  return (
    <LanguageContext value={settings.language}>
    <LearnerContext value={settings.level}>
    <SavedWordsContext value={app.savedWords}>
    <main className="relative mx-auto flex min-h-dvh max-w-3xl flex-col items-center gap-8 pt-[max(2.5rem,calc(env(safe-area-inset-top)+1rem))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(2.5rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] text-slate-100">
      <MyWordsButton count={app.savedWords.words.length} disabled={app.playing} open={app.page === 'words'} onClick={app.toggleWords} />
      <SettingsButton disabled={app.playing} open={app.page === 'settings'} onClick={app.toggleSettings} />
      <h1 className="text-4xl font-bold tracking-tight text-amber-400">Word Builder</h1>
      {app.page === 'settings' && (
        <SettingsScreen settings={settings} onChange={app.updateSettings} onBack={app.closePage} />
      )}
      {app.page === 'words' && <MyWordsScreen onBack={app.closePage} />}
      {app.page === 'game' && dictionary.status === 'loading' && <p className="text-slate-400">{t('app.loading')}</p>}
      {app.page === 'game' && dictionary.status === 'error' && (
        <p role="alert" className="text-rose-400">
          {t('app.dictionaryError')}
        </p>
      )}
      {dictionary.status === 'ready' && (
        // Stays mounted behind "My words", so the results you were looking at are still there when you come back.
        <div className={app.page === 'words' ? 'hidden' : 'contents'}>
          {app.page !== 'settings' && (
            <Game
              dictionary={dictionary.words}
              durationSeconds={settings.durationMinutes * 60}
              minLength={settings.minWordLength}
              sound={settings.sound}
              animations={settings.animations}
              onPlayingChange={app.onPlayingChange}
            />
          )}
        </div>
      )}
    </main>
    </SavedWordsContext>
    </LearnerContext>
    </LanguageContext>
  );
};
