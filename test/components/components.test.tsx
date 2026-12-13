import { render, screen } from '@testing-library/react';
import { GameScreen } from '../../src/components/GameScreen';
import { LetterTiles } from '../../src/components/LetterTiles';
import { ResultsScreen } from '../../src/components/ResultsScreen';
import { WordList } from '../../src/components/WordList';

describe('LetterTiles', () => {
  it('dims tiles used by the current input', () => {
    render(<LetterTiles bigWord="seed" input="es" />);
    const tiles = screen.getAllByRole('listitem');
    expect(tiles.map((t) => t.dataset.used)).toEqual(['true', 'true', 'false', 'false']);
  });
});

describe('WordList', () => {
  it('shows the empty text, with a default', () => {
    const { rerender } = render(<WordList words={[]} />);
    expect(screen.getByText('No words yet')).toBeInTheDocument();
    rerender(<WordList words={[]} emptyText="Nothing" />);
    expect(screen.getByText('Nothing')).toBeInTheDocument();
  });
});

describe('GameScreen', () => {
  const props = {
    bigWord: 'teacher',
    words: ['tea'],
    input: '',
    error: null,
    remaining: 20,
    checking: false,
    possibleCount: 10,
    onChange: jest.fn(),
    onSubmit: jest.fn(),
  };

  it('highlights the timer when time is low', () => {
    render(<GameScreen {...props} />);
    expect(screen.getByRole('timer')).toHaveTextContent('0:20');
    expect(screen.getByRole('timer')).toHaveClass('text-rose-400');
  });

  it('shows when a word is being checked online', () => {
    render(<GameScreen {...props} checking />);
    expect(screen.getByRole('status')).toHaveTextContent('Checking online');
  });

  it('shows found of possible words', () => {
    render(<GameScreen {...props} />);
    expect(screen.getByText(/of 10 possible/)).toHaveTextContent('Words: 1 of 10 possible');
  });

  it('shows a normal timer and the error message', () => {
    render(<GameScreen {...props} remaining={120} error="not-a-word" />);
    expect(screen.getByRole('timer')).not.toHaveClass('text-rose-400');
    expect(screen.getByRole('alert')).toHaveTextContent('Not in the dictionary');
  });
});

describe('ResultsScreen', () => {
  it('shows the count, the longest word and the words', () => {
    render(<ResultsScreen bigWord="teacher" words={['tea', 'cheat']} possibleCount={10} onPlayAgain={jest.fn()} />);
    expect(screen.getByTestId('score')).toHaveTextContent('2');
    expect(screen.getByText('words found of 10 possible')).toBeInTheDocument();
    expect(screen.getByText('cheat', { selector: 'strong' })).toBeInTheDocument();
  });

  it('handles no words', () => {
    render(<ResultsScreen bigWord="teacher" words={[]} possibleCount={10} onPlayAgain={jest.fn()} />);
    expect(screen.getByText(/didn't find any/i)).toBeInTheDocument();
    expect(screen.queryByText(/longest word/i)).not.toBeInTheDocument();
  });
});
