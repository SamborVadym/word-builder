import { Game } from './components/Game';
import { useDictionary } from './hooks/useDictionary';

export const App = () => {
  const dictionary = useDictionary();

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center gap-8 px-4 py-10 text-slate-100">
      <h1 className="text-4xl font-bold tracking-tight text-amber-400">Word Builder</h1>
      {dictionary.status === 'loading' && <p className="text-slate-400">Loading dictionary…</p>}
      {dictionary.status === 'error' && (
        <p role="alert" className="text-rose-400">
          Could not load the dictionary. Please reload the page.
        </p>
      )}
      {dictionary.status === 'ready' && <Game dictionary={dictionary.words} />}
    </main>
  );
};
