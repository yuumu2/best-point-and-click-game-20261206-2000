import { dialogue } from './data/characters.js';
import { exits, scenes } from './data/scenes.js';
import { capture, guide, playback } from './echo.js';
import { addItem, removeItem, selectItem } from './inventory.js';
import { createWatch, say } from './state.js';
import { advanceTide, holdShip, spendOil } from './tide.js';

const descriptions = {
  gull: 'A gull guards the signal locker. A sharp hiss might get its attention.',
  winch: 'Ice holds the winch. Route boiler steam here with the pump, or thaw it with oil.',
  horn: 'The Horn sends a recorded signal out to the ship that recognizes it.',
  valve: 'A sharp hiss escapes the valve. A good sound to keep in the recorder.',
  pump: 'The bypass is seized. Grease the wrench before turning it.',
  grate: 'A stamped saw blade glints under the grate. The pump opens its inspection latch.',
  bench: 'An iron blank lies on the bench. It could replace the missing clapper.',
  helmet: 'Orla’s helmet has a jammed ring and a signal line to the Horn.',
  tube: 'The tube ends at Vane’s elbow. He would hear any sound played down it.',
  strongbox: 'An acoustic latch. A clear metal chime could open it while Vane is out.',
  stove: 'A pot of cold tea sits by the stove.',
  firebox: 'The oil burner can clear the fog bank. The restored bell can do the same.',
};

function look(state, target) {
  if (target === 'bell') {
    state.clues.add('cut');
    return 'Parallel saw-marks on the clapper pin. Someone cut it clean through.';
  }
  return descriptions[target] ?? 'You study the station by lamplight.';
}

function talk(state, target) {
  if (target === 'pike') state.flags.pikeReady = true;
  if (target === 'orla' && state.flags.helmet) state.clues.add('alibi');
  return dialogue(state, target);
}

function use(state, target, option) {
  const { flags, item } = state;
  const wrench = item === 'Watch-Wrench' || item === 'Lubed Wrench';
  if (target === 'bench' && !flags.blank) {
    addItem(state, 'Iron Clapper-Blank');
    flags.blank = true;
    return 'You take the Iron Clapper-Blank. File it to fit the bell.';
  }
  if (target === 'grate' && flags.pumped && !state.clues.has('blade')) {
    addItem(state, 'Saw-Blade C.V.');
    state.clues.add('blade');
    return 'You lift the loose saw blade from the open grate. It is stamped C.V.';
  }
  if (target === 'pump' && item === 'Lubed Wrench' && !flags.pumped) {
    flags.flooded = false;
    flags.pumped = flags.steam = true;
    advanceTide(state);
    return 'The bilge drains, the grate unlatches, and steam vents up to the winch.';
  }
  if (target === 'winch' && !flags.bell && state.inventory.includes('Fitted Clapper')) {
    if (!flags.steam && !flags.thawed) return 'The winch needs heat. Prime the pump or burn a flask here.';
    if (!['Fitted Clapper', null].includes(item)) return 'Select the Fitted Clapper to mount it.';
    removeItem(state, 'Fitted Clapper');
    flags.bell = true;
    state.solved.add('bell');
    advanceTide(state);
    return 'The winch lifts the fitted clapper into place. ECHO the bell to signal Pale-Moth.';
  }
  if (target === 'orla' || target === 'helmet') {
    if (flags.helmet && state.clues.has('alibi') && !flags.orlaGift) {
      flags.orlaGift = true;
      state.oil++;
      return dialogue(state, 'orla');
    }
    if (!wrench || flags.helmet) return descriptions.helmet;
    flags.helmet = true;
    state.solved.add('helmet');
    advanceTide(state);
    return 'Orla’s helmet rings clear. Record the chime, then ask her about Pike.';
  }
  if (target === 'oil') {
    const appliance = option ?? 'firebox';
    if (!['winch', 'firebox', 'strongbox'].includes(appliance)) return 'There is no burner here.';
    if (!spendOil(state)) return 'The oil rack is empty.';
    if (appliance === 'winch') {
      flags.thawed = true;
      if (state.inventory.includes('Fitted Clapper')) {
        state.item = 'Fitted Clapper';
        return use(state, 'winch');
      }
    }
    if (appliance === 'firebox') {
      flags.fog = false;
      flags.burner = true;
    }
    if (appliance === 'strongbox') flags.dialLit = true;
    if (appliance === 'strongbox' && flags.vaneAway && !state.clues.has('order')) return openStrongbox(state);
    advanceTide(state);
    return { winch: 'Oil heat frees the winch.', firebox: 'Burning oil sweeps the sea fog away.', strongbox: 'Light reveals the combination. Distract Vane to open it.' }[appliance];
  }
  if (target === 'strongbox' && flags.dialLit && flags.vaneAway && !state.clues.has('order')) return openStrongbox(state);
  return descriptions[target] ?? 'That has no use here.';
}

function openStrongbox(state) {
  addItem(state, 'Bribe-Order');
  state.clues.add('order');
  state.solved.add('strongbox');
  advanceTide(state);
  return 'Inside: a bribe-order for the wrecks, signed C. Vane. Open the Dossier.';
}

function echoAt(state, target, option) {
  const { flags } = state;
  const source = {
    pike: flags.pikeReady && 'BOSUN-WHISTLE',
    valve: 'STEAM-HISS',
    helmet: flags.helmet && 'HELMET-CHIME',
    bell: flags.bell && 'BELL-TOLL',
  }[target];
  if (source) {
    capture(state, source, target);
    const patched = option !== 'local' && (target === 'bell' || target === 'helmet');
    const guided = patched && guide(state);
    if (source === 'BELL-TOLL' && patched) flags.fog = false;
    advanceTide(state);
    return guided ? `${source} recorded and broadcast. Ship safe (+150).` : `Captured ${source}.`;
  }
  if (!state.echo) return 'Record a sound at its source first. Talk to Pike to hear his whistle.';
  playback(state, target);
  if (target === 'strongbox' && state.echo === 'HELMET-CHIME' && flags.vaneAway && !state.clues.has('order')) {
    return openStrongbox(state);
  }
  let message = `You play ${state.echo}. Nothing answers.`;
  if (target === 'horn') {
    if (state.echo === 'BELL-TOLL') flags.fog = false;
    if (guide(state)) message = 'The ship answers your signal and clears the reef (+150).';
  }
  if (target === 'gull' && state.echo === 'STEAM-HISS' && !flags.locker) {
    flags.locker = true;
    addItem(state, 'Emery File');
    addItem(state, 'Tallow Grease');
    message = 'The gull bolts. Inside the locker: an Emery File and Tallow Grease.';
  }
  if (target === 'tube' && state.echo === 'STEAM-HISS') {
    flags.vaneAway = true;
    message = 'Vane runs out to check the steam line. His strongbox is unattended.';
  }
  advanceTide(state);
  return message;
}

export function act(state, action, target, option) {
  if (state.board === 'debrief') return;
  if (action === 'board') {
    state.board = target === 'close' ? null : 'census';
    return;
  }
  if (action === 'select') {
    state.verb = target;
    state.effect = null;
    return;
  }
  if (action === 'item') {
    const product = selectItem(state, target);
    if (product) say(state, 'MAREN', `Made ${product}.`);
    return;
  }
  if (action === 'recording' && state.echoes.includes(target)) {
    state.echo = target;
    state.verb = 'ECHO';
    return;
  }
  if (action === 'walk' && exits.includes(target)) {
    state.scene = target;
    state.board = null;
    state.effect = null;
    say(state, 'MAREN', scenes[target].name);
    return;
  }
  if (action === 'accuse') {
    if (target === 'vane' && state.clues.has('order')) {
      state.flags.unmasked = true;
      say(state, 'MAREN', 'Vane’s signature matches the order. The harbor master takes him into custody.');
    } else {
      state.setbacks.push({ kind: 'false', at: state.tide + 1 });
      say(state, 'DOSSIER', 'SETBACK: FALSE ACCUSATION −100. Find signed proof.');
    }
    advanceTide(state);
    return;
  }
  if (action === 'hold' || action === 'guide') {
    const ship = state.ships.find(entry => entry.id === target);
    if (!ship || ship.status !== 'drift') return;
    const success = action === 'hold' ? holdShip(state, ship) : guide(state, ship);
    if (action === 'guide' && state.echo) {
      playback(state, 'horn');
      if (state.echo === 'BELL-TOLL') state.flags.fog = false;
    }
    say(state, 'CENSUS', success ? (action === 'hold' ? 'Flare lit. Drift held for two turns.' : `${ship.name} is safe (+150).`) :
      (action === 'hold' ? 'No oil remains.' : `Select ${ship.echo} before guiding this ship.`));
    if (success || (action === 'guide' && state.echo)) advanceTide(state);
    return;
  }
  state.effect = null;
  if (action === 'LOOK') say(state, 'MAREN', look(state, target));
  if (action === 'TALK') say(state, target.toUpperCase(), ['pike', 'orla', 'vane'].includes(target) ?
    talk(state, target) : 'Nobody answers.');
  if (action === 'USE') say(state, 'MAREN', use(state, target, option));
  if (action === 'ECHO') say(state, 'MAREN', echoAt(state, target, option));
}

export function replay(seed, startingOil = 6) {
  const state = createWatch(seed);
  state.oil = startingOil;
  const beats = [
    [['LOOK', 'bell']],
    [['TALK', 'pike'], ['ECHO', 'pike']],
    [['ECHO', 'horn']],
    [['walk', 'cellar'], ['USE', 'bench'], ['ECHO', 'valve'], ['LOOK', 'grate']],
    [['walk', 'deck'], ['ECHO', 'gull']],
    [['item', 'Emery File'], ['item', 'Iron Clapper-Blank'], ['item', 'Watch-Wrench'], ['item', 'Tallow Grease']],
    [['walk', 'cellar'], ['USE', 'pump'], ['USE', 'grate']],
    [['walk', 'deck'], ['item', 'Fitted Clapper'], ['USE', 'winch']],
    [['ECHO', 'bell']],
    [['walk', 'waiting'], ['item', 'Lubed Wrench'], ['USE', 'helmet'], ['ECHO', 'helmet'], ['TALK', 'orla']],
    [['recording', 'STEAM-HISS'], ['ECHO', 'tube'], ['recording', 'HELMET-CHIME'], ['ECHO', 'strongbox'],
      ['board', 'open'], ['accuse', 'vane']],
  ];
  for (const [index, beat] of beats.entries()) {
    if (state.board === 'debrief') throw new Error(`Watch ended before beat ${index + 1}`);
    for (const step of beat) act(state, ...step);
  }
  return state;
}
