import { useDialog } from '../hooks/useDialog';
import type { ShareLink, ShareStatus } from '../types/share';

type Props = {
  links: readonly ShareLink[];
  copyStatus: ShareStatus;
  imageStatus: ShareStatus;
  onCopy: () => void;
  onShareImage: () => void;
  onClose: () => void;
};

const option = 'btn btn-secondary rounded-lg px-4 py-2';

const messageFor = (copy: ShareStatus, image: ShareStatus): string => {
  if (copy === 'copied') return 'Copied!';
  if (image === 'downloaded') return 'Image saved. Add it to your story.';
  if (copy === 'failed' || image === 'failed') return "Couldn't do that on this device.";
  return '';
};

/** A modal menu of ways to share the result: network links (they open in a new tab), copy, and a picture for stories. */
export const ShareDialog = ({ links, copyStatus, imageStatus, onCopy, onShareImage, onClose }: Props) => {
  const dialog = useDialog(onClose);
  return (
    <dialog
      ref={dialog.dialogRef}
      aria-labelledby="share-title"
      onCancel={dialog.handleCancel}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-slate-800 p-6 text-center shadow-xl ring-1 ring-slate-700 backdrop:bg-slate-950/70"
    >
      <h2 id="share-title" className="text-xl font-bold text-slate-100">
        Share your result
      </h2>
      <p className="mt-1 text-sm text-slate-400">The link and your score, never the words you missed.</p>
      <ul className="mt-4 grid grid-cols-2 gap-2">
        {links.map(({ id, label, href, newTab }) => (
          <li key={id} className="contents">
            <a
              href={href}
              {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              onClick={onClose}
              className={option}
            >
              {label}
            </a>
          </li>
        ))}
        <li className="contents">
          <button type="button" onClick={onCopy} className={option}>
            Copy text
          </button>
        </li>
        <li className="contents">
          <button type="button" onClick={onShareImage} className={option}>
            Share as image
          </button>
        </li>
      </ul>
      <p className="mt-2 text-xs text-slate-400">For Instagram Stories use "Share as image" on a phone.</p>
      <output className="mt-2 block min-h-6 text-slate-300">{messageFor(copyStatus, imageStatus)}</output>
      <button ref={dialog.cancelRef} type="button" onClick={onClose} className="btn btn-primary mt-3 rounded-lg px-6 py-2">
        Close
      </button>
    </dialog>
  );
};
