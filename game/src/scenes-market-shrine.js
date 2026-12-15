// scenes-market-shrine.js — Scene 3 "Desert Market" (noon) and
// Scene 4 "Forest Shrine" (night). Same contract as the first two
// scenes: variant 0 is the original, variant 1 carries every change
// listed in diffs.

import {
  sky, disc, ring, blob, poly, rect, rrect, line, cloud, bird, pine,
  roundTree, lantern, cat, speckle, stars, flag, rng,
} from './paint-kit.js';

function awning(ctx, x, y, w, c1, c2) {
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const sx = x + (w / stripes) * i;
    poly(ctx, [[sx, y], [sx + w / stripes, y], [sx + w / stripes - 5, y + 30], [sx - 5, y + 30]],
      i % 2 ? c2 : c1);
    disc(ctx, sx + w / stripes / 2 - 5, y + 30, w / stripes / 2, i % 2 ? c2 : c1);
  }
}

function pot(ctx, x, y, s, color) {
  blob(ctx, x, y, 15 * s, 18 * s, color);
  rect(ctx, x - 7 * s, y - 24 * s, 14 * s, 9 * s, color);
  blob(ctx, x - 5 * s, y - 6 * s, 5 * s, 9 * s, 'rgba(255,255,255,0.35)');
  ring(ctx, x, y + 2 * s, 12 * s, 'rgba(0,0,0,0.18)', 2.5 * s);
}

function paintMarket(ctx, W, H, v) {
  sky(ctx, W, H, [[0, '#7ec8e8'], [0.45, '#c4e8f4'], [0.66, '#fdeecb']]);
  disc(ctx, W * 0.88, H * 0.13, 30, '#ffdf8a');
  blob(ctx, W * 0.88, H * 0.13, 52, 52, 'rgba(255,220,130,0.32)');
  cloud(ctx, W * 0.24, H * 0.12, 0.9, 'rgba(255,255,255,0.95)');
  cloud(ctx, W * 0.60, H * 0.08, 0.7, 'rgba(255,255,255,0.85)');
  bird(ctx, W * 0.45, H * 0.20, 0.75, '#4a5a72');
  // dunes + distant domes
  poly(ctx, [[0, H * 0.58], [W * 0.30, H * 0.44], [W * 0.58, H * 0.58]], '#eec27f');
  poly(ctx, [[W * 0.48, H * 0.58], [W * 0.78, H * 0.42], [W, H * 0.54], [W, H * 0.58]], '#e5b56e');
  for (const [dx, ds] of [[0.16, 1], [0.30, 0.75], [0.70, 0.9]]) {
    rect(ctx, W * dx - 26 * ds, H * 0.52, 52 * ds, H * 0.09, '#f2dfc4');
    ctx.fillStyle = '#3a9e94';
    ctx.beginPath();
    ctx.arc(W * dx, H * 0.52, 27 * ds, Math.PI, 0);
    ctx.fill();
    disc(ctx, W * dx, H * 0.52 - 30 * ds, 4 * ds, '#f2b134');
  }
  rect(ctx, W * 0.845, H * 0.34, 16, H * 0.27, '#f2dfc4'); // minaret
  poly(ctx, [[W * 0.838, H * 0.34], [W * 0.875, H * 0.34], [W * 0.857, H * 0.26]], '#3a9e94');
  rect(ctx, W * 0.838, H * 0.42, 30, 7, '#d9c9a8');
  // sand ground
  const gnd = ctx.createLinearGradient(0, H * 0.60, 0, H);
  gnd.addColorStop(0, '#f4d79a');
  gnd.addColorStop(1, '#e0aa62');
  ctx.fillStyle = gnd;
  ctx.fillRect(0, H * 0.60, W, H * 0.40);
  speckle(ctx, W, H, 41, 170, 'rgba(180,130,70,0.35)', 0.62, 1);
  // palm (left) — DIFF: coconut cluster gone
  ctx.strokeStyle = '#8e6a42';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(W * 0.075, H * 0.78);
  ctx.quadraticCurveTo(W * 0.085, H * 0.55, W * 0.135, H * 0.38);
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.08 + i * 0.14);
    const ex = W * 0.135 + Math.cos(a) * 74;
    const ey = H * 0.38 - Math.sin(a) * 44 + 26;
    ctx.strokeStyle = i % 2 ? '#3a8e5e' : '#2e7a4e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(W * 0.135, H * 0.38);
    ctx.quadraticCurveTo(W * 0.135 + Math.cos(a) * 44, H * 0.38 - Math.sin(a) * 40, ex, ey);
    ctx.stroke();
  }
  if (v === 0) {
    disc(ctx, W * 0.125, H * 0.405, 8, '#6e4f2e');
    disc(ctx, W * 0.148, H * 0.412, 7, '#7a5a38');
    disc(ctx, W * 0.136, H * 0.428, 7, '#6e4f2e');
  }
  // main stall — DIFF: awning red/cream -> teal/cream
  const ax = W * 0.24, ay = H * 0.47, aw = W * 0.34;
  rect(ctx, ax + 6, ay + 26, 8, H * 0.30, '#6e4f2e');
  rect(ctx, ax + aw - 14, ay + 26, 8, H * 0.30, '#6e4f2e');
  awning(ctx, ax, ay, aw, v === 0 ? '#c94a3a' : '#1f9e94', '#f6ead8');
  rect(ctx, ax - 4, H * 0.735, aw + 8, 14, '#8e6a42'); // counter
  rect(ctx, ax + 4, H * 0.75, aw - 8, H * 0.10, '#a87c4c');
  // hanging sign — DIFF: sun emblem -> crescent
  line(ctx, ax + aw / 2, ay + 30, ax + aw / 2, ay + 44, '#4a3220', 3);
  rrect(ctx, ax + aw / 2 - 26, ay + 44, 52, 40, 6, '#5b3a26');
  if (v === 0) {
    disc(ctx, ax + aw / 2, ay + 64, 11, '#f2b134');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(ctx, ax + aw / 2 + Math.cos(a) * 14, ay + 64 + Math.sin(a) * 14,
        ax + aw / 2 + Math.cos(a) * 19, ay + 64 + Math.sin(a) * 19, '#f2b134', 3);
    }
  } else {
    disc(ctx, ax + aw / 2, ay + 64, 13, '#f2e3b8');
    disc(ctx, ax + aw / 2 + 7, ay + 59, 11, '#5b3a26');
  }
  // wares: pots, fruit, carpet — DIFFs inside
  pot(ctx, ax + 34, H * 0.705, 0.95, v === 0 ? '#2e6ea6' : '#c94a3a'); // DIFF: blue pot -> red
  pot(ctx, ax + 74, H * 0.71, 0.75, '#3a9e94');
  pot(ctx, ax + aw - 36, H * 0.705, 0.9, '#e8a13a');
  for (let i = 0; i < 7; i++) disc(ctx, ax + 118 + (i % 4) * 17, H * 0.715 - Math.floor(i / 4) * 14, 9, i % 2 ? '#e8734a' : '#f2b134');
  poly(ctx, [[ax + 104, H * 0.735], [ax + 176, H * 0.735], [ax + 168, H * 0.71], [ax + 112, H * 0.71]], '#8e6a42');
  // carpet on the counter front — DIFF: centre diamond gold -> violet
  rrect(ctx, ax + aw * 0.38, H * 0.755, aw * 0.26, H * 0.115, 4, '#a63a4e');
  poly(ctx, [[ax + aw * 0.51, H * 0.768], [ax + aw * 0.575, H * 0.812], [ax + aw * 0.51, H * 0.857], [ax + aw * 0.445, H * 0.812]],
    v === 0 ? '#f2b134' : '#7a4a9e');
  poly(ctx, [[ax + aw * 0.51, H * 0.79], [ax + aw * 0.54, H * 0.812], [ax + aw * 0.51, H * 0.835], [ax + aw * 0.48, H * 0.812]], '#f6ead8');
  // lantern string — DIFF: middle lantern missing
  ctx.strokeStyle = 'rgba(74,50,32,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W * 0.60, H * 0.40);
  ctx.quadraticCurveTo(W * 0.76, H * 0.50, W * 0.93, H * 0.40);
  ctx.stroke();
  lantern(ctx, W * 0.655, H * 0.465, 0.85, '#e8734a', false);
  if (v === 0) lantern(ctx, W * 0.765, H * 0.495, 0.95, '#f2b134', false);
  lantern(ctx, W * 0.875, H * 0.465, 0.85, '#3a9e94', false);
  // camel (right) — DIFF: saddle blanket pattern colour
  const cx = W * 0.775, cy = H * 0.80;
  blob(ctx, cx, cy - 52, 58, 30, '#d9a05e');
  blob(ctx, cx - 6, cy - 82, 26, 20, '#d9a05e'); // hump
  ctx.strokeStyle = '#d9a05e';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 48, cy - 66);
  ctx.quadraticCurveTo(cx + 72, cy - 96, cx + 76, cy - 118);
  ctx.stroke();
  blob(ctx, cx + 84, cy - 120, 17, 11, '#d9a05e');
  disc(ctx, cx + 80, cy - 124, 2.6, '#2c2c38');
  poly(ctx, [[cx + 68, cy - 128], [cx + 74, cy - 140], [cx + 78, cy - 127]], '#c98f4c');
  for (const [lx2, bend] of [[-40, 4], [-22, -3], [30, -4], [46, 3]]) {
    line(ctx, cx + lx2, cy - 34, cx + lx2 + bend, cy + 26, '#c98f4c', 10);
    line(ctx, cx + lx2 + bend, cy + 26, cx + lx2 + bend + 8, cy + 28, '#b57f3e', 7);
  }
  rrect(ctx, cx - 30, cy - 104, 52, 34, 6, v === 0 ? '#a63a4e' : '#2e6ea6');
  poly(ctx, [[cx - 4, cy - 100], [cx + 10, cy - 87], [cx - 4, cy - 74], [cx - 18, cy - 87]], '#f2b134');
  line(ctx, cx - 56, cy - 62, cx - 66, cy - 24, '#c98f4c', 6);
  disc(ctx, cx - 67, cy - 20, 6, '#8e6a42');
  // water jugs + cat under the stall — DIFFs
  pot(ctx, W * 0.155, H * 0.885, 1.05, '#b57f3e');
  if (v === 0) pot(ctx, W * 0.205, H * 0.90, 0.8, '#a87c4c'); // DIFF: second jug
  if (v === 0) cat(ctx, W * 0.50, H * 0.915, 1.0, '#e8e2d4'); // DIFF: market cat
  blob(ctx, W * 0.41, H * 0.93, 120, 12, 'rgba(160,110,60,0.30)');
  blob(ctx, W * 0.78, H * 0.925, 90, 10, 'rgba(160,110,60,0.30)');
}

function paintShrine(ctx, W, H, v) {
  sky(ctx, W, H, [[0, '#141c3a'], [0.55, '#26355e'], [0.78, '#3a4a72']]);
  stars(ctx, W, H, 97, 110, 0.62);
  // moon — DIFF: crescent -> full
  disc(ctx, W * 0.84, H * 0.16, 27, '#f6ead8');
  if (v === 0) disc(ctx, W * 0.84 + 15, H * 0.16 - 7, 24, '#1a2447');
  blob(ctx, W * 0.84, H * 0.16, 46, 46, 'rgba(246,234,216,0.14)');
  cloud(ctx, W * 0.30, H * 0.14, 0.9, 'rgba(70,90,140,0.55)');
  cloud(ctx, W * 0.62, H * 0.24, 0.7, 'rgba(70,90,140,0.45)');
  // layered forest silhouettes
  for (let i = 0; i < 9; i++) pine(ctx, W * (0.04 + i * 0.115), H * 0.66, 1.5, '#1d2c4a', '#24365a');
  const gnd = ctx.createLinearGradient(0, H * 0.62, 0, H);
  gnd.addColorStop(0, '#24402e');
  gnd.addColorStop(1, '#16281e');
  ctx.fillStyle = gnd;
  ctx.fillRect(0, H * 0.62, W, H * 0.38);
  blob(ctx, W * 0.5, H * 0.70, 260, 34, 'rgba(120,180,140,0.10)');
  // stream (bottom) + jumping fish — DIFF
  poly(ctx, [[0, H], [0, H * 0.90], [W * 0.38, H * 0.86], [W * 0.72, H * 0.90], [W, H * 0.87], [W, H]], '#2a4a72');
  const r = rng(53);
  for (let i = 0; i < 36; i++) {
    const x = r() * W, y = H * (0.885 + r() * 0.10);
    line(ctx, x, y, x + 12 + r() * 22, y, 'rgba(190,220,255,0.35)', 2.2);
  }
  blob(ctx, W * 0.84, H * 0.93, 52, 8, 'rgba(246,234,216,0.20)');
  if (v === 0) {
    const fx = W * 0.30, fy = H * 0.845;
    blob(ctx, fx, fy, 20, 9, '#c8d8e8');
    poly(ctx, [[fx - 18, fy], [fx - 30, fy - 10], [fx - 30, fy + 9]], '#9ab8d4');
    disc(ctx, fx + 12, fy - 2, 2.4, '#141c3a');
    ring(ctx, fx, fy + 16, 16, 'rgba(190,220,255,0.55)', 2.5);
    disc(ctx, fx - 24, fy + 8, 2.6, 'rgba(220,240,255,0.8)');
    disc(ctx, fx + 22, fy + 6, 2.2, 'rgba(220,240,255,0.8)');
  }
  // torii gate (centre) — DIFF: one hanging lantern dark
  const gx = W * 0.50;
  rect(ctx, gx - 86, H * 0.30, 172, 15, '#b84a3a');
  poly(ctx, [[gx - 96, H * 0.30], [gx + 96, H * 0.30], [gx + 86, H * 0.30 - 13], [gx - 86, H * 0.30 - 13]], '#9e3a2e');
  rect(ctx, gx - 66, H * 0.375, 132, 11, '#b84a3a');
  rect(ctx, gx - 62, H * 0.315, 15, H * 0.40, '#a63f31');
  rect(ctx, gx + 47, H * 0.315, 15, H * 0.40, '#a63f31');
  rect(ctx, gx - 7, H * 0.315, 14, H * 0.06, '#a63f31');
  lantern(ctx, gx - 40, H * 0.435, 0.95, '#ffb84d', true);
  lantern(ctx, gx + 40, H * 0.435, 0.95, v === 0 ? '#ffb84d' : '#5e5648', v === 0);
  // shrine house behind the gate
  poly(ctx, [[gx - 52, H * 0.62], [gx + 52, H * 0.62], [gx + 38, H * 0.50], [gx - 38, H * 0.50]], '#4a3a52');
  poly(ctx, [[gx - 62, H * 0.51], [gx + 62, H * 0.51], [gx, H * 0.415]], '#2c2440');
  rrect(ctx, gx - 15, H * 0.545, 30, H * 0.075, 4, '#ffd76a');
  blob(ctx, gx, H * 0.58, 44, 30, 'rgba(255,205,90,0.20)');
  // stone path
  for (let i = 0; i < 5; i++) {
    blob(ctx, gx + (i % 2 ? 9 : -9), H * (0.735 + i * 0.045), 26 - i * 2, 8, '#5e6a72');
  }
  // prayer flags strung to the gate — DIFF: one flag colour swapped
  const flagCols = ['#3a6ea6', '#f6ead8', '#c94a3a', '#2e9e6b', '#f2b134'];
  for (const side of [-1, 1]) {
    const x0 = gx + side * 92, y0 = H * 0.30;
    const x1 = gx + side * W * 0.44, y1 = H * 0.44;
    ctx.strokeStyle = 'rgba(230,225,210,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 26, x1, y1);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const t = 0.12 + i * 0.19;
      const fx2 = x0 + (x1 - x0) * t;
      const fy2 = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 20;
      let col = flagCols[i];
      if (side === 1 && i === 2 && v === 1) col = '#7a4a9e'; // DIFF
      poly(ctx, [[fx2 - 11, fy2], [fx2 + 11, fy2 + 3], [fx2 + 9, fy2 + 24], [fx2 - 9, fy2 + 21]], col);
    }
  }
  // big round trees + owl — DIFF: owl gone
  roundTree(ctx, W * 0.10, H * 0.72, 1.5, '#1e4630', '#2a5c3e');
  roundTree(ctx, W * 0.92, H * 0.74, 1.35, '#1e4630', '#2a5c3e');
  pine(ctx, W * 0.235, H * 0.76, 1.15, '#173d28', '#1f4d34');
  pine(ctx, W * 0.775, H * 0.78, 1.05, '#173d28', '#1f4d34');
  if (v === 0) {
    const ox = W * 0.135, oy = H * 0.50;
    blob(ctx, ox, oy, 15, 19, '#8e6a42');
    blob(ctx, ox, oy + 7, 10, 12, '#d9c9a8');
    disc(ctx, ox - 6, oy - 9, 6.5, '#f6ead8');
    disc(ctx, ox + 6, oy - 9, 6.5, '#f6ead8');
    disc(ctx, ox - 6, oy - 9, 3, '#141c3a');
    disc(ctx, ox + 6, oy - 9, 3, '#141c3a');
    poly(ctx, [[ox - 3, oy - 3], [ox + 3, oy - 3], [ox, oy + 2]], '#f2b134');
    poly(ctx, [[ox - 13, oy - 16], [ox - 7, oy - 24], [ox - 4, oy - 15]], '#8e6a42');
    poly(ctx, [[ox + 13, oy - 16], [ox + 7, oy - 24], [ox + 4, oy - 15]], '#8e6a42');
  }
  // stone statues — DIFF: left statue's hat gone
  for (const [sx2, hat] of [[0.315, v === 0], [0.685, true]]) {
    const x = W * sx2, y = H * 0.80;
    rrect(ctx, x - 17, y - 34, 34, 40, 9, '#7d8a92');
    disc(ctx, x, y - 46, 14, '#8d9aa2');
    disc(ctx, x - 5, y - 48, 2.2, '#2c3438');
    disc(ctx, x + 5, y - 48, 2.2, '#2c3438');
    ctx.strokeStyle = '#2c3438';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - 41, 5, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    rrect(ctx, x - 12, y - 26, 24, 9, 4, '#c94a3a');
    if (hat) {
      blob(ctx, x, y - 60, 19, 6, '#d9b96a');
      blob(ctx, x, y - 65, 11, 7, '#e8cc82');
    }
    blob(ctx, x, y + 10, 24, 6, 'rgba(0,0,0,0.30)');
  }
  // mushrooms — DIFF: cap colour of the big cluster
  for (const [mx2, ms, big] of [[0.16, 1, true], [0.205, 0.65, false], [0.845, 0.9, false], [0.885, 0.6, false]]) {
    const x = W * mx2, y = H * 0.845;
    rect(ctx, x - 5 * ms, y - 16 * ms, 10 * ms, 17 * ms, '#f2e3c8');
    ctx.fillStyle = big && v === 1 ? '#3a6ea6' : '#c94a3a';
    ctx.beginPath();
    ctx.arc(x, y - 15 * ms, 19 * ms, Math.PI, 0);
    ctx.fill();
    disc(ctx, x - 8 * ms, y - 24 * ms, 3.4 * ms, '#f6ead8');
    disc(ctx, x + 6 * ms, y - 29 * ms, 2.8 * ms, '#f6ead8');
    disc(ctx, x + 1 * ms, y - 19 * ms, 2.4 * ms, '#f6ead8');
  }
  // fox — DIFF: present -> gone
  if (v === 0) {
    const fx3 = W * 0.735, fy3 = H * 0.855;
    blob(ctx, fx3, fy3, 24, 14, '#e07a3a');
    disc(ctx, fx3 + 24, fy3 - 12, 12, '#e07a3a');
    poly(ctx, [[fx3 + 16, fy3 - 20], [fx3 + 19, fy3 - 32], [fx3 + 24, fy3 - 21]], '#c95f2a');
    poly(ctx, [[fx3 + 26, fy3 - 21], [fx3 + 31, fy3 - 32], [fx3 + 34, fy3 - 19]], '#c95f2a');
    blob(ctx, fx3 + 33, fy3 - 7, 8, 6, '#f6ead8');
    disc(ctx, fx3 + 27, fy3 - 14, 2.2, '#141c3a');
    ctx.strokeStyle = '#e07a3a';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx3 - 22, fy3 - 4);
    ctx.quadraticCurveTo(fx3 - 44, fy3 - 16, fx3 - 40, fy3 - 34);
    ctx.stroke();
    disc(ctx, fx3 - 40, fy3 - 36, 8, '#f6ead8');
    line(ctx, fx3 - 12, fy3 + 10, fx3 - 12, fy3 + 24, '#c95f2a', 6);
    line(ctx, fx3 + 14, fy3 + 10, fx3 + 14, fy3 + 24, '#c95f2a', 6);
  }
  // fireflies — DIFF: the bright cluster by the left tree
  const fr = rng(71);
  for (let i = 0; i < 26; i++) {
    const x = fr() * W, y = H * (0.42 + fr() * 0.42);
    blob(ctx, x, y, 5, 5, 'rgba(255,240,160,0.16)');
    disc(ctx, x, y, 1.9, 'rgba(255,240,160,0.95)');
  }
  if (v === 0) {
    for (const [dx, dy] of [[0, 0], [18, -14], [-16, -10], [8, 16], [-10, 14], [24, 6]]) {
      blob(ctx, W * 0.27 + dx, H * 0.60 + dy, 8, 8, 'rgba(255,240,160,0.28)');
      disc(ctx, W * 0.27 + dx, H * 0.60 + dy, 3, '#fff0a0');
    }
  }
}

export const marketScene = {
  id: 'market',
  name: 'Desert Market',
  sub: 'Noon at the stalls',
  time: 210,
  paint: paintMarket,
  diffs: [
    { x: 0.136, y: 0.41, r: 34, label: 'Palm coconuts' },
    { x: 0.41, y: 0.50, r: 46, label: 'Stall awning colour' },
    { x: 0.41, y: 0.61, r: 34, label: 'Hanging sign emblem' },
    { x: 0.297, y: 0.70, r: 32, label: 'Blue pottery jar' },
    { x: 0.41, y: 0.812, r: 38, label: 'Carpet diamond' },
    { x: 0.765, y: 0.495, r: 34, label: 'Middle lantern' },
    { x: 0.77, y: 0.615, r: 40, label: 'Camel saddle blanket' },
    { x: 0.205, y: 0.89, r: 32, label: 'Second water jug' },
    { x: 0.51, y: 0.91, r: 34, label: 'Cat under the stall' },
  ],
};

export const shrineScene = {
  id: 'shrine',
  name: 'Forest Shrine',
  sub: 'Night of fireflies',
  time: 210,
  paint: paintShrine,
  diffs: [
    { x: 0.84, y: 0.16, r: 40, label: 'Moon phase' },
    { x: 0.135, y: 0.50, r: 36, label: 'Owl in the tree' },
    { x: 0.567, y: 0.435, r: 34, label: 'Gate lantern light' },
    { x: 0.80, y: 0.43, r: 36, label: 'Prayer flag colour' },
    { x: 0.315, y: 0.665, r: 36, label: "Statue's straw hat" },
    { x: 0.16, y: 0.81, r: 36, label: 'Mushroom cap colour' },
    { x: 0.27, y: 0.60, r: 40, label: 'Firefly cluster' },
    { x: 0.735, y: 0.83, r: 44, label: 'The forest fox' },
    { x: 0.30, y: 0.845, r: 40, label: 'Jumping stream fish' },
  ],
};
