// Tuning and content for Last-Letter Ladder: every number the rules use,
// every start word the game can open with, and the letter pools the
// cursed-letter and golden-letter twists draw from.
export const CONFIG = {
  // Seconds on the clock at the start of a turn.
  turnSeconds: 20,
  // Seconds added for a correct word, up to maxSeconds.
  bonusSeconds: 3,
  maxSeconds: 30,
  // Lives in a game.
  lives: 3,
  // Points: a word scores its length x 10, plus its rung x 10,
  // plus longWordBonus for words of longWordLength or more,
  // plus goldenBonus when it holds the golden letter,
  // plus summitBonus when the ladder ends in a dead end.
  longWordLength: 8,
  longWordBonus: 25,
  goldenBonus: 25,
  summitBonus: 200,
  // A cursed letter appears on every cursedEvery-th rung, starting at rung 3.
  cursedEvery: 3,
};

// Start words: 4-6 letters, ending in a letter with plenty of continuations,
// so every game opens with a fair climb. All are in the word list.
export const START_WORDS = [
  'ORANGE', 'PURPLE', 'SILVER', 'GARDEN', 'TRAVEL', 'FRIEND', 'MARKET',
  'WINTER', 'SUMMER', 'PLANET', 'ROCKET', 'BRIDGE', 'CASTLE', 'CANDLE',
  'COFFEE', 'BANANA', 'GUITAR', 'MONKEY', 'RABBIT', 'TURTLE', 'APPLE',
  'BREAD', 'CLOUD', 'DREAM', 'EAGLE', 'FLAME', 'GRAPE', 'HEART', 'OCEAN',
  'MUSIC', 'PAPER', 'QUEEN', 'RIVER', 'STONE', 'TABLE', 'UNCLE', 'WATER',
  'YOUTH', 'ZEBRA', 'PIANO', 'LEMON', 'TIGER', 'MOON', 'STAR', 'FIRE',
  'GOLD', 'RAIN', 'ROAD', 'TREE', 'WIND', 'SNOW', 'SONG', 'SEED',
];

// Letters a cursed letter can be: common enough to bite, never the letter
// the next word must start with (the game excludes that when it draws).
export const CURSED_POOL = ['A', 'E', 'I', 'O', 'S', 'T', 'R', 'N', 'L', 'D'];

// Letters a golden letter can be: common enough to chase.
export const GOLDEN_POOL = ['A', 'E', 'I', 'O', 'R', 'S', 'T', 'N', 'L', 'D', 'C', 'M', 'P'];

// Daily challenge: the date seed, so everyone gets the same start word.
export function dailySeed(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

export function dailyLabel(date = new Date()) {
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return `${months[date.getMonth()]} ${date.getDate()}`;
}
