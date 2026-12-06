import { scenes } from '../data/scenes.js';
import { reefThreat } from '../data/fleet.js';
import { arithmetic, setbacks } from '../score.js';
import { colors, ellipse, label, line, rect } from './palette.js';

export const verbs = ['LOOK', 'USE', 'TALK', 'ECHO'];
export const rule = 'ECHO: capture any sound — play it on locks, beasts, or the Horn.';

export function button(ctx, name, x, y, w, h, active = false, enabled = true) {
  rect(ctx, x, y, w, h, active ? '#4e4735' : '#192b30', enabled ? '#ab8a58' : '#405052');
  label(ctx, name, x + w / 2, y + h / 2 + 4, {
    size: 11, align: 'center', color: enabled ? colors.paper : '#829094', max: w - 10,
  });
}

export function drawRule(ctx) {
  rect(ctx, 0, 454, 768, 26, '#101d23');
  line(ctx, '#806649', 1, [0, 454.5], [768, 454.5]);
  label(ctx, rule, 384, 469, { align: 'center', size: 12, color: colors.brass });
}

export function waveform(ctx, x, y, active) {
  const bars = [3, 9, 14, 6, 19, 12, 5, 15, 9, 4];
  bars.forEach((bar, index) => {
    const height = active ? bar : 3;
    line(ctx, active ? colors.brass : colors.faded, 1.5, [x + index * 3, y - height / 2], [x + index * 3, y + height / 2]);
  });
}

export function topHud(ctx, state) {
  rect(ctx, 0, 0, 768, 64, '#111f28');
  line(ctx, '#bd975e', 1, [0, 63.5], [768, 63.5]);
  label(ctx, 'BLACKWATER WATCH', 17, 28, { size: 25, face: 'Georgia', weight: 700, max: 274 });
  label(ctx, scenes[state.scene].name, 18, 49, { size: 12, color: colors.teal });
  ellipse(ctx, 327, 23, 23, 13, '#283c41', '#ab8a58');
  waveform(ctx, 314, 23, state.echo);
  label(ctx, state.echo ?? 'RECORDER EMPTY', 357, 26, { size: 12, color: colors.brass, max: 156 });
  label(ctx, arithmetic(state), 276, 49, { size: 12, color: colors.paper, max: 302 });
  label(ctx, `OIL ${state.oil}/6`, 582, 26, { size: 13, color: colors.brass });
  label(ctx, `TIDE ${state.tide}/12`, 654, 26, { size: 13, color: state.tide >= 8 ? colors.red : colors.teal });
  for (let index = 0; index < 12; index++) rect(ctx, 654 + index * 7, 34, 5, 5, index < state.tide ? '#e0b46a' : '#41565b');
  button(ctx, 'CENSUS', 578, 34, 65, 24);
}

function brackets(ctx, x, y, width, height, color) {
  const endX = x + width, endY = y + height;
  for (const [a, b, dx, dy] of [[x, y, 1, 1], [endX, y, -1, 1], [x, endY, 1, -1], [endX, endY, -1, -1]]) {
    line(ctx, color, 1.35, [a + 10 * dx, b], [a, b], [a, b + 9 * dy]);
  }
}

export function drawHotspots(ctx, state, hover) {
  for (const [id, name, x, y, width, height, marked] of scenes[state.scene].spots) {
    if (id === 'vane' && state.flags.vaneAway) continue;
    if (id === 'gull' && state.flags.locker && hover !== id) continue;
    if (!marked && hover !== id) continue;
    const highlight = hover === id;
    brackets(ctx, x, y, width, height, highlight ? '#fff1b9' : '#edb76fae');
    if (highlight) {
      const center = Math.min(700, Math.max(65, x + width / 2));
      rect(ctx, center - 65, y - 21, 130, 17, '#142026', '#b58a5a');
      label(ctx, name, center, y - 9, { size: 11, align: 'center', max: 122 });
    }
  }
}

export function itemAreas(state) {
  const width = Math.min(117, Math.floor(464 / Math.max(1, state.inventory.length)));
  return state.inventory.map((item, index) => ({ item, x: 295 + index * width, y: 416, w: width - 4, h: 28 }));
}

export function drawRoomHud(ctx, state, hover, shot) {
  topHud(ctx, state);
  drawHotspots(ctx, state, hover);
  const danger = [...state.setbacks].reverse().find(entry => entry.at === state.tide);
  const warning = state.scene === 'cellar' && state.flags.flooded ? 'SETBACK: CELLAR FLOODED −50' :
    danger ? `SETBACK: ${setbacks[danger.kind][0]} −${setbacks[danger.kind][1]}` :
      state.flags.fog ? 'THREAT: FOG BANK • DRIFT ×2' :
        state.ships.some(reefThreat) ? `THREAT: ${state.ships.find(reefThreat).name.toUpperCase()} • REEF IN ${state.ships.find(reefThreat).distance}` : '';
  if (warning && shot !== 'cover') {
    rect(ctx, 16, 76, 406, 34, '#592a34', '#d26265');
    label(ctx, warning, 27, 90, { size: 12, color: '#ffbcaa' });
    if (state.scene === 'cellar' && state.flags.flooded) {
      label(ctx, 'Use the Lubed Wrench on the bilge pump.', 27, 103, { size: 10 });
    }
  }
  rect(ctx, 0, 343, 768, 61, '#1b3037');
  line(ctx, '#b29768', 1, [0, 343.5], [768, 343.5]);
  label(ctx, state.speaker, 18, 364, { size: 11, color: colors.brass });
  label(ctx, state.line, 18, 389, { size: 17, weight: 400, face: 'Georgia', max: 733 });
  rect(ctx, 0, 404, 768, 50, '#111f28');
  verbs.forEach((verb, index) => button(ctx, verb, 16 + index * 66, 416, 61, 28, state.verb === verb));
  for (const area of itemAreas(state)) {
    button(ctx, area.item, area.x, area.y, area.w, area.h, area.item === state.item || area.item === 'Lubed Wrench');
  }
  if (hover && ['winch', 'firebox', 'strongbox'].includes(hover)) {
    label(ctx, 'O: burn oil', 749, 335, { align: 'right', color: colors.brass, size: 11 });
  }
  drawRule(ctx);
}
