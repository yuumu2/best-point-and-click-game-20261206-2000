import { exits, oilAppliances, scenes } from './data/scenes.js';
import { censusAreas } from './render/census.js';
import { restartArea } from './render/debrief.js';
import { itemAreas, verbs } from './render/hud.js';

const includes = (x, y, area) => x >= area.x && y >= area.y && x < area.x + area.w && y < area.y + area.h;

function hotspot(state, x, y) {
  return scenes[state.scene].spots.find(([id, , left, top, w, h]) => {
    return !(id === 'vane' && state.flags.vaneAway) && includes(x, y, { x: left, y: top, w, h });
  })?.[0];
}

export function bindInput(canvas, getState, dispatch, hover) {
  let target;
  function point(event) {
    const bounds = canvas.getBoundingClientRect();
    return [(event.clientX - bounds.left) * 768 / bounds.width, (event.clientY - bounds.top) * 480 / bounds.height];
  }

  function cycle(state) {
    if (!state.echoes.length) return;
    const next = (state.echoes.indexOf(state.echo) + 1) % state.echoes.length;
    dispatch('recording', state.echoes[next]);
  }

  canvas.addEventListener('pointermove', event => {
    const state = getState();
    const [x, y] = point(event);
    target = state.board ? null : hotspot(state, x, y);
    const active = state.board === 'census' ? censusAreas(state).some(area => area.enabled !== false && includes(x, y, area)) :
      state.board === 'debrief' ? includes(x, y, restartArea) :
        target || y < 60 && x > 273 && x < 644 || y >= 416 && y < 444;
    canvas.style.cursor = active ? 'pointer' : 'default';
    hover(target);
  });
  canvas.addEventListener('pointerleave', () => {
    target = null;
    hover(target);
  });
  canvas.addEventListener('click', event => {
    const state = getState();
    const [x, y] = point(event);
    if (state.board === 'debrief') {
      if (includes(x, y, restartArea)) dispatch('restart');
      return;
    }
    if (state.board === 'census') {
      const entry = censusAreas(state).find(area => includes(x, y, area));
      if (entry && entry.enabled !== false) dispatch(...entry.action);
      else if (y >= 412 && y <= 447 && x < 212) cycle(state);
      return;
    }
    if (includes(x, y, { x: 578, y: 34, w: 65, h: 24 })) return dispatch('board', 'open');
    if (includes(x, y, { x: 274, y: 7, w: 239, h: 26 })) return cycle(state);
    const verbIndex = Math.floor((x - 16) / 66);
    if (y >= 416 && y < 444 && verbs[verbIndex]) return dispatch('select', verbs[verbIndex]);
    const item = itemAreas(state).find(area => includes(x, y, area));
    if (item) return dispatch('item', item.item);
    const id = hotspot(state, x, y);
    if (exits.includes(id)) return dispatch('walk', id);
    if (id === 'census') return dispatch('board', 'open');
    if (id) dispatch(state.verb, id, event.shiftKey ? 'local' : undefined);
  });
  canvas.addEventListener('contextmenu', event => {
    event.preventDefault();
    const state = getState();
    if (state.board) return;
    const id = hotspot(state, ...point(event));
    if (oilAppliances.includes(id)) dispatch('USE', 'oil', id);
    else cycle(state);
  });
  window.addEventListener('keydown', event => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    const state = getState();
    const key = event.key.toLowerCase();
    if (state.board === 'debrief') {
      if (key === 'enter') dispatch('restart');
      return;
    }
    if (key === 'c' || (key === 'escape' && state.board)) return dispatch('board', state.board ? 'close' : 'open');
    if (key === 'r') return cycle(state);
    if (key === 'o' && !state.board && oilAppliances.includes(target)) return dispatch('USE', 'oil', target);
    const index = '1234'.indexOf(key);
    if (index >= 0 && key.length === 1 && !state.board) dispatch('select', verbs[index]);
  });
}
