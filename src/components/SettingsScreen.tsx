import type { Settings, Theme } from '../types/settings';
import { DURATION_OPTIONS, MIN_LENGTH_OPTIONS } from '../utils/settings';

type Props = {
  settings: Settings;
  onChange: (change: Partial<Settings>) => void;
  onBack: () => void;
};

const THEMES: readonly { value: Theme; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
];

const TOGGLES: readonly { key: 'animations' | 'sound'; label: string; hint: string }[] = [
  { key: 'animations', label: 'Animations', hint: 'Shake the input when a word is rejected' },
  { key: 'sound', label: 'Sound', hint: 'Short sounds for words and the end of the round' },
];

export const SettingsScreen = ({ settings, onChange, onBack }: Props) => (
  <section className="flex w-full max-w-sm flex-col gap-6">
    <h2 className="text-2xl font-semibold text-slate-100">Settings</h2>

    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-slate-300">Theme</legend>
      <div className="flex gap-2">
        {THEMES.map(({ value, label }) => (
          <label
            key={value}
            className="flex flex-1 cursor-pointer items-center justify-center rounded-lg bg-slate-800 px-4 py-2 text-slate-300 ring-1 ring-slate-700 has-checked:text-slate-100 has-checked:ring-2 has-checked:ring-amber-400 has-focus-visible:ring-2 has-focus-visible:ring-amber-300"
          >
            <input
              type="radio"
              name="theme"
              value={value}
              checked={settings.theme === value}
              onChange={() => onChange({ theme: value })}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>

    <label className="flex flex-col gap-2 text-slate-300">
      Round length
      <select
        value={settings.durationMinutes}
        onChange={(event) => onChange({ durationMinutes: Number(event.target.value) })}
        className="rounded-lg bg-slate-800 px-4 py-2 text-slate-100 ring-1 ring-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        {DURATION_OPTIONS.map((minutes) => (
          <option key={minutes} value={minutes}>
            {minutes} {minutes === 1 ? 'minute' : 'minutes'}
          </option>
        ))}
      </select>
    </label>

    <label className="flex flex-col gap-2 text-slate-300">
      Minimum word length
      <select
        value={settings.minWordLength}
        onChange={(event) => onChange({ minWordLength: Number(event.target.value) })}
        className="rounded-lg bg-slate-800 px-4 py-2 text-slate-100 ring-1 ring-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        {MIN_LENGTH_OPTIONS.map((length) => (
          <option key={length} value={length}>
            {length} letters
          </option>
        ))}
      </select>
    </label>

    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-slate-300">Effects</legend>
      {TOGGLES.map(({ key, label, hint }) => (
        <label key={key} className="flex cursor-pointer items-center justify-between gap-4 text-slate-100">
          <span className="flex flex-col">
            {label}
            <span className="text-sm text-slate-400">{hint}</span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={settings[key]}
            aria-checked={settings[key]}
            onChange={(event) => onChange({ [key]: event.target.checked })}
            className="h-5 w-5 shrink-0 accent-amber-400"
          />
        </label>
      ))}
    </fieldset>

    <p className="text-sm text-slate-400">Settings are kept until you close this tab.</p>

    <button
      type="button"
      onClick={onBack}
      className="self-start rounded-xl bg-amber-400 px-6 py-2 font-bold text-slate-900 hover:bg-amber-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/50"
    >
      Back to the game
    </button>
  </section>
);
