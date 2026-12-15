// paint-kit.js — shared vector-painting helpers for Mirror Harbor.
// Every scene is drawn from code: gradients, shapes and seeded speckle,
// so the left and right pictures are pixel-identical except for the
// deliberate differences each scene paints when variant === 1.

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function sky(ctx, W, H, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

export function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ring(ctx, x, y, r, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function blob(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function rrect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function cloud(ctx, x, y, s, color) {
  blob(ctx, x, y, 34 * s, 13 * s, color);
  blob(ctx, x - 24 * s, y + 4 * s, 22 * s, 10 * s, color);
  blob(ctx, x + 26 * s, y + 4 * s, 24 * s, 11 * s, color);
  blob(ctx, x + 2 * s, y - 9 * s, 22 * s, 12 * s, color);
}

export function bird(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 7 * s, y, 7 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

export function pine(ctx, x, y, s, dark, light) {
  rect(ctx, x - 3 * s, y - 14 * s, 6 * s, 16 * s, '#5b3a26');
  for (let i = 0; i < 3; i++) {
    const w = (30 - i * 7) * s;
    const top = y - (78 - i * 20) * s;
    poly(ctx, [[x - w / 2, top + 34 * s], [x + w / 2, top + 34 * s], [x, top]], i % 2 ? light : dark);
  }
}

export function roundTree(ctx, x, y, s, leaf, leafLight) {
  rect(ctx, x - 4 * s, y - 34 * s, 8 * s, 36 * s, '#6b4429');
  disc(ctx, x, y - 58 * s, 30 * s, leaf);
  disc(ctx, x - 24 * s, y - 42 * s, 20 * s, leaf);
  disc(ctx, x + 24 * s, y - 42 * s, 21 * s, leaf);
  disc(ctx, x - 10 * s, y - 68 * s, 16 * s, leafLight);
  disc(ctx, x + 14 * s, y - 54 * s, 13 * s, leafLight);
}

export function house(ctx, x, y, w, h, wall, roof) {
  rect(ctx, x, y - h, w, h, wall);
  poly(ctx, [[x - 8, y - h], [x + w + 8, y - h], [x + w / 2, y - h - h * 0.52]], roof);
  rect(ctx, x + w / 2 - 9, y - 34, 18, 34, '#5b3a26');
  disc(ctx, x + w / 2 + 5, y - 17, 2.4, '#ffd76a');
}

export function windowPane(ctx, x, y, w, h, lit) {
  rect(ctx, x - 2, y - 2, w + 4, h + 4, '#4a3220');
  rect(ctx, x, y, w, h, lit ? '#ffd76a' : '#33475e');
  line(ctx, x + w / 2, y, x + w / 2, y + h, '#4a3220', 2);
  line(ctx, x, y + h / 2, x + w, y + h / 2, '#4a3220', 2);
  if (lit) blob(ctx, x + w / 2, y + h / 2, w * 0.9, h * 0.8, 'rgba(255,205,90,0.20)');
}

export function lantern(ctx, x, y, s, color, lit = true) {
  line(ctx, x, y - 16 * s, x, y - 8 * s, '#3a2a1c', 2 * s);
  blob(ctx, x, y, 10 * s, 12 * s, color);
  blob(ctx, x - 3 * s, y - 3 * s, 4 * s, 6 * s, 'rgba(255,255,255,0.45)');
  rect(ctx, x - 5 * s, y - 13 * s, 10 * s, 4 * s, '#3a2a1c');
  rect(ctx, x - 5 * s, y + 9 * s, 10 * s, 4 * s, '#3a2a1c');
  if (lit) blob(ctx, x, y, 22 * s, 24 * s, 'rgba(255,190,80,0.16)');
}

export function cat(ctx, x, y, s, fur) {
  blob(ctx, x, y, 15 * s, 10 * s, fur); // body
  disc(ctx, x + 14 * s, y - 8 * s, 8 * s, fur); // head
  poly(ctx, [[x + 8 * s, y - 13 * s], [x + 11 * s, y - 20 * s], [x + 14 * s, y - 13 * s]], fur);
  poly(ctx, [[x + 15 * s, y - 14 * s], [x + 19 * s, y - 20 * s], [x + 21 * s, y - 12 * s]], fur);
  ctx.strokeStyle = fur;
  ctx.lineWidth = 4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 17 * s, y - 6 * s, 9 * s, Math.PI * 0.4, Math.PI * 1.5);
  ctx.stroke();
  disc(ctx, x + 17 * s, y - 9 * s, 1.6 * s, '#20242c');
}

export function speckle(ctx, W, H, seed, count, color, y0 = 0, y1 = 1) {
  const r = rng(seed);
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = r() * W;
    const y = (y0 + r() * (y1 - y0)) * H;
    ctx.fillRect(x, y, 2, 2);
  }
}

export function stars(ctx, W, H, seed, count, yMax = 0.5) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = r() * W;
    const y = r() * H * yMax;
    const s = 0.8 + r() * 1.8;
    ctx.fillStyle = `rgba(255,248,220,${0.45 + r() * 0.55})`;
    ctx.beginPath();
    ctx.arc(x, y, s, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function flag(ctx, x, y, s, color) {
  line(ctx, x, y, x, y + 34 * s, '#3a2a1c', 3 * s);
  poly(ctx, [[x, y], [x + 30 * s, y + 7 * s], [x, y + 15 * s]], color);
}
