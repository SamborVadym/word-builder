import { EndGameDialog } from './EndGameDialog';

type Props = {
  confirming: boolean;
  onAsk: () => void;
  onConfirm: () => void;
  onCancel: () => void;
};

export const EndGameButton = ({ confirming, onAsk, onConfirm, onCancel }: Props) => (
  <>
    <button
      type="button"
      onClick={onAsk}
      className="touch-manipulation rounded-lg px-4 py-2 text-sm text-slate-400 hover:bg-slate-800 hover:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
    >
      End game
    </button>
    {confirming && <EndGameDialog onConfirm={onConfirm} onCancel={onCancel} />}
  </>
);
