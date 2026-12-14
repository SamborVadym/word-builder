import { useShareMenu } from '../hooks/useShareMenu';
import type { ShareContent } from '../types/share';
import { ShareDialog } from './ShareDialog';

type Props = { content: ShareContent; buttonClass: string };

/** The Share button of the results, with its menu. */
export const ShareControls = ({ content, buttonClass }: Props) => {
  const share = useShareMenu(content);
  return (
    <>
      <button type="button" onClick={share.onShare} className={`${buttonClass} btn-secondary`}>
        Share
      </button>
      {share.sheetFirst && (
        <button type="button" onClick={share.openMenu} className="btn rounded-lg px-3 py-2 text-slate-300 underline">
          Other ways to share
        </button>
      )}
      <output className="w-full min-h-6 text-slate-300">{share.nativeStatus === 'copied' ? 'Copied!' : share.nativeStatus === 'failed' ? "Couldn't share. Copy the result by hand." : ''}</output>
      {share.open && (
        <ShareDialog
          links={share.links}
          copyStatus={share.copyStatus}
          pasteStatus={share.pasteStatus}
          imageStatus={share.imageStatus}
          saveStatus={share.saveStatus}
          phone={share.sheetFirst}
          onFollow={share.followLink}
          onCopy={share.copy}
          onShareImage={share.shareImage}
          onSaveImage={share.saveImage}
          onClose={share.closeMenu}
        />
      )}
    </>
  );
};
