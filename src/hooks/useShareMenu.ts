import { useState } from 'react';
import type { ShareContent, ShareLink } from '../types/share';
import { copyText, prefersShareSheet, shareLinks, shareResult, shareText } from '../utils/share';
import { shareCard } from '../utils/shareCard';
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
  const image = useShare(() => shareCard(content));
  const paste = useShare(() => copyText(text));

  return {
    sheetFirst: sheet,
    open,
    openMenu: () => setOpen(true),
    closeMenu: () => setOpen(false),
    /**
     * A click on a network link. Most links just open the network's page and close the menu. A network that takes only
     * the link (Facebook) gets the result text on the clipboard first and the menu stays open with a hint to paste it.
     */
    followLink: ({ pasteText }: ShareLink) => (pasteText === true ? void paste.run() : setOpen(false)),
    pasteStatus: paste.status,
    /** The main button: the share sheet on a phone, the menu elsewhere. */
    onShare: () => (sheet ? void native.run() : setOpen(true)),
    links: shareLinks(content),
    nativeStatus: native.status,
    copy: () => void copy.run(),
    copyStatus: copy.status,
    shareImage: () => void image.run(),
    imageStatus: image.status,
  };
};
