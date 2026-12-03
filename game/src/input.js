// Keyboard and mouse wiring, plus the turn clock: the only file that
// touches the input element, so a re-render never steals focus or text.
import { CONFIG, START_WORDS, dailySeed, dailyLabel } from './config.js';
import { makeRandom, pick } from './random.js';
import { renderAll } from './render.js';

const $ = (id) => document.getElementById(id);

export function bindInput(game) {
  const input = $('word-input');
  let lastTyped = '';

  function render() {
    renderAll(game, input.value);
    $('btn-close-how').classList.toggle('hidden', !(game.howOverlay && game.screen === 'play'));
  }

  function startClassic() {
    game.howOverlay = false;
    game.newGame('classic', (Math.random() * 0xffffffff) >>> 0);
    input.value = '';
    input.focus();
    render();
  }

  function startDaily() {
    game.howOverlay = false;
    game.newGame('daily', dailySeed());
    game.dailyLabel = dailyLabel();
    input.value = '';
    input.focus();
    render();
  }

  function submit() {
    const result = game.submitWord(input.value);
    input.value = '';
    lastTyped = '';
    render();
    if (game.screen === 'play') input.focus();
    return result;
  }

  input.addEventListener('input', () => {
    lastTyped = input.value;
    render();
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      submit();
    } else if (event.key === 'Escape') {
      input.value = '';
      render();
    }
  });

  $('btn-play').addEventListener('click', () => {
    // Mid-game peek at the rules: PLAY just closes the overlay and resumes.
    if (game.howOverlay && game.screen === 'play') {
      game.howOverlay = false;
      render();
      input.focus();
      return;
    }
    startClassic();
  });
  $('btn-play-daily').addEventListener('click', startDaily);
  $('btn-new').addEventListener('click', startClassic);
  $('btn-daily').addEventListener('click', startDaily);
  $('btn-again').addEventListener('click', () => {
    if (game.mode === 'daily') startDaily();
    else startClassic();
  });
  $('btn-title').addEventListener('click', () => {
    game.toTitle();
    render();
  });
  $('btn-quit').addEventListener('click', () => {
    game.giveUp();
    render();
  });
  $('btn-how').addEventListener('click', () => {
    game.howOverlay = true;
    render();
  });
  $('btn-close-how').addEventListener('click', () => {
    game.howOverlay = false;
    render();
    input.focus();
  });

  // The turn clock: 10 ticks a second while a game is running.
  setInterval(() => {
    if (game.screen !== 'play' || !game.timerRunning) return;
    const before = game.lives;
    game.tick(0.1);
    render();
    if (game.lives !== before && game.screen === 'play') input.focus();
  }, 100);

  // Show today's daily line on the title screen.
  const dailyLine = $('daily-line');
  if (dailyLine) {
    dailyLine.classList.remove('hidden');
    $('daily-date').textContent = dailyLabel();
    $('daily-start').textContent = pick(makeRandom(dailySeed()), START_WORDS);
  }

  return { render, startClassic, startDaily, submit, input };
}
