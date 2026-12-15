// main.js — Twinlight Atelier: a spot-the-difference hunt in four scenes.
// Two near-identical pictures sit side by side; click a difference in
// either panel (or steer the ring with the keyboard) before the light runs
// out. Combos, hints, misclick penalties, three difficulties, a campaign
// of four hand-drawn-by-code scenes, and a magnifying lens on Shift.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import { rr, circ, ell, glow, star4, text, vgrad } from './paint.js';
import {
  unlockAudio, setMuted, isMuted, playFind, playMiss, playHint,
  playWin, playLose, playClick, startMusic,
} from './audio.js';

const W = 1280;
const H = 720;
const PANEL_Y = 104;
const PANEL_X = [36, 652];
const MODES = {
  cozy: { name: 'Cozy', diffs: 6, seconds: 0, hints: 5, missPenalty: 0, blurb: 'No clock. Six differences, five hints.' },
  classic: { name: 'Classic', diffs: 8, seconds: 180, hints: 3, missPenalty: 5, blurb: 'Three minutes, eight differences.' },
  expert: { name: 'Expert', diffs: 10, seconds: 150, hints: 2, missPenalty: 8, blurb: 'Ten differences, a shorter fuse.' },
};
const MODE_ORDER = ['cozy', 'classic', 'expert'];

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const save = loadSave();
const game = {
  screen: 'menu', // menu | playing | paused | won | lost
  sceneIndex: 0,
  modeKey: 'classic',
  active: [],
  found: new Set(),
  score: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 180,
  elapsed: 0,
  hint: null, // {x, y, until}
  marks: [], // recent find pulses {x, y, born}
  misses: [], // {panel, x, y, born}
  particles: [],
  popups: [], // {x, y, str, born, color}
  cursor: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  mouse: { x: -100, y: -100, panel: -1 },
  lens: false,
  shake: 0,
  message: '',
  messageUntil: 0,
  startedAt: 0,
  lastTick: performance.now(),
  frozen: false,
};

let panelCanvases = [null, null];
let menuThumbs = [];

function loadSave() {
  try {
    const raw = localStorage.getItem('twinlight-atelier');
    if (raw) return JSON.parse(raw);
  } catch { /* private mode */ }
  return { unlocked: 1, stars: {}, best: {} };
}

function storeSave() {
  try { localStorage.setItem('twinlight-atelier', JSON.stringify(save)); } catch { /* ignore */ }
}

function scene() {
  return SCENES[game.sceneIndex];
}

function mode() {
  return MODES[game.modeKey];
}

function remaining() {
  return game.active.length - game.found.size;
}

function renderPanels() {
  const activeIds = new Set(game.active.map((d) => d.id));
  panelCanvases = [0, 1].map((side) => {
    const c = document.createElement('canvas');
    c.width = PANEL_W;
    c.height = PANEL_H;
    const pctx = c.getContext('2d');
    scene().paint(pctx, (id) => side === 1 && activeIds.has(id));
    return c;
  });
}

function renderThumbs() {
  menuThumbs = SCENES.map((s) => {
    const c = document.createElement('canvas');
    c.width = PANEL_W;
    c.height = PANEL_H;
    s.paint(c.getContext('2d'), () => false);
    return c;
  });
}

function startScene(index, modeKey = game.modeKey) {
  game.sceneIndex = index;
  game.modeKey = modeKey;
  game.active = scene().diffs.slice(0, mode().diffs);
  game.found = new Set();
  game.score = 0;
  game.combo = 0;
  game.bestCombo = 0;
  game.mistakes = 0;
  game.hintsLeft = mode().hints;
  game.hintsUsed = 0;
  game.timeLeft = mode().seconds;
  game.elapsed = 0;
  game.hint = null;
  game.marks = [];
  game.misses = [];
  game.particles = [];
  game.popups = [];
  game.screen = 'playing';
  game.startedAt = performance.now();
  renderPanels();
  announce(`${scene().name}. Find ${game.active.length} differences.`);
  setMessage(`${scene().name} — find ${game.active.length} differences`, 2600);
}

function announce(str) {
  statusEl.textContent = str;
}

function setMessage(str, ms = 2200) {
  game.message = str;
  game.messageUntil = performance.now() + ms;
}

function panelAt(mx, my) {
  if (my < PANEL_Y || my > PANEL_Y + PANEL_H) return -1;
  for (let i = 0; i < 2; i++) {
    if (mx >= PANEL_X[i] && mx <= PANEL_X[i] + PANEL_W) return i;
  }
  return -1;
}

function toLocal(panel, mx, my) {
  return { x: mx - PANEL_X[panel], y: my - PANEL_Y };
}

function tryMark(panel, lx, ly) {
  if (game.screen !== 'playing') return;
  unlockAudio();
  startMusic();
  const hit = game.active.find(
    (d) => !game.found.has(d.id) && Math.hypot(d.x - lx, d.y - ly) <= d.r,
  );
  if (hit) {
    game.found.add(hit.id);
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const gained = 100 + (game.combo - 1) * 25;
    game.score += gained;
    game.marks.push({ x: hit.x, y: hit.y, born: performance.now() });
    game.popups.push({
      x: PANEL_X[panel] + hit.x, y: PANEL_Y + hit.y - 34,
      str: `+${gained}${game.combo > 1 ? `  x${game.combo} combo` : ''}`,
      born: performance.now(), color: '#ffd76a',
    });
    burst(PANEL_X[panel] + hit.x, PANEL_Y + hit.y);
    burst(PANEL_X[1 - panel] + hit.x, PANEL_Y + hit.y);
    playFind(game.combo);
    if (game.hint && Math.hypot(game.hint.x - hit.x, game.hint.y - hit.y) < 120) game.hint = null;
    announce(`Found: ${hit.label}. ${remaining()} remaining.`);
    setMessage(`Found — ${hit.label} · ${remaining()} to go`, 2000);
    if (remaining() === 0) winScene();
  } else {
    const already = game.active.some(
      (d) => game.found.has(d.id) && Math.hypot(d.x - lx, d.y - ly) <= d.r,
    );
    if (already) {
      setMessage('That one is already marked', 1200);
      return;
    }
    game.mistakes += 1;
    game.combo = 0;
    game.misses.push({ panel, x: lx, y: ly, born: performance.now() });
    game.shake = performance.now();
    if (mode().missPenalty > 0) {
      game.timeLeft = Math.max(0, game.timeLeft - mode().missPenalty);
      game.popups.push({
        x: PANEL_X[panel] + lx, y: PANEL_Y + ly - 30,
        str: `-${mode().missPenalty}s`, born: performance.now(), color: '#ff8a9e',
      });
    }
    playMiss();
    announce(`Not a difference. ${remaining()} remaining.`);
    if (game.timeLeft <= 0 && mode().seconds > 0) loseScene();
  }
}

function burst(x, y) {
  const cols = ['#ffd76a', '#ff9eb5', '#7ae0c3', '#ffffff', '#b388ff'];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 40 + Math.random() * 130;
    game.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      born: performance.now(), life: 650 + Math.random() * 450,
      color: cols[i % cols.length], r: 2 + Math.random() * 3,
    });
  }
}

function useHint() {
  if (game.screen !== 'playing') return;
  unlockAudio();
  if (game.hintsLeft <= 0) {
    setMessage('No hints left — trust your eyes', 1600);
    return;
  }
  const left = game.active.filter((d) => !game.found.has(d.id));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - 75);
  game.combo = 0;
  // The ring is offset from the truth: it narrows the search, never solves it.
  const ang = Math.random() * Math.PI * 2;
  game.hint = {
    x: pick.x + Math.cos(ang) * 34,
    y: pick.y + Math.sin(ang) * 34,
    until: performance.now() + 4200,
  };
  playHint();
  setMessage('A hint glimmers somewhere in both pictures (-75)', 2000);
  announce('Hint shown. One difference is inside the glimmering ring.');
}

function starsForWin() {
  let stars = 1;
  if (game.mistakes <= 2 && game.hintsUsed <= 1) stars = 2;
  if (game.mistakes === 0 && game.hintsUsed === 0) stars = 3;
  return stars;
}

function winScene() {
  game.screen = 'won';
  const timeBonus = mode().seconds > 0 ? Math.round(game.timeLeft) * 5 : Math.max(0, 600 - Math.round(game.elapsed) * 2);
  game.score += timeBonus;
  game.timeBonus = timeBonus;
  const stars = starsForWin();
  const key = `${scene().id}:${game.modeKey}`;
  save.stars[key] = Math.max(save.stars[key] || 0, stars);
  save.best[key] = Math.max(save.best[key] || 0, game.score);
  save.unlocked = Math.max(save.unlocked, Math.min(SCENES.length, game.sceneIndex + 2));
  storeSave();
  playWin();
  announce(`Scene complete. Score ${game.score}.`);
}

function loseScene() {
  game.screen = 'lost';
  playLose();
  announce(`Time is up. ${remaining()} differences remained.`);
}

// ------------------------------------------------------------------ input
function canvasPoint(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}

const buttons = [];
function button(id, x, y, w, h, label, opts = {}) {
  buttons.push({ id, x, y, w, h, label, ...opts });
}

canvas.addEventListener('pointermove', (ev) => {
  const p = canvasPoint(ev);
  game.mouse.x = p.x;
  game.mouse.y = p.y;
  game.mouse.panel = panelAt(p.x, p.y);
  if (game.mouse.panel >= 0) {
    const local = toLocal(game.mouse.panel, p.x, p.y);
    game.cursor = { panel: game.mouse.panel, x: local.x, y: local.y, visible: true };
  }
});

canvas.addEventListener('pointerdown', (ev) => {
  const p = canvasPoint(ev);
  unlockAudio();
  const hitBtn = [...buttons].reverse().find(
    (b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h,
  );
  if (hitBtn) {
    playClick();
    handleButton(hitBtn.id);
    return;
  }
  const panel = panelAt(p.x, p.y);
  if (panel >= 0 && game.screen === 'playing') {
    const local = toLocal(panel, p.x, p.y);
    game.cursor = { panel, x: local.x, y: local.y, visible: true };
    tryMark(panel, local.x, local.y);
  }
});

function handleButton(id) {
  if (id.startsWith('scene:')) {
    const idx = Number(id.slice(6));
    if (idx < save.unlocked || shotMode) startScene(idx);
    else setMessage('Finish the scene before this one to unlock it', 1800);
  } else if (id.startsWith('mode:')) {
    game.modeKey = id.slice(5);
    if (game.screen !== 'menu') startScene(game.sceneIndex);
  } else if (id === 'hint') useHint();
  else if (id === 'pause') {
    if (game.screen === 'playing') game.screen = 'paused';
    else if (game.screen === 'paused') game.screen = 'playing';
  } else if (id === 'restart') startScene(game.sceneIndex);
  else if (id === 'menu') { game.screen = 'menu'; renderThumbs(); }
  else if (id === 'next') startScene(Math.min(SCENES.length - 1, game.sceneIndex + 1));
  else if (id === 'mute') setMuted(!isMuted());
  else if (id === 'resume') game.screen = 'playing';
}

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) ev.preventDefault();
  unlockAudio();
  const step = ev.shiftKey ? 6 : 18;
  if (key === 'arrowleft' || key === 'a') game.cursor.x = Math.max(8, game.cursor.x - step);
  else if (key === 'arrowright' || key === 'd') game.cursor.x = Math.min(PANEL_W - 8, game.cursor.x + step);
  else if (key === 'arrowup' || key === 'w') game.cursor.y = Math.max(8, game.cursor.y - step);
  else if (key === 'arrowdown' || key === 's') game.cursor.y = Math.min(PANEL_H - 8, game.cursor.y + step);
  else if (key === 'tab') { ev.preventDefault(); game.cursor.panel = 1 - game.cursor.panel; }
  else if (key === 'enter' || key === ' ') {
    if (game.screen === 'playing') tryMark(game.cursor.panel, game.cursor.x, game.cursor.y);
    else if (game.screen === 'menu') startScene(0);
    else if (game.screen === 'won') handleButton('next');
    else if (game.screen === 'lost') startScene(game.sceneIndex);
  } else if (key === 'h') useHint();
  else if (key === 'p' || key === 'escape') handleButton('pause');
  else if (key === 'r') { if (game.screen !== 'menu') startScene(game.sceneIndex); }
  else if (key === 'm') setMuted(!isMuted());
  else if (key === 'z') game.lens = !game.lens;
  else if (key >= '1' && key <= '4') handleButton(`scene:${Number(key) - 1}`);
  if (key.startsWith('arrow') || 'wasd'.includes(key)) game.cursor.visible = true;
});

window.addEventListener('keyup', (ev) => {
  if (ev.key === 'Shift') game.lensHeld = false;
});
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Shift') game.lensHeld = true;
});

// ---------------------------------------------------------------- drawing
function drawBackdrop(now) {
  vgrad(ctx, 0, 0, W, H, [[0, '#1d1533'], [0.6, '#241a42'], [1, '#171126']]);
  const rndStars = 90;
  for (let i = 0; i < rndStars; i++) {
    const x = (i * 173) % W;
    const y = (i * 97) % H;
    ctx.globalAlpha = 0.16 + 0.14 * Math.sin(now / 900 + i);
    circ(ctx, x, y, 1.4, '#cdbcf2');
  }
  ctx.globalAlpha = 1;
  glow(ctx, 180, 60, 260, 'rgba(124,90,160,0.35)');
  glow(ctx, 1120, 660, 280, 'rgba(78,205,196,0.16)');
}

function pill(x, y, w, h, fill, stroke) {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.6; ctx.stroke(); }
}

function drawHud(now) {
  // title block
  text(ctx, 'TWINLIGHT ATELIER', 38, 30, 25, '#f3e6ff', 'left', 800);
  text(ctx, `${scene().name} · ${mode().name}`, 38, 60, 17, '#c9b8e8', 'left', 600, 'Verdana, sans-serif');
  // remaining counter: the heart of the HUD
  const left = remaining();
  pill(452, 14, 376, 62, 'rgba(20,14,40,0.82)', '#ffd76a');
  text(ctx, `${left}`, 512, 46, 44, '#ffd76a', 'center', 800, 'Verdana, sans-serif');
  text(ctx, left === 1 ? 'DIFFERENCE LEFT' : 'DIFFERENCES LEFT', 640, 36, 19, '#ffffff', 'center', 800, 'Verdana, sans-serif');
  // found pips inside the counter pill, then the found tally clear of them
  game.active.forEach((d, i) => {
    const x = 560 + i * 19;
    circ(ctx, x, 60, 6, game.found.has(d.id) ? '#7ae0c3' : 'rgba(255,255,255,0.22)');
  });
  text(ctx, `found ${game.found.size}/${game.active.length}`, 772, 60, 15, '#c9b8e8', 'center', 700, 'Verdana, sans-serif');
  // timer + score
  const secs = mode().seconds > 0 ? Math.max(0, Math.ceil(game.timeLeft)) : Math.floor(game.elapsed);
  const mm = String(Math.floor(secs / 60));
  const ss = String(secs % 60).padStart(2, '0');
  const urgent = mode().seconds > 0 && game.timeLeft <= 30 && game.screen === 'playing';
  pill(856, 14, 178, 62, 'rgba(20,14,40,0.82)', urgent ? '#ff6b7a' : 'rgba(201,184,232,0.5)');
  text(ctx, `${mm}:${ss}`, 945, 40, 34, urgent ? '#ff8a9e' : '#ffffff', 'center', 800, 'Verdana, sans-serif');
  text(ctx, mode().seconds > 0 ? 'TIME LEFT' : 'TIME TAKEN', 945, 64, 12, '#c9b8e8', 'center', 700, 'Verdana, sans-serif');
  if (mode().seconds > 0) {
    const frac = Math.max(0, game.timeLeft / mode().seconds);
    rr(ctx, 856, 82, 178, 8, 4); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
    rr(ctx, 856, 82, 178 * frac, 8, 4);
    ctx.fillStyle = urgent ? '#ff6b7a' : '#7ae0c3';
    ctx.fill();
  }
  pill(1050, 14, 192, 62, 'rgba(20,14,40,0.82)', 'rgba(201,184,232,0.5)');
  text(ctx, `${game.score}`, 1146, 40, 32, '#ffffff', 'center', 800, 'Verdana, sans-serif');
  text(ctx, game.combo > 1 ? `SCORE · COMBO x${game.combo}` : 'SCORE', 1146, 64, 12, game.combo > 1 ? '#ffd76a' : '#c9b8e8', 'center', 700, 'Verdana, sans-serif');
  if (now < game.messageUntil && game.message) {
    ctx.globalAlpha = Math.min(1, (game.messageUntil - now) / 400);
    text(ctx, game.message, W / 2, 94, 16, '#ffe9a8', 'center', 700, 'Verdana, sans-serif');
    ctx.globalAlpha = 1;
  }
}

function drawPanels(now) {
  const shakeAge = now - game.shake;
  const shakeX = shakeAge < 260 ? Math.sin(shakeAge / 22) * 5 * (1 - shakeAge / 260) : 0;
  for (let side = 0; side < 2; side++) {
    const x = PANEL_X[side] + shakeX;
    // frame
    rr(ctx, x - 7, PANEL_Y - 7, PANEL_W + 14, PANEL_H + 14, 16);
    ctx.fillStyle = '#2e2148';
    ctx.fill();
    ctx.strokeStyle = side === 0 ? 'rgba(255,215,106,0.75)' : 'rgba(122,224,195,0.75)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.save();
    rr(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 10);
    ctx.clip();
    if (panelCanvases[side]) ctx.drawImage(panelCanvases[side], x, PANEL_Y);
    // hint ring on both panels
    if (game.hint && now < game.hint.until) {
      const pulse = 78 + Math.sin(now / 180) * 10;
      ctx.beginPath();
      ctx.arc(x + game.hint.x, PANEL_Y + game.hint.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,215,106,0.9)';
      ctx.lineWidth = 3.4;
      ctx.setLineDash([12, 9]);
      ctx.lineDashOffset = -now / 28;
      ctx.stroke();
      ctx.setLineDash([]);
      glow(ctx, x + game.hint.x, PANEL_Y + game.hint.y, pulse, 'rgba(255,215,106,0.18)');
    }
    // found markers on both panels
    for (const d of game.active) {
      if (!game.found.has(d.id)) continue;
      const mx = x + d.x;
      const my = PANEL_Y + d.y;
      const mark = game.marks.find((m) => m.x === d.x && m.y === d.y);
      const age = mark ? now - mark.born : 9999;
      const pop = age < 420 ? 1 + Math.sin((age / 420) * Math.PI) * 0.45 : 1;
      const r = 30 * pop;
      glow(ctx, mx, my, r * 1.7, 'rgba(122,224,195,0.35)');
      ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.stroke();
      ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#1fbf8f'; ctx.lineWidth = 3.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(mx, my, r - 7, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,215,106,0.85)'; ctx.lineWidth = 2; ctx.stroke();
      circ(ctx, mx + r * 0.72, my - r * 0.72, 11, '#1fbf8f');
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mx + r * 0.72 - 5, my - r * 0.72);
      ctx.lineTo(mx + r * 0.72 - 1.5, my - r * 0.72 + 4);
      ctx.lineTo(mx + r * 0.72 + 5.5, my - r * 0.72 - 4.5);
      ctx.stroke();
    }
    // misclick X marks
    for (const miss of game.misses) {
      if (miss.panel !== side) continue;
      const age = now - miss.born;
      if (age > 900) continue;
      ctx.globalAlpha = 1 - age / 900;
      const mx = x + miss.x;
      const my = PANEL_Y + miss.y;
      ctx.strokeStyle = '#ff5266';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mx - 15, my - 15); ctx.lineTo(mx + 15, my + 15);
      ctx.moveTo(mx + 15, my - 15); ctx.lineTo(mx - 15, my + 15);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    // panel caption
    pill(x + 14, PANEL_Y + PANEL_H - 36, 118, 26, 'rgba(16,10,34,0.78)');
    text(ctx, side === 0 ? '◐  ORIGINAL' : '◑  TWIN', x + 73, PANEL_Y + PANEL_H - 22, 13, '#ffffff', 'center', 800, 'Verdana, sans-serif');
  }
  // twin cursor rings: hovering one panel ghosts the other
  if (game.screen === 'playing' && game.cursor.visible) {
    for (let side = 0; side < 2; side++) {
      const cx = PANEL_X[side] + game.cursor.x;
      const cy = PANEL_Y + game.cursor.y;
      const main = side === game.cursor.panel;
      ctx.beginPath(); ctx.arc(cx, cy, main ? 26 : 20, 0, Math.PI * 2);
      ctx.strokeStyle = main ? 'rgba(255,255,255,0.95)' : 'rgba(255,215,106,0.75)';
      ctx.lineWidth = main ? 2.6 : 2;
      if (!main) ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
      circ(ctx, cx, cy, 2.6, main ? '#ffffff' : '#ffd76a');
    }
    if (game.lens || game.lensHeld) drawLens();
  }
}

function drawLens() {
  const side = game.cursor.panel;
  const cx = PANEL_X[side] + game.cursor.x;
  const cy = PANEL_Y + game.cursor.y;
  const R = 96;
  const zoom = 1.9;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  const src = panelCanvases[side];
  if (src) {
    ctx.drawImage(
      src,
      game.cursor.x - R / zoom, game.cursor.y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
      cx - R, cy - R, R * 2, R * 2,
    );
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'LENS', cx, cy + R + 18, 12, '#ffd76a', 'center', 800, 'Verdana, sans-serif');
}

function drawFooter(now) {
  buttons.length = 0;
  const y = 662;
  const mk = (id, x, w, label, accent) => {
    pill(x, y, w, 42, accent ? 'rgba(255,215,106,0.92)' : 'rgba(32,24,58,0.92)', accent ? '#fff3c4' : 'rgba(201,184,232,0.55)');
    text(ctx, label, x + w / 2, y + 22, 16, accent ? '#3a2c10' : '#f3e6ff', 'center', 800, 'Verdana, sans-serif');
    button(id, x, y, w, 42, label);
  };
  mk('hint', 36, 196, `✦ Hint  (${game.hintsLeft} left)`, true);
  mk('pause', 246, 128, game.screen === 'paused' ? '▶ Resume' : '❚❚ Pause');
  mk('restart', 388, 138, '↺ Restart');
  mk('menu', 540, 150, '☰ Scenes');
  mk('mute', 704, 128, isMuted() ? '♪ Muted' : '♪ Sound');
  text(
    ctx,
    'Click either picture · Arrows + Enter · Shift = lens · H = hint',
    1244, y + 22, 14.5, '#a793cc', 'right', 600, 'Verdana, sans-serif',
  );
  void now;
}

function drawParticles(now) {
  game.particles = game.particles.filter((p) => now - p.born < p.life);
  for (const p of game.particles) {
    const age = (now - p.born) / 1000;
    const x = p.x + p.vx * age;
    const y = p.y + p.vy * age + 190 * age * age;
    ctx.globalAlpha = Math.max(0, 1 - (now - p.born) / p.life);
    star4(ctx, x, y, p.r * 2.2, p.color);
  }
  ctx.globalAlpha = 1;
  game.popups = game.popups.filter((p) => now - p.born < 1500);
  for (const p of game.popups) {
    const age = now - p.born;
    ctx.globalAlpha = Math.max(0, 1 - age / 1500);
    text(ctx, p.str, p.x, p.y - age / 22, 21, p.color, 'center', 800, 'Verdana, sans-serif');
  }
  ctx.globalAlpha = 1;
}

function drawMenu(now) {
  buttons.length = 0;
  text(ctx, 'TWINLIGHT ATELIER', W / 2, 66, 52, '#f3e6ff', 'center', 800);
  text(ctx, 'Spot the difference — two pictures, a handful of lies', W / 2, 106, 20, '#c9b8e8', 'center', 600, 'Verdana, sans-serif');
  star4(ctx, 318, 62, 15, '#ffd76a');
  star4(ctx, 962, 62, 15, '#7ae0c3');
  // mode picker
  MODE_ORDER.forEach((key, i) => {
    const x = 340 + i * 208;
    const selected = game.modeKey === key;
    pill(x, 132, 192, 46, selected ? 'rgba(255,215,106,0.95)' : 'rgba(32,24,58,0.92)', selected ? '#fff3c4' : 'rgba(201,184,232,0.5)');
    text(ctx, `${MODES[key].name} · ${MODES[key].diffs}`, x + 96, 156, 18, selected ? '#3a2c10' : '#f3e6ff', 'center', 800, 'Verdana, sans-serif');
    button(`mode:${key}`, x, 132, 192, 46, MODES[key].name);
  });
  text(ctx, mode().blurb, W / 2, 198, 15, '#a793cc', 'center', 600, 'Verdana, sans-serif');
  // scene cards
  SCENES.forEach((s, i) => {
    const x = 52 + i * 306;
    const y = 224;
    const w = 282;
    const h = 330;
    const locked = i >= save.unlocked && !shotMode;
    rr(ctx, x, y, w, h, 18);
    ctx.fillStyle = 'rgba(28,20,52,0.94)';
    ctx.fill();
    ctx.strokeStyle = locked ? 'rgba(255,255,255,0.16)' : 'rgba(255,215,106,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    rr(ctx, x + 12, y + 12, w - 24, 226, 12);
    ctx.clip();
    if (menuThumbs[i]) ctx.drawImage(menuThumbs[i], x + 12, y + 12, w - 24, 226);
    if (locked) {
      ctx.fillStyle = 'rgba(14,10,30,0.72)';
      ctx.fillRect(x + 12, y + 12, w - 24, 226);
      text(ctx, '🔒', x + w / 2, y + 118, 44, '#ffffff');
      text(ctx, 'Finish the scene before', x + w / 2, y + 158, 15, '#c9b8e8', 'center', 600, 'Verdana, sans-serif');
    }
    ctx.restore();
    text(ctx, s.name, x + w / 2, y + 262, 21, '#ffffff', 'center', 800);
    text(ctx, s.tagline, x + w / 2, y + 288, 13.5, '#a793cc', 'center', 600, 'Verdana, sans-serif');
    const stars = save.stars[`${s.id}:${game.modeKey}`] || 0;
    for (let k = 0; k < 3; k++) {
      star4(ctx, x + w / 2 - 30 + k * 30, y + 314, 11, k < stars ? '#ffd76a' : 'rgba(255,255,255,0.22)');
    }
    button(`scene:${i}`, x, y, w, h, s.name);
  });
  text(
    ctx,
    'Click a difference in either picture · Arrows + Enter to mark · Tab swaps panel · Hold Shift for the lens · H for a hint · M to mute',
    W / 2, 592, 15.5, '#c9b8e8', 'center', 600, 'Verdana, sans-serif',
  );
  pill(540, 620, 200, 48, 'rgba(255,215,106,0.95)', '#fff3c4');
  text(ctx, '▶  Start hunting', W / 2, 645, 19, '#3a2c10', 'center', 800, 'Verdana, sans-serif');
  button('scene:0', 540, 620, 200, 48, 'Start');
  void now;
}

function drawOverlay(now) {
  ctx.fillStyle = 'rgba(12,8,28,0.66)';
  ctx.fillRect(0, 0, W, H);
  const w = 560;
  const h = 380;
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  rr(ctx, x, y, w, h, 24);
  ctx.fillStyle = 'rgba(30,22,56,0.97)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.7)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  buttons.length = 0;
  if (game.screen === 'paused') {
    text(ctx, 'Paused', W / 2, y + 84, 44, '#ffffff', 'center', 800);
    text(ctx, `${remaining()} differences still hiding in ${scene().name}`, W / 2, y + 132, 17, '#c9b8e8', 'center', 600, 'Verdana, sans-serif');
    pill(x + 150, y + 190, 260, 54, 'rgba(255,215,106,0.95)');
    text(ctx, '▶ Resume', W / 2, y + 218, 20, '#3a2c10', 'center', 800, 'Verdana, sans-serif');
    button('resume', x + 150, y + 190, 260, 54, 'Resume');
    pill(x + 150, y + 262, 260, 54, 'rgba(32,24,58,0.95)', 'rgba(201,184,232,0.5)');
    text(ctx, '☰ Scene menu', W / 2, y + 290, 19, '#f3e6ff', 'center', 800, 'Verdana, sans-serif');
    button('menu', x + 150, y + 262, 260, 54, 'Menu');
    return;
  }
  const won = game.screen === 'won';
  text(ctx, won ? 'Every lie found!' : 'The light ran out', W / 2, y + 66, 42, won ? '#ffd76a' : '#ff8a9e', 'center', 800);
  text(
    ctx,
    won ? `${scene().name} · ${mode().name}` : `${remaining()} of ${game.active.length} differences stayed hidden`,
    W / 2, y + 108, 17, '#c9b8e8', 'center', 600, 'Verdana, sans-serif',
  );
  if (won) {
    const stars = starsForWin();
    for (let k = 0; k < 3; k++) {
      const pop = 1 + Math.max(0, Math.sin(now / 300 + k)) * 0.12;
      star4(ctx, W / 2 - 56 + k * 56, y + 156, 24 * pop, k < stars ? '#ffd76a' : 'rgba(255,255,255,0.2)');
    }
  }
  const rows = [
    ['Score', `${game.score}`],
    ['Time bonus', won ? `+${game.timeBonus || 0}` : '—'],
    ['Best combo', `x${Math.max(1, game.bestCombo)}`],
    ['Misclicks', `${game.mistakes}`],
    ['Hints used', `${game.hintsUsed}`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 198 + i * 27;
    text(ctx, label, x + 150, ry, 16, '#a793cc', 'left', 600, 'Verdana, sans-serif');
    text(ctx, value, x + w - 150, ry, 16, '#ffffff', 'right', 800, 'Verdana, sans-serif');
  });
  const hasNext = won && game.sceneIndex < SCENES.length - 1;
  pill(x + 56, y + h - 66, 208, 50, 'rgba(255,215,106,0.95)');
  text(ctx, hasNext ? 'Next scene ▶' : 'Play again', x + 160, y + h - 40, 18, '#3a2c10', 'center', 800, 'Verdana, sans-serif');
  button(hasNext ? 'next' : 'restart', x + 56, y + h - 66, 208, 50, 'Next');
  pill(x + w - 264, y + h - 66, 208, 50, 'rgba(32,24,58,0.95)', 'rgba(201,184,232,0.5)');
  text(ctx, '☰ Scene menu', x + w - 160, y + h - 40, 18, '#f3e6ff', 'center', 800, 'Verdana, sans-serif');
  button('menu', x + w - 264, y + h - 66, 208, 50, 'Menu');
}

function frame(now) {
  const dt = Math.min(0.1, (now - game.lastTick) / 1000);
  game.lastTick = now;
  if (game.screen === 'playing' && !game.frozen) {
    game.elapsed += dt;
    if (mode().seconds > 0) {
      game.timeLeft -= dt;
      if (game.timeLeft <= 0) {
        game.timeLeft = 0;
        loseScene();
      }
    }
  }
  drawBackdrop(now);
  if (game.screen === 'menu') {
    drawMenu(now);
  } else {
    drawHud(now);
    drawPanels(now);
    drawParticles(now);
    drawFooter(now);
    if (game.screen === 'paused' || game.screen === 'won' || game.screen === 'lost') drawOverlay(now);
  }
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------- shot mode
// ?shot=harbor|conservatory|market|alpine|menu|win stages a real moment of
// play for screenshots: some differences already marked, several still
// hiding, the remaining counter on show. Nothing is faked — it is the game.
function stageShot() {
  if (shotMode === 'menu') {
    game.screen = 'menu';
    renderThumbs();
    return;
  }
  const index = Math.max(0, SCENES.findIndex((s) => s.id === shotMode));
  startScene(index === -1 ? 0 : index, 'classic');
  const foundCount = Number(params.get('found') || 4);
  game.active.slice(0, foundCount).forEach((d, i) => {
    game.found.add(d.id);
    game.marks.push({ x: d.x, y: d.y, born: performance.now() - 2000 - i * 10 });
  });
  game.combo = 3;
  game.bestCombo = 3;
  game.score = 100 + 125 + 150 + 175;
  game.hintsLeft = 2;
  game.hintsUsed = 1;
  game.timeLeft = 97;
  game.elapsed = 83;
  game.cursor = { panel: 0, x: 330, y: 300, visible: true };
  game.message = '';
  game.messageUntil = 0;
  game.frozen = true;
  if (shotMode === 'win') {
    game.active.forEach((d) => game.found.add(d.id));
    game.timeBonus = 485;
    game.score += 485;
    game.screen = 'won';
  }
}

renderThumbs();
if (shotMode) stageShot();
requestAnimationFrame(frame);
