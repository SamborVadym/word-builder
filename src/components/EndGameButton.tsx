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
      className="btn btn-secondary rounded-lg px-4 py-2 text-sm font-normal"
    >
      End game
    </button>
    {confirming && <EndGameDialog onConfirm={onConfirm} onCancel={onCancel} />}
  </>
);
