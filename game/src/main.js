// main.js — Mirror Harbor, a spot-the-difference game.
// Two near-identical pictures side by side; click either one where they
// differ. Four hand-painted scenes, a countdown, streak scoring,
// wrong-click penalties, hints, star ratings and a keyboard crosshair.
// ?shot=cover|village|market|shrine stages deterministic screenshot poses.

import { harborScene, villageScene } from './scenes-harbor-village.js';
import { marketScene, shrineScene } from './scenes-market-shrine.js';
import { sfx, setMuted, isMuted } from './audio.js';

const SCENES = [harborScene, villageScene, marketScene, shrineScene];
const W = 1280, H = 720;
const PANEL_W = 600, PANEL_H = 460, PANEL_Y = 116;
const PANEL_X = [24, 656];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem('mirror-harbor-' + key)) ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('mirror-harbor-' + key, JSON.stringify(value)); } catch { /* private mode */ }
  },
};

const game = {
  screen: 'menu', // menu | play | won | lost
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 0,
  paused: false,
  toast: null, // {text, until, good}
  marks: [], // wrong-click X marks {panel, x, y, until}
  bursts: [], // found particles {panel, x, y, born}
  hintTarget: -1,
  hintUntil: 0,
  shakeUntil: 0,
  crosshair: { panel: 1, x: 0.5, y: 0.5, shown: false },
  lastTickSecond: -1,
  stars: store.get('stars', {}),
  best: store.get('best', {}),
};

let buttons = [];
function button(id, x, y, w, h, label, opts = {}) {
  buttons.push({ id, x, y, w, h, label, ...opts });
  const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  ctx.fillStyle = opts.primary ? (hover ? '#2fbfae' : '#1f9e94') : (hover ? '#3a4a72' : '#2c3a5e');
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = opts.disabled ? '#8a94ad' : '#f6ead8';
  ctx.font = `700 ${opts.fontSize || 17}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

const mouse = { x: -1, y: -1 };
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
canvas.addEventListener('mousemove', (e) => { Object.assign(mouse, toGame(e)); });
canvas.addEventListener('click', (e) => {
  const p = toGame(e);
  handleClick(p.x, p.y);
});

function scene() { return SCENES[game.sceneIndex]; }
function remaining() { return scene().diffs.length - game.found.size; }

function startScene(index) {
  game.sceneIndex = index;
  game.screen = 'play';
  game.found = new Set();
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.mistakes = 0;
  game.hintsLeft = 3;
  game.hintsUsed = 0;
  game.timeLeft = scene().time;
  game.paused = false;
  game.toast = null;
  game.marks = [];
  game.bursts = [];
  game.hintTarget = -1;
  game.lastTickSecond = -1;
  toast(`${scene().name} — find ${scene().diffs.length} differences!`, true, 2600);
}

function toast(text, good, ms = 2200) {
  game.toast = { text, good, until: performance.now() + ms };
}

function handleClick(x, y) {
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h && !b.disabled) {
      pressButton(b.id);
      return;
    }
  }
  if (game.screen !== 'play' || game.paused) return;
  for (let panel = 0; panel < 2; panel++) {
    const px = PANEL_X[panel];
    if (x >= px && x <= px + PANEL_W && y >= PANEL_Y && y <= PANEL_Y + PANEL_H) {
      mark(panel, (x - px) / PANEL_W, (y - PANEL_Y) / PANEL_H);
      return;
    }
  }
}

function pressButton(id) {
  sfx.click();
  if (id.startsWith('scene-')) startScene(Number(id.slice(6)));
  else if (id === 'hint') useHint();
  else if (id === 'pause') game.paused = !game.paused;
  else if (id === 'restart') startScene(game.sceneIndex);
  else if (id === 'menu') game.screen = 'menu';
  else if (id === 'mute') setMuted(!isMuted());
  else if (id === 'next') startScene((game.sceneIndex + 1) % SCENES.length);
  else if (id === 'again') startScene(game.sceneIndex);
}

function mark(panel, fx, fy) {
  const diffs = scene().diffs;
  let bestI = -1, bestD = Infinity;
  diffs.forEach((d, i) => {
    if (game.found.has(i)) return;
    const dist = Math.hypot((fx - d.x) * PANEL_W, (fy - d.y) * PANEL_H);
    if (dist < bestD) { bestD = dist; bestI = i; }
  });
  if (bestI >= 0 && bestD <= Math.max(diffs[bestI].r, 30)) {
    game.found.add(bestI);
    game.streak++;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const gained = 150 + (game.streak - 1) * 25;
    game.score += gained;
    game.bursts.push({ x: diffs[bestI].x, y: diffs[bestI].y, born: performance.now() });
    if (game.hintTarget === bestI) game.hintTarget = -1;
    sfx.found(game.streak);
    if (remaining() === 0) winScene();
    else toast(`Found: ${diffs[bestI].label}  +${gained}   ·   ${remaining()} to go`, true);
  } else {
    game.mistakes++;
    game.streak = 0;
    game.score = Math.max(0, game.score - 50);
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.marks.push({ panel, x: fx, y: fy, until: performance.now() + 900 });
    game.shakeUntil = performance.now() + 260;
    sfx.wrong();
    toast('Not a difference — −5 seconds', false, 1500);
    if (game.timeLeft <= 0) loseScene();
  }
}

function useHint() {
  if (game.screen !== 'play' || game.paused || game.hintsLeft <= 0) return;
  const open = scene().diffs.map((d, i) => i).filter((i) => !game.found.has(i));
  if (!open.length) return;
  game.hintTarget = open[Math.floor(Math.random() * open.length)];
  game.hintUntil = performance.now() + 2600;
  game.hintsLeft--;
  game.hintsUsed++;
  game.score = Math.max(0, game.score - 100);
  sfx.hint();
  toast('Hint: look inside the amber ring (−100)', true, 2000);
}

function starsEarned() {
  if (game.mistakes <= 1 && game.hintsUsed <= 1 && game.timeLeft > scene().time * 0.22) return 3;
  if (game.mistakes <= 4 && game.hintsUsed <= 2) return 2;
  return 1;
}

function winScene() {
  game.screen = 'won';
  game.score += Math.round(game.timeLeft) * 5;
  const stars = starsEarned();
  if (stars > (game.stars[scene().id] || 0)) {
    game.stars[scene().id] = stars;
    store.set('stars', game.stars);
  }
  if (game.score > (game.best[scene().id] || 0)) {
    game.best[scene().id] = game.score;
    store.set('best', game.best);
  }
  sfx.win();
}

function loseScene() {
  game.screen = 'lost';
  sfx.lose();
}

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (game.screen === 'menu') {
    const n = Number(k);
    if (n >= 1 && n <= SCENES.length) startScene(n - 1);
    return;
  }
  if (k === 'h') useHint();
  else if (k === 'p' || k === 'escape') game.paused = !game.paused;
  else if (k === 'r') startScene(game.sceneIndex);
  else if (k === 'm') setMuted(!isMuted());
  else if (k === 'tab') {
    e.preventDefault();
    game.crosshair.panel = 1 - game.crosshair.panel;
    game.crosshair.shown = true;
  } else if (k.startsWith('arrow')) {
    e.preventDefault();
    const c = game.crosshair;
    c.shown = true;
    if (k === 'arrowleft') c.x = Math.max(0.02, c.x - 0.025);
    if (k === 'arrowright') c.x = Math.min(0.98, c.x + 0.025);
    if (k === 'arrowup') c.y = Math.max(0.03, c.y - 0.035);
    if (k === 'arrowdown') c.y = Math.min(0.97, c.y + 0.035);
  } else if ((k === 'enter' || k === ' ') && game.screen === 'play' && !game.paused) {
    e.preventDefault();
    mark(game.crosshair.panel, game.crosshair.x, game.crosshair.y);
  }
});

// ---------- drawing ----------

function panelClip(panel, shakeX) {
  const x = PANEL_X[panel] + shakeX;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 14);
  ctx.clip();
  ctx.translate(x, PANEL_Y);
  return x;
}

function drawPanel(panel, now, shakeX) {
  const x = panelClip(panel, shakeX);
  scene().paint(ctx, PANEL_W, PANEL_H, panel);
  // found markers on both pictures
  scene().diffs.forEach((d, i) => {
    if (!game.found.has(i)) return;
    const cx = d.x * PANEL_W, cy = d.y * PANEL_H;
    const pulse = 1 + Math.sin(now / 320 + i) * 0.05;
    ctx.strokeStyle = 'rgba(20,60,40,0.55)';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(cx, cy, d.r * 0.82 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#2ee66b';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, d.r * 0.82 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#2ee66b';
    ctx.beginPath(); ctx.arc(cx + d.r * 0.58, cy - d.r * 0.58, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0d3a20';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + d.r * 0.58 - 6, cy - d.r * 0.58);
    ctx.lineTo(cx + d.r * 0.58 - 1.5, cy - d.r * 0.58 + 5);
    ctx.lineTo(cx + d.r * 0.58 + 6.5, cy - d.r * 0.58 - 5);
    ctx.stroke();
  });
  // hint ring
  if (game.hintTarget >= 0 && now < game.hintUntil && !game.found.has(game.hintTarget)) {
    const d = scene().diffs[game.hintTarget];
    const rr = d.r + 26 + Math.sin(now / 130) * 7;
    ctx.strokeStyle = '#ffb84d';
    ctx.lineWidth = 5;
    ctx.setLineDash([14, 10]);
    ctx.beginPath(); ctx.arc(d.x * PANEL_W, d.y * PANEL_H, rr, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  // reveal unfound on a loss
  if (game.screen === 'lost') {
    scene().diffs.forEach((d, i) => {
      if (game.found.has(i)) return;
      ctx.strokeStyle = '#ffb84d';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.arc(d.x * PANEL_W, d.y * PANEL_H, d.r * 0.82, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    });
  }
  // wrong-click X marks
  for (const m of game.marks) {
    if (m.panel !== panel || now > m.until) continue;
    const cx = m.x * PANEL_W, cy = m.y * PANEL_H, s = 17;
    ctx.strokeStyle = '#ff4d4d';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - s, cy - s); ctx.lineTo(cx + s, cy + s);
    ctx.moveTo(cx + s, cy - s); ctx.lineTo(cx - s, cy + s);
    ctx.stroke();
  }
  // found bursts
  for (const b of game.bursts) {
    const age = (now - b.born) / 650;
    if (age > 1) continue;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const dist = 14 + age * 46;
      ctx.fillStyle = `rgba(46,230,107,${1 - age})`;
      ctx.beginPath();
      ctx.arc(b.x * PANEL_W + Math.cos(a) * dist, b.y * PANEL_H + Math.sin(a) * dist, 4.5 * (1 - age) + 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // keyboard crosshair
  if (game.crosshair.shown && game.crosshair.panel === panel && game.screen === 'play') {
    const cx = game.crosshair.x * PANEL_W, cy = game.crosshair.y * PANEL_H;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy); ctx.lineTo(cx - 10, cy);
    ctx.moveTo(cx + 10, cy); ctx.lineTo(cx + 30, cy);
    ctx.moveTo(cx, cy - 30); ctx.lineTo(cx, cy - 10);
    ctx.moveTo(cx, cy + 10); ctx.lineTo(cx, cy + 30);
    ctx.stroke();
  }
  ctx.restore();
  // frame + label chip
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 14);
  ctx.stroke();
  const label = panel === 0 ? 'ORIGINAL' : 'ALTERED';
  ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
  const tw = ctx.measureText(label).width + 26;
  ctx.fillStyle = 'rgba(16,22,42,0.82)';
  ctx.beginPath();
  ctx.roundRect(x + 12, PANEL_Y + 12, tw, 30, 15);
  ctx.fill();
  ctx.fillStyle = panel === 0 ? '#a8d4f0' : '#ffd76a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 12 + tw / 2, PANEL_Y + 28);
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawHeader(now) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f6ead8';
  ctx.font = '900 30px Georgia, "Times New Roman", serif';
  ctx.fillText('Mirror Harbor', 24, 34);
  ctx.font = '600 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#a8b8d8';
  ctx.fillText(`${scene().name} · ${scene().sub}`, 24, 66);
  // big remaining counter, centre
  const total = scene().diffs.length;
  const pillW = 430;
  ctx.fillStyle = '#16224a';
  ctx.beginPath();
  ctx.roundRect(W / 2 - pillW / 2, 14, pillW, 62, 31);
  ctx.fill();
  ctx.strokeStyle = '#2ee66b';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f6ead8';
  ctx.font = '900 30px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`FOUND ${game.found.size} / ${total}`, W / 2 - 78, 46);
  ctx.fillStyle = remaining() ? '#ffd76a' : '#2ee66b';
  ctx.font = '900 24px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(remaining() ? `${remaining()} TO GO` : 'ALL FOUND!', W / 2 + 128, 46);
  // timer + score, right
  const low = game.timeLeft <= 20 && game.screen === 'play';
  ctx.textAlign = 'right';
  ctx.fillStyle = low && Math.floor(now / 400) % 2 ? '#ff6b6b' : '#f6ead8';
  ctx.font = '900 34px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(fmtTime(game.timeLeft), W - 24, 34);
  ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#a8b8d8';
  ctx.fillText(`SCORE ${game.score}`, W - 24, 68);
  // timer bar
  const frac = Math.max(0, game.timeLeft / scene().time);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(24, 92, W - 48, 9, 5); ctx.fill();
  ctx.fillStyle = low ? '#ff6b6b' : '#2fbfae';
  if (frac > 0) {
    ctx.beginPath(); ctx.roundRect(24, 92, (W - 48) * frac, 9, 5); ctx.fill();
  }
}

function drawFooter(now) {
  const y = PANEL_Y + PANEL_H + 18;
  // progress pips
  const total = scene().diffs.length;
  const pipR = 17, gap = 46;
  const startX = W / 2 - ((total - 1) * gap) / 2;
  scene().diffs.forEach((d, i) => {
    const cx = startX + i * gap;
    const got = game.found.has(i);
    ctx.fillStyle = got ? '#2ee66b' : '#2c3a5e';
    ctx.beginPath(); ctx.arc(cx, y + 20, pipR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = got ? '#0d3a20' : 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = got ? '#0d3a20' : '#a8b8d8';
    ctx.font = '900 17px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(got ? '✓' : '?', cx, y + 21);
  });
  ctx.font = '600 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#a8b8d8';
  ctx.fillText('Click either picture where they differ · wrong clicks cost 5 seconds', W / 2, y + 62);
  // toast
  if (game.toast && now < game.toast.until) {
    ctx.font = '800 21px "Segoe UI", system-ui, sans-serif';
    const tw = ctx.measureText(game.toast.text).width + 44;
    ctx.fillStyle = game.toast.good ? 'rgba(16,70,42,0.92)' : 'rgba(90,26,26,0.92)';
    ctx.beginPath();
    ctx.roundRect(W / 2 - tw / 2, y + 82, tw, 42, 21);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(game.toast.text, W / 2, y + 104);
  } else {
    ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#7d8db0';
    const bits = [];
    if (game.streak >= 2) bits.push(`Streak ×${game.streak}`);
    bits.push(`Mistakes ${game.mistakes}`);
    bits.push('H hint · P pause · Arrows + Enter mark · Tab switch picture');
    ctx.fillText(bits.join('   ·   '), W / 2, y + 104);
  }
  // control buttons, bottom corners
  button('hint', 24, H - 58, 150, 44, `Hint ×${game.hintsLeft}`, { disabled: game.hintsLeft <= 0 || game.screen !== 'play' });
  button('pause', 186, H - 58, 118, 44, game.paused ? 'Resume' : 'Pause');
  button('restart', W - 304, H - 58, 132, 44, 'Restart');
  button('menu', W - 160, H - 58, 136, 44, 'Scenes');
}

function overlayCard(title, lines, now) {
  ctx.fillStyle = 'rgba(10,14,30,0.62)';
  ctx.fillRect(0, 0, W, H);
  const cw = 560, ch = 330, cx = W / 2 - cw / 2, cy = H / 2 - ch / 2 - 10;
  ctx.fillStyle = '#1b2748';
  ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f6ead8';
  ctx.font = '900 44px Georgia, "Times New Roman", serif';
  ctx.fillText(title, W / 2, cy + 58);
  lines.forEach((ln, i) => {
    ctx.font = ln.big ? '900 30px "Segoe UI", system-ui, sans-serif' : '600 20px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = ln.color || '#c8d4ee';
    ctx.fillText(ln.text, W / 2, cy + 118 + i * 40);
  });
  return { cx, cy, cw, ch };
}

function starRow(cx, cy, earned) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * 74;
    ctx.fillStyle = i < earned ? '#ffd76a' : '#3a4a72';
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const a = -Math.PI / 2 + p * Math.PI / 5;
      const rr = p % 2 ? 14 : 32;
      const px = x + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
}

function drawPlay(now) {
  const shakeX = now < game.shakeUntil ? Math.sin(now / 18) * 5 : 0;
  drawHeader(now);
  drawPanel(0, now, shakeX);
  drawPanel(1, now, shakeX);
  drawFooter(now);
  if (game.paused && game.screen === 'play') {
    overlayCard('Paused', [{ text: 'The pictures are covered. Take a breath.' }], now);
    button('pause', W / 2 - 110, H / 2 + 30, 220, 52, 'Resume', { primary: true });
  }
  if (game.screen === 'won') {
    const card = overlayCard('Scene complete!', [
      { text: `All ${scene().diffs.length} differences found`, big: true, color: '#2ee66b' },
      { text: `Score ${game.score} · time bonus included · mistakes ${game.mistakes}` },
      { text: `Best streak ×${Math.max(game.bestStreak, 1)} · hints used ${game.hintsUsed}` },
    ], now);
    starRow(W / 2, card.cy + 252, starsEarned());
    button('next', W / 2 - 230, card.cy + card.ch - 8, 220, 52, 'Next scene ▸', { primary: true });
    button('again', W / 2 + 10, card.cy + card.ch - 8, 220, 52, 'Play again');
  }
  if (game.screen === 'lost') {
    const card = overlayCard('Out of time', [
      { text: `${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding`, big: true, color: '#ffd76a' },
      { text: 'The amber rings show where they were.' },
      { text: `Score ${game.score} · mistakes ${game.mistakes}` },
    ], now);
    button('again', W / 2 - 230, card.cy + card.ch - 8, 220, 52, 'Try again', { primary: true });
    button('menu', W / 2 + 10, card.cy + card.ch - 8, 220, 52, 'Scenes');
  }
}

function drawMenu(now) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f6ead8';
  ctx.font = '900 62px Georgia, "Times New Roman", serif';
  ctx.fillText('Mirror Harbor', W / 2, 58);
  ctx.font = '700 21px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#a8d4f0';
  ctx.fillText('SPOT THE DIFFERENCE · two pictures, a handful of lies', W / 2, 104);
  const totalStars = SCENES.reduce((n, s) => n + (game.stars[s.id] || 0), 0);
  ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(`★ ${totalStars} / ${SCENES.length * 3} stars earned`, W / 2, 134);
  SCENES.forEach((s, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 24 + col * 632, y = 158 + row * 252, w = 608, h = 232;
    const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
    ctx.fillStyle = hover ? '#24335e' : '#1b2748';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();
    ctx.strokeStyle = hover ? '#2fbfae' : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = hover ? 3 : 2;
    ctx.stroke();
    // thumbnail: the scene itself, scaled
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x + 14, y + 14, 300, 204, 12); ctx.clip();
    ctx.translate(x + 14, y + 14);
    ctx.scale(300 / PANEL_W, 204 / PANEL_H);
    s.paint(ctx, PANEL_W, PANEL_H, 0);
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f6ead8';
    ctx.font = '900 30px Georgia, "Times New Roman", serif';
    ctx.fillText(s.name, x + 336, y + 48);
    ctx.font = '600 18px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#a8b8d8';
    ctx.fillText(s.sub, x + 336, y + 82);
    ctx.fillStyle = '#ffd76a';
    ctx.font = '800 19px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`${s.diffs.length} differences · ${fmtTime(s.time)}`, x + 336, y + 118);
    const earned = game.stars[s.id] || 0;
    ctx.font = '900 26px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#ffd76a';
    ctx.fillText('★★★'.slice(0, earned), x + 336, y + 156);
    ctx.fillStyle = '#3a4a72';
    ctx.fillText('★★★'.slice(earned), x + 336 + earned * 30, y + 156);
    if (game.best[s.id]) {
      ctx.font = '600 16px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#7d8db0';
      ctx.fillText(`Best score ${game.best[s.id]}`, x + 336, y + 190);
    }
    buttons.push({ id: 'scene-' + i, x, y, w, h });
  });
  ctx.textAlign = 'center';
  ctx.font = '600 17px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#7d8db0';
  ctx.fillText('Click a scene (or press 1–4). In game: click either picture · H hint · P pause · arrows + Enter to mark by keyboard.', W / 2, H - 26);
}

// ---------- screenshot poses ----------
function stageShot() {
  if (!SHOT) return;
  const pose = (sceneIndex, foundIdx, timeLeft, score, extra) => {
    startScene(sceneIndex);
    game.found = new Set(foundIdx);
    game.timeLeft = timeLeft;
    game.score = score;
    game.streak = 2;
    game.mistakes = 1;
    game.toast = null;
    if (extra) extra();
  };
  if (SHOT === 'cover') {
    pose(0, [0, 4, 6], 124, 475, () => toast('Found: Cat on the dock  +175   ·   5 to go', true, 60000));
  } else if (SHOT === 'village') {
    pose(1, [0, 6], 141, 325, () => toast("Found: Snowman's scarf  +175   ·   6 to go", true, 60000));
  } else if (SHOT === 'market') {
    pose(2, [1, 4, 5, 6], 158, 650, () => {
      game.hintTarget = 0;
      game.hintUntil = performance.now() + 60000;
      game.hintsLeft = 2;
      toast('Hint: look inside the amber ring (−100)', true, 60000);
    });
  } else if (SHOT === 'shrine') {
    pose(3, [1, 2, 5, 7, 8], 96, 875, () => toast('Found: The forest fox  +200   ·   4 to go', true, 60000));
  } else if (SHOT === 'win') {
    pose(3, [0, 1, 2, 3, 4, 5, 6, 7, 8], 83, 1710, () => {
      game.bestStreak = 5;
      game.mistakes = 1;
      game.hintsUsed = 1;
      game.screen = 'won';
    });
  }
}
stageShot();

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (game.screen === 'play' && !game.paused && !SHOT) {
    game.timeLeft -= dt;
    const sec = Math.ceil(game.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== game.lastTickSecond) {
      game.lastTickSecond = sec;
      sfx.tick();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      loseScene();
    }
  }
  game.marks = game.marks.filter((m) => now < m.until);
  game.bursts = game.bursts.filter((b) => now - b.born < 700);
  buttons = [];
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#101a38');
  bg.addColorStop(1, '#0b1226');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  if (game.screen === 'menu') drawMenu(now);
  else drawPlay(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
