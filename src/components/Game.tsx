import { useEffect } from 'react';
import { useBestScores } from '../hooks/useBestScores';
import { useGame } from '../hooks/useGame';
import { GameScreen } from './GameScreen';
import { ResultsScreen } from './ResultsScreen';
import { StartScreen } from './StartScreen';

type Props = {
  dictionary: ReadonlySet<string>;
  durationSeconds: number;
  minLength: number;
  onPlayingChange?: (playing: boolean) => void;
};

export const Game = ({ dictionary, durationSeconds, minLength, onPlayingChange }: Props) => {
  const game = useGame({ dictionary, durationSeconds, minLength });
  const best = useBestScores({
    finished: game.phase === 'finished',
    bigWord: game.bigWord,
    score: game.words.length,
    durationMinutes: durationSeconds / 60,
    minWordLength: game.minLength,
  });
  const playing = game.phase === 'playing';

  useEffect(() => {
    onPlayingChange?.(playing);
    return () => onPlayingChange?.(false);
  }, [playing, onPlayingChange]);

  if (game.phase === 'playing') {
    return (
      <GameScreen
        bigWord={game.bigWord}
        tiles={game.tiles}
        minLength={game.minLength}
        words={game.words}
        input={game.input}
        error={game.error}
        remaining={game.remaining}
        checking={game.checking}
        goal={game.goal}
        onChange={game.handleChange}
        onSubmit={game.handleSubmit}
        onShuffle={game.shuffleTiles}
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
        best={best}
        showAll={game.showAll}
        onToggleShowAll={game.toggleShowAll}
        onPlayAgain={game.reset}
      />
    );
  }
  return <StartScreen minutes={durationSeconds / 60} minLength={minLength} onStart={game.start} />;
};
