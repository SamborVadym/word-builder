import type { CardLayout, CardOp, ShareContent, ShareOutcome, ShareTarget } from '../types/share';
import { isAbort, SHARE_TITLE } from './share';

/** The size of an Instagram or Facebook story. */
export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;
const MARGIN = 80;
const TILE_GAP = 14;
const MAX_TILE = 120;
export const CARD_URL_TEXT = 'samborvadym.github.io/word-builder';

const SLATE_900 = '#0f172a';
const SLATE_100 = '#f1f5f9';
const SLATE_400 = '#94a3b8';
const AMBER = '#fbbf24';
const EMERALD = '#34d399';

/** Draws nothing: it says where everything goes. Only the big word, the score and the link, never the missed words. */
export const cardLayout = ({ bigWord, found, total, dailyStreak = null }: ShareContent): CardLayout => {
  const letters = [...bigWord.toUpperCase()];
  const tile = Math.min(MAX_TILE, Math.floor((CARD_WIDTH - 2 * MARGIN - TILE_GAP * (letters.length - 1)) / Math.max(1, letters.length)));
  const rowWidth = letters.length * tile + Math.max(0, letters.length - 1) * TILE_GAP;
  const left = Math.round((CARD_WIDTH - rowWidth) / 2);
  const centre = CARD_WIDTH / 2;
  const ops: CardOp[] = [{ kind: 'text', text: 'Word Builder', x: centre, y: 330, size: 96, weight: 700, fill: AMBER }];
  letters.forEach((letter, index) => {
    const x = left + index * (tile + TILE_GAP);
    ops.push({ kind: 'rect', x, y: 600, width: tile, height: Math.round(tile * 1.25), radius: Math.round(tile * 0.18), fill: AMBER });
    ops.push({ kind: 'text', text: letter, x: x + tile / 2, y: 600 + Math.round(tile * 0.98), size: Math.round(tile * 0.8), weight: 700, fill: SLATE_900 });
  });
  ops.push({ kind: 'text', text: String(found), x: centre, y: 1130, size: 300, weight: 700, fill: EMERALD });
  ops.push({ kind: 'text', text: `of ${total} words`, x: centre, y: 1240, size: 72, weight: 400, fill: SLATE_100 });
  if (dailyStreak !== null) {
    ops.push({ kind: 'text', text: `Daily word, ${dailyStreak} day streak 🔥`, x: centre, y: 1380, size: 56, weight: 700, fill: AMBER });
  }
  ops.push({ kind: 'text', text: 'Can you beat it?', x: centre, y: 1600, size: 56, weight: 400, fill: SLATE_400 });
  ops.push({ kind: 'text', text: CARD_URL_TEXT, x: centre, y: 1700, size: 48, weight: 700, fill: SLATE_100 });
  return { width: CARD_WIDTH, height: CARD_HEIGHT, background: SLATE_900, ops };
};

/** The parts of a 2D canvas context that the card uses. */
export type CardContext = {
  fillStyle: string | CanvasGradient | CanvasPattern;
  font: string;
  textAlign: CanvasTextAlign;
  fillRect: (x: number, y: number, width: number, height: number) => void;
  fillText: (text: string, x: number, y: number) => void;
  beginPath: () => void;
  fill: () => void;
  roundRect?: (x: number, y: number, width: number, height: number, radii: number) => void;
  rect: (x: number, y: number, width: number, height: number) => void;
};

/** Paints a layout on a canvas context. */
export const drawCard = (context: CardContext, layout: CardLayout): void => {
  context.fillStyle = layout.background;
  context.fillRect(0, 0, layout.width, layout.height);
  for (const op of layout.ops) {
    context.fillStyle = op.fill;
    if (op.kind === 'rect') {
      context.beginPath();
      if (context.roundRect) context.roundRect(op.x, op.y, op.width, op.height, op.radius);
      else context.rect(op.x, op.y, op.width, op.height);
      context.fill();
    } else {
      context.font = `${op.weight} ${op.size}px Arial, Helvetica, sans-serif`;
      context.textAlign = 'center';
      context.fillText(op.text, op.x, op.y);
    }
  }
};

type CanvasLike = {
  width: number;
  height: number;
  getContext: (type: '2d') => CardContext | null;
  toBlob: (callback: (blob: Blob | null) => void, type: string) => void;
};

/** Renders the card as a PNG. Rejects when the browser can't make one. */
export const renderCard = (
  content: ShareContent,
  createCanvas: () => CanvasLike = () => document.createElement('canvas') as unknown as CanvasLike,
): Promise<Blob> =>
  new Promise((resolve, reject) => {
    const canvas = createCanvas();
    const layout = cardLayout(content);
    canvas.width = layout.width;
    canvas.height = layout.height;
    const context = canvas.getContext('2d');
    if (context === null) {
      reject(new Error('No canvas'));
      return;
    }
    drawCard(context, layout);
    canvas.toBlob((blob) => (blob === null ? reject(new Error('No image')) : resolve(blob)), 'image/png');
  });

export const CARD_FILE_NAME = 'word-builder.png';

/** Saves the image as a file download (the fallback where the browser can't share files). */
export const downloadBlob = (blob: Blob, doc: Document = document, urls: Pick<typeof URL, 'createObjectURL' | 'revokeObjectURL'> = URL): void => {
  const href = urls.createObjectURL(blob);
  const link = doc.createElement('a');
  link.href = href;
  link.download = CARD_FILE_NAME;
  doc.body.append(link);
  link.click();
  link.remove();
  urls.revokeObjectURL(href);
};

type ImageDeps = { target?: ShareTarget; download?: (blob: Blob) => void; createFile?: (blob: Blob) => File };

const toFile = (blob: Blob): File => new File([blob], CARD_FILE_NAME, { type: 'image/png' });

/**
 * Shares the card as a picture: through the share sheet where the browser can share files (so Instagram Stories, Messenger
 * and so on are offered), and as a download everywhere else.
 */
export const shareImage = async (
  blob: Blob,
  { target = typeof navigator === 'undefined' ? {} : navigator, download = downloadBlob, createFile = toFile }: ImageDeps = {},
): Promise<ShareOutcome> => {
  try {
    const files = [createFile(blob)];
    if (typeof target.share === 'function' && target.canShare?.({ files }) === true) {
      try {
        await target.share({ title: SHARE_TITLE, files });
        return 'shared';
      } catch (error) {
        if (isAbort(error)) return 'cancelled';
      }
    }
    download(blob);
    return 'downloaded';
  } catch {
    return 'failed';
  }
};

/** Makes the card and shares it; any failure (no canvas, no download) is "failed". */
export const shareCard = async (content: ShareContent, deps: ImageDeps & { render?: (content: ShareContent) => Promise<Blob> } = {}): Promise<ShareOutcome> => {
  try {
    return await shareImage(await (deps.render ?? renderCard)(content), deps);
  } catch {
    return 'failed';
  }
};
