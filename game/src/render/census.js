import { suspects } from '../data/characters.js';
import { reefThreat } from '../data/fleet.js';
import { button, drawRule, waveform } from './hud.js';
import { colors, ellipse, label, line, rect, shape } from './palette.js';

export function boardPaper(ctx, title, subtitle) {
  rect(ctx, 0, 0, 768, 480, '#142732');
  for (let x = 8; x < 768; x += 16) line(ctx, '#b3b18e09', 1, [x, 0], [x, 453]);
  for (let y = 6; y < 454; y += 16) line(ctx, '#b3b18e09', 1, [0, y], [768, y]);
  rect(ctx, 9, 8, 750, 438, '#ffffff03', '#8a7653');
  label(ctx, title, 26, 43, { face: 'Georgia', size: 29, weight: 700 });
  label(ctx, subtitle, 28, 64, { size: 11, color: colors.teal });
  drawRule(ctx);
}

function shipMark(ctx, x, y, index, color) {
  shape(ctx, color, [[x-19,y+7],[x+21,y+7],[x+14,y+13],[x-11,y+13]]);
  line(ctx, color, 1.3, [x-4,y+6],[x-4,y-12]);
  if (index === 1) {
    rect(ctx, x - 9, y - 2, 22, 8, color);
    rect(ctx, x + 5, y - 9, 4, 10, color);
  } else {
    shape(ctx, color, [[x-2,y-13],[x+14,y+4],[x-2,y+4]]);
    if (index === 2) shape(ctx, color, [[x-7,y-9],[x-17,y+4],[x-7,y+4]]);
  }
  line(ctx, color, 0.6, [x-16,y+16],[x+16,y+16]);
}

export function censusAreas(state) {
  const areas = [{ x: 665, y: 21, w: 76, h: 30, action: ['board', 'close'], text: 'RETURN' }];
  state.ships.forEach((ship, index) => {
    const x = 27 + index * 242;
    if (ship.status === 'drift') {
      areas.push({ x: x + 9, y: 182, w: 102, h: 27, action: ['guide', ship.id], text: 'ECHO: GUIDE' });
      areas.push({ x: x + 116, y: 182, w: 100, h: 27, action: ['hold', ship.id], text: '1 OIL: HOLD' });
    }
  });
  suspects.forEach((suspect, index) => {
    areas.push({ x: 36 + index * 242, y: 372, w: 85, h: 26, action: ['accuse', suspect.id], text: 'ACCUSE' });
  });
  return areas;
}

export function drawCensus(ctx, state) {
  boardPaper(ctx, 'Harbor Census & Suspect Dossier', `TIDE ${state.tide}/12  •  OIL ${state.oil}/6`);
  state.ships.forEach((ship, index) => {
    const x = 27 + index * 242;
    const status = ship.status === 'safe' ? 'SAFE +150' : ship.status === 'wreck' ? 'SHIP WRECKED −150' :
      reefThreat(ship) ? `REEF IN ${ship.distance}` : `DRIFT ${ship.distance}`;
    const tint = ship.status === 'safe' ? colors.teal : ship.distance <= 2 ? colors.red : colors.brass;
    rect(ctx, x, 81, 226, 142, '#223841', '#7c7762');
    shipMark(ctx, x + 196, 111, index, tint);
    label(ctx, ship.name, x + 11, 108, { face: 'Georgia', size: 19 });
    label(ctx, ship.type, x + 12, 125, { color: colors.faded, size: 9 });
    label(ctx, status, x + 11, 150, { color: tint, size: 17 });
    if (ship.status === 'drift') label(ctx, ship.hold ? `HELD • ${ship.hold} turn remaining` : ship.echo, x + 12, 167,
      { color: colors.faded, size: 10 });
  });
  label(ctx, 'SUSPECT DOSSIER', 28, 250, { color: colors.brass, size: 12 });
  line(ctx, '#8c7858', 1, [163, 246], [742, 246]);
  suspects.forEach((suspect, index) => {
    const x = 27 + index * 242;
    const vaneCount = Number(state.clues.has('blade')) + Number(state.clues.has('order')) + Number(state.clues.has('cut'));
    const status = {
      pike: state.clues.has('alibi') ? 'CLEARED' : 'ALIBI UNKNOWN',
      orla: 'WITNESS',
      vane: `${vaneCount} ${vaneCount === 1 ? 'CLUE' : 'CLUES'}`,
    }[suspect.id];
    rect(ctx, x, 259, 226, 151, '#223841', '#7c7762');
    ellipse(ctx, x + 194, 285, 13, 13, '#1b2d33', suspect.color);
    label(ctx, suspect.name[0], x + 194, 291, { align: 'center', face: 'Georgia', size: 16, color: suspect.color });
    label(ctx, suspect.name, x + 11, 286, { face: 'Georgia', size: 20 });
    label(ctx, `${suspect.role}  /  ${status}`, x + 11, 308, { color: suspect.color, size: 11 });
    const evidence = {
      pike: state.clues.has('alibi') ? 'Orla places him on the water.' : 'Talk to Orla about the cut.',
      orla: state.flags.helmet ? 'Helmet repaired.' : 'Helmet ring needs a wrench.',
      vane: state.clues.has('order') ? 'Signed order found in his box.' :
        state.clues.has('blade') ? 'Blade stamped C.V.' : 'Check the bell for tool marks.',
    }[suspect.id];
    label(ctx, evidence, x + 11, 333, { color: colors.faded, size: 11 });
  });
  for (const area of censusAreas(state)) button(ctx, area.text, area.x, area.y, area.w, area.h);
  waveform(ctx, 29, 430, state.echo);
  label(ctx, state.echo ?? 'RECORDER EMPTY', 66, 434, { color: colors.brass, size: 11 });
  if (state.speaker === 'CENSUS' || state.speaker === 'DOSSIER') {
    label(ctx, state.line, 733, 434, { color: colors.paper, align: 'right', size: 11, max: 430 });
  }
}
