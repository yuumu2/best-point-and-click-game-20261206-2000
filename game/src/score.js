export const setbacks = {
  flood: ['CELLAR FLOODED', 50],
  false: ['FALSE ACCUSATION', 100],
  wreck: ['SHIP WRECKED', 150],
};

export function score(state) {
  const puzzles = state.solved.size;
  const ships = state.ships.filter(ship => ship.status === 'safe').length;
  const unmask = state.flags.unmasked ? 200 : 0;
  const oil = state.oil;
  const losses = state.setbacks.reduce((sum, entry) => sum + setbacks[entry.kind][1], 0);
  return { puzzles, ships, unmask, oil, losses, total: puzzles * 100 + ships * 150 + unmask + oil * 50 - losses };
}

export function rank(total) {
  if (total >= 1375) return 'S';
  if (total >= 1050) return 'A';
  if (total >= 650) return 'B';
  return 'C';
}

export function arithmetic(state) {
  const { puzzles, ships, unmask, oil, losses, total } = score(state);
  const bonus = unmask ? ` + ${unmask}` : '';
  return `SCORE: ${puzzles}×100 + ${ships}×150${bonus} + ${oil}×50 − ${losses} = ${total}`;
}
