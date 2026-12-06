export function addItem(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

export function removeItem(state, item) {
  const index = state.inventory.indexOf(item);
  if (index >= 0) state.inventory.splice(index, 1);
  if (state.item === item) state.item = null;
}

export function selectItem(state, item) {
  if (!state.inventory.includes(item)) return;
  const pair = [state.item, item];
  const recipes = [
    ['Emery File', 'Iron Clapper-Blank', 'Fitted Clapper', 'clapper'],
    ['Watch-Wrench', 'Tallow Grease', 'Lubed Wrench'],
  ];
  for (const [tool, material, product, puzzle] of recipes) {
    if (!pair.includes(tool) || !pair.includes(material)) continue;
    removeItem(state, tool);
    removeItem(state, material);
    addItem(state, product);
    if (puzzle) state.solved.add(puzzle);
    state.item = product;
    state.verb = 'USE';
    return product;
  }
  state.item = state.item === item ? null : item;
  state.verb = 'USE';
}
