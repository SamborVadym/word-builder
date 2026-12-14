import { render, screen } from '@testing-library/react';
import { ShareDialog } from '../../src/components/ShareDialog';
import type { ShareStatus } from '../../src/types/share';

describe('ShareDialog messages', () => {
  const show = (copyStatus: ShareStatus, imageStatus: ShareStatus, pasteStatus: ShareStatus = 'idle') =>
    render(
      <ShareDialog
        links={[]}
        copyStatus={copyStatus}
        pasteStatus={pasteStatus}
        imageStatus={imageStatus}
        onFollow={jest.fn()}
        onCopy={jest.fn()}
        onShareImage={jest.fn()}
        onClose={jest.fn()}
      />,
    );

  it('says what happened', () => {
    show('idle', 'downloaded');
    expect(screen.getByText('Image saved. Add it to your story.')).toBeInTheDocument();
  });

  it('tells the player to paste after the text was copied for a network that takes only the link', () => {
    show('idle', 'idle', 'copied');
    expect(screen.getByText('Result copied. Paste it into your post.')).toBeInTheDocument();
  });

  it('says so when that copy failed', () => {
    show('idle', 'idle', 'failed');
    expect(screen.getByText(/Couldn't copy the result/)).toBeInTheDocument();
  });

  it('says nothing before anything happened', () => {
    show('idle', 'idle');
    expect(screen.getByRole('dialog').querySelector('output')).toBeEmptyDOMElement();
  });
});
