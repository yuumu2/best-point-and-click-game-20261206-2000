export const scenes = {
  deck: {
    name: 'Bellhouse Deck', detail: 'OUTER REEF',
    spots: [
      ['bell', 'Fog bell', 305, 115, 129, 95, true],
      ['gull', 'Signal locker', 54, 233, 124, 82, true],
      ['winch', 'Frozen winch', 480, 249, 117, 71, true],
      ['horn', 'Fog-Horn Console', 341, 255, 119, 64],
      ['pike', 'Pike', 586, 161, 60, 93],
      ['waiting', 'Enter Waiting Room', 662, 128, 85, 132],
      ['cellar', 'Descend to Cellar', 236, 294, 94, 37],
      ['census', 'Census', 20, 131, 89, 59],
    ],
  },
  waiting: {
    name: 'Waiting Room', detail: 'KEEPER’S QUARTERS',
    spots: [
      ['deck', 'Deck', 22, 131, 95, 179],
      ['stove', 'Stove', 140, 217, 100, 92],
      ['orla', 'Orla', 274, 164, 82, 146],
      ['helmet', 'Diving helmet', 362, 232, 72, 69, true],
      ['vane', 'Vane', 468, 159, 81, 142],
      ['tube', 'Speaking-tube', 574, 134, 63, 118, true],
      ['strongbox', 'Acoustic strongbox', 632, 249, 108, 67, true],
    ],
  },
  cellar: {
    name: 'Boiler Cellar', detail: 'BELOW THE WATERLINE',
    spots: [
      ['deck', 'Deck', 22, 141, 82, 152],
      ['firebox', 'Firebox', 123, 205, 106, 101],
      ['valve', 'Steam valve', 313, 162, 104, 87, true],
      ['pump', 'Bilge pump', 463, 226, 101, 84, true],
      ['bench', 'Tool bench', 606, 205, 128, 57],
      ['grate', 'Drain grate', 580, 285, 113, 45, true],
    ],
  },
};

export const exits = ['deck', 'waiting', 'cellar'];
export const oilAppliances = ['winch', 'firebox', 'strongbox'];
