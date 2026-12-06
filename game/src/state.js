import { fleet } from './data/fleet.js';

export function createWatch(seed = 1912) {
  return {
    seed, scene: 'deck', board: null, tide: 0, oil: 6, verb: 'LOOK',
    inventory: ['Oiled Rag', 'Watch-Wrench'], item: null, echoes: [], echo: null,
    flags: {}, clues: new Set(), solved: new Set(), setbacks: [],
    ships: fleet.map(ship => ({ ...ship, status: 'drift', hold: 0 })),
    line: 'Three ships inbound. Look at the bell, then talk to Pike by the waiting-room door.',
    speaker: 'MAREN', lastEcho: null, effect: null,
  };
}

export function say(state, speaker, line) {
  state.speaker = speaker;
  state.line = line;
}

export function seededRandom(seed) {
  // The painting uses a fresh stream for each room so tooltips never move the brush marks.
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(1664525, value) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}
