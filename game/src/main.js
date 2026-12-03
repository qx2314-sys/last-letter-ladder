// Bootstrap: build the game, wire the input and clock, then either show
// the title screen or stage a screenshot scene (?shot=start|play|daily|end).
import { createGame } from './game.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';

const game = createGame();
const ui = bindInput(game);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1) || 1;

if (shot) {
  const typed = stageShot(shot, game, seed);
  if (typed) ui.input.value = typed;
  game.timerRunning = false;
  ui.render();
} else {
  game.toTitle();
  ui.render();
  ui.input.focus();
}
