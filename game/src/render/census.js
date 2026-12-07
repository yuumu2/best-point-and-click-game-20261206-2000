import { suspects } from '../data/characters.js';
import { reefThreat } from '../data/fleet.js';
import { arithmetic } from '../score.js';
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
      areas.push({ x: x + 9, y: 182, w: 102, h: 27, action: ['guide', ship.id], text: 'ECHO: GUIDE',
        enabled: state.echo === ship.echo });
      areas.push({ x: x + 116, y: 182, w: 100, h: 27, action: ['hold', ship.id], text: '1 OIL: HOLD' });
    }
  });
  suspects.forEach((suspect, index) => {
    areas.push({ x: 36 + index * 242, y: 372, w: 85, h: 26, action: ['accuse', suspect.id], text: 'ACCUSE' });
  });
  return areas;
}

function suspectBust(ctx, x, y, suspect) {
  const { id, color } = suspect;
  ellipse(ctx, x, y, 16, 16, '#172a32', color);
  shape(ctx, color, [[x - 11, y + 10], [x - 8, y + 4], [x - 3, y + 2],
    [x + 4, y + 2], [x + 9, y + 5], [x + 12, y + 10]]);
  ellipse(ctx, x, y - 3, 5, 7, color);
  if (id === 'pike') {
    shape(ctx, color, [[x - 7, y - 6], [x - 5, y - 11], [x + 4, y - 11], [x + 8, y - 6]]);
  } else if (id === 'vane') {
    shape(ctx, color, [[x - 7, y - 6], [x - 8, y - 10], [x + 6, y - 11], [x + 9, y - 7]]);
    shape(ctx, '#172a32', [[x - 4, y + 4], [x + 4, y + 4], [x, y + 9]]);
  } else {
    line(ctx, color, 3, [x - 4, y - 5], [x - 7, y + 1], [x - 8, y + 6]);
    line(ctx, '#172a32', 1, [x - 4, y + 5], [x, y + 8], [x + 4, y + 5]);
  }
}

export function drawCensus(ctx, state) {
  boardPaper(ctx, 'Harbor Census & Suspect Dossier', `TIDE ${state.tide}/12  •  OIL ${state.oil}/6`);
  label(ctx, arithmetic(state), 208, 64, { size: 11, color: colors.paper });
  state.ships.forEach((ship, index) => {
    const x = 27 + index * 242;
    const status = ship.status === 'safe' ? 'SAFE +150' : ship.status === 'wreck' ? 'SHIP WRECKED −150' :
      reefThreat(ship) ? `REEF IN ${ship.distance}` : `DRIFT ${ship.distance}`;
    const tint = ship.status === 'safe' ? colors.teal : ship.distance <= 2 ? colors.red : colors.brass;
    rect(ctx, x, 81, 226, 142, '#223841', '#7c7762');
    shipMark(ctx, x + 196, 111, index, tint);
    label(ctx, ship.name, x + 11, 108, { face: 'Georgia', size: 19 });
    label(ctx, ship.type, x + 12, 125, { color: colors.faded, size: 11 });
    label(ctx, status, x + 11, 150, { color: tint, size: 17 });
    if (ship.status === 'drift') {
      ctx.beginPath();
      ctx.roundRect(x + 9, 156, 133, 19, 6);
      ctx.fillStyle = '#f7ce74';
      ctx.fill();
      label(ctx, ship.echo, x + 75.5, 170, { align: 'center', color: '#25271f', size: 12 });
      if (ship.hold) label(ctx, `HELD · ${ship.hold}`, x + 151, 170, { color: colors.teal, size: 11 });
    }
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
    suspectBust(ctx, x + 194, 285, suspect);
    label(ctx, suspect.name, x + 11, 286, { face: 'Georgia', size: 20 });
    label(ctx, `${suspect.role}  /  ${status}`, x + 11, 308, { color: suspect.color, size: 11 });
    const evidence = {
      pike: state.clues.has('alibi') ? 'Orla vouches for him.' : 'Talk to Orla about the cut.',
      orla: state.flags.helmet ? 'Helmet repaired.' : 'Helmet ring needs a wrench.',
      vane: state.clues.has('order') ? 'Signed order found in his box.' :
        state.clues.has('blade') ? 'Blade stamped C.V.' : 'Check the bell for tool marks.',
    }[suspect.id];
    label(ctx, evidence, x + 11, 333, { color: '#e8dec5', size: 13, max: 204 });
    if (suspect.id === 'orla' && state.clues.has('alibi')) {
      label(ctx, '“Pike was with me.”', x + 11, 352, { color: '#e8dec5', size: 13, face: 'Georgia' });
    }
  });
  for (const area of censusAreas(state)) button(ctx, area.text, area.x, area.y, area.w, area.h,
    area.action[0] === 'guide' && area.enabled, area.enabled);
  waveform(ctx, 29, 430, state.echo);
  label(ctx, state.echo ?? 'RECORDER EMPTY', 66, 434, { color: colors.brass, size: 11 });
  if (state.speaker === 'CENSUS' || state.speaker === 'DOSSIER') {
    label(ctx, state.line, 733, 434, { color: colors.paper, align: 'right', size: 11, max: 430 });
  }
}
