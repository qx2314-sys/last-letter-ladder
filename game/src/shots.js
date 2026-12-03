// The screenshot scenes behind ?shot=start|play|daily|end. Each one plays
// the real rules forward from a fresh game with a fixed seed, so the frame
// is what a short game really looks like and the same seed always gives
// the same frame. The play scene types (but does not submit) its next
// word; the end scene climbs to the summit, where no word can continue.
import { dailySeed, dailyLabel, START_WORDS } from './config.js';
import { makeRandom, pick } from './random.js';

const PLAY_CHAIN = ['ELEPHANT', 'TELESCOPE', 'EXPERIENCE'];
const END_CHAIN = ['ELEPHANT', 'TELESCOPE', 'EXPERIENCE', 'ESTABLISHMENT', 'TRANSPORTATION'];
const DAILY_CHAIN = ['TORNADO', 'OPERATION'];

/**
 * Set the game to the named scene and return the word to show typed in the
 * input ('' for none). Any other name is the title scene.
 */
export function stageShot(name, game, seed = 1) {
  if (name === 'play') {
    game.newGame('classic', seed, 'ORANGE');
    for (const word of PLAY_CHAIN) {
      const result = game.submitWord(word);
      if (!result.ok) throw new Error(`shot play: ${word} rejected: ${result.message}`);
    }
    game.timeLeft = 14.2;
    game.timerRunning = false;
    return 'ELECTRIC';
  }
  if (name === 'end') {
    game.newGame('classic', seed, 'ORANGE');
    for (const word of END_CHAIN) {
      const result = game.submitWord(word);
      if (!result.ok) throw new Error(`shot end: ${word} rejected: ${result.message}`);
    }
    if (game.screen !== 'over' || !game.summit) {
      throw new Error('shot end: expected a summit game-over');
    }
    game.timerRunning = false;
    return '';
  }
  if (name === 'daily') {
    // Today's daily game in progress: same start word every player gets today.
    const start = pick(makeRandom(dailySeed()), START_WORDS);
    game.newGame('daily', dailySeed(), start);
    game.dailyLabel = dailyLabel();
    for (const word of DAILY_CHAIN) {
      const result = game.submitWord(word);
      if (!result.ok) throw new Error(`shot daily: ${word} rejected: ${result.message}`);
    }
    game.timeLeft = 11.5;
    game.timerRunning = false;
    return 'NEGLIGENCE';
  }
  // start (and anything else): the title screen with a best climb on record.
  game.toTitle();
  try {
    window.localStorage.setItem('last-letter-ladder-best-score', '1240');
    window.localStorage.setItem('last-letter-ladder-best-chain', '7');
  } catch {
    // No storage: the title still renders.
  }
  game.best = { score: 1240, chain: 7 };
  return '';
}

export { dailySeed };
