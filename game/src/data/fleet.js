export const fleet = [
  { id: 'brine', name: 'Brine-Lark', type: 'HERRING CUTTER', echo: 'BOSUN-WHISTLE', distance: 6 },
  { id: 'iron', name: 'Iron-Kestrel', type: 'ORE STEAMER', echo: 'HELMET-CHIME', distance: 10 },
  { id: 'pale', name: 'Pale-Moth', type: 'MAIL SCHOONER', echo: 'BELL-TOLL', distance: 11 },
];

export function reefThreat(ship) {
  return ship.status === 'drift' && ship.distance <= 2;
}
