import { useRef, useState } from 'react';
import type { ShareContent, ShareLink } from '../types/share';
import { copyText, prefersShareSheet, shareLinks, shareResult, shareText } from '../utils/share';
import { renderCard, saveCard, shareCard } from '../utils/shareCard';
import { useShare } from './useShare';

/**
 * The Share button and its menu. On a phone the button opens the system share sheet and the menu ("other ways") is one
 * tap away; elsewhere the button opens the menu: links for the networks, copy, and the story image.
 */
export const useShareMenu = (content: ShareContent) => {
  const [sheet] = useState(() => prefersShareSheet());
  const [open, setOpen] = useState(false);
  const text = shareText(content);
  const native = useShare(() => shareResult(text));
  const copy = useShare(() => copyText(text));
  // The story picture is drawn when the menu opens, so a tap on "Share as image" can open the share sheet at once:
  // browsers only allow it shortly after a tap, and drawing a 1080x1920 picture takes a moment on a slow phone.
  const picture = useRef<Promise<Blob> | null>(null);
  const image = useShare(() => shareCard(content, { render: () => picture.current ?? renderCard(content) }));
  const save = useShare(() => saveCard(content, { render: () => picture.current ?? renderCard(content) }));
  const paste = useShare(() => copyText(text));

  const openMenu = () => {
    picture.current = renderCard(content);
    picture.current.catch(() => undefined); // a failure is reported when the player asks for the picture
    setOpen(true);
  };

  return {
    sheetFirst: sheet,
    open,
    openMenu,
    closeMenu: () => setOpen(false),
    /**
     * A click on a network link. Most links just open the network's page and close the menu (after the click has been
     * handled, so the link is still there when the browser follows it). A network that takes only the link (Facebook)
     * gets the result text on the clipboard first and the menu stays open with a hint to paste it.
     */
    followLink: ({ pasteText }: ShareLink) => {
      if (pasteText === true) void paste.run();
      else setTimeout(() => setOpen(false), 0);
    },
    pasteStatus: paste.status,
    /** The main button: the share sheet on a phone, the menu elsewhere. */
    onShare: () => (sheet ? void native.run() : openMenu()),
    links: shareLinks(content),
    nativeStatus: native.status,
    copy: () => void copy.run(),
    copyStatus: copy.status,
    shareImage: () => void image.run(),
    imageStatus: image.status,
    saveImage: () => void save.run(),
    saveStatus: save.status,
  };
};
