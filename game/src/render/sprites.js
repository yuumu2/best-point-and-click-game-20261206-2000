import { ellipse, line, rect, shape } from './palette.js';

function figure(ctx, x, y, scale, coat, kind, pose = '') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(kind === 'pike' ? -scale : scale, scale);
  ellipse(ctx, 0, 1, 32, 7, '#0c151975');
  const contour = '#19242a';
  const officer = kind === 'vane';
  const cap = kind === 'maren' ? '#31434c' : '#403838';
  shape(ctx, '#313941', [[-16,-62],[16,-62],[19,-9],[8,-5],[2,-46],[-5,-8],[-18,-8]], contour, 1.6);
  shape(ctx, '#121d22', [[-18,-12],[-6,-12],[-5,0],[-23,1],[-24,-4]]);
  shape(ctx, '#121d22', [[7,-12],[18,-12],[24,-4],[24,0],[7,0]]);
  const mantle = ctx.createLinearGradient(-31, 0, 32, 0);
  mantle.addColorStop(0, '#25373b');
  mantle.addColorStop(0.41, coat);
  mantle.addColorStop(1, officer ? '#4b3039' : '#37454a');
  shape(ctx, mantle, [[-11,-90],[-23,-83],[-29,-63],[-24,-54],[-23,-23],[-9,-20],[2,-24],
    [17,-20],[22,-27],[18,-57],[26,-60],[24,-78],[11,-88]], contour, 2);
  line(ctx, '#f2c08b70', 1.2, [-23,-81],[-14,-85],[-7,-82],[-4,-54],[-8,-25]);
  line(ctx, '#101e2790', 1.3, [12,-85],[6,-67],[9,-23]);
  line(ctx, '#453a34', 2.2, [-21,-46],[17,-46]);
  rect(ctx, -6, -49, 11, 6, '#b78453', '#e4b574');
  shape(ctx, cap, [[-13,-91],[-7,-96],[4,-96],[13,-89],[1,-78]]);
  const face = pose === 'stiff' ? -4 : 4;
  shape(ctx, '#b97c5b', [[-12,-106],[-6,-117],[8,-115],[14,-106],[18,-100],[13,-97],[11,-88],[0,-86],[-10,-94]], contour);
  shape(ctx, '#e6aa7b', [[-4,-111],[8,-111],[14,-105],[18,-100],[11,-99],[11,-93],[3,-91],[0,-101]]);
  line(ctx, '#3a3435', 1.5, [face + 2,-105],[face + 6,-105]);
  if (kind === 'orla') {
    line(ctx, '#613f35', 5, [-11,-111],[-14,-97],[-21,-75]);
    line(ctx, '#bb8357', 1, [-13,-107],[-16,-94],[-21,-75]);
  }
  if (kind === 'pike') shape(ctx, '#d4bd98', [[-9,-101],[-2,-96],[12,-97],[8,-87],[-1,-84],[-9,-92]]);
  if (officer) shape(ctx, '#ddc09b', [[-7,-85],[12,-86],[2,-72],[0,-80]]);
  if (pose !== 'hatless') {
    shape(ctx, cap, [[-16,-107],[-17,-116],[-10,-122],[6,-124],[15,-117],[14,-109]], contour, 1.4);
    shape(ctx, kind === 'maren' ? '#d4a963' : '#826344', [[-15,-111],[12,-112],[22,-108],[18,-105],[-18,-107]]);
  } else {
    shape(ctx, '#695b51', [[-12,-104],[-14,-112],[-8,-118],[5,-119],[12,-113],[8,-113],[4,-110],[-7,-112]]);
    shape(ctx, coat, [[-21,-79],[-34,-90],[-24,-114],[-17,-111],[-24,-92],[-15,-85]], contour, 1.5);
    shape(ctx, '#e6aa7b', [[-25,-112],[-23,-118],[-13,-122],[-12,-118],[-17,-115],[-18,-110]], contour);
  }
  if (pose === 'aim') {
    shape(ctx, coat, [[12,-78],[22,-81],[33,-65],[47,-71],[50,-62],[31,-54],[17,-59]], contour, 1.6);
    ellipse(ctx, 47,-68,5,5,'#dfa377');
    shape(ctx, '#ad8050', [[42,-76],[52,-76],[73,-87],[73,-66],[53,-68],[42,-69]], '#e9bd7a', 1.4);
    ellipse(ctx, 73,-76,4,10,'#43383a','#e9bd7a');
  }
  ctx.restore();
}

function gull(ctx, x, y) {
  ellipse(ctx, x, y + 7, 22, 4, '#171c2290');
  line(ctx, '#c98c59', 2, [x + 4, y - 4], [x + 2, y + 6], [x + 11, y + 6]);
  shape(ctx, '#e4dcca', [[x-21,y-5],[x-7,y-11],[x+7,y-23],[x+15,y-23],[x+21,y-17],
    [x+16,y-12],[x+10,y-4],[x-3,y],[x-19,y-1]]);
  shape(ctx, '#8d9b9c', [[x-20,y-3],[x-4,y-13],[x+8,y-12],[x+2,y-4]]);
  shape(ctx, '#e5a454', [[x+18,y-19],[x+31,y-15],[x+18,y-13]]);
  ellipse(ctx,x+15,y-19,1.6,1.6,'#243840');
}

const maren = {
  deck: [203, 306, 1.01],
  cellar: [225, 318, 1.06],
  waiting: [252, 323, 0.78],
};

export function paintCast(ctx, state) {
  figure(ctx, ...maren[state.scene], '#ad7745', 'maren', state.verb === 'ECHO' ? 'aim' : '');
  if (state.scene === 'deck') {
    figure(ctx, 609, 270, 0.84, '#7f8772', 'pike',
      state.flags.pikeHatless || state.lastEcho === 'STEAM-HISS' ? 'hatless' : '');
    if (!state.flags.locker) gull(ctx, 112, 252);
  }
  if (state.scene === 'waiting') {
    figure(ctx, 316, 310, 1.06, '#9a7148', 'orla');
    if (!state.flags.vaneAway) figure(ctx, 505, 310, 1.16, '#784a51', 'vane', state.clues.size >= 2 ? 'stiff' : '');
  }
}

export function paintEcho(ctx, state, spots) {
  const effect = state.effect;
  if (!effect) return;
  const target = spots.find(spot => spot[0] === effect.target);
  if (!target) return;
  const [, , x, y, w, h] = target;
  const centerY = effect.target === 'horn' ? 269 : effect.target === 'valve' ? 195 : y + h * 0.53;
  const centerX = effect.target === 'horn' ? 429 : effect.target === 'valve' ? 366 : x + w / 2;
  ctx.save();
  const capture = effect.type === 'capture';
  const [marenX, marenY, scale] = maren[state.scene];
  const startX = marenX + 73 * scale;
  const startY = marenY - 76 * scale;
  const count = Math.max(3, Math.min(9, Math.round(Math.hypot(centerX - startX, centerY - startY) / 24)));
  for (let i = 0; i < count; i++) {
    const progress = (i + 0.7) / count;
    const arcX = startX + (centerX - startX) * progress;
    const arcY = startY + (centerY - startY) * progress;
    ctx.beginPath();
    const angle = Math.atan2(centerY - startY, centerX - startX) + (capture ? Math.PI : 0);
    ctx.ellipse(arcX, arcY, 8 + i * 0.7, 11 + i * 1.8, angle, -1, 1);
    ctx.strokeStyle = capture ? '#9decdb' : '#ffd18a';
    ctx.globalAlpha = 0.79 - i * 0.035;
    ctx.lineWidth = 1.7;
    ctx.stroke();
  }
  ctx.restore();
}
