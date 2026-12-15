type Props = {
  count: number;
  disabled: boolean;
  /** "My words" is open: the button closes it again. */
  open?: boolean;
  onClick: () => void;
};

const titleFor = (disabled: boolean, open: boolean): string => {
  if (disabled) return 'Finish the round to open your words';
  return open ? 'Close my words' : 'My words';
};

export const MyWordsButton = ({ count, disabled, open = false, onClick }: Props) => (
  <button
    type="button"
    aria-label="My words"
    aria-pressed={open}
    title={titleFor(disabled, open)}
    disabled={disabled}
    onClick={onClick}
    className={`btn btn-icon absolute top-[max(1rem,env(safe-area-inset-top))] left-[max(1rem,env(safe-area-inset-left))] flex items-center gap-1.5 p-2 ${open ? 'bg-slate-800 text-amber-400' : ''}`}
  >
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
    </svg>
    {count > 0 && <span className="text-sm font-semibold" data-testid="saved-count">{count}</span>}
  </button>
);
