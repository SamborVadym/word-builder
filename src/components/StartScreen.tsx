import { MIN_WORD_LENGTH } from '../utils/config';

type Props = { minutes: number; onStart: () => void };

export const StartScreen = ({ minutes, onStart }: Props) => (
  <section className="flex flex-col items-center gap-6 text-center">
    <p className="max-w-md text-lg text-slate-300">
      You get a big word. Build as many smaller words from its letters as you can in{' '}
      {minutes} {minutes === 1 ? 'minute' : 'minutes'}.
    </p>
    <ul className="list-inside list-disc text-left text-slate-400">
      <li>Words must be real English words, at least {MIN_WORD_LENGTH} letters long</li>
      <li>Each letter can be used only as many times as it appears in the big word</li>
      <li>Every word counts once</li>
    </ul>
    <button
      type="button"
      onClick={onStart}
      className="rounded-xl bg-amber-400 px-8 py-3 text-xl font-bold text-slate-900 hover:bg-amber-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/50"
    >
      Start
    </button>
  </section>
);
