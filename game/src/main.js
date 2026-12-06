import { scenes } from './data/scenes.js';
import { soundEcho } from './echo.js';
import { bindInput } from './input.js';
import { act, replay } from './puzzles.js';
import { paintRoom } from './render/backgrounds.js';
import { drawCensus } from './render/census.js';
import { drawDebrief } from './render/debrief.js';
import { drawRoomHud } from './render/hud.js';
import { paintCast, paintEcho } from './render/sprites.js';
import { score } from './score.js';
import { createWatch, say } from './state.js';

function stagedWatch(shot, seed) {
  if (shot === 'debrief') {
    return replay(seed, 2);
  }
  const state = createWatch(seed);
  if (shot === 'cellar') {
    for (const action of [
      ['TALK', 'pike'], ['ECHO', 'pike'], ['ECHO', 'horn'], ['walk', 'cellar'], ['USE', 'bench'], ['ECHO', 'valve'],
      ['walk', 'deck'], ['ECHO', 'gull'], ['item', 'Watch-Wrench'], ['item', 'Tallow Grease'], ['walk', 'cellar'],
    ]) act(state, ...action);
    state.verb = 'ECHO';
    state.effect = { type: 'capture', name: 'STEAM-HISS', target: 'valve' };
    say(state, 'RECORDER', 'Captured STEAM-HISS at the steam valve.');
    return state;
  }
  if (shot === 'cover' || shot === 'census') {
    for (const action of [['LOOK', 'bell'], ['TALK', 'pike'], ['ECHO', 'pike'], ['ECHO', 'horn']]) act(state, ...action);
    if (shot === 'cover') {
      state.oil = 5;
      state.verb = 'ECHO';
      state.lastEcho = 'STEAM-HISS';
      act(state, 'TALK', 'pike');
      state.effect = { type: 'play', name: 'BOSUN-WHISTLE', target: 'pike' };
    } else {
      state.ships[1].distance = 2;
      state.ships[2].distance = 4;
      state.clues.add('blade');
      state.clues.add('alibi');
      state.board = 'census';
    }
  }
  return state;
}

const canvas = document.querySelector('#game');
const status = document.querySelector('#status');
const ctx = canvas.getContext('2d', { alpha: false });
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? 1912) >>> 0;
let state = stagedWatch(shot, seed);
let hover = null;
let pending = false;

function paint() {
  pending = false;
  if (state.board === 'census') drawCensus(ctx, state);
  else if (state.board === 'debrief') drawDebrief(ctx, state);
  else {
    paintRoom(ctx, state);
    paintCast(ctx, state);
    paintEcho(ctx, state, scenes[state.scene].spots);
    drawRoomHud(ctx, state, hover, shot);
  }
}

function schedulePaint() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(paint);
}

function dispatch(action, target, option) {
  const previousEffect = state.effect;
  if (action === 'restart') state = createWatch(seed);
  else act(state, action, target, option);
  if (state.effect && state.effect !== previousEffect) soundEcho(state.effect.name);
  status.textContent = state.board === 'debrief' ? `Dawn Debrief. Score ${score(state).total}` : state.line;
  schedulePaint();
}

if (shot) {
  requestAnimationFrame(() => {
    paint();
    requestAnimationFrame(() => {
      paint();
      window.__shotReady = true;
    });
  });
} else {
  bindInput(canvas, () => state, dispatch, id => {
    if (id === hover) return;
    hover = id;
    schedulePaint();
  });
  status.textContent = state.line;
  schedulePaint();
}
