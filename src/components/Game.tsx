import { useEffect } from 'react';
import { useBestScores } from '../hooks/useBestScores';
import { useDailyStreak } from '../hooks/useDailyStreak';
import { useFeedback } from '../hooks/useFeedback';
import { useGame } from '../hooks/useGame';
import { useStats } from '../hooks/useStats';
import { GameScreen } from './GameScreen';
import { ResultsScreen } from './ResultsScreen';
import { StartScreen } from './StartScreen';

type Props = {
  dictionary: ReadonlySet<string>;
  durationSeconds: number;
  minLength: number;
  onPlayingChange?: (playing: boolean) => void;
  sound: boolean;
  animations: boolean;
};

export const Game = ({ dictionary, durationSeconds, minLength, onPlayingChange, sound, animations }: Props) => {
  const feedback = useFeedback({ sound, animations });
  const game = useGame({ dictionary, durationSeconds, minLength, onFeedback: feedback.play });
  const best = useBestScores({
    finished: game.phase === 'finished',
    bigWord: game.bigWord,
    score: game.words.length,
    durationMinutes: durationSeconds / 60,
    minWordLength: game.minLength,
  });
  const daily = useDailyStreak({ finished: game.phase === 'finished', daily: game.daily });
  const stats = useStats({ finished: game.phase === 'finished', score: game.words.length });
  const playing = game.phase === 'playing';

  useEffect(() => {
    onPlayingChange?.(playing);
    return () => onPlayingChange?.(false);
  }, [playing, onPlayingChange]);

  if (game.phase === 'playing') {
    return (
      <GameScreen
        bigWord={game.bigWord}
        minLength={game.minLength}
        words={game.words}
        input={game.input}
        picked={game.picked}
        error={game.error}
        remaining={game.remaining}
        checking={game.checking}
        total={game.total}
        onChange={game.handleChange}
        onSubmit={game.handleSubmit}
        onTap={game.tap}
        onBackspace={game.backspace}
        onClear={game.clear}
        shakeRef={feedback.shakeRef}
        end={{ confirming: game.confirmingEnd, onAsk: game.askEnd, onConfirm: game.endNow, onCancel: game.cancelEnd }}
      />
    );
  }
  if (game.phase === 'finished') {
    return (
      <ResultsScreen
        bigWord={game.bigWord}
        words={game.words}
        possible={game.possible}
        best={best}
        daily={game.daily ? daily : null}
        endedEarly={game.endedEarly}
        stats={stats}
        showAll={game.showAll}
        onToggleShowAll={game.toggleShowAll}
        onPlayAgain={game.reset}
      />
    );
  }
  return (
    <StartScreen
      minutes={durationSeconds / 60}
      minLength={minLength}
      daily={daily}
      onStart={game.start}
      onStartDaily={game.startDaily}
      stats={stats}
    />
  );
};
