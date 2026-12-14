type Props = {
  confirming: boolean;
  onAsk: () => void;
  onConfirm: () => void;
  onCancel: () => void;
};

const base =
  'rounded-lg px-4 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 touch-manipulation';

export const EndGameButton = ({ confirming, onAsk, onConfirm, onCancel }: Props) =>
  confirming ? (
    <fieldset className="flex flex-wrap items-center justify-center gap-2">
      <legend className="sr-only">End the round</legend>
      <span className="text-slate-300">End the round now?</span>
      <button type="button" onClick={onConfirm} className={`${base} bg-rose-400 font-bold text-slate-900 hover:brightness-110`}>
        Yes, end it
      </button>
      <button type="button" onClick={onCancel} className={`${base} bg-slate-800 text-slate-100 hover:bg-slate-700`}>
        Keep playing
      </button>
    </fieldset>
  ) : (
    <button type="button" onClick={onAsk} className={`${base} text-slate-400 hover:bg-slate-800 hover:text-slate-100`}>
      End game
    </button>
  );
