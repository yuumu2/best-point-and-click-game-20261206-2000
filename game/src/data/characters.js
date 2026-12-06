export const suspects = [
  { id: 'pike', name: 'Pike', role: 'BOSUN', color: '#a6a980' },
  { id: 'orla', name: 'Orla', role: 'DIVER', color: '#c38a44' },
  { id: 'vane', name: 'Vane', role: 'CUSTOMS OFFICER', color: '#ae6462' },
];

export function dialogue(state, character) {
  const { flags, clues } = state;
  if (character === 'pike') {
    if (state.lastEcho === 'STEAM-HISS') return 'Mind where you point that hiss, keeper — my hat still hasn’t come back.';
    if (state.lastEcho === 'BOSUN-WHISTLE') return 'That’s my whistle. Brine-Lark knows it from the old herring run.';
    return 'I can whistle Brine-Lark home. Record me, then aim it into the Horn.';
  }
  if (character === 'orla') {
    if (!flags.helmet) return 'My helmet ring is jammed. A wrench would give it a voice again.';
    if (flags.orlaGift) return 'Keep my spare flask. You’ve already saved me a dive with a cracked helmet.';
    if (clues.has('alibi')) return 'I have a spare flask of lamp oil. Use the helmet to take it.';
    if (flags.floodHistory) return 'I heard the cellar go under. Pike was hauling me up at the time of the cut.';
    return 'That chime means clear water to Iron-Kestrel. Pike was with me when the bell was cut.';
  }
  if (flags.vaneAway) return 'The officer’s chair is empty. His strongbox is unattended.';
  if (clues.size >= 2) return 'I have nothing to say about those initials. Ask the diver where I was.';
  return 'Salt eats iron. That bell broke on its own, keeper.';
}
