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
  label(ctx, 'RANK', 84, 121, { align: 'center', size: 10, color: colors.brass });
  label(ctx, rank(tally.total), 84, 154, { align: 'center', size: 37, face: 'Georgia' });
  label(ctx, `${tally.ships}/3 ships safe`, 134, 135, { size: 20, face: 'Georgia' });
  label(ctx, `${tally.total} POINTS`, 135, 157, { size: 12, color: colors.teal });
  rect(ctx, 26, 208, 263, 183, '#22343d', '#8c7755');
  label(ctx, 'WHAT HAPPENED', 40, 233, { size: 12, color: colors.brass });
  const events = [
    state.flags.bell ? 'The bell rang again.' : 'The bell remained silent.',
    state.flags.unmasked ? 'Vane was unmasked.' : 'The saboteur evaded arrest.',
    state.flags.pumped ? (state.flags.floodHistory ? 'The flooded cellar was drained.' : 'The cellar stayed dry.') : 'The bilge pump stayed idle.',
    ...state.setbacks.map(entry => entry.ship ? `${entry.ship}: wrecked` : setbacks[entry.kind][0]),
  ];
  events.slice(0, 7).forEach((event, index) => label(ctx, event, 40, 255 + index * 19,
    { size: 12, color: index < 3 ? colors.paper : colors.red }));
  rect(ctx, 305, 83, 435, 244, '#22343d', '#8c7755');
  label(ctx, 'POINTS BREAKDOWN', 323, 109, { size: 12, color: colors.brass });
  const rows = [
    [`Puzzles solved   ${tally.puzzles} × 100`, tally.puzzles * 100],
    [`Ships guided   ${tally.ships} × 150`, tally.ships * 150],
    ['Saboteur unmasked', tally.unmask],
    [`Oil kept   ${tally.oil} × 50`, tally.oil * 50],
    ['Setbacks', tally.losses ? `−${tally.losses}` : 0],
  ];
  rows.forEach(([title, points], index) => {
    const y = 138 + index * 29;
    label(ctx, title, 323, y, { size: 14 });
    label(ctx, String(points), 719, y, { size: 15, align: 'right', color: points < 0 || title === 'Setbacks' ? colors.red : colors.teal });
    line(ctx, '#8c94754a', 1, [322, y + 9], [724, y + 9]);
  });
  label(ctx, 'TOTAL', 323, 295, { size: 12, color: colors.brass });
  label(ctx, String(tally.total), 719, 300, { size: 24, face: 'Georgia', align: 'right' });
  rect(ctx, 305, 339, 435, 52, '#3a392e', '#8c7755');
  label(ctx, 'NEXT WATCH', 320, 357, { size: 10, color: colors.brass });
  label(ctx, dawnTip(state), 320, 378, { size: 12, max: 405 });
  button(ctx, 'NEW WATCH', restartArea.x, restartArea.y, restartArea.w, restartArea.h);
}
