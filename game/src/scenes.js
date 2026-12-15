// scenes.js — the four Twinlight scenes and their difference lists.
// Each painter draws one panel (592 x 540). It receives `alt(id)`, which is
// true only on the right-hand panel and only while that difference is in
// play for the chosen difficulty, so inactive differences match perfectly.
// Differences are ordered easiest first: Cozy plays 6, Classic 8, Expert 10.

import {
  mulberry, vgrad, rr, circ, ell, poly, strokeLine, glow, star4, starField,
  cloud, lantern, pineTree, leafPlant, flower, catSilhouette, bird,
  windowPane, crate, barrel, text, vignette,
} from './paint.js';

export const PANEL_W = 592;
export const PANEL_H = 540;

// ---------------------------------------------------------------- harbor
function paintHarbor(ctx, alt) {
  vgrad(ctx, 0, 0, PANEL_W, 330, [[0, '#241b4d'], [0.45, '#5b2a63'], [0.78, '#c94f5e'], [1, '#f59a56']]);
  starField(ctx, 41, 90, PANEL_W, 210);
  // moon (h1: crescent on the left, full on the right)
  glow(ctx, 478, 76, 92, 'rgba(255,226,160,0.5)');
  circ(ctx, 478, 76, 34, '#ffeec2');
  circ(ctx, 466, 66, 6, 'rgba(214,178,110,0.5)');
  circ(ctx, 490, 88, 4.5, 'rgba(214,178,110,0.45)');
  if (!alt('h1')) circ(ctx, 496, 64, 30, '#3a2560');
  cloud(ctx, 150, 66, 1.05, '#4a2c66', 0.85);
  cloud(ctx, 330, 118, 0.8, '#6b3468', 0.8);
  cloud(ctx, 520, 150, 0.65, '#7c3a66', 0.75);
  // extra star cluster (h9)
  if (alt('h9')) {
    star4(ctx, 352, 62, 11, '#fff3c4');
    star4(ctx, 378, 84, 7, '#ffe9a8');
    star4(ctx, 330, 90, 6, '#ffffff');
    circ(ctx, 366, 44, 2.6, '#ffffff');
  } else {
    circ(ctx, 352, 62, 2.2, 'rgba(255,255,255,0.8)');
    circ(ctx, 378, 84, 1.8, 'rgba(255,255,255,0.7)');
  }
  // gulls (h7: one gull only on the left)
  const gull = (x, y, s) => {
    ctx.beginPath();
    ctx.moveTo(x - 16 * s, y);
    ctx.quadraticCurveTo(x - 6 * s, y - 9 * s, x, y);
    ctx.quadraticCurveTo(x + 6 * s, y - 9 * s, x + 16 * s, y);
    ctx.strokeStyle = 'rgba(255,238,220,0.9)';
    ctx.lineWidth = 2.6 * s;
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  gull(210, 96, 1);
  gull(258, 128, 0.75);
  if (!alt('h7')) gull(168, 140, 0.9);
  // distant headlands
  poly(ctx, [[0, 300], [90, 238], [190, 282], [270, 306], [270, 340], [0, 340]], '#3d2658');
  poly(ctx, [[330, 312], [450, 252], [540, 292], [592, 276], [592, 340], [330, 340]], '#472a5e');
  ell(ctx, 296, 322, 130, 26, 'rgba(255,170,90,0.35)');
  // sea
  vgrad(ctx, 0, 322, PANEL_W, 218, [[0, '#7c3a63'], [0.25, '#4a2c66'], [1, '#1d1c44']]);
  const rnd = mulberry(97);
  for (let i = 0; i < 130; i++) {
    const y = 332 + rnd() * 190;
    const x = rnd() * PANEL_W;
    const len = 8 + rnd() * 30 * (0.4 + (y - 322) / 218);
    ctx.globalAlpha = 0.12 + rnd() * 0.4;
    strokeLine(ctx, x, y, x + len, y, rnd() > 0.55 ? '#ffb37a' : '#9fd8e8', 2);
  }
  ctx.globalAlpha = 1;
  // moon glitter path
  for (let i = 0; i < 26; i++) {
    const y = 336 + i * 7.4;
    const wob = Math.sin(i * 1.7) * 14;
    ctx.globalAlpha = 0.5 - i * 0.014;
    strokeLine(ctx, 452 + wob, y, 500 + wob, y, '#ffe2a0', 3);
  }
  ctx.globalAlpha = 1;
  // lighthouse on its rock (h2: beam lit on the left, dark on the right)
  poly(ctx, [[18, 372], [58, 330], [128, 330], [158, 372], [150, 396], [30, 396]], '#2c1e44');
  poly(ctx, [[66, 332], [78, 196], [108, 196], [120, 332]], '#f3e6d4');
  poly(ctx, [[72, 292], [114, 292], [117, 322], [69, 322]], '#c94f5e');
  poly(ctx, [[76, 238], [110, 238], [112, 264], [74, 264]], '#c94f5e');
  rr(ctx, 70, 182, 46, 16, 3); ctx.fillStyle = '#2c2138'; ctx.fill();
  if (!alt('h2')) {
    glow(ctx, 93, 168, 66, 'rgba(255,214,120,0.75)');
    ctx.save();
    ctx.globalAlpha = 0.32;
    poly(ctx, [[100, 160], [330, 118], [336, 176], [100, 178]], '#ffe2a0');
    ctx.restore();
    rr(ctx, 80, 152, 26, 30, 4); ctx.fillStyle = '#ffd76a'; ctx.fill();
  } else {
    rr(ctx, 80, 152, 26, 30, 4); ctx.fillStyle = '#33415e'; ctx.fill();
  }
  poly(ctx, [[74, 152], [112, 152], [93, 128]], '#2c2138');
  windowPane(ctx, 86, 300, 14, 20, true);
  // harbor houses, right shore (h5: one window goes dark)
  const house = (x, y, w, h, wall, roof) => {
    ctx.fillStyle = wall; ctx.fillRect(x, y, w, h);
    poly(ctx, [[x - 6, y], [x + w + 6, y], [x + w / 2, y - 30]], roof);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x + w - 10, y, 10, h);
  };
  house(438, 292, 62, 62, '#6b3a5e', '#33204a');
  house(502, 278, 70, 76, '#7c4458', '#3d2658');
  windowPane(ctx, 452, 308, 16, 22, true);
  windowPane(ctx, 474, 308, 16, 22, !alt('h5'));
  windowPane(ctx, 518, 296, 16, 22, true);
  windowPane(ctx, 542, 296, 16, 22, true);
  windowPane(ctx, 530, 326, 16, 22, false);
  // main sailboat (h3: sail stripe; h6: pennant)
  ell(ctx, 318, 452, 96, 13, 'rgba(10,8,30,0.45)');
  poly(ctx, [[238, 420], [398, 420], [368, 452], [266, 452]], '#5e3350');
  ctx.fillStyle = '#f0b35e'; ctx.fillRect(238, 414, 160, 8);
  strokeLine(ctx, 318, 414, 318, 252, '#3a2438', 5);
  poly(ctx, [[326, 262], [326, 408], [392, 408]], '#f7ecd8');
  poly(ctx, [[326, 330], [326, 362], [366, 362]], alt('h3') ? '#2a9d8f' : '#d94f5e');
  poly(ctx, [[310, 276], [310, 408], [252, 408]], '#e8d9c2');
  poly(ctx, [[310, 340], [310, 366], [276, 366]], '#7c5aa0');
  if (!alt('h6')) poly(ctx, [[318, 252], [348, 260], [318, 270]], '#ffd76a');
  else poly(ctx, [[318, 252], [348, 260], [318, 270]], '#4ecdc4');
  lantern(ctx, 392, 398, 10, '#ffb35c');
  circ(ctx, 292, 436, 7, '#ffd76a'); circ(ctx, 318, 436, 7, '#ffd76a'); circ(ctx, 344, 436, 7, '#ffd76a');
  // small boat, left
  poly(ctx, [[150, 448], [232, 448], [216, 468], [164, 468]], '#472a5e');
  strokeLine(ctx, 192, 448, 192, 372, '#2c2138', 4);
  poly(ctx, [[198, 380], [198, 442], [228, 442]], '#d9c8e8');
  poly(ctx, [[186, 392], [186, 442], [160, 442]], '#b8a6d9');
  // buoy (h8: stripes change colour)
  ell(ctx, 512, 468, 30, 7, 'rgba(10,8,30,0.4)');
  poly(ctx, [[492, 468], [500, 432], [524, 432], [532, 468]], alt('h8') ? '#2a9d8f' : '#d94f5e');
  ctx.fillStyle = '#f7ecd8'; ctx.fillRect(496, 446, 32, 8);
  circ(ctx, 512, 426, 6, '#ffd76a');
  glow(ctx, 512, 426, 26, 'rgba(255,200,100,0.5)');
  // lantern string across the dock (h4: one lantern changes colour)
  ctx.beginPath();
  ctx.moveTo(8, 168);
  ctx.quadraticCurveTo(296, 238, 584, 158);
  ctx.strokeStyle = 'rgba(20,14,36,0.8)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const lampCols = ['#ffb35c', '#ff7a8a', '#ffd76a', '#7ae0c3', '#ffb35c', '#ff7a8a', '#ffd76a', '#7ae0c3', '#ffb35c'];
  for (let i = 0; i < 9; i++) {
    const t = 0.06 + i * 0.11;
    const x = (1 - t) * (1 - t) * 8 + 2 * (1 - t) * t * 296 + t * t * 584;
    const y = (1 - t) * (1 - t) * 168 + 2 * (1 - t) * t * 238 + t * t * 158;
    strokeLine(ctx, x, y, x, y + 12, 'rgba(20,14,36,0.8)', 2);
    const col = i === 3 && alt('h4') ? '#b388ff' : lampCols[i];
    lantern(ctx, x, y + 26, 13, col);
  }
  // foreground dock
  vgrad(ctx, 0, 486, PANEL_W, 54, [[0, '#4a2c44'], [1, '#241631']]);
  for (let x = 6; x < PANEL_W; x += 46) strokeLine(ctx, x, 488, x - 8, 540, 'rgba(0,0,0,0.35)', 3);
  strokeLine(ctx, 0, 486, PANEL_W, 486, '#f0b35e', 3);
  crate(ctx, 36, 448, 44, 40);
  crate(ctx, 48, 414, 36, 36, '#9a6a40');
  barrel(ctx, 96, 442, 38, 48);
  barrel(ctx, 528, 446, 36, 46, '#6e452a');
  // dock cat (h10: only on the left)
  if (!alt('h10')) catSilhouette(ctx, 168, 498, 1.05, '#1d1430');
  else ell(ctx, 168, 506, 26, 6, 'rgba(0,0,0,0.3)');
  vignette(ctx, PANEL_W, PANEL_H, 0.2);
}

// ----------------------------------------------------------- conservatory
function paintConservatory(ctx, alt) {
  vgrad(ctx, 0, 0, PANEL_W, PANEL_H, [[0, '#bfe8d8'], [0.55, '#e8f3d8'], [1, '#cfe3b8']]);
  // glass dome
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, PANEL_W, 400); ctx.clip();
  const sunG = ctx.createRadialGradient(470, 60, 10, 470, 60, 340);
  sunG.addColorStop(0, 'rgba(255,244,190,0.95)');
  sunG.addColorStop(1, 'rgba(255,244,190,0)');
  ctx.fillStyle = sunG; ctx.fillRect(0, 0, PANEL_W, 400);
  circ(ctx, 470, 60, 34, '#fff3b0');
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.ellipse(296, 410, 90 + i * 62, 400, 0, Math.PI, Math.PI * 2);
    ctx.strokeStyle = 'rgba(70,120,110,0.5)';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  for (const y of [70, 140, 215, 295]) {
    ctx.beginPath();
    ctx.ellipse(296, 410, 520, 400 - y * 0.55, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = 'rgba(70,120,110,0.4)';
    ctx.lineWidth = 3.4;
    ctx.stroke();
  }
  ctx.restore();
  // distant garden through glass
  ell(ctx, 90, 372, 150, 62, '#9ccb8e');
  ell(ctx, 510, 366, 160, 70, '#8fc487');
  ell(ctx, 300, 388, 190, 56, '#a8d49a');
  pineTree(ctx, 66, 380, 0.85, '#4a7d5a', '#5c9468');
  pineTree(ctx, 540, 384, 0.95, '#42714f', '#548a60');
  // wall clock (c9: hands move)
  circ(ctx, 104, 138, 40, '#fdf6e3');
  ctx.beginPath(); ctx.arc(104, 138, 40, 0, Math.PI * 2);
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    strokeLine(ctx, 104 + Math.cos(a) * 31, 138 + Math.sin(a) * 31, 104 + Math.cos(a) * 36, 138 + Math.sin(a) * 36, '#6b4a2f', 2.6);
  }
  const hourA = alt('c9') ? -0.5 : -2.2;
  strokeLine(ctx, 104, 138, 104 + Math.cos(hourA) * 20, 138 + Math.sin(hourA) * 20, '#3a2c22', 5);
  strokeLine(ctx, 104, 138, 104 + Math.cos(-1.1) * 29, 138 + Math.sin(-1.1) * 29, '#3a2c22', 3.4);
  circ(ctx, 104, 138, 4, '#c94f5e');
  // hanging lamps (c3: middle lamp off on the right)
  const hangLamp = (x, len, on) => {
    strokeLine(ctx, x, 0, x, len, 'rgba(70,90,80,0.7)', 2.6);
    poly(ctx, [[x - 24, len + 26], [x + 24, len + 26], [x + 10, len], [x - 10, len]], '#2f6f5e');
    if (on) { glow(ctx, x, len + 34, 52, 'rgba(255,220,130,0.65)'); circ(ctx, x, len + 32, 9, '#ffe9a8'); }
    else circ(ctx, x, len + 32, 9, '#9db8ac');
  };
  hangLamp(196, 52, true);
  hangLamp(300, 34, !alt('c3'));
  hangLamp(404, 52, true);
  // vines from the dome
  const vine = (x, len, seed) => {
    const rnd = mulberry(seed);
    ctx.beginPath(); ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + 16, len * 0.5, x - 6, len);
    ctx.strokeStyle = '#4a7d4f'; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 1; i < 7; i++) {
      const y = (len / 7) * i;
      ell(ctx, x + (i % 2 ? 13 : -13), y, 12, 6, i % 2 ? '#5c9468' : '#6fae72', i % 2 ? 0.6 : -0.6);
    }
    if (rnd() > 0.4) flower(ctx, x, len + 8, 9, '#ff9eb5', '#ffd76a', 5);
  };
  vine(52, 190, 3); vine(150, 120, 5); vine(452, 140, 8); vine(548, 205, 11);
  // floor tiles + path
  vgrad(ctx, 0, 402, PANEL_W, 138, [[0, '#e6d7b8'], [1, '#c9b088']]);
  for (let i = 0; i < 9; i++) strokeLine(ctx, i * 74 - 40, 540, 200 + i * 26, 402, 'rgba(140,110,70,0.4)', 2.4);
  for (const y of [428, 462, 502]) strokeLine(ctx, 0, y, PANEL_W, y, 'rgba(140,110,70,0.4)', 2.4);
  poly(ctx, [[252, 540], [340, 540], [318, 402], [276, 402]], '#d9c49c');
  // central fountain
  ell(ctx, 296, 452, 86, 20, '#8fb8a8');
  ell(ctx, 296, 446, 80, 17, '#bfe3ea');
  ell(ctx, 296, 446, 52, 11, '#dff4f8');
  ctx.fillStyle = '#7aa896'; ctx.fillRect(288, 398, 16, 46);
  ell(ctx, 296, 398, 34, 10, '#8fb8a8');
  ell(ctx, 296, 394, 28, 8, '#bfe3ea');
  ctx.strokeStyle = 'rgba(140,200,225,0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const dx of [-30, -14, 0, 14, 30]) {
    ctx.beginPath();
    ctx.moveTo(296, 388);
    ctx.quadraticCurveTo(296 + dx, 356, 296 + dx * 1.9, 442);
    ctx.stroke();
  }
  circ(ctx, 296, 380, 7, '#a8d8e8');
  // big potted plants; monstera loses a leaf (c8)
  const pot = (x, y, w, h, body) => {
    poly(ctx, [[x - w / 2, y], [x + w / 2, y], [x + w / 2 - 9, y + h], [x - w / 2 + 9, y + h]], body);
    rr(ctx, x - w / 2 - 4, y - 10, w + 8, 14, 4); ctx.fillStyle = body; ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(x + w / 2 - 16, y + 4, 12, h - 8);
  };
  leafPlant(ctx, 128, 428, 1.25, ['#2f7d4f', '#3f9d63', '#57b877'], 11, 21);
  pot(128, 428, 86, 66, '#c96f4a');
  flower(ctx, 96, 352, 17, alt('c2') ? '#ffd166' : '#ff7a9e', '#fff3b0');
  flower(ctx, 158, 376, 13, '#ff9eb5', '#ffd76a');
  flower(ctx, 128, 330, 12, '#c39bd3', '#fff3b0');
  leafPlant(ctx, 368, 414, 1.05, ['#2f7d4f', '#46a86b', '#6fc98a'], alt('c8') ? 7 : 10, 33);
  pot(368, 414, 72, 58, '#4a7d8c');
  // striped pot (c6: stripe colour)
  leafPlant(ctx, 238, 470, 0.8, ['#3f9d63', '#57b877', '#2f7d4f'], 8, 47);
  pot(238, 470, 62, 50, '#e8e0cc');
  ctx.fillStyle = alt('c6') ? '#7c5aa0' : '#d94f5e';
  ctx.fillRect(212, 488, 52, 10);
  ctx.fillRect(216, 506, 44, 8);
  // shelf of small pots, right
  ctx.fillStyle = '#8a5a36'; ctx.fillRect(452, 392, 128, 9);
  ctx.fillRect(452, 452, 128, 9);
  const smallPot = (x, y, col, bloom) => {
    leafPlant(ctx, x, y, 0.42, ['#3f9d63', '#57b877'], 6, x);
    pot(x, y, 34, 28, col);
    if (bloom) flower(ctx, x, y - 34, 9, bloom, '#fff3b0', 5);
  };
  smallPot(478, 392, '#c96f4a', '#ff7a9e');
  smallPot(522, 392, '#4a7d8c', null);
  smallPot(562, 392, '#e0a458', '#c39bd3');
  smallPot(486, 452, '#7c5aa0', '#ffd166');
  smallPot(540, 452, '#c96f4a', null);
  // parrot on a stand (c7: plumage changes)
  strokeLine(ctx, 512, 300, 512, 392, '#6b4a2f', 6);
  strokeLine(ctx, 486, 302, 538, 302, '#6b4a2f', 6);
  ell(ctx, 512, 272, 17, 27, alt('c7') ? '#4a90d9' : '#3fbf72', 0.15);
  circ(ctx, 520, 240, 14, alt('c7') ? '#7ab8ec' : '#7ae0a3');
  poly(ctx, [[532, 238], [546, 246], [531, 252]], '#f2a541');
  circ(ctx, 524, 237, 3, '#1c2b22');
  poly(ctx, [[500, 292], [488, 348], [504, 350], [512, 300]], alt('c7') ? '#2a5f9e' : '#1f8a52');
  ell(ctx, 508, 270, 10, 19, 'rgba(0,0,0,0.16)', 0.2);
  // butterfly (c1: wing colour)
  const bf = (x, y, wing) => {
    ell(ctx, x - 15, y - 9, 17, 11, wing, -0.6);
    ell(ctx, x + 15, y - 9, 17, 11, wing, 0.6);
    ell(ctx, x - 12, y + 9, 13, 9, wing, 0.5);
    ell(ctx, x + 12, y + 9, 13, 9, wing, -0.5);
    ell(ctx, x, y, 4, 15, '#3a2c4a');
    strokeLine(ctx, x, y - 14, x - 9, y - 26, '#3a2c4a', 2);
    strokeLine(ctx, x, y - 14, x + 9, y - 26, '#3a2c4a', 2);
    circ(ctx, x - 15, y - 10, 4, 'rgba(255,255,255,0.75)');
    circ(ctx, x + 15, y - 10, 4, 'rgba(255,255,255,0.75)');
  };
  bf(428, 152, alt('c1') ? '#b388ff' : '#ff8a5c');
  bf(210, 210, '#6fc3df');
  // mushrooms (c5: one fewer on the right)
  const mushroom = (x, y, s) => {
    ctx.fillStyle = '#f3e6d4'; ctx.fillRect(x - 5 * s, y - 16 * s, 10 * s, 16 * s);
    ctx.beginPath(); ctx.ellipse(x, y - 16 * s, 17 * s, 11 * s, 0, Math.PI, Math.PI * 2);
    ctx.fillStyle = '#d94f5e'; ctx.fill();
    circ(ctx, x - 7 * s, y - 21 * s, 3 * s, '#fff');
    circ(ctx, x + 6 * s, y - 24 * s, 2.4 * s, '#fff');
  };
  mushroom(66, 512, 1.15);
  mushroom(102, 520, 0.8);
  if (!alt('c5')) mushroom(86, 492, 0.65);
  // watering can (c4: colour)
  const canCol = alt('c4') ? '#d94f5e' : '#2a9d8f';
  rr(ctx, 452, 486, 56, 40, 9); ctx.fillStyle = canCol; ctx.fill();
  poly(ctx, [[508, 494], [542, 468], [550, 478], [514, 508]], canCol);
  circ(ctx, 548, 470, 9, canCol);
  ctx.beginPath(); ctx.arc(474, 486, 20, Math.PI, Math.PI * 2);
  ctx.strokeStyle = canCol; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(460, 492, 10, 28);
  // snail on the path (c10: only on the left)
  if (!alt('c10')) {
    ell(ctx, 332, 512, 22, 8, '#a8c686');
    circ(ctx, 318, 498, 15, '#e08a4c');
    ctx.beginPath(); ctx.arc(318, 498, 9, 0, Math.PI * 2);
    ctx.strokeStyle = '#b85f2e'; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(318, 498, 4, 0, Math.PI * 2); ctx.stroke();
    strokeLine(ctx, 350, 508, 358, 494, '#a8c686', 3.4);
    strokeLine(ctx, 344, 508, 348, 493, '#a8c686', 3.4);
    circ(ctx, 358, 493, 3.4, '#3a2c22'); circ(ctx, 348, 492, 3.4, '#3a2c22');
  }
  // bunting strung under the dome
  ctx.beginPath();
  ctx.moveTo(18, 196);
  ctx.quadraticCurveTo(296, 262, 574, 188);
  ctx.strokeStyle = 'rgba(90,70,60,0.65)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const flagCols = ['#ff8a9e', '#ffd166', '#7ae0c3', '#6fc3df', '#c39bd3'];
  for (let i = 0; i < 13; i++) {
    const t = 0.05 + i * 0.075;
    const x = (1 - t) * (1 - t) * 18 + 2 * (1 - t) * t * 296 + t * t * 574;
    const y = (1 - t) * (1 - t) * 196 + 2 * (1 - t) * t * 262 + t * t * 188;
    poly(ctx, [[x - 13, y], [x + 13, y], [x, y + 26]], flagCols[i % flagCols.length]);
  }
  // foreground flower beds along the path
  const bedCols = ['#ff7a9e', '#ffd166', '#c39bd3', '#ff9e6b', '#ffffff'];
  for (let i = 0; i < 16; i++) {
    const bx = 26 + i * 36 + (i % 3) * 7;
    if (bx > 236 && bx < 356) continue;
    leafPlant(ctx, bx, 536, 0.34, ['#3f9d63', '#57b877'], 5, 100 + i);
    flower(ctx, bx, 512 - (i % 4) * 5, 8.5, bedCols[i % bedCols.length], '#fff3b0', 5);
  }
  // scattered petals
  const prnd = mulberry(61);
  for (let i = 0; i < 36; i++) {
    ell(ctx, prnd() * PANEL_W, 430 + prnd() * 100, 5, 3, ['#ffb7c9', '#ffe3a3', '#d9c2ec'][i % 3], prnd() * 3);
  }
  vignette(ctx, PANEL_W, PANEL_H, 0.13);
}

// ------------------------------------------------------------ night market
function paintMarket(ctx, alt) {
  vgrad(ctx, 0, 0, PANEL_W, 360, [[0, '#191233'], [0.6, '#33204f'], [1, '#5e2f52']]);
  starField(ctx, 83, 70, PANEL_W, 190);
  glow(ctx, 84, 62, 70, 'rgba(255,226,160,0.45)');
  circ(ctx, 84, 62, 27, '#ffeec2');
  circ(ctx, 96, 54, 23, '#241845');
  // rooftops
  poly(ctx, [[0, 210], [0, 120], [70, 84], [150, 120], [150, 210]], '#2a1c44');
  poly(ctx, [[150, 200], [150, 104], [240, 70], [330, 104], [330, 200]], '#33204f');
  poly(ctx, [[330, 206], [330, 116], [430, 78], [520, 116], [520, 206]], '#2a1c44');
  poly(ctx, [[520, 196], [520, 128], [592, 100], [592, 196]], '#3d2658');
  windowPane(ctx, 196, 128, 22, 30, true);
  windowPane(ctx, 262, 128, 22, 30, false);
  windowPane(ctx, 380, 134, 22, 30, true);
  // curtained window (m9: curtain colour)
  windowPane(ctx, 532, 140, 30, 42, true);
  ctx.fillStyle = alt('m9') ? 'rgba(78,205,196,0.85)' : 'rgba(217,79,94,0.85)';
  ctx.fillRect(532, 140, 9, 42);
  ctx.fillRect(553, 140, 9, 42);
  // hanging sign (m1: star becomes a moon)
  strokeLine(ctx, 108, 196, 108, 216, '#120c26', 4);
  rr(ctx, 66, 216, 84, 64, 9); ctx.fillStyle = '#7c2d4e'; ctx.fill();
  ctx.strokeStyle = '#f0b35e'; ctx.lineWidth = 3.4; rr(ctx, 72, 222, 72, 52, 7); ctx.stroke();
  if (alt('m1')) {
    circ(ctx, 108, 248, 17, '#ffe9a8');
    circ(ctx, 117, 242, 14, '#7c2d4e');
  } else {
    star4(ctx, 108, 248, 20, '#ffe9a8');
  }
  // string lights (m4: one bulb dark on the right)
  const stringLights = (y0, sag, seed) => {
    ctx.beginPath();
    ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(296, y0 + sag * 2, 598, y0 - 14);
    ctx.strokeStyle = 'rgba(10,6,24,0.85)'; ctx.lineWidth = 2.4; ctx.stroke();
    for (let i = 0; i < 11; i++) {
      const t = 0.04 + i * 0.092;
      const x = (1 - t) * (1 - t) * -6 + 2 * (1 - t) * t * 296 + t * t * 598;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 14);
      const dark = seed === 1 && i === 5 && alt('m4');
      const cols = ['#ffd76a', '#ff8a9e', '#7ae0c3', '#ffb35c'];
      if (!dark) glow(ctx, x, y + 12, 24, 'rgba(255,205,110,0.5)');
      circ(ctx, x, y + 12, 6.5, dark ? '#4a4066' : cols[i % 4]);
      circ(ctx, x - 2, y + 9, 2, 'rgba(255,255,255,0.8)');
    }
  };
  stringLights(96, 42, 1);
  stringLights(158, 34, 2);
  // ground: cobblestones
  vgrad(ctx, 0, 428, PANEL_W, 112, [[0, '#4a2c52'], [1, '#241631']]);
  const crnd = mulberry(19);
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 12; i++) {
      const x = i * 52 + (row % 2) * 24 - 10 + crnd() * 6;
      const y = 448 + row * 26;
      ell(ctx, x, y, 24, 10, row % 2 ? '#55355e' : '#4e3058');
      ell(ctx, x - 6, y - 3, 12, 4, 'rgba(255,205,150,0.13)');
    }
  }
  ell(ctx, 296, 486, 240, 34, 'rgba(255,180,100,0.1)');
  // left stall with striped awning (m2: stripe colour)
  const stall = (x, y, w, stripeA, stripeB) => {
    // shadowed interior, counter, then a sloped striped canopy over both
    ctx.fillStyle = '#3a2438'; ctx.fillRect(x, y + 30, w, 120);
    ctx.fillStyle = '#5e3a2e'; ctx.fillRect(x, y + 84, w, 66);
    ctx.fillStyle = '#8a5a36'; ctx.fillRect(x - 6, y + 76, w + 12, 12);
    for (let i = 0; i < 6; i++) strokeLine(ctx, x + 14 + i * (w / 6), y + 92, x + 14 + i * (w / 6), y + 146, 'rgba(0,0,0,0.3)', 3);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - 16, y + 42);
    ctx.lineTo(x + w + 16, y + 42);
    ctx.lineTo(x + w - 8, y - 6);
    ctx.lineTo(x + 8, y - 6);
    ctx.closePath();
    ctx.clip();
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 ? stripeA : stripeB;
      ctx.fillRect(x - 16 + i * ((w + 32) / 9), y - 8, (w + 32) / 9 + 1, 54);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x - 16, y + 30, w + 32, 14);
    ctx.restore();
    for (let i = 0; i < 9; i++) {
      ell(ctx, x - 16 + (i + 0.5) * ((w + 32) / 9), y + 44, (w + 32) / 18, 8, i % 2 ? stripeA : stripeB);
    }
    strokeLine(ctx, x + 6, y + 40, x + 6, y + 150, '#2c1c30', 6);
    strokeLine(ctx, x + w - 6, y + 40, x + w - 6, y + 150, '#2c1c30', 6);
  };
  stall(56, 252, 196, alt('m2') ? '#2a9d8f' : '#d94f5e', '#f7ecd8');
  stall(356, 258, 188, '#7c5aa0', '#f7ecd8');
  // fruit piles (m5: oranges become apples)
  const fruitPile = (x, y, col, leafCol) => {
    const spots = [[-34, 0], [-12, 0], [12, 0], [34, 0], [-23, -17], [0, -18], [23, -17], [-11, -34], [12, -34], [0, -50]];
    for (const [dx, dy] of spots) {
      circ(ctx, x + dx, y + dy, 13, col);
      circ(ctx, x + dx - 4, y + dy - 5, 4, 'rgba(255,255,255,0.45)');
      ell(ctx, x + dx + 5, y + dy - 13, 6, 3, leafCol, -0.6);
    }
  };
  fruitPile(118, 378, alt('m5') ? '#c93a4a' : '#f59a3c', '#3f9d63');
  fruitPile(204, 378, '#a8d45e', '#2f7d4f');
  // jars and bottles on the right stall
  const jar = (x, y, col) => {
    rr(ctx, x - 13, y - 38, 26, 38, 7); ctx.fillStyle = col; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x - 8, y - 33, 6, 28);
    rr(ctx, x - 9, y - 46, 18, 9, 3); ctx.fillStyle = '#f0b35e'; ctx.fill();
  };
  jar(398, 382, '#4ecdc4'); jar(434, 382, '#ff8a9e'); jar(470, 382, '#ffd166'); jar(506, 382, '#b388ff');
  lantern(ctx, 452, 300, 15, '#ffb35c');
  // parasol (m6: canopy colour)
  strokeLine(ctx, 292, 452, 306, 330, '#3a2438', 5);
  ctx.beginPath();
  ctx.moveTo(216, 332);
  ctx.quadraticCurveTo(306, 262, 396, 332);
  ctx.quadraticCurveTo(366, 316, 336, 332);
  ctx.quadraticCurveTo(306, 316, 276, 332);
  ctx.quadraticCurveTo(246, 316, 216, 332);
  ctx.closePath();
  ctx.fillStyle = alt('m6') ? '#4a90d9' : '#e05a7a';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2.4;
  for (const dx of [-60, -30, 0, 30, 60]) {
    ctx.beginPath(); ctx.moveTo(306, 288); ctx.lineTo(306 + dx * 1.4, 330); ctx.stroke();
  }
  circ(ctx, 306, 284, 6, '#f0b35e');
  // café table with teapot (m8: steam curls only on the left)
  ell(ctx, 306, 452, 58, 12, '#f7ecd8');
  ctx.fillStyle = '#d9c8ae'; ctx.fillRect(300, 452, 12, 44);
  ell(ctx, 306, 500, 34, 8, '#3a2438');
  ell(ctx, 292, 434, 22, 16, '#2a9d8f');
  poly(ctx, [[272, 430], [254, 420], [272, 442]], '#2a9d8f');
  ctx.beginPath(); ctx.arc(314, 432, 11, -1.2, 1.2);
  ctx.strokeStyle = '#2a9d8f'; ctx.lineWidth = 5; ctx.stroke();
  circ(ctx, 292, 416, 5, '#f0b35e');
  if (!alt('m8')) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (const dx of [-8, 4]) {
      ctx.beginPath();
      ctx.moveTo(262 + dx, 412);
      ctx.quadraticCurveTo(254 + dx, 394, 264 + dx, 380);
      ctx.quadraticCurveTo(272 + dx, 368, 264 + dx, 356);
      ctx.stroke();
    }
  }
  rr(ctx, 330, 436, 20, 14, 4); ctx.fillStyle = '#ff8a9e'; ctx.fill();
  // poster on the wall (m7: sun becomes a flower)
  rr(ctx, 512, 296, 62, 84, 4); ctx.fillStyle = '#f3e6d4'; ctx.fill();
  ctx.strokeStyle = '#8a5a36'; ctx.lineWidth = 3; rr(ctx, 512, 296, 62, 84, 4); ctx.stroke();
  if (alt('m7')) flower(ctx, 543, 332, 20, '#ff7a9e', '#ffd76a');
  else { circ(ctx, 543, 332, 17, '#f59a3c'); star4(ctx, 543, 332, 27, 'rgba(245,154,60,0.55)'); }
  ctx.fillStyle = '#7c5a44';
  ctx.fillRect(524, 358, 38, 5); ctx.fillRect(530, 368, 26, 5);
  // crates, barrels, cat (m3: cat only on the left)
  crate(ctx, 428, 452, 52, 46);
  crate(ctx, 442, 410, 42, 42, '#9a6a40');
  barrel(ctx, 500, 452, 42, 52);
  crate(ctx, 24, 462, 46, 42);
  if (!alt('m3')) catSilhouette(ctx, 464, 398, 1.1, '#e08a4c', '#2c1c30');
  // bicycle with a flower basket (m10: basket flowers change)
  const wheel = (x, y) => {
    ctx.beginPath(); ctx.arc(x, y, 27, 0, Math.PI * 2);
    ctx.strokeStyle = '#c9b8d9'; ctx.lineWidth = 3.4; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      strokeLine(ctx, x, y, x + Math.cos(a) * 26, y + Math.sin(a) * 26, 'rgba(201,184,217,0.55)', 1.8);
    }
    circ(ctx, x, y, 4, '#f0b35e');
  };
  wheel(96, 492); wheel(176, 492);
  strokeLine(ctx, 96, 492, 132, 448, '#d94f5e', 5);
  strokeLine(ctx, 132, 448, 176, 492, '#d94f5e', 5);
  strokeLine(ctx, 132, 448, 168, 444, '#d94f5e', 5);
  strokeLine(ctx, 168, 444, 176, 492, '#d94f5e', 5);
  strokeLine(ctx, 124, 440, 142, 440, '#3a2438', 6);
  strokeLine(ctx, 168, 444, 174, 428, '#3a2438', 5);
  poly(ctx, [[176, 452], [208, 452], [200, 478], [182, 478]], '#b07a45');
  flower(ctx, 186, 446, 9, alt('m10') ? '#ffd166' : '#ff7a9e', '#fff3b0', 5);
  flower(ctx, 200, 442, 8, alt('m10') ? '#ff7a9e' : '#c39bd3', '#fff3b0', 5);
  lantern(ctx, 52, 330, 14, '#ff8a9e');
  lantern(ctx, 560, 262, 14, '#7ae0c3');
  vignette(ctx, PANEL_W, PANEL_H, 0.22);
}

// ------------------------------------------------------- alpine observatory
function paintAlpine(ctx, alt) {
  vgrad(ctx, 0, 0, PANEL_W, 380, [[0, '#0d1b3e'], [0.55, '#1d3468'], [1, '#3a5a8c']]);
  starField(ctx, 127, 150, PANEL_W, 300);
  // aurora ribbons (a5: second ribbon only on the right)
  const ribbon = (baseY, colA, colB, phase = 0) => {
    ctx.save();
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.moveTo(-10, baseY);
    for (let x = 0; x <= 602; x += 40) {
      ctx.lineTo(x, baseY + Math.sin(x / 95 + phase) * 22 - x * 0.04);
    }
    for (let x = 602; x >= -10; x -= 40) {
      ctx.lineTo(x, baseY + 52 + Math.sin(x / 95 + phase) * 22 - x * 0.04);
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(0, baseY - 24, 0, baseY + 76);
    g.addColorStop(0, colA);
    g.addColorStop(1, colB);
    ctx.fillStyle = g;
    ctx.fill();
    // curtain streaks hanging from the ribbon
    ctx.globalAlpha = 0.22;
    for (let x = 14; x < 600; x += 26) {
      const top = baseY + Math.sin(x / 95 + phase) * 22 - x * 0.04;
      strokeLine(ctx, x, top + 6, x - 7, top + 58 + Math.sin(x / 40 + phase) * 12, colA, 7);
    }
    ctx.restore();
  };
  ribbon(84, 'rgba(90,255,190,0.8)', 'rgba(90,255,190,0)');
  if (alt('a5')) ribbon(140, 'rgba(205,150,255,0.75)', 'rgba(205,150,255,0)', 2.1);
  // moon (a9: crescent flips)
  glow(ctx, 516, 72, 78, 'rgba(220,235,255,0.5)');
  circ(ctx, 516, 72, 30, '#f2f6ff');
  circ(ctx, 505, 62, 5, 'rgba(170,190,220,0.55)');
  circ(ctx, 526, 84, 4, 'rgba(170,190,220,0.5)');
  if (alt('a9')) circ(ctx, 500, 62, 26, '#16294f');
  // mountains
  poly(ctx, [[-10, 360], [110, 196], [230, 360]], '#2c4470');
  poly(ctx, [[82, 238], [110, 196], [140, 240], [122, 228], [108, 242], [94, 228]], '#eef4ff');
  poly(ctx, [[150, 368], [320, 168], [480, 368]], '#243a63');
  poly(ctx, [[282, 216], [320, 168], [360, 218], [338, 204], [320, 222], [300, 204]], '#f4f8ff');
  poly(ctx, [[400, 362], [520, 226], [602, 330], [602, 362]], '#2c4470');
  poly(ctx, [[492, 258], [520, 226], [548, 260], [532, 248], [518, 262], [504, 248]], '#eef4ff');
  // snow field
  vgrad(ctx, 0, 356, PANEL_W, 184, [[0, '#dfeaf8'], [1, '#b9cfe8']]);
  ell(ctx, 120, 420, 190, 42, 'rgba(255,255,255,0.55)');
  ell(ctx, 480, 452, 200, 48, 'rgba(255,255,255,0.45)');
  const srnd = mulberry(53);
  for (let i = 0; i < 60; i++) {
    star4(ctx, srnd() * PANEL_W, 380 + srnd() * 150, 3.4, '#ffffff', 0.5 + srnd() * 0.5);
  }
  // pine forest edges; decorated tree (a4: star topper)
  pineTree(ctx, 34, 430, 1.15, '#1e4a3a', '#27634c', 'rgba(240,248,255,0.75)');
  pineTree(ctx, 86, 452, 0.9, '#1e4a3a', '#2c7054', 'rgba(240,248,255,0.7)');
  pineTree(ctx, 548, 446, 1.0, '#1e4a3a', '#27634c', 'rgba(240,248,255,0.75)');
  pineTree(ctx, 500, 408, 0.72, '#24543f', '#2c7054', 'rgba(240,248,255,0.65)');
  const decoX = 452; const decoY = 470;
  pineTree(ctx, decoX, decoY, 1.05, '#1e5a40', '#2c7a54', 'rgba(240,248,255,0.5)');
  const ornCols = ['#ff6b7a', '#ffd76a', '#6fd3e7', '#ff9eb5'];
  const ornSpots = [[-24, -34], [18, -44], [-8, -62], [26, -76], [-28, -86], [6, -98], [-14, -114], [14, -124]];
  ornSpots.forEach(([dx, dy], i) => {
    circ(ctx, decoX + dx, decoY + dy, 5.5, ornCols[i % 4]);
    circ(ctx, decoX + dx - 1.6, decoY + dy - 1.8, 1.8, 'rgba(255,255,255,0.85)');
  });
  if (!alt('a4')) { glow(ctx, decoX, decoY - 152, 34, 'rgba(255,215,106,0.7)'); star4(ctx, decoX, decoY - 152, 15, '#ffd76a'); }
  // cabin (a3: window; a8: chimney smoke)
  ctx.fillStyle = '#6e452a'; ctx.fillRect(196, 330, 132, 92);
  for (let y = 342; y < 420; y += 15) strokeLine(ctx, 196, y, 328, y, 'rgba(40,22,12,0.4)', 2.6);
  poly(ctx, [[182, 334], [342, 334], [262, 272]], '#4a3226');
  poly(ctx, [[182, 334], [342, 334], [330, 322], [194, 322]], '#f4f8ff');
  poly(ctx, [[232, 300], [292, 300], [262, 272]], 'rgba(244,248,255,0.9)');
  ctx.fillStyle = '#5e3a2e'; ctx.fillRect(296, 262, 24, 44);
  ctx.fillStyle = '#f4f8ff'; ctx.fillRect(292, 256, 32, 9);
  if (!alt('a8')) {
    ctx.fillStyle = 'rgba(240,246,255,0.8)';
    circ(ctx, 312, 238, 11, 'rgba(240,246,255,0.8)');
    circ(ctx, 324, 218, 15, 'rgba(240,246,255,0.65)');
    circ(ctx, 342, 194, 19, 'rgba(240,246,255,0.45)');
    circ(ctx, 364, 168, 23, 'rgba(240,246,255,0.3)');
  }
  windowPane(ctx, 214, 352, 30, 36, !alt('a3'));
  rr(ctx, 272, 350, 34, 72, 5); ctx.fillStyle = '#4a2c1e'; ctx.fill();
  circ(ctx, 298, 388, 3.6, '#ffd76a');
  ell(ctx, 289, 338, 24, 8, '#f4f8ff');
  lantern(ctx, 262, 356, 10, '#ffb35c');
  // observatory dome + telescope (a2: tube colour)
  ctx.fillStyle = '#8fa3c4'; ctx.fillRect(372, 356, 96, 70);
  ctx.beginPath(); ctx.arc(420, 356, 52, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#c7d4ea'; ctx.fill();
  poly(ctx, [[412, 306], [438, 306], [452, 356], [426, 356]], '#31456e');
  ctx.save();
  ctx.translate(430, 322);
  ctx.rotate(-0.62);
  rr(ctx, -8, -58, 17, 74, 7); ctx.fillStyle = alt('a2') ? '#d94f5e' : '#f0b35e'; ctx.fill();
  rr(ctx, -11, -66, 23, 14, 5); ctx.fillStyle = '#31456e'; ctx.fill();
  ctx.restore();
  windowPane(ctx, 392, 380, 24, 30, true);
  rr(ctx, 432, 382, 26, 44, 4); ctx.fillStyle = '#31456e'; ctx.fill();
  // snowman (a1: scarf colour)
  ell(ctx, 128, 494, 40, 12, 'rgba(120,150,190,0.4)');
  circ(ctx, 128, 466, 30, '#ffffff');
  circ(ctx, 128, 420, 21, '#ffffff');
  circ(ctx, 128, 388, 15, '#ffffff');
  circ(ctx, 122, 384, 2.6, '#24304a'); circ(ctx, 134, 384, 2.6, '#24304a');
  poly(ctx, [[128, 390], [148, 394], [128, 397]], '#f59a3c');
  circ(ctx, 128, 418, 3.2, '#24304a'); circ(ctx, 128, 432, 3.2, '#24304a');
  const scarf = alt('a1') ? '#2a9d8f' : '#d94f5e';
  rr(ctx, 110, 398, 36, 11, 5); ctx.fillStyle = scarf; ctx.fill();
  rr(ctx, 136, 406, 13, 34, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillRect(136, 430, 13, 5);
  strokeLine(ctx, 106, 424, 74, 402, '#6e452a', 4.6);
  strokeLine(ctx, 150, 424, 182, 404, '#6e452a', 4.6);
  // owl on a branch (a7: only on the left)
  strokeLine(ctx, 40, 252, 128, 238, '#3a2c3e', 7);
  if (!alt('a7')) {
    ell(ctx, 92, 216, 17, 22, '#8a6a9e');
    ell(ctx, 92, 224, 11, 15, '#e8dcf2');
    circ(ctx, 85, 204, 7, '#ffffff'); circ(ctx, 99, 204, 7, '#ffffff');
    circ(ctx, 85, 204, 3.2, '#24304a'); circ(ctx, 99, 204, 3.2, '#24304a');
    poly(ctx, [[88, 211], [96, 211], [92, 217]], '#f59a3c');
    poly(ctx, [[78, 196], [82, 184], [88, 194]], '#8a6a9e');
    poly(ctx, [[96, 194], [102, 184], [106, 196]], '#8a6a9e');
  }
  // sled (a6: only on the left)
  if (!alt('a6')) {
    ctx.strokeStyle = '#8a5a36'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(316, 502); ctx.lineTo(392, 502);
    ctx.quadraticCurveTo(408, 502, 406, 486); ctx.stroke();
    ctx.fillStyle = '#c94f5e'; ctx.fillRect(324, 482, 66, 9);
    ctx.fillStyle = '#a83a4a'; ctx.fillRect(324, 470, 66, 8);
    strokeLine(ctx, 332, 491, 332, 502, '#6e452a', 4.6);
    strokeLine(ctx, 380, 491, 380, 502, '#6e452a', 4.6);
    ell(ctx, 356, 462, 20, 9, '#4ecdc4');
  } else {
    ell(ctx, 358, 504, 52, 8, 'rgba(140,170,210,0.35)');
  }
  // path lantern (a10: glow colour) + footprints
  strokeLine(ctx, 212, 520, 212, 472, '#3a2c3e', 6);
  lantern(ctx, 212, 462, 12, alt('a10') ? '#7ae0c3' : '#ffb35c');
  ctx.fillStyle = 'rgba(120,150,190,0.55)';
  for (let i = 0; i < 5; i++) {
    ell(ctx, 246 + i * 22, 512 - i * 13, 7, 4, 'rgba(120,150,190,0.55)', 0.5);
    ell(ctx, 258 + i * 22, 520 - i * 13, 7, 4, 'rgba(120,150,190,0.45)', 0.5);
  }
  // falling snow, identical on both panels
  const frnd = mulberry(71);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 110; i++) {
    circ(ctx, frnd() * PANEL_W, frnd() * PANEL_H, 1 + frnd() * 2.2, 'rgba(255,255,255,0.8)');
  }
  vignette(ctx, PANEL_W, PANEL_H, 0.18);
}

export const SCENES = [
  {
    id: 'harbor',
    name: 'Lantern Harbor',
    tagline: 'Dusk over the water, boats coming home',
    paint: paintHarbor,
    diffs: [
      { id: 'h1', x: 478, y: 76, r: 44, label: 'the moon changed its phase' },
      { id: 'h2', x: 93, y: 168, r: 42, label: 'the lighthouse lamp went dark' },
      { id: 'h3', x: 344, y: 346, r: 38, label: 'the sail stripe changed colour' },
      { id: 'h4', x: 230, y: 232, r: 34, label: 'a lantern changed colour' },
      { id: 'h5', x: 482, y: 319, r: 32, label: 'a harbor window went dark' },
      { id: 'h6', x: 332, y: 260, r: 30, label: 'the pennant changed colour' },
      { id: 'h7', x: 168, y: 140, r: 34, label: 'a gull flew away' },
      { id: 'h8', x: 512, y: 448, r: 36, label: 'the buoy changed colour' },
      { id: 'h9', x: 356, y: 68, r: 34, label: 'new stars appeared' },
      { id: 'h10', x: 168, y: 492, r: 38, label: 'the dock cat slipped away' },
    ],
  },
  {
    id: 'conservatory',
    name: 'Glasshouse Morning',
    tagline: 'Sun through the dome, in bloom',
    paint: paintConservatory,
    diffs: [
      { id: 'c1', x: 428, y: 152, r: 42, label: 'the butterfly changed its wings' },
      { id: 'c2', x: 96, y: 352, r: 38, label: 'the big bloom changed colour' },
      { id: 'c3', x: 300, y: 70, r: 40, label: 'a hanging lamp went out' },
      { id: 'c4', x: 486, y: 498, r: 44, label: 'the watering can changed colour' },
      { id: 'c5', x: 86, y: 496, r: 36, label: 'a mushroom vanished' },
      { id: 'c6', x: 238, y: 496, r: 38, label: 'the pot stripes changed colour' },
      { id: 'c7', x: 512, y: 268, r: 44, label: 'the parrot changed its plumage' },
      { id: 'c8', x: 368, y: 352, r: 52, label: 'the monstera lost leaves' },
      { id: 'c9', x: 104, y: 138, r: 46, label: 'the clock hands moved' },
      { id: 'c10', x: 332, y: 504, r: 40, label: 'the snail moved on' },
    ],
  },
  {
    id: 'market',
    name: 'Night Market Alley',
    tagline: 'Lanterns, fruit stalls and one café table',
    paint: paintMarket,
    diffs: [
      { id: 'm1', x: 108, y: 248, r: 44, label: 'the sign changed its emblem' },
      { id: 'm2', x: 154, y: 272, r: 52, label: 'the awning stripes changed colour' },
      { id: 'm3', x: 464, y: 398, r: 40, label: 'the crate cat slipped away' },
      { id: 'm4', x: 296, y: 150, r: 36, label: 'a string bulb went dark' },
      { id: 'm5', x: 118, y: 356, r: 50, label: 'oranges became apples' },
      { id: 'm6', x: 306, y: 300, r: 56, label: 'the parasol changed colour' },
      { id: 'm7', x: 543, y: 336, r: 42, label: 'the poster changed its picture' },
      { id: 'm8', x: 262, y: 388, r: 40, label: 'the teapot steam vanished' },
      { id: 'm9', x: 547, y: 161, r: 40, label: 'the curtains changed colour' },
      { id: 'm10', x: 192, y: 458, r: 38, label: 'the basket flowers changed' },
    ],
  },
  {
    id: 'alpine',
    name: 'Aurora Observatory',
    tagline: 'Snow, starlight, one snowman',
    paint: paintAlpine,
    diffs: [
      { id: 'a1', x: 128, y: 414, r: 44, label: 'the snowman changed its scarf' },
      { id: 'a2', x: 448, y: 292, r: 44, label: 'the telescope changed colour' },
      { id: 'a3', x: 229, y: 370, r: 40, label: 'the cabin window went dark' },
      { id: 'a4', x: 452, y: 318, r: 38, label: 'the tree lost its star' },
      { id: 'a5', x: 300, y: 168, r: 64, label: 'a second aurora ribbon appeared' },
      { id: 'a6', x: 358, y: 484, r: 50, label: 'the sled was taken away' },
      { id: 'a7', x: 92, y: 212, r: 40, label: 'the owl flew off' },
      { id: 'a8', x: 330, y: 206, r: 52, label: 'the chimney smoke stopped' },
      { id: 'a9', x: 516, y: 72, r: 42, label: 'the moon changed its phase' },
      { id: 'a10', x: 212, y: 462, r: 36, label: 'the path lantern changed colour' },
    ],
  },
];
