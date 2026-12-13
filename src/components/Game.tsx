import { useGame } from '../hooks/useGame';
import { GameScreen } from './GameScreen';
import { ResultsScreen } from './ResultsScreen';
import { StartScreen } from './StartScreen';

type Props = { dictionary: ReadonlySet<string> };

export const Game = ({ dictionary }: Props) => {
  const game = useGame({ dictionary });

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
  return <StartScreen onStart={game.start} />;
};
