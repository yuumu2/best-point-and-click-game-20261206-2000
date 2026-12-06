export const sounds = {
  'BOSUN-WHISTLE': [860, 1120, 870],
  'STEAM-HISS': [120, 252, 97, 323],
  'HELMET-CHIME': [610, 910, 1220],
  'BELL-TOLL': [187, 293, 468],
};

export function capture(state, name, target) {
  if (!state.echoes.includes(name)) state.echoes.push(name);
  state.echo = name;
  state.effect = { name, target, type: 'capture' };
}

export function playback(state, target) {
  state.lastEcho = state.echo;
  state.effect = { name: state.echo, target, type: 'play' };
}

export function guide(state, ship = state.ships.find(entry => entry.echo === state.echo)) {
  if (!ship || ship.status !== 'drift' || ship.echo !== state.echo) return false;
  ship.status = 'safe';
  return true;
}

let audio;
export function soundEcho(name) {
  if (!globalThis.AudioContext || !sounds[name]) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') void audio.resume().catch(() => {});
  sounds[name].forEach((frequency, index) => {
    const toll = name === 'BELL-TOLL';
    const time = audio.currentTime + index * (toll ? 0.012 : 0.105);
    const release = toll ? 1.05 + index * 0.08 : 0.38;
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();
    oscillator.type = name === 'STEAM-HISS' ? 'sawtooth' : 'sine';
    oscillator.frequency.setValueAtTime(frequency, time);
    volume.gain.setValueAtTime(0.0001, time);
    volume.gain.exponentialRampToValueAtTime(0.075, time + 0.03);
    volume.gain.exponentialRampToValueAtTime(0.0001, time + release);
    oscillator.connect(volume).connect(audio.destination);
    oscillator.start(time);
    oscillator.stop(time + release + 0.02);
  });
}
