// scenes-harbor-village.js — Scene 1 "Mirror Harbor" (dusk) and
// Scene 2 "Alpine Village" (snowy morning). paint(ctx, W, H, variant)
// draws the original picture for variant 0 and the altered picture for
// variant 1; each deliberate change is listed in diffs with the spot a
// player must click (fractions of the panel) and its label.

import {
  sky, disc, ring, blob, poly, rect, rrect, line, cloud, bird, pine,
  house, windowPane, lantern, cat, speckle, stars, flag, rng,
} from './paint-kit.js';

function paintHarbor(ctx, W, H, v) {
  sky(ctx, W, H, [[0, '#2c3e70'], [0.42, '#7a5a8e'], [0.62, '#e88a5a'], [0.72, '#f7b267']]);
  stars(ctx, W, H, 11, 46, 0.34);
  disc(ctx, W * 0.80, H * 0.60, 34, '#ffd9a0'); // setting sun
  blob(ctx, W * 0.80, H * 0.60, 58, 58, 'rgba(255,180,100,0.18)');
  cloud(ctx, W * 0.30, H * 0.16, 1.1, 'rgba(255,205,190,0.75)');
  cloud(ctx, W * 0.58, H * 0.10, 0.8, 'rgba(240,190,200,0.6)');
  cloud(ctx, W * 0.12, H * 0.30, 0.7, 'rgba(255,190,170,0.55)');
  if (v === 0) { // DIFF: gull flock, gone on the right
    bird(ctx, W * 0.80, H * 0.15, 1.15, '#2c2c44');
    bird(ctx, W * 0.86, H * 0.19, 0.9, '#2c2c44');
    bird(ctx, W * 0.75, H * 0.20, 0.8, '#2c2c44');
    bird(ctx, W * 0.90, H * 0.13, 0.7, '#2c2c44');
  }
  // distant headland + sea
  poly(ctx, [[W * 0.55, H * 0.66], [W * 0.78, H * 0.52], [W, H * 0.60], [W, H * 0.68], [W * 0.55, H * 0.68]], '#4a4468');
  const sea = ctx.createLinearGradient(0, H * 0.66, 0, H);
  sea.addColorStop(0, '#e8906a');
  sea.addColorStop(0.25, '#7a5a8e');
  sea.addColorStop(1, '#2e3a66');
  ctx.fillStyle = sea;
  ctx.fillRect(0, H * 0.66, W, H * 0.34);
  const r = rng(7);
  for (let i = 0; i < 70; i++) { // sun glitter on the water
    const y = H * (0.68 + r() * 0.30);
    const spread = 26 + (y / H - 0.66) * 190;
    const x = W * 0.80 + (r() - 0.5) * spread;
    line(ctx, x, y, x + 8 + r() * 20, y, `rgba(255,205,140,${0.25 + r() * 0.5})`, 2.4);
  }
  for (let i = 0; i < 46; i++) {
    const x = r() * W, y = H * (0.68 + r() * 0.30);
    line(ctx, x, y, x + 10 + r() * 16, y, 'rgba(200,215,255,0.20)', 2);
  }
  // rocky point + lighthouse (left)
  poly(ctx, [[0, H * 0.70], [W * 0.06, H * 0.60], [W * 0.20, H * 0.62], [W * 0.26, H * 0.72], [W * 0.24, H], [0, H]], '#3d3a55');
  poly(ctx, [[0, H * 0.78], [W * 0.14, H * 0.72], [W * 0.22, H * 0.80], [W * 0.20, H], [0, H]], '#322f49');
  const lx = W * 0.117, lw = 44;
  for (let i = 0; i < 5; i++) { // DIFF: stripes red -> teal
    const y = H * 0.24 + i * H * 0.082;
    const inset = i * 1.6;
    rect(ctx, lx - lw / 2 + inset, y, lw - inset * 2, H * 0.082,
      i % 2 === 0 ? (v === 0 ? '#d64541' : '#1f9e94') : '#f6ead8');
  }
  rect(ctx, lx - 17, H * 0.205, 34, H * 0.04, '#2c2c44'); // gallery
  rect(ctx, lx - 12, H * 0.16, 24, H * 0.045, '#ffd76a'); // lamp room
  blob(ctx, lx, H * 0.182, 34, 22, 'rgba(255,215,106,0.35)');
  poly(ctx, [[lx - 16, H * 0.16], [lx + 16, H * 0.16], [lx, H * 0.115]], '#2c2c44');
  flag(ctx, lx + 2, H * 0.075, 0.85, v === 0 ? '#d64541' : '#f2b134'); // DIFF: flag colour
  line(ctx, lx, H * 0.115, lx + 2, H * 0.075, '#2c2c44', 2.5);
  windowPane(ctx, lx - 7, H * 0.44, 14, 18, true);
  // shore cottages
  poly(ctx, [[W * 0.24, H * 0.68], [W * 0.30, H * 0.60], [W * 0.52, H * 0.60], [W * 0.56, H * 0.68]], '#54486e');
  house(ctx, W * 0.285, H * 0.665, 74, 58, '#f2dfc4', '#8e4a3a');
  windowPane(ctx, W * 0.300, H * 0.545, 17, 20, true);
  windowPane(ctx, W * 0.335, H * 0.545, 17, 20, v === 0); // DIFF: lit -> dark
  house(ctx, W * 0.425, H * 0.665, 62, 48, '#e8d3ae', '#6e4a5e');
  windowPane(ctx, W * 0.445, H * 0.565, 15, 18, true);
  roundShrub(ctx, W * 0.275, H * 0.665);
  roundShrub(ctx, W * 0.525, H * 0.665);
  // big sailboat (centre)
  const bx = W * 0.63, by = H * 0.78;
  line(ctx, bx, by - 118, bx, by - 6, '#4a3220', 4);
  poly(ctx, [[bx + 4, by - 114], [bx + 4, by - 16], [bx + 58, by - 16]], '#f6ead8');
  if (v === 1) { // DIFF: plain sail -> orange stripes
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bx + 4, by - 114); ctx.lineTo(bx + 4, by - 16); ctx.lineTo(bx + 58, by - 16);
    ctx.closePath(); ctx.clip();
    for (let i = 0; i < 4; i++) rect(ctx, bx, by - 104 + i * 26, 64, 12, '#e8734a');
    ctx.restore();
  }
  poly(ctx, [[bx - 4, by - 100], [bx - 4, by - 16], [bx - 42, by - 16]], '#e8d9bc');
  flag(ctx, bx, by - 132, 0.6, '#1f9e94');
  poly(ctx, [[bx - 52, by - 8], [bx + 62, by - 8], [bx + 44, by + 14], [bx - 34, by + 14]], '#7a3b2e');
  rect(ctx, bx - 52, by - 12, 114, 6, '#96604a');
  blob(ctx, bx + 4, by + 24, 62, 7, 'rgba(255,190,130,0.25)');
  // small fishing boat (right) — DIFF: hull blue -> purple
  const sx = W * 0.86, sy = H * 0.755;
  line(ctx, sx, sy - 56, sx, sy - 4, '#4a3220', 3);
  poly(ctx, [[sx + 3, sy - 52], [sx + 3, sy - 10], [sx + 34, sy - 10]], '#f2dfc4');
  poly(ctx, [[sx - 38, sy - 4], [sx + 44, sy - 4], [sx + 30, sy + 13], [sx - 24, sy + 13]],
    v === 0 ? '#2e6ea6' : '#7a4a9e');
  lantern(ctx, sx - 30, sy - 18, 0.7, '#ffb84d');
  blob(ctx, sx + 2, sy + 22, 44, 6, 'rgba(255,190,130,0.22)');
  // buoy — DIFF: present -> gone
  if (v === 0) {
    const ux = W * 0.47, uy = H * 0.845;
    poly(ctx, [[ux - 13, uy + 10], [ux + 13, uy + 10], [ux + 7, uy - 8], [ux - 7, uy - 8]], '#d64541');
    rect(ctx, ux - 10, uy - 1, 20, 6, '#f6ead8');
    disc(ctx, ux, uy - 14, 5, '#ffd76a');
    blob(ctx, ux, uy + 16, 22, 4, 'rgba(255,255,255,0.25)');
  }
  // dock foreground + lanterns + cat
  poly(ctx, [[0, H], [0, H * 0.93], [W * 0.42, H * 0.90], [W * 0.46, H]], '#4a3626');
  for (let i = 0; i < 6; i++) line(ctx, W * 0.02 + i * W * 0.07, H * 0.925, W * 0.05 + i * W * 0.07, H, 'rgba(0,0,0,0.25)', 3);
  for (const px of [0.05, 0.20, 0.36]) {
    rect(ctx, W * px, H * 0.80, 7, H * 0.13, '#3a2a1c');
    lantern(ctx, W * px + 3, H * 0.775, 0.95, '#ffb84d');
  }
  if (v === 0) cat(ctx, W * 0.255, H * 0.895, 1.05, '#2c2c38'); // DIFF: dock cat
  rect(ctx, W * 0.115, H * 0.885, 30, 24, '#7a5a38');
  rect(ctx, W * 0.115, H * 0.885, 30, 6, '#96604a');
  disc(ctx, W * 0.335, H * 0.905, 13, '#8e6a42');
  ring(ctx, W * 0.335, H * 0.905, 8, '#6e4f2e', 3);
}

function roundShrub(ctx, x, y) {
  disc(ctx, x, y - 10, 15, '#3f6e52');
  disc(ctx, x - 12, y - 4, 11, '#35604a');
  disc(ctx, x + 12, y - 4, 11, '#47805e');
}

function paintVillage(ctx, W, H, v) {
  sky(ctx, W, H, [[0, '#a8d4f0'], [0.5, '#d8ecfa'], [0.72, '#fdf3dc']]);
  disc(ctx, W * 0.12, H * 0.14, 26, '#ffdf8a');
  blob(ctx, W * 0.12, H * 0.14, 44, 44, 'rgba(255,220,130,0.30)');
  cloud(ctx, W * 0.38, H * 0.12, 0.95, 'rgba(255,255,255,0.95)');
  cloud(ctx, W * 0.78, H * 0.09, 0.75, 'rgba(255,255,255,0.9)');
  bird(ctx, W * 0.62, H * 0.18, 0.8, '#4a5a72');
  bird(ctx, W * 0.68, H * 0.21, 0.65, '#4a5a72');
  // snowy peaks
  poly(ctx, [[0, H * 0.52], [W * 0.20, H * 0.20], [W * 0.42, H * 0.52]], '#7d94b8');
  poly(ctx, [[W * 0.145, H * 0.295], [W * 0.20, H * 0.20], [W * 0.255, H * 0.295], [W * 0.225, H * 0.27], [W * 0.20, H * 0.31], [W * 0.175, H * 0.27]], '#ffffff');
  poly(ctx, [[W * 0.58, H * 0.52], [W * 0.84, H * 0.16], [W, H * 0.40], [W, H * 0.52]], '#6d86ac');
  poly(ctx, [[W * 0.775, H * 0.26], [W * 0.84, H * 0.16], [W * 0.905, H * 0.26], [W * 0.87, H * 0.235], [W * 0.84, H * 0.28], [W * 0.81, H * 0.235]], '#ffffff');
  poly(ctx, [[W * 0.30, H * 0.54], [W * 0.52, H * 0.30], [W * 0.72, H * 0.54]], '#8fa8c8');
  poly(ctx, [[W * 0.465, H * 0.375], [W * 0.52, H * 0.30], [W * 0.575, H * 0.375], [W * 0.545, H * 0.355], [W * 0.52, H * 0.39], [W * 0.495, H * 0.355]], '#ffffff');
  // snow field
  const gnd = ctx.createLinearGradient(0, H * 0.52, 0, H);
  gnd.addColorStop(0, '#eef6fd');
  gnd.addColorStop(1, '#cfe2f4');
  ctx.fillStyle = gnd;
  ctx.fillRect(0, H * 0.52, W, H * 0.48);
  blob(ctx, W * 0.22, H * 0.86, 150, 26, 'rgba(255,255,255,0.65)');
  blob(ctx, W * 0.78, H * 0.94, 170, 30, 'rgba(255,255,255,0.55)');
  speckle(ctx, W, H, 23, 130, 'rgba(255,255,255,0.85)', 0, 0.7);
  // clock tower (centre)
  const tx = W * 0.50;
  rect(ctx, tx - 30, H * 0.30, 60, H * 0.40, '#e8dcc4');
  rect(ctx, tx - 30, H * 0.30, 60, 8, '#c9b48f');
  poly(ctx, [[tx - 40, H * 0.30], [tx + 40, H * 0.30], [tx, H * 0.155]], '#5e7a9e');
  flag(ctx, tx, H * 0.085, 0.8, v === 0 ? '#d64541' : '#2e9e6b'); // DIFF: tower flag
  disc(ctx, tx, H * 0.385, 24, '#fdf8ea');
  ring(ctx, tx, H * 0.385, 24, '#4a3a28', 4);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    disc(ctx, tx + Math.sin(a) * 18, H * 0.385 - Math.cos(a) * 18, 1.8, '#4a3a28');
  }
  // DIFF: clock reads 4:00 -> 7:25
  const hourA = (v === 0 ? 4 : 7.42) / 12 * Math.PI * 2;
  const minA = (v === 0 ? 0 : 25) / 60 * Math.PI * 2;
  line(ctx, tx, H * 0.385, tx + Math.sin(hourA) * 12, H * 0.385 - Math.cos(hourA) * 12, '#2c2c38', 4.5);
  line(ctx, tx, H * 0.385, tx + Math.sin(minA) * 18, H * 0.385 - Math.cos(minA) * 18, '#2c2c38', 3);
  disc(ctx, tx, H * 0.385, 3.4, '#d64541');
  windowPane(ctx, tx - 9, H * 0.50, 18, 24, true);
  rrect(ctx, tx - 13, H * 0.615, 26, H * 0.085, 10, '#5b3a26');
  // left house — DIFF: roof red -> blue
  house(ctx, W * 0.13, H * 0.70, 92, 66, '#f6e7c8', v === 0 ? '#b84a3a' : '#3a6ea6');
  poly(ctx, [[W * 0.13 - 8, H * 0.70 - 66], [W * 0.13 + 100, H * 0.70 - 66], [W * 0.13 + 46, H * 0.70 - 66 - 34]], 'rgba(255,255,255,0.35)');
  windowPane(ctx, W * 0.165, H * 0.585, 17, 20, true);
  windowPane(ctx, W * 0.235, H * 0.585, 17, 20, false);
  rect(ctx, W * 0.255, H * 0.475, 14, 30, '#9e8a72');
  // right house + chimney smoke — DIFF: three smoke rings -> one
  house(ctx, W * 0.645, H * 0.70, 96, 62, '#f2dfc4', '#7a4a5e');
  windowPane(ctx, W * 0.675, H * 0.59, 17, 20, v === 0); // DIFF: lit -> dark
  windowPane(ctx, W * 0.745, H * 0.59, 17, 20, true);
  rect(ctx, W * 0.765, H * 0.475, 15, 32, '#9e8a72');
  const rings = v === 0 ? 3 : 1;
  for (let i = 0; i < rings; i++) {
    blob(ctx, W * 0.777 + i * 13, H * 0.445 - i * 20, 11 + i * 5, 8 + i * 4, 'rgba(255,255,255,0.85)');
  }
  // pines — DIFF: tall pine on the right is gone
  pine(ctx, W * 0.055, H * 0.72, 1.25, '#2e5e46', '#3a7355');
  pine(ctx, W * 0.345, H * 0.74, 1.0, '#2e5e46', '#3a7355');
  pine(ctx, W * 0.415, H * 0.70, 0.8, '#35684c', '#417a5c');
  pine(ctx, W * 0.60, H * 0.73, 0.95, '#2e5e46', '#3a7355');
  if (v === 0) pine(ctx, W * 0.925, H * 0.74, 1.35, '#2e5e46', '#3a7355');
  pine(ctx, W * 0.855, H * 0.70, 0.75, '#35684c', '#417a5c');
  for (const px of [0.055, 0.345, 0.60]) disc(ctx, W * px, H * 0.72 - 96, 6, '#ffffff');
  // fence + path
  for (let i = 0; i < 9; i++) {
    const fx = W * 0.06 + i * W * 0.045;
    rect(ctx, fx, H * 0.775, 6, 30, '#8e6a42');
    poly(ctx, [[fx - 1, H * 0.775], [fx + 7, H * 0.775], [fx + 3, H * 0.775 - 8]], '#8e6a42');
  }
  line(ctx, W * 0.05, H * 0.80, W * 0.44, H * 0.80, '#7a5a38', 4);
  poly(ctx, [[W * 0.465, H], [W * 0.485, H * 0.70], [W * 0.52, H * 0.70], [W * 0.58, H]], '#d9c9a8');
  // snowman — DIFF: scarf red -> green
  const mx = W * 0.80, my = H * 0.875;
  disc(ctx, mx, my, 30, '#ffffff');
  disc(ctx, mx, my - 44, 21, '#ffffff');
  disc(ctx, mx, my - 76, 15, '#ffffff');
  blob(ctx, mx + 8, my + 8, 20, 16, 'rgba(180,205,235,0.45)');
  disc(ctx, mx - 5, my - 80, 2.2, '#2c2c38');
  disc(ctx, mx + 5, my - 80, 2.2, '#2c2c38');
  poly(ctx, [[mx, my - 76], [mx + 17, my - 72], [mx, my - 70]], '#e8734a');
  rrect(ctx, mx - 14, my - 64, 28, 9, 4, v === 0 ? '#d64541' : '#2e9e6b');
  rect(ctx, mx + 6, my - 56, 9, 22, v === 0 ? '#d64541' : '#2e9e6b');
  disc(ctx, mx, my - 40, 2.6, '#2c2c38');
  disc(ctx, mx, my - 28, 2.6, '#2c2c38');
  line(ctx, mx - 18, my - 48, mx - 42, my - 66, '#6b4429', 4);
  line(ctx, mx + 18, my - 48, mx + 40, my - 60, '#6b4429', 4);
  rect(ctx, mx - 13, my - 96, 26, 6, '#2c2c38');
  rect(ctx, mx - 9, my - 112, 18, 17, '#2c2c38');
  // sled — DIFF: present -> gone
  if (v === 0) {
    const gx = W * 0.335, gy = H * 0.855;
    for (let i = 0; i < 4; i++) rect(ctx, gx - 34 + i * 18, gy - 14, 14, 6, '#b84a3a');
    line(ctx, gx - 36, gy, gx + 40, gy, '#6e4f2e', 4);
    ctx.strokeStyle = '#6e4f2e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(gx + 46, gy - 6, 9, Math.PI * 0.5, Math.PI * 1.6);
    ctx.stroke();
    line(ctx, gx - 28, gy - 8, gx - 28, gy, '#6e4f2e', 4);
    line(ctx, gx + 30, gy - 8, gx + 30, gy, '#6e4f2e', 4);
    rrect(ctx, gx - 20, gy - 30, 34, 16, 4, '#2e6ea6');
    rect(ctx, gx - 20, gy - 24, 34, 4, '#f2b134');
  }
  lantern(ctx, W * 0.445, H * 0.80, 0.9, '#ffb84d');
  rect(ctx, W * 0.445 - 3, H * 0.80, 6, H * 0.10, '#4a3a28');
}

export const harborScene = {
  id: 'harbor',
  name: 'Mirror Harbor',
  sub: 'Dusk on the water',
  time: 180,
  paint: paintHarbor,
  diffs: [
    { x: 0.117, y: 0.40, r: 40, label: 'Lighthouse stripes' },
    { x: 0.145, y: 0.115, r: 30, label: 'Lighthouse flag' },
    { x: 0.83, y: 0.16, r: 40, label: 'The gull flock' },
    { x: 0.343, y: 0.565, r: 28, label: 'Cottage window light' },
    { x: 0.665, y: 0.615, r: 44, label: 'Striped sail' },
    { x: 0.47, y: 0.835, r: 32, label: 'The red buoy' },
    { x: 0.26, y: 0.885, r: 34, label: 'Cat on the dock' },
    { x: 0.86, y: 0.745, r: 40, label: 'Fishing boat hull' },
  ],
};

export const villageScene = {
  id: 'village',
  name: 'Alpine Village',
  sub: 'Snowy morning',
  time: 180,
  paint: paintVillage,
  diffs: [
    { x: 0.50, y: 0.385, r: 34, label: 'Clock tower time' },
    { x: 0.525, y: 0.115, r: 30, label: 'Tower flag' },
    { x: 0.205, y: 0.50, r: 42, label: 'Cottage roof colour' },
    { x: 0.80, y: 0.40, r: 40, label: 'Chimney smoke rings' },
    { x: 0.683, y: 0.61, r: 28, label: 'Window light' },
    { x: 0.925, y: 0.60, r: 44, label: 'Tall pine tree' },
    { x: 0.80, y: 0.745, r: 36, label: "Snowman's scarf" },
    { x: 0.335, y: 0.835, r: 42, label: 'The red sled' },
  ],
};
