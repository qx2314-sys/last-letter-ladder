// Renders the game state into the page's static skeleton: the ladder of
// word tiles, the requirement card, the twists, the timer, the feedback
// and the title / game-over overlays. The input element itself is never
// rebuilt, so a player never loses focus or typed text mid-render.
import { CONFIG } from './config.js';

const $ = (id) => document.getElementById(id);

function tiles(word, extraClass) {
  return [...word].map((letter) => `<span class="tile${extraClass ? ` ${extraClass}` : ''}">${letter}</span>`).join('');
}

function renderLadder(game) {
  const list = $('ladder');
  list.innerHTML = game.chain.map((step) => {
    const classes = [''];
    if (step.rung === 0) classes.push('start');
    if (step.rung === game.rung && step.rung > 0) classes.push('newest');
    const label = step.rung === 0 ? 'START' : `RUNG ${step.rung}`;
    const points = step.rung === 0 ? '' : `<span class="rung-points">+${step.points}</span>`;
    return `<li class="${classes.join(' ').trim()}"><span class="rung-no">${label}</span><span class="rung-word">${tiles(step.word)}</span>${points}</li>`;
  }).join('');
}

function renderRequirement(game) {
  $('big-letter').textContent = game.requiredLetter || '?';
  $('req-letter').textContent = game.requiredLetter || '?';
  $('req-length').textContent = game.minLength || '?';
  $('mode-badge').textContent = game.mode === 'daily'
    ? `DAILY CHALLENGE — ${game.dailyLabel}`
    : 'CLASSIC CLIMB';
  const cursed = $('cursed-badge');
  if (game.cursedLetter) {
    cursed.classList.remove('hidden');
    $('cursed-letter').textContent = game.cursedLetter;
  } else {
    cursed.classList.add('hidden');
  }
  $('golden-letter').textContent = game.goldenLetter || '—';
}

function renderTimer(game) {
  const pct = Math.max(0, Math.min(100, (game.timeLeft / CONFIG.maxSeconds) * 100));
  const bar = $('timer-bar');
  bar.style.width = `${pct}%`;
  bar.classList.toggle('low', game.timeLeft <= 5);
  bar.classList.toggle('mid', game.timeLeft > 5 && game.timeLeft <= 10);
  $('timer-text').textContent = `${Math.max(0, game.timeLeft).toFixed(1)}s`;
}

function renderTyped(game, value) {
  const row = $('typed-tiles');
  const word = String(value || '').toUpperCase();
  if (word === '') {
    row.innerHTML = Array.from({ length: Math.min(game.minLength || 4, 10) }, () => '<span class="tile empty">·</span>').join('')
      + `<span class="empty-note">needs ${game.minLength || '?'}+ letters starting with ${game.requiredLetter || '?'}</span>`;
    return;
  }
  const startsOk = game.requiredLetter ? word[0] === game.requiredLetter : true;
  const longEnough = word.length >= (game.minLength || 0);
  const cls = startsOk && longEnough ? 'good' : (word.length > 0 && !startsOk ? 'too-short' : '');
  row.innerHTML = tiles(word, cls);
}

function renderFeedback(game) {
  const el = $('feedback');
  el.textContent = game.feedback.text;
  el.className = game.feedback.kind;
}

function renderTitle(game) {
  $('title-best-score').textContent = game.best.score;
  $('title-best-chain').textContent = game.best.chain;
}

function renderOver(game) {
  $('over-badge').textContent = game.summit ? '🏔 SUMMIT REACHED!' : 'THE LADDER ENDS';
  $('over-title').textContent = game.summit ? 'SUMMIT REACHED!' : 'THE LADDER ENDS';
  $('over-line').textContent = game.summit
    ? `No word in the dictionary can continue from ${game.requiredLetter} — you climbed as high as the language allows. +${CONFIG.summitBonus} summit bonus.`
    : game.overReason === 'quit'
      ? 'You stepped off the ladder.'
      : 'Three wrong turns, and the climb is over.';
  $('over-score').textContent = game.score;
  $('over-rungs').textContent = game.rung;
  const longest = game.chain.reduce((best, step) => (step.word.length > best.length ? step.word : best), '');
  $('over-longest').textContent = longest || '—';
  $('over-newbest').classList.toggle('hidden', !game.newBest);
  $('over-chain').innerHTML = game.chain.map((step) => `<span class="chain-word">${step.word}</span>`).join('<span class="chain-arrow">→</span>');
}

export function renderAll(game, typedValue) {
  $('score').textContent = game.score;
  $('best').textContent = Math.max(game.best.score, game.score);
  $('lives').textContent = '♥'.repeat(game.lives) + '♡'.repeat(Math.max(0, CONFIG.lives - game.lives));
  renderLadder(game);
  renderRequirement(game);
  renderTimer(game);
  renderTyped(game, typedValue);
  renderFeedback(game);
  renderTitle(game);
  if (game.screen === 'over') renderOver(game);
  $('title-screen').classList.toggle('hidden', game.screen !== 'title' && !game.howOverlay);
  $('over-screen').classList.toggle('hidden', game.screen !== 'over');
  $('status').textContent = game.feedback.text;
}
