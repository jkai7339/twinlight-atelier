// paint.js — small canvas drawing helpers shared by every scene painter.
// All scenes are drawn with code: gradients, silhouettes and layered shapes,
// so the two panels can differ in exactly the places the game lists.

export function mulberry(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function vgrad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  return g;
}

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function circ(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function strokeLine(ctx, x1, y1, x2, y2, color, width, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.stroke();
}

export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function star4(ctx, x, y, r, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function starField(ctx, seed, count, w, h, color = '#ffffff') {
  const rnd = mulberry(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 0.7 + rnd() * 1.7;
    ctx.globalAlpha = 0.35 + rnd() * 0.65;
    circ(ctx, x, y, r, color);
    if (rnd() > 0.86) star4(ctx, x, y, r * 4.2, color, 0.55);
  }
  ctx.globalAlpha = 1;
}

export function cloud(ctx, x, y, s, color, alpha = 0.9) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ell(ctx, x, y, 46 * s, 15 * s, color);
  ell(ctx, x - 30 * s, y + 5 * s, 32 * s, 12 * s, color);
  ell(ctx, x + 34 * s, y + 6 * s, 36 * s, 13 * s, color);
  ell(ctx, x + 4 * s, y - 11 * s, 30 * s, 14 * s, color);
  ctx.restore();
}

export function lantern(ctx, x, y, r, body, cap = '#3a2438') {
  glow(ctx, x, y, r * 3.1, 'rgba(255,190,90,0.35)');
  ell(ctx, x, y, r * 0.82, r, body);
  ctx.strokeStyle = 'rgba(90,40,30,0.45)';
  ctx.lineWidth = 1.4;
  for (const f of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r * 0.82 + 1.5, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rr(ctx, x - r * 0.42, y - r - 4, r * 0.84, 6, 2); ctx.fillStyle = cap; ctx.fill();
  rr(ctx, x - r * 0.42, y + r - 2, r * 0.84, 6, 2); ctx.fill();
  strokeLine(ctx, x, y + r + 4, x, y + r + 13, '#e8b34b', 2.4);
  circ(ctx, x, y + r + 16, 3, '#e8b34b');
}

export function pineTree(ctx, x, y, s, dark, light, snow = null) {
  ctx.fillStyle = '#4a3226';
  ctx.fillRect(x - 4 * s, y - 16 * s, 8 * s, 18 * s);
  const tiers = [[46, 0], [38, -34], [29, -64], [19, -90]];
  tiers.forEach(([half, dy], i) => {
    poly(ctx, [[x - half * s, y + dy * s], [x + half * s, y + dy * s], [x, y + (dy - 44) * s]], i % 2 ? light : dark);
    if (snow) {
      poly(ctx, [[x - half * 0.55 * s, y + (dy - 20) * s], [x + half * 0.55 * s, y + (dy - 20) * s], [x, y + (dy - 44) * s]], snow);
    }
  });
}

export function leafPlant(ctx, x, y, s, greens, count = 9, seed = 7) {
  const rnd = mulberry(seed);
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI / 2 + (i / (count - 1) - 0.5) * 1.9 + (rnd() - 0.5) * 0.2;
    const len = (44 + rnd() * 42) * s;
    const tipX = x + Math.cos(ang) * len;
    const tipY = y + Math.sin(ang) * len;
    const midX = x + Math.cos(ang) * len * 0.55;
    const midY = y + Math.sin(ang) * len * 0.55;
    const wid = 11 * s;
    const px = Math.cos(ang + Math.PI / 2) * wid;
    const py = Math.sin(ang + Math.PI / 2) * wid;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(midX + px, midY + py, tipX, tipY);
    ctx.quadraticCurveTo(midX - px, midY - py, x, y);
    ctx.fillStyle = greens[i % greens.length];
    ctx.fill();
    strokeLine(ctx, x, y, tipX, tipY, 'rgba(20,60,35,0.35)', 1.4);
  }
}

export function flower(ctx, x, y, r, petal, center, petals = 6) {
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ell(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.4, petal, a);
  }
  circ(ctx, x, y, r * 0.42, center);
  circ(ctx, x - r * 0.12, y - r * 0.12, r * 0.13, 'rgba(255,255,255,0.55)');
}

export function catSilhouette(ctx, x, y, s, color, eye = '#ffd76a') {
  ell(ctx, x, y, 20 * s, 13 * s, color);
  circ(ctx, x + 17 * s, y - 11 * s, 10 * s, color);
  poly(ctx, [[x + 9 * s, y - 18 * s], [x + 12 * s, y - 27 * s], [x + 16 * s, y - 19 * s]], color);
  poly(ctx, [[x + 19 * s, y - 19 * s], [x + 24 * s, y - 27 * s], [x + 26 * s, y - 17 * s]], color);
  ctx.beginPath();
  ctx.moveTo(x - 18 * s, y + 2 * s);
  ctx.quadraticCurveTo(x - 34 * s, y - 4 * s, x - 30 * s, y - 20 * s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  ctx.stroke();
  circ(ctx, x + 20 * s, y - 12 * s, 1.7 * s, eye);
}

export function bird(ctx, x, y, s, color, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);
  ell(ctx, 0, 0, 13, 8, color, -0.25);
  circ(ctx, 11, -6, 6.5, color);
  poly(ctx, [[16, -7], [24, -4], [16, -2]], '#f2a541');
  poly(ctx, [[-11, -2], [-24, -8], [-20, 3], [-10, 4]], color);
  ctx.beginPath();
  ctx.ellipse(-1, -2, 9, 5, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fill();
  circ(ctx, 13, -7, 1.5, '#1c1626');
  ctx.restore();
}

export function windowPane(ctx, x, y, w, h, lit, frame = '#2c2138') {
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 4); ctx.fillStyle = frame; ctx.fill();
  if (lit) glow(ctx, x + w / 2, y + h / 2, w * 1.15, 'rgba(255,196,92,0.4)');
  vgrad(ctx, x, y, w, h, lit ? [[0, '#ffe9a8'], [1, '#f5a94b']] : [[0, '#33415e'], [1, '#1e2942']]);
  strokeLine(ctx, x + w / 2, y, x + w / 2, y + h, frame, 3);
  strokeLine(ctx, x, y + h / 2, x + w, y + h / 2, frame, 3);
  if (lit) {
    ctx.fillStyle = 'rgba(120,60,30,0.35)';
    ctx.fillRect(x, y, w * 0.28, h);
    ctx.fillRect(x + w * 0.72, y, w * 0.28, h);
  }
}

export function crate(ctx, x, y, w, h, wood = '#8a5a36', edge = '#5f3c22') {
  ctx.fillStyle = wood;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
  strokeLine(ctx, x, y, x + w, y + h, edge, 2.4);
  strokeLine(ctx, x + w, y, x, y + h, edge, 2.4);
  ctx.fillStyle = 'rgba(255,220,170,0.16)';
  ctx.fillRect(x, y, w, 5);
}

export function barrel(ctx, x, y, w, h, wood = '#7c4f2e') {
  ctx.beginPath();
  ctx.moveTo(x + 4, y);
  ctx.quadraticCurveTo(x - 5, y + h / 2, x + 4, y + h);
  ctx.lineTo(x + w - 4, y + h);
  ctx.quadraticCurveTo(x + w + 5, y + h / 2, x + w - 4, y);
  ctx.closePath();
  ctx.fillStyle = wood;
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,24,16,0.65)';
  ctx.lineWidth = 3;
  for (const f of [0.18, 0.5, 0.82]) {
    ctx.beginPath();
    ctx.moveTo(x - 1, y + h * f);
    ctx.quadraticCurveTo(x + w / 2, y + h * f + 5, x + w + 1, y + h * f);
    ctx.stroke();
  }
  ell(ctx, x + w / 2, y + 2, w / 2 - 3, 6, '#a9764a');
}

export function text(ctx, str, x, y, size, color, align = 'center', weight = 700, font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function vignette(ctx, w, h, strength = 0.24) {
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(8,4,18,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
