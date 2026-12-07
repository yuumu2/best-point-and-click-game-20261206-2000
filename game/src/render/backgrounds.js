import { seededRandom } from '../state.js';
import { ellipse, label, line, rect, shape, wash } from './palette.js';

function sky(ctx, random) {
  const dusk = ctx.createLinearGradient(0, 62, 0, 333);
  dusk.addColorStop(0, '#101e34');
  dusk.addColorStop(0.44, '#456071');
  dusk.addColorStop(0.64, '#cc9579');
  dusk.addColorStop(1, '#243b43');
  rect(ctx, 0, 62, 768, 275, dusk);
  rect(ctx, 0, 62, 768, 260, wash(ctx, 204, 151, 114, '#ffc38a46'));
  ellipse(ctx, 204, 151, 25, 25, '#f8cfab');
  for (let i = 0; i < 144; i++) {
    const y = 84 + random() * 151;
    const x = random() * 768;
    const width = 12 + random() * 135;
    line(ctx, i % 3 ? '#c4bbb31c' : '#ffc49936', 0.5 + random() * 2.5, [x, y], [x + width, y + Math.sin(i) * 2]);
  }
  shape(ctx, '#243e48', [[0, 215], [37, 186], [82, 189], [119, 206], [144, 201], [169, 219], [244, 218], [310, 231], [0, 245]]);
  shape(ctx, '#172d38', [[0, 228], [52, 216], [74, 224], [102, 218], [132, 237], [172, 236], [206, 254], [0, 260]]);
  for (let i = 0; i < 155; i++) {
    const y = 221 + random() * 72;
    const x = 768 * random();
    line(ctx, i % 4 ? '#b7c6bd32' : '#ebae8170', 0.5 + random(), [x, y], [x + 4 + 72 * random(), y]);
  }
  shape(ctx, '#293b43', [[131, 220], [181, 220], [175, 227], [139, 227]]);
  line(ctx, '#303b48', 1.5, [153, 221], [153, 191]);
  shape(ctx, '#c9bfae', [[155, 195], [174, 215], [155, 214]]);
}

function planks(ctx, random, floor, water = false) {
  shape(ctx, water ? '#194e52' : '#473b36', [[0, floor], [768, floor - 12], [768, 345], [0, 345]]);
  for (let i = 0; i < 8; i++) {
    const y = floor + i * i * 1.28;
    line(ctx, water ? '#70bdae69' : '#090f16a0', 1.3, [0, y], [768, y - 12]);
  }
  for (let i = 0; i < 120; i++) {
    const x = random() * 768;
    const y = floor + random() * (345 - floor);
    line(ctx, water ? '#92d2ba3d' : '#c9906638', 0.4 + random(), [x, y], [x + 12 + random() * 35, y - 0.4]);
  }
}

function timber(ctx, x, y, width, height) {
  rect(ctx, x, y, width, height, '#342e2e');
  rect(ctx, x + 2, y, 3, height, '#8b6652');
  rect(ctx, x + width - 5, y, 5, height, '#161b22');
  for (let i = 0; i < 4; i++) {
    line(ctx, '#b3885f37', 0.8, [x + 6 + i * 3, y], [x + 5 + i * 3, y + height]);
  }
}

function hatch(ctx, x, y, w, h, knob = true) {
  rect(ctx, x, y, w, h, '#181c21', '#b17e55');
  for (let i = x + 8; i < x + w; i += 11) line(ctx, '#6b4c3d', 1, [i, y + 1], [i, y + h - 1]);
  if (knob) ellipse(ctx, x + w - 13, y + h * 0.55, 3, 3, '#e7ab61');
}

function machine(ctx, x, y, w, h, color = '#426065') {
  rect(ctx, x, y, w, h, color, '#87634a');
  rect(ctx, x + 3, y + 3, w - 6, 4, '#e4a76951');
  rect(ctx, x, y + h - 6, w, 6, '#10191c');
  for (const sx of [x + 5, x + w - 5]) for (const sy of [y + 6, y + h - 8]) ellipse(ctx, sx, sy, 1.6, 1.6, '#d2a976');
}

function wheel(ctx, x, y, radius, color = '#c99754') {
  ellipse(ctx, x, y, radius, radius, '#1e292d', color);
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    line(ctx, color, 2, [x, y], [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius]);
  }
  ellipse(ctx, x, y, radius / 3, radius / 3, color, '#221a19');
}

function bell(ctx, repaired) {
  const metal = ctx.createLinearGradient(322, 0, 418, 0);
  metal.addColorStop(0, '#302e28');
  metal.addColorStop(0.27, '#94653f');
  metal.addColorStop(0.49, '#e2a963');
  metal.addColorStop(0.65, '#9b6e40');
  metal.addColorStop(1, '#514235');
  line(ctx, '#120f16', 8, [369, 89], [369, 136]);
  line(ctx, '#bb8d60', 2, [368, 91], [368, 137]);
  ctx.beginPath();
  ctx.moveTo(319, 191);
  ctx.bezierCurveTo(347, 182, 332, 135, 369, 128);
  ctx.bezierCurveTo(409, 128, 392, 180, 420, 191);
  ctx.closePath();
  ctx.fillStyle = metal;
  ctx.fill();
  ellipse(ctx, 369, 192, 51, 9, '#3f2a27', '#e0a65f');
  ellipse(ctx, 369, 192, 43, 5, '#211b20');
  line(ctx, '#efbe7380', 2, [341, 172], [397, 171]);
  if (repaired) ellipse(ctx, 371, 204, 6, 8, '#ad793c', '#f1c078');
  else {
    shape(ctx, '#b27f46', [[364, 188], [374, 188], [373, 195], [365, 199]], '#402d24');
    line(ctx, '#fff0bc', 2, [365, 198], [373, 194]);
  }
}

function deck(ctx, state, random) {
  sky(ctx, random);
  timber(ctx, 264, 75, 23, 230);
  timber(ctx, 455, 75, 24, 230);
  shape(ctx, '#211d24', [[239, 77], [356, 64], [488, 79], [480, 101], [354, 91], [247, 100]]);
  line(ctx, '#a77852', 2, [247, 82], [355, 71], [482, 84]);
  for (const x of [16, 107, 210, 307, 440, 543, 622]) timber(ctx, x, 220, 12, 64);
  line(ctx, '#352b2b', 9, [0, 232], [657, 223]);
  line(ctx, '#ae8161', 2, [0, 227], [657, 218]);
  planks(ctx, random, 276);
  shape(ctx, '#3a302f', [[645, 103], [768, 75], [768, 312], [647, 281]]);
  for (let y = 109; y < 296; y += 12) line(ctx, '#94664c59', 1, [648, y], [768, y - 14]);
  hatch(ctx, 677, 134, 66, 125);
  rect(ctx, 683, 143, 54, 36, '#b47d4b');
  rect(ctx, 688, 148, 44, 25, '#f7be78');
  line(ctx, '#553f34', 3, [710, 148], [710, 173]);
  bell(ctx, state.flags.bell);
  timber(ctx, 54, 147, 11, 99);
  rect(ctx, 25, 138, 76, 43, '#a9875d', '#e0b670');
  label(ctx, 'CENSUS', 63, 151, { size: 9, align: 'center', weight: 700, color: '#211d23' });
  for (let i = 0; i < 4; i++) line(ctx, '#473f40', 1, [32, 157 + i * 5], [89 - i * 3, 157 + i * 5]);
  machine(ctx, 70, 264, 94, 47, '#585e51');
  rect(ctx, 66, 259, 102, 9, '#8d7960', '#c99b68');
  rect(ctx, 109, 265, 13, 19, '#c69554', '#332a26');
  machine(ctx, 355, 279, 92, 33, '#47646b');
  shape(ctx, '#ba8a4e', [[372, 281], [393, 269], [429, 261], [429, 277], [397, 280]]);
  ellipse(ctx, 429, 269, 4, 10, '#262b2c', '#e7be7b');
  machine(ctx, 492, 283, 91, 25, '#52616a');
  wheel(ctx, 536, 279, 22, state.flags.steam || state.flags.thawed ? '#bc8d57' : '#a3bfc6');
  if (!state.flags.steam && !state.flags.thawed) {
    for (const [x, y, drop] of [[516, 283, 8], [522, 296, 11], [532, 299, 13], [544, 298, 8], [551, 293, 10], [556, 281, 7]]) {
      shape(ctx, '#acf1f3', [[x - 3, y], [x + 2, y - 1], [x + 2, y + 3], [x, y + drop]]);
      line(ctx, '#ecffff', 0.8, [x, y], [x, y + drop - 2]);
    }
  }
  shape(ctx, '#25252a', [[246, 301], [313, 297], [323, 321], [237, 327]], '#967250');
  line(ctx, '#be8f58', 2, [271, 308], [289, 306], [291, 311], [273, 312]);
  rect(ctx, 617, 108, 151, 198, wash(ctx, 704, 162, 108, '#eaaa5551'));
}

function masonry(ctx, random, cellar) {
  const washdown = ctx.createLinearGradient(0, 65, 0, 328);
  washdown.addColorStop(0, '#211d25');
  washdown.addColorStop(0.6, cellar ? '#784b39' : '#57463f');
  washdown.addColorStop(1, '#282c2b');
  rect(ctx, 0, 63, 768, 279, washdown);
  for (let row = 0; row < 10; row++) {
    const y = 64 + row * 25;
    for (let x = -49 + row % 2 * 32; x < 768; x += 71) {
      const tint = random();
      rect(ctx, x + 1, y + 1, 69, 23, tint > 0.57 ? '#d9956b20' : '#121e2b28');
      line(ctx, '#17181f70', 1, [x, y + 24], [x + 70, y + 24], [x + 70, y]);
    }
  }
  for (const x of [112, 447, 745]) timber(ctx, x, 63, 16, 247);
}

function waiting(ctx, random, state) {
  masonry(ctx, random, false);
  planks(ctx, random, 291);
  hatch(ctx, 29, 138, 76, 151);
  rect(ctx, 249, 92, 153, 64, '#211d23', '#b4835a');
  rect(ctx, 254, 97, 143, 54, '#587783');
  ellipse(ctx, 316, 124, 22, 18, '#b9a78d');
  for (const x of [288, 325, 365]) line(ctx, '#352c2b', 5, [x, 96], [x, 151]);
  line(ctx, '#352c2b', 4, [253, 122], [397, 122]);
  line(ctx, '#20252a', 18, [183, 224], [183, 110], [224, 110], [224, 67]);
  machine(ctx, 150, 235, 77, 65, '#4c4340');
  rect(ctx, 161, 249, 55, 32, '#803c2b', '#c79554');
  rect(ctx, 167, 255, 42, 18, '#f08e46');
  for (let x = 173; x < 205; x += 7) line(ctx, '#3b2523', 3, [x, 251], [x, 277]);
  rect(ctx, 72, 127, 269, 204, wash(ctx, 187, 264, 140, '#ff9e4555'));
  machine(ctx, 350, 272, 84, 39, '#573c32');
  ellipse(ctx, 394, 254, 24, 23, state.flags.helmet ? '#dfab61' : '#916745', '#f0c481');
  ellipse(ctx, 399, 251, 11, 11, '#283c43', '#efc183');
  line(ctx, '#836345', 13, [625, 75], [625, 172], [606, 193]);
  line(ctx, '#cba36a', 3, [625, 75], [625, 172], [606, 193]);
  ellipse(ctx, 601, 197, 13, 7, '#1c2225', '#d39c62');
  machine(ctx, 639, 262, 92, 45, '#927051');
  wheel(ctx, 682, 285, 11, state.flags.dialLit ? '#ffd274' : '#c69a68');
}

function cellar(ctx, state, random) {
  masonry(ctx, random, true);
  hatch(ctx, 33, 137, 58, 139, false);
  for (let y = 145; y < 283; y += 17) line(ctx, '#ae8060', 3, [42, y], [81, y]);
  line(ctx, '#241f24', 34, [186, 250], [186, 138], [364, 138], [364, 212], [528, 212], [528, 259]);
  line(ctx, '#8e5c46', 25, [186, 246], [186, 138], [364, 138], [364, 212], [528, 212], [528, 259]);
  line(ctx, '#d2916390', 3, [178, 246], [178, 130], [372, 130], [372, 205], [537, 205], [537, 249]);
  machine(ctx, 131, 219, 98, 83, '#5f463d');
  ellipse(ctx, 179, 261, 36, 26, '#c66234', '#bc8354');
  ellipse(ctx, 179, 263, 24, 15, '#ffad5e');
  rect(ctx, 28, 130, 304, 201, wash(ctx, 179, 256, 155, '#ff723f78'));
  wheel(ctx, 366, 195, 23, '#df9960');
  machine(ctx, 466, 256, 92, 51, '#38645d');
  wheel(ctx, 514, 252, 16, '#b0a073');
  machine(ctx, 609, 230, 122, 65, '#614b3c');
  if (!state.flags.blank) shape(ctx, '#b8c5c5', [[622, 227], [661, 223], [672, 226], [669, 230], [625, 233]], '#e2c59d');
  planks(ctx, random, 297);
  shape(ctx, '#20282b', [[596, 294], [676, 288], [700, 312], [589, 323]], '#a68263');
  for (let x = 601; x < 687; x += 8) line(ctx, '#a17c60', 2, [x, 295], [x - 2, 320 - (x - 601) / 13]);
}

export function paintFloodwater(ctx, state) {
  if (state.scene !== 'cellar' || !state.flags.flooded) return;
  const random = seededRandom(state.seed + 4);
  const surface = [[0, 279], [189, 276], [317, 280], [602, 277], [768, 280]];
  shape(ctx, '#12686bb7', [...surface, [768, 343], [0, 343]]);
  line(ctx, '#91d5c5aa', 1, ...surface);
  for (let i = 0; i < 140; i++) {
    const x = random() * 768;
    const y = 280 + random() * 60;
    line(ctx, i % 5 ? '#8cddd352' : '#eca9717e', 0.7 + random() * 1.1, [x, y], [x + random() * 47, y]);
  }
}

export function paintRoom(ctx, state) {
  const random = seededRandom(state.seed + { deck: 1, waiting: 2, cellar: 3 }[state.scene]);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 63, 768, 280);
  ctx.clip();
  if (state.scene === 'deck') deck(ctx, state, random);
  if (state.scene === 'waiting') waiting(ctx, random, state);
  if (state.scene === 'cellar') cellar(ctx, state, random);
  for (let i = 0; i < 1250; i++) {
    const x = random() * 768;
    const y = 64 + random() * 280;
    rect(ctx, x, y, 0.6 + random() * 2.3, 0.7, i % 3 ? '#f3d5a315' : '#00000025');
  }
  ctx.restore();
}
