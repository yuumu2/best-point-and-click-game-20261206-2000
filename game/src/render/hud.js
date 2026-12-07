import { exits, oilAppliances, scenes } from '../data/scenes.js';
import { reefThreat } from '../data/fleet.js';
import { arithmetic, setbacks } from '../score.js';
import { colors, ellipse, label, line, rect, shape } from './palette.js';

export const verbs = ['LOOK', 'USE', 'TALK', 'ECHO'];
export const rule = 'ECHO: capture any sound — play it on locks, beasts, or the Horn.';

export function button(ctx, name, x, y, w, h, active = false, enabled = true) {
  rect(ctx, x, y, w, h, active ? '#7a6337' : '#192b30', enabled ? (active ? '#ffe19a' : '#ab8a58') : '#405052');
  label(ctx, name, x + w / 2, y + h / 2 + 4, {
    size: 12, align: 'center', color: enabled ? colors.paper : '#829094', max: w - 10,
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
    line(ctx, color, 2, [a + 10 * dx, b], [a, b], [a, b + 9 * dy]);
  }
}

function hotspotAction(ctx, state, id, name, x, y, width) {
  const verb = exits.includes(id) ? 'WALK' : id === 'census' ? 'OPEN' :
    state.verb === 'USE' && state.item ? `USE ${state.item}` : state.verb;
  const action = `${verb} → ${name}`;
  const oil = oilAppliances.includes(id) && state.oil > 0 ? '[O] Burn 1 Oil' : '';
  ctx.font = '700 12px sans-serif';
  const pillWidth = Math.ceil(ctx.measureText(action).width) + (oil ? 104 : 20);
  const left = Math.min(756 - pillWidth, Math.max(12, x + (width - pillWidth) / 2));
  const top = Math.max(66, y - 27);
  ctx.beginPath();
  ctx.roundRect(left, top, pillWidth, 23, 7);
  ctx.fillStyle = '#18272c';
  ctx.fill();
  ctx.strokeStyle = '#f5cb78';
  ctx.lineWidth = 1;
  ctx.stroke();
  label(ctx, action, left + 10, top + 16, { size: 12, weight: 700 });
  if (oil) {
    line(ctx, '#ae8e57', 1, [left + pillWidth - 91, top + 5], [left + pillWidth - 91, top + 18]);
    label(ctx, oil, left + pillWidth - 82, top + 16, { size: 11, color: '#ffe19a' });
  }

  const tip = x + width - 20;
  ellipse(ctx, tip, y + 12, 8, 8, '#202b2e', '#f5cb78');
  line(ctx, '#fff1b9', 1, [tip - 11, y + 12], [tip - 5, y + 12]);
  shape(ctx, '#ebba62', [[tip - 2, y + 10], [tip + 12, y + 19], [tip + 6, y + 20],
    [tip + 5, y + 26], [tip + 2, y + 21], [tip - 1, y + 23]], '#211c17');
}

export function drawHotspots(ctx, state, hover) {
  let hovered;
  for (const [id, name, x, y, width, height, marked] of scenes[state.scene].spots) {
    if (id === 'vane' && state.flags.vaneAway) continue;
    if (id === 'gull' && state.flags.locker && hover !== id) continue;
    if (!marked && hover !== id) continue;
    const highlight = hover === id;
    brackets(ctx, x, y, width, height, highlight ? '#fff1b9' : '#f5cb78dd');
    if (highlight) hovered = [id, name, x, y, width];
  }
  if (hovered) hotspotAction(ctx, state, ...hovered);
}

export function itemAreas(state) {
  const width = Math.min(117, Math.floor(464 / Math.max(1, state.inventory.length)));
  return state.inventory.map((item, index) => ({ item, x: 295 + index * width, y: 416, w: width - 4, h: 28 }));
}

function itemIcon(ctx, item, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (item === 'Watch-Wrench' || item === 'Lubed Wrench') {
    const metal = item === 'Lubed Wrench' ? '#f7ce74' : '#b9d1d1';
    shape(ctx, metal, [[0,11],[7,4],[7,1],[10,0],[9,3],[11,4],[13,1],[13,5],[10,7],[3,14]], '#26383a');
    if (item === 'Lubed Wrench') ellipse(ctx, 11, 8, 2, 2, '#84c8ac');
  } else if (item === 'Oiled Rag') {
    shape(ctx, '#c9b08b', [[1,4],[9,0],[13,3],[10,7],[13,11],[5,14],[0,10]], '#e4cdaa');
    line(ctx, '#78674f', 1, [3, 10], [7, 7], [10, 11]);
  } else if (item === 'Emery File') {
    shape(ctx, '#b9cccc', [[4,8],[11,0],[14,3],[7,10]]);
    line(ctx, '#d69b62', 3, [1, 13], [5, 9]);
    line(ctx, '#657779', 1, [7, 6], [10, 7]);
  } else if (item === 'Clapper-Blank' || item === 'Fitted Clapper') {
    shape(ctx, '#a7bec1', [[2,4],[6,3],[10,0],[13,3],[10,8],[8,12],[4,14],[0,10]], '#d7ddd0');
  } else if (item === 'Tallow Grease') {
    rect(ctx, 2, 4, 11, 9, '#b79768', '#e1c590');
    rect(ctx, 1, 2, 13, 3, '#e1c590');
  } else {
    shape(ctx, '#e1c590', [[2,1],[11,1],[13,4],[13,13],[2,13]]);
    line(ctx, '#756046', 1, [4, 6], [10, 6]);
    line(ctx, '#756046', 1, [4, 9], [10, 9]);
  }
  ctx.restore();
}

function drawInventorySlot(ctx, state, { item, x, y, w, h }) {
  const selected = item === state.item;
  const lubed = item === 'Lubed Wrench';
  rect(ctx, x, y, w, h, selected ? '#31494c' : '#192b30', lubed ? '#f7ce74' : selected ? '#a8d4cb' : '#ab8a58');
  if (lubed) {
    rect(ctx, x + 2, y + 2, w - 4, h - 4, '#0000', '#f7ce74');
    shape(ctx, '#f7ce74', [[x + w - 10, y + 3], [x + w - 3, y + 3], [x + w - 3, y + 10]]);
  }
  itemIcon(ctx, item, x + 7, y + 7);
  label(ctx, item, x + 26, y + 18, { size: 11, max: w - 32 });
}

export function drawRoomHud(ctx, state, hover) {
  topHud(ctx, state);
  drawHotspots(ctx, state, hover);
  const danger = [...state.setbacks].reverse().find(entry => entry.at === state.tide);
  const inFlood = state.scene === 'cellar' && state.flags.flooded;
  const warning = inFlood ? 'SETBACK: CELLAR FLOODED −50' :
    danger ? `SETBACK: ${setbacks[danger.kind][0]} −${setbacks[danger.kind][1]}` :
      state.flags.fog ? 'THREAT: FOG BANK • DRIFT ×2' :
        state.ships.some(reefThreat) ? `THREAT: ${state.ships.find(reefThreat).name.toUpperCase()} • REEF IN ${state.ships.find(reefThreat).distance}` : '';
  if (warning) {
    rect(ctx, 16, 76, 406, inFlood ? 44 : 27, '#592a34', '#d26265');
    label(ctx, warning, 27, 94, { size: inFlood ? 15 : 12, weight: 700, color: '#ffbcaa' });
    if (inFlood) {
      label(ctx, 'Use the Lubed Wrench on the bilge pump.', 27, 111, { size: 12, color: '#fff0d2' });
    }
  }
  rect(ctx, 0, 343, 768, 61, '#1b3037');
  line(ctx, '#b29768', 1, [0, 343.5], [768, 343.5]);
  label(ctx, state.speaker, 18, 364, { size: 11, color: colors.brass });
  label(ctx, state.line, 18, 389, { size: 17, weight: 400, face: 'Georgia', max: 733 });
  rect(ctx, 0, 404, 768, 50, '#111f28');
  verbs.forEach((verb, index) => button(ctx, verb, 16 + index * 66, 416, 61, 28, state.verb === verb));
  line(ctx, '#99794f', 1, [284.5, 413], [284.5, 447]);
  for (const area of itemAreas(state)) drawInventorySlot(ctx, state, area);
  drawRule(ctx);
}
