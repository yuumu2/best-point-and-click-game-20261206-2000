import { scenes } from './data/scenes.js';
import { soundEcho } from './echo.js';
import { bindInput } from './input.js';
import { act, replay } from './puzzles.js';
import { paintFloodwater, paintRoom } from './render/backgrounds.js';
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
  if (['cover', 'census', 'cellar'].includes(shot)) {
    state.oil = 5;
    for (const action of [['LOOK', 'bell'], ['TALK', 'pike'], ['ECHO', 'pike'], ['ECHO', 'horn']]) act(state, ...action);
    if (shot === 'cover') {
      state.verb = 'ECHO';
      state.flags.pikeHatless = true;
      act(state, 'TALK', 'pike');
      state.effect = { type: 'play', name: state.echo, target: 'horn' };
      return state;
    }
    for (const action of [
      ['walk', 'cellar'], ['USE', 'bench'], ['ECHO', 'valve'], ['walk', 'deck'], ['ECHO', 'gull'],
      ['item', 'Watch-Wrench'], ['item', 'Tallow Grease'], ['walk', 'waiting'], ['USE', 'helmet'],
      ['TALK', 'orla'], ['ECHO', 'helmet', 'local'],
    ]) act(state, ...action);
    if (shot === 'census') {
      state.board = 'census';
    } else {
      act(state, 'walk', 'cellar');
      act(state, 'select', 'ECHO');
      act(state, 'ECHO', 'valve');
      say(state, 'MAREN', 'The water is rising. There’s a blade caught under that grate.');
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
let hover = shot === 'cover' ? 'gull' : null;
let pending = false;

function paint() {
  pending = false;
  if (state.board === 'census') drawCensus(ctx, state);
  else if (state.board === 'debrief') drawDebrief(ctx, state);
  else {
    paintRoom(ctx, state);
    paintCast(ctx, state);
    paintFloodwater(ctx, state);
    paintEcho(ctx, state, scenes[state.scene].spots);
    drawRoomHud(ctx, state, hover);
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
