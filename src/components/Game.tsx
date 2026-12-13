import { useEffect } from 'react';
import { useGame } from '../hooks/useGame';
import { GameScreen } from './GameScreen';
import { ResultsScreen } from './ResultsScreen';
import { StartScreen } from './StartScreen';

type Props = {
  dictionary: ReadonlySet<string>;
  durationSeconds: number;
  onPlayingChange?: (playing: boolean) => void;
};

export const Game = ({ dictionary, durationSeconds, onPlayingChange }: Props) => {
  const game = useGame({ dictionary, durationSeconds });
  const playing = game.phase === 'playing';

  useEffect(() => {
    onPlayingChange?.(playing);
    return () => onPlayingChange?.(false);
  }, [playing, onPlayingChange]);

  if (game.phase === 'playing') {
    return (
      <GameScreen
        bigWord={game.bigWord}
        words={game.words}
        input={game.input}
        error={game.error}
        remaining={game.remaining}
        checking={game.checking}
        goal={game.goal}
        onChange={game.handleChange}
        onSubmit={game.handleSubmit}
      />
    );
  }
  if (game.phase === 'finished') {
    return (
      <ResultsScreen
        bigWord={game.bigWord}
        words={game.words}
        possible={game.possible}
        goal={game.goal}
        showAll={game.showAll}
        onToggleShowAll={game.toggleShowAll}
        onPlayAgain={game.reset}
      />
    );
  }
  return <StartScreen minutes={durationSeconds / 60} onStart={game.start} />;
};
