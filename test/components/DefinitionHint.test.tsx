import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AllWordsList } from '../../src/components/AllWordsList';
import { DefinitionHint } from '../../src/components/DefinitionHint';
import { WordList } from '../../src/components/WordList';

const answer = [
  { meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'A small round icon.' }] }] },
];
const mockFetch = (status: number, body: unknown = answer) => {
  const fn = jest.fn(() => Promise.resolve({ status, json: () => Promise.resolve(body) } as Response));
  globalThis.fetch = fn as unknown as typeof fetch;
  return fn;
};

describe('DefinitionHint', () => {
  const original = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = original;
  });

  it('is an accessible icon button', () => {
    render(<DefinitionHint word="icon" />);
    const button = screen.getByRole('button', { name: 'Definition of icon' });
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('shows the definition on hover and hides it on leave', async () => {
    const fetchMock = mockFetch(200);
    const user = userEvent.setup();
    render(<DefinitionHint word="icon" />);
    const button = screen.getByRole('button', { name: 'Definition of icon' });

    await user.hover(button);
    const tooltip = await screen.findByRole('tooltip');
    await waitFor(() => expect(tooltip).toHaveTextContent('noun'));
    expect(tooltip).toHaveTextContent('A small round icon.');
    expect(button).toHaveAttribute('aria-describedby', tooltip.id);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/entries/en/icon'), expect.anything());

    await user.unhover(button);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('works from the keyboard: focus opens, Escape and blur close', async () => {
    mockFetch(200);
    const user = userEvent.setup();
    render(<DefinitionHint word="icon" />);
    await user.tab();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('A small round icon.');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    await user.keyboard('{Enter}'); // Enter on a focused button clicks it, which reopens the tooltip
    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    await user.tab();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('opens on tap (click) and closes when focus moves away', async () => {
    mockFetch(200);
    const user = userEvent.setup();
    render(
      <>
        <DefinitionHint word="icon" />
        <button type="button">elsewhere</button>
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Definition of icon' }));
    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'elsewhere' }));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('says so when there is no definition', async () => {
    mockFetch(404);
    const user = userEvent.setup();
    render(<DefinitionHint word="zzzz" />);
    await user.hover(screen.getByRole('button', { name: 'Definition of zzzz' }));
    expect(await screen.findByText('No definition found.')).toBeInTheDocument();
  });

  it('says so when the lookup fails, and shows a loading state first', async () => {
    mockFetch(429);
    const user = userEvent.setup();
    render(<DefinitionHint word="icon" />);
    await user.hover(screen.getByRole('button', { name: 'Definition of icon' }));
    expect(await screen.findByText(/couldn't load the definition/i)).toBeInTheDocument();
  });

  it('shows a loading message while waiting', async () => {
    globalThis.fetch = jest.fn(() => new Promise(() => {})) as unknown as typeof fetch;
    const user = userEvent.setup();
    render(<DefinitionHint word="icon" />);
    await user.hover(screen.getByRole('button', { name: 'Definition of icon' }));
    expect(await screen.findByText('Loading…')).toBeInTheDocument();
  });

  it('renders a definition without a part of speech', async () => {
    mockFetch(200, [{ meanings: [{ definitions: [{ definition: 'Something.' }] }] }]);
    const user = userEvent.setup();
    render(<DefinitionHint word="icon" />);
    await user.hover(screen.getByRole('button', { name: 'Definition of icon' }));
    expect(await screen.findByText('Something.')).toBeInTheDocument();
    expect(screen.getByRole('tooltip').querySelector('em')).toBeNull();
  });
});

describe('definition hints in the word lists', () => {
  it('puts a hint button next to every found word', () => {
    render(<WordList words={['tea', 'ear']} />);
    expect(screen.getByRole('button', { name: 'Definition of tea' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Definition of ear' })).toBeInTheDocument();
  });

  it('puts a hint button next to every word of the full list', () => {
    render(<AllWordsList words={[{ word: 'tea', found: true }, { word: 'ear', found: false }]} />);
    expect(screen.getAllByRole('button')).toHaveLength(2);
  });
});
