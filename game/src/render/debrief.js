import { rank, score, setbacks } from '../score.js';
import { boardPaper } from './census.js';
import { button } from './hud.js';
import { colors, ellipse, label, line, rect } from './palette.js';

export const restartArea = { x: 612, y: 414, w: 128, h: 27 };

function dawnTip(state) {
  if (state.setbacks.some(entry => entry.kind === 'wreck')) return 'Set the matching recording in the Horn before a ship reaches the reef.';
  if (state.setbacks.some(entry => entry.kind === 'false')) return 'A signed order proves more than an initial on a blade.';
  if (state.flags.floodHistory) return 'Prime the pump before tide four, then signal Brine-Lark.';
  if (!state.flags.unmasked) return 'A hiss in the speaking-tube draws Vane away from his strongbox.';
  return 'A flask saved is worth fifty points at dawn.';
}

export function drawDebrief(ctx, state) {
  const tally = score(state);
  boardPaper(ctx, 'Dawn Debrief', `BLACKWATER WATCH  /  TIDE ${state.tide}/12`);
  rect(ctx, 26, 83, 263, 111, '#29363a', '#8c7755');
  ellipse(ctx, 84, 137, 37, 37, '#4e4838', '#dbad66');
  ellipse(ctx, 84, 137, 31, 31, '#283139', '#bd9460');
  label(ctx, 'RANK', 84, 127, { align: 'center', size: 11, color: colors.brass });
  label(ctx, rank(tally.total), 84, 156, { align: 'center', size: 34, face: 'Georgia' });
  label(ctx, `${tally.ships}/3 ships safe`, 134, 135, { size: 20, face: 'Georgia' });
  label(ctx, `${tally.total} POINTS`, 135, 157, { size: 12, color: colors.teal });
  rect(ctx, 26, 208, 263, 183, '#22343d', '#8c7755');
  label(ctx, 'WHAT HAPPENED', 40, 233, { size: 13, color: colors.brass });
  const flood = state.setbacks.find(entry => entry.kind === 'flood');
  const floodLine = flood ? `Flooded at Tide ${flood.at} (−50)${state.flags.pumped ? ', then drained.' : '.'}` :
    state.flags.pumped ? 'The cellar stayed dry.' : 'The bilge pump stayed idle.';
  const events = [
    [`${tally.ships}/3 ships cleared the reef.`, colors.teal],
    [state.flags.bell ? 'The bell rang again.' : 'The bell remained silent.', colors.paper],
    [state.flags.unmasked ? 'Vane was unmasked.' : 'The saboteur evaded arrest.', colors.paper],
    [floodLine, flood ? colors.red : colors.paper],
    ...state.setbacks.filter(entry => entry.kind !== 'flood').map(entry =>
      [entry.ship ? `${entry.ship}: wrecked` : setbacks[entry.kind][0], colors.red]),
  ];
  events.slice(0, 7).forEach(([event, color], index) => label(ctx, event, 40, 255 + index * 19,
    { size: 13, color, max: 234 }));
  rect(ctx, 305, 83, 435, 244, '#22343d', '#8c7755');
  label(ctx, 'POINTS BREAKDOWN', 323, 109, { size: 12, color: colors.brass });
  const rows = [
    ['Puzzles solved', `${tally.puzzles} × 100`, tally.puzzles * 100],
    ['Ships guided', `${tally.ships} × 150`, tally.ships * 150],
    ['Saboteur unmasked', '', tally.unmask],
    ['Oil kept', `${tally.oil} × 50`, tally.oil * 50],
    ['Setbacks', '', tally.losses ? `−${tally.losses}` : 0],
  ];
  rows.forEach(([title, multiplier, points], index) => {
    const y = 138 + index * 29;
    label(ctx, title, 323, y, { size: 14 });
    label(ctx, multiplier, 547, y, { size: 14, color: colors.faded });
    label(ctx, String(points), 719, y, { size: 15, align: 'right', color: title === 'Setbacks' ? colors.red : colors.teal });
    line(ctx, '#8c94754a', 1, [322, y + 9], [724, y + 9]);
  });
  label(ctx, 'TOTAL', 323, 295, { size: 12, color: colors.brass });
  label(ctx, String(tally.total), 719, 300, { size: 24, face: 'Georgia', align: 'right' });
  rect(ctx, 305, 339, 435, 52, '#3a392e', '#8c7755');
  label(ctx, 'NEXT WATCH', 320, 357, { size: 12, color: colors.brass });
  label(ctx, dawnTip(state), 320, 378, { size: 13, max: 405 });
  button(ctx, 'NEW WATCH', restartArea.x, restartArea.y, restartArea.w, restartArea.h);
}
