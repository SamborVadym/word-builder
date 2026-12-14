import { render, screen } from '@testing-library/react';
import { ShareDialog } from '../../src/components/ShareDialog';
import type { ShareStatus } from '../../src/types/share';

describe('ShareDialog messages', () => {
  const show = (copyStatus: ShareStatus, imageStatus: ShareStatus) =>
    render(<ShareDialog links={[]} copyStatus={copyStatus} imageStatus={imageStatus} onCopy={jest.fn()} onShareImage={jest.fn()} onClose={jest.fn()} />);

  it('says what happened', () => {
    show('idle', 'downloaded');
    expect(screen.getByText('Image saved. Add it to your story.')).toBeInTheDocument();
  });

  it('says nothing before anything happened', () => {
    show('idle', 'idle');
    expect(screen.getByRole('dialog').querySelector('output')).toBeEmptyDOMElement();
  });
});
