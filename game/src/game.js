// The rules of Last-Letter Ladder, as pure state: no DOM here, so the
// screenshot stager can drive the same code a player drives.
// A game: a start word, then a chain where every word starts with the last
// letter of the one before it and is longer than it. Three lives, a clock
// per turn, a cursed letter every third rung, a golden letter every rung,
// and a summit when no word can continue the chain.
import { CONFIG, START_WORDS, CURSED_POOL, GOLDEN_POOL } from './config.js';
import { WORDS, MAX_WORD_LENGTH } from './words.js';
import { makeRandom, pick, pickExcluding } from './random.js';

const BEST_SCORE_KEY = 'last-letter-ladder-best-score';
const BEST_CHAIN_KEY = 'last-letter-ladder-best-chain';

function loadBest() {
  try {
    const score = Number(window.localStorage.getItem(BEST_SCORE_KEY) || 0) || 0;
    const chain = Number(window.localStorage.getItem(BEST_CHAIN_KEY) || 0) || 0;
    return { score, chain };
  } catch {
    return { score: 0, chain: 0 };
  }
}

function saveBest(score, chain) {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
    window.localStorage.setItem(BEST_CHAIN_KEY, String(chain));
  } catch {
    // Private mode or no storage: bests just do not persist.
  }
}

export function createGame() {
  const game = {
    screen: 'title', // title | play | over
    mode: 'classic', // classic | daily
    dailyLabel: '',
    seed: 0,
    random: makeRandom(1),
    startWord: '',
    chain: [], // { word, points, rung, parts } — start word is rung 0
    used: new Set(),
    rung: 0, // words climbed past the start word
    requiredLetter: '',
    minLength: 0,
    cursedLetter: null,
    goldenLetter: null,
    lives: CONFIG.lives,
    score: 0,
    timeLeft: CONFIG.turnSeconds,
    timerRunning: false,
    feedback: { kind: 'info', text: 'Type a word and press Enter.' },
    overReason: '', // lives | summit | quit
    summit: false,
    newBest: false,
    howOverlay: false,
    best: loadBest(),
  };

  // Draw the cursed and golden letters for the rung about to be climbed.
  function drawRungLetters(rung) {
    game.cursedLetter = rung > 0 && rung % CONFIG.cursedEvery === 0
      ? pickExcluding(game.random, CURSED_POOL, [game.requiredLetter])
      : null;
    game.goldenLetter = pickExcluding(game.random, GOLDEN_POOL, [
      game.requiredLetter,
      ...(game.cursedLetter ? [game.cursedLetter] : []),
    ]);
  }

  // Is there any word that could continue the chain from here?
  function hasContinuation() {
    for (const word of WORDS) {
      if (word.length < game.minLength) continue;
      if (word[0] !== game.requiredLetter.toLowerCase()) continue;
      if (game.used.has(word.toUpperCase())) continue;
      if (game.cursedLetter && word.includes(game.cursedLetter.toLowerCase())) continue;
      return true;
    }
    return false;
  }

  function finish(reason) {
    game.screen = 'over';
    game.overReason = reason;
    game.timerRunning = false;
    if (reason === 'summit') {
      game.summit = true;
      game.score += CONFIG.summitBonus;
    }
    game.newBest = game.score > game.best.score;
    if (game.newBest) {
      game.best = { score: game.score, chain: game.rung };
      saveBest(game.score, game.rung);
    }
  }

  function loseLife(reason) {
    game.lives -= 1;
    if (game.lives <= 0) {
      game.lives = 0;
      finish('lives');
      return true;
    }
    return false;
  }

  game.newGame = function newGame(mode, seed, startWord) {
    game.mode = mode;
    game.seed = seed;
    game.random = makeRandom(seed);
    game.startWord = startWord || pick(game.random, START_WORDS);
    game.chain = [{ word: game.startWord, points: 0, rung: 0, parts: ['START WORD'] }];
    game.used = new Set([game.startWord]);
    game.rung = 0;
    game.requiredLetter = game.startWord.slice(-1);
    game.minLength = game.startWord.length + 1;
    game.lives = CONFIG.lives;
    game.score = 0;
    game.timeLeft = CONFIG.turnSeconds;
    game.screen = 'play';
    game.timerRunning = true;
    game.summit = false;
    game.newBest = false;
    game.overReason = '';
    drawRungLetters(1);
    game.feedback = {
      kind: 'info',
      text: `Climb from ${game.startWord} — your word starts with ${game.requiredLetter} and needs ${game.minLength}+ letters.`,
    };
  };

  // Submit a typed word. Returns { ok, message } and updates the game.
  game.submitWord = function submitWord(raw) {
    if (game.screen !== 'play') return { ok: false, message: '' };
    const word = String(raw || '').trim().toUpperCase();
    if (word === '') return { ok: false, message: '' };
    const fail = (message) => {
      game.feedback = { kind: 'bad', text: message };
      const over = loseLife();
      if (!over) game.timeLeft = CONFIG.turnSeconds;
      return { ok: false, message };
    };
    if (!/^[A-Z]+$/.test(word)) {
      return fail('Letters only — no numbers, spaces or symbols.');
    }
    if (word[0] !== game.requiredLetter) {
      return fail(`Must start with ${game.requiredLetter} — the last letter of ${game.chain[game.chain.length - 1].word}.`);
    }
    if (word.length < game.minLength) {
      return fail(`Too short — the ladder only climbs. Needs ${game.minLength}+ letters.`);
    }
    if (!WORDS.has(word.toLowerCase())) {
      return fail(`"${word}" is not in the dictionary — try a real word.`);
    }
    if (game.used.has(word)) {
      return fail(`"${word}" is already on the ladder — no repeats.`);
    }
    if (game.cursedLetter && word.includes(game.cursedLetter)) {
      return fail(`Cursed letter ${game.cursedLetter} — your word can't hold it.`);
    }

    // A good climb.
    const rung = game.rung + 1;
    const parts = [`${word.length * 10}`];
    let points = word.length * 10;
    points += rung * 10;
    parts.push(`rung ${rung} +${rung * 10}`);
    if (word.length >= CONFIG.longWordLength) {
      points += CONFIG.longWordBonus;
      parts.push(`LONG WORD +${CONFIG.longWordBonus}`);
    }
    if (game.goldenLetter && word.includes(game.goldenLetter)) {
      points += CONFIG.goldenBonus;
      parts.push(`GOLDEN ${game.goldenLetter} +${CONFIG.goldenBonus}`);
    }
    game.score += points;
    game.rung = rung;
    game.used.add(word);
    game.chain.push({ word, points, rung, parts });
    game.timeLeft = Math.min(CONFIG.maxSeconds, game.timeLeft + CONFIG.bonusSeconds);
    game.requiredLetter = word.slice(-1);
    game.minLength = word.length + 1;
    game.feedback = { kind: 'good', text: `${word} climbs the ladder! +${points} (${parts.join(' · ')})` };
    drawRungLetters(rung + 1);
    if (game.minLength > MAX_WORD_LENGTH || !hasContinuation()) {
      finish('summit');
    }
    return { ok: true, message: game.feedback.text };
  };

  game.tick = function tick(dtSeconds) {
    if (game.screen !== 'play' || !game.timerRunning) return;
    game.timeLeft -= dtSeconds;
    if (game.timeLeft <= 0) {
      game.feedback = { kind: 'bad', text: `Time! The ladder keeps its letter — ${game.requiredLetter}.` };
      const over = loseLife();
      if (!over) game.timeLeft = CONFIG.turnSeconds;
    }
  };

  game.giveUp = function giveUp() {
    if (game.screen !== 'play') return;
    finish('quit');
  };

  game.toTitle = function toTitle() {
    game.screen = 'title';
    game.timerRunning = false;
    game.best = loadBest();
  };

  return game;
}
