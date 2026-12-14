import { useDialog } from '../hooks/useDialog';

type Props = { onConfirm: () => void; onCancel: () => void };

const button = 'rounded-lg px-4 py-2 font-bold focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/60';

export const EndGameDialog = ({ onConfirm, onCancel }: Props) => {
  const dialog = useDialog(onCancel);
  return (
    <dialog
      ref={dialog.dialogRef}
      aria-labelledby="end-game-title"
      aria-describedby="end-game-text"
      onCancel={dialog.handleCancel}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-slate-800 p-6 text-center shadow-xl ring-1 ring-slate-700 backdrop:bg-slate-950/70"
    >
      <h2 id="end-game-title" className="text-xl font-bold text-slate-100">
        Are you sure you want to leave?
      </h2>
      <p id="end-game-text" className="mt-2 text-slate-300">
        The timer is paused. If you leave, the round ends and you see your results.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={onConfirm} className={`${button} bg-rose-400 text-slate-900 hover:brightness-110`}>
          Yes, leave
        </button>
        <button
          ref={dialog.cancelRef}
          type="button"
          onClick={onCancel}
          className={`${button} bg-slate-700 text-slate-100 hover:brightness-110`}
        >
          No, keep playing
        </button>
      </div>
    </dialog>
  );
};
