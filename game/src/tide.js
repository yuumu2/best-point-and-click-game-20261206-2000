export function advanceTide(state) {
  state.tide++;
  const { flags } = state;
  if (state.tide === 4 && !flags.pumped) {
    flags.flooded = flags.floodHistory = true;
    state.setbacks.push({ kind: 'flood', at: state.tide });
  }
  if (state.tide === 8 && !flags.bell && !flags.burner) flags.fog = true;
  for (const ship of state.ships) {
    if (ship.status !== 'drift') continue;
    if (ship.hold > 0) {
      ship.hold--;
      continue;
    }
    ship.distance = Math.max(0, ship.distance - (flags.fog ? 2 : 1));
    if (ship.distance === 0) {
      ship.status = 'wreck';
      state.setbacks.push({ kind: 'wreck', ship: ship.name, at: state.tide });
    }
  }
  if (state.tide === 12 || flags.unmasked) state.board = 'debrief';
}

export function spendOil(state) {
  if (!state.oil) return false;
  state.oil--;
  return true;
}

export function holdShip(state, ship) {
  if (ship.status !== 'drift' || !spendOil(state)) return false;
  // The flare is already in the air when this action's tide advances.
  ship.hold += 2;
  return true;
}
