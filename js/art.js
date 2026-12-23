// Everything is drawn in code. CB (colour-blind mode) only makes yellow henchmen hard to see.
const TAU = Math.PI * 2;
let CB = false, EGG = false;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const rnd = (a, b) => a + Math.random() * (b - a);
function seeded(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const ell = (g, x, y, rx, ry, f, rot = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); g.fill(); };
const box = (g, x, y, w, h, f, r = 0) => { g.fillStyle = f; g.beginPath(); if (r) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill(); };
const line = (g, pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
const poly = (g, pts, f) => { g.fillStyle = f; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };

let LT = {};
function makeLights() {
  const spr = (r, g, b) => { const c = mk(256, 256), x = c.getContext('2d'), q = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    q.addColorStop(0, `rgba(${r},${g},${b},1)`); q.addColorStop(.35, `rgba(${r},${g},${b},.55)`); q.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = q; x.fillRect(0, 0, 256, 256); return c; };
  LT = { hole: spr(0, 0, 0), gold: spr(255, 190, 80), nose: spr(255, 224, 90), fire: spr(255, 100, 40), white: spr(220, 235, 255) };
}
makeLights();
const glow = (g, s, x, y, r, a) => { g.globalAlpha = a; g.drawImage(s, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };

// ---- characters (origin = feet) ----
function bauble(g, x, y, r) {
  const q = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.1);
  q.addColorStop(0, '#fffbe0'); q.addColorStop(.35, '#ffd040'); q.addColorStop(1, '#b96f12');
  if (EGG) { g.fillStyle = q; g.beginPath(); g.moveTo(x, y - r * 1.35); g.bezierCurveTo(x + r * .85, y - r * 1.3, x + r * 1.35, y + r, x, y + r); g.bezierCurveTo(x - r * 1.35, y + r, x - r * .85, y - r * 1.3, x, y - r * 1.35); g.fill(); return; }
  ell(g, x, y, r, r, q); box(g, x - r * .28, y - r * 1.3, r * .56, r * .4, '#d9a441', r * .1);
}
function drawRudolf(g, x, y, face, t, o = {}) {
  const w = o.move ? Math.sin(t * 15) : 0, bob = o.move ? Math.abs(Math.cos(t * 15)) * 3 : Math.sin(t * 2.4) * .8, fur = '#a8662f', dk = '#74411c', cream = '#f0d9ae';
  g.save(); g.translate(x, y); if (!o.fly) ell(g, 0, 0, 27, 8, '#00000055'); g.scale(face, 1);
  if (o.stun) { g.translate(0, -6); g.rotate(-.35 + Math.sin(t * 22) * .05); }
  if (o.dash) { g.translate(4, 0); g.rotate(.2); }
  const leg = (lx, s, c) => o.fly ? line(g, [[lx, -20], [lx + s * 9 + 4, -9], [lx + s * 5 - 2, 0]], c, 5.5) : line(g, [[lx, -20], [lx + s * 4, -9], [lx + s * 7, -3]], c, 5.5);
  leg(-13, -w - (o.fly ? .8 : 0), dk); leg(13, w + (o.fly ? .8 : 0), dk); g.translate(0, -bob);
  poly(g, [[-23, -33], [-32, -40], [-26, -27]], cream);
  ell(g, -2, -27, 24, 13, fur); ell(g, -4, -22, 17, 7, '#c4854a'); ell(g, 14, -27, 9, 11, cream);
  poly(g, [[6, -34], [16, -56], [29, -50], [21, -22]], fur); poly(g, [[16, -26], [23, -46], [28, -47], [22, -21]], cream);
  leg(-17, w, fur); leg(17, -w, fur);
  line(g, [[-7, -39.5], [-9, -27], [-6, -15]], '#c9252d', 4.5); line(g, [[7, -36], [15, -30], [23, -33]], '#c9252d', 5);
  [[-9, -27], [10, -33], [16, -30], [21, -32]].forEach(p => ell(g, p[0], p[1], 2.4, 2.4, '#ffd040'));
  poly(g, [[17, -59], [6, -64], [10, -55]], dk);
  const an = '#d9b27c', A = (dx) => { line(g, [[20 + dx, -60], [15 + dx, -72], [18 + dx, -84]], an, 3.4); line(g, [[16 + dx, -71], [7 + dx, -78], [5 + dx, -86]], an, 3); line(g, [[15.5 + dx, -74], [24 + dx, -80]], an, 2.6); };
  A(7); A(0);
  ell(g, 25, -55, 11.5, 9, fur, .15); ell(g, 34, -51, 8, 6, cream, .15);
  if (o.stun) { line(g, [[22, -60], [27, -55]], '#20120a', 2); line(g, [[27, -60], [22, -55]], '#20120a', 2); }
  else { ell(g, 26, -58, 2.8, 3.4, '#20120a'); ell(g, 27, -59.2, 1, 1.1, '#fff'); }
  line(g, [[31, -47], [36, -46.5]], '#7a4a26', 1.5);
  ell(g, 41, -53, 5.2, 5, '#ffcf1f'); ell(g, 39.6, -54.8, 1.7, 1.5, '#ffffffcc');
  const spots = [[5, -84], [18, -82], [24, -78], [12, -84], [31, -78], [25, -82]];
  for (let i = 0; i < (o.got || 0); i++) { const s = spots[i % 6]; bauble(g, s[0], s[1] + 7 + Math.sin(t * 5 + i) * 1.2, 4.6); }
  g.restore();
  if (o.stun) stars(g, x + face * 24, y - 82, t);
}
const NOSE = (x, y, f) => [x + f * 41, y - 53];
function stars(g, x, y, t) { for (let i = 0; i < 4; i++) { const a = t * 5 + i * TAU / 4; star(g, x + Math.cos(a) * 17, y + Math.sin(a) * 6, 4.5, '#fff'); } }
function star(g, x, y, r, f) { g.fillStyle = f; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }

const SUIT = { w: ['#eef2f3', '#b9c4cb', '#8aa7c9'], b: ['#2b2f3a', '#14161d', '#59617a'], y: ['#f5c518', '#bf8a0c', '#8a5f00'] };
function flame(g, x, y, s, t) { const w = Math.sin(t * 17 + x) * 2 * s;
  for (const [k, c] of [[1, '#e2341d'], [.68, '#ff9a2b'], [.36, '#fff0a0']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - 6 * s * k, y); g.quadraticCurveTo(x - 7 * s * k, y - 9 * s * k, x + w, y - 21 * s * k); g.quadraticCurveTo(x + 8 * s * k, y - 8 * s * k, x + 6 * s * k, y); g.closePath(); g.fill(); } }
function drawHench(g, x, y, c, t, o = {}) {
  const boss = c === 'boss', [m, sh, zip] = SUIT[boss ? 'w' : c], s = o.s || (boss ? 1.5 : 1), w = o.move ? Math.sin(t * 11) : 0, ghost = CB && c === 'y';
  g.save(); g.translate(x, y); g.scale(s, s); ell(g, 0, 0, 17, 6, ghost ? '#00000022' : '#00000055');
  if (o.stun) { g.translate(-26, -8); g.rotate(Math.PI / 2); g.translate(0, 0); }
  const suit = f => { g.globalAlpha = ghost ? .07 : 1; f(); g.globalAlpha = ghost ? .38 : 1; }; if (ghost) g.globalAlpha = .38;
  ell(g, -6, -2 - Math.max(0, w) * 4, 6, 3.6, '#101218'); ell(g, 6, -2 - Math.max(0, -w) * 4, 6, 3.6, '#101218');
  suit(() => {
    if (c === 'b') { g.shadowColor = '#7d8bb0'; g.shadowBlur = 3; }
    box(g, -11.5, -25 - Math.max(0, w) * 3, 11, 22, sh, 4); box(g, .5, -25 - Math.max(0, -w) * 3, 11, 22, m, 4);
    g.fillStyle = m; g.beginPath(); g.moveTo(-10, -50); g.quadraticCurveTo(-17, -34, -14, -18); g.lineTo(14, -18); g.quadraticCurveTo(17, -34, 10, -50); g.closePath(); g.fill();
    poly(g, [[-10, -50], [-16, -34], [-14, -18], [-6, -18], [-8, -34]], sh); g.shadowBlur = 0;
    line(g, [[1, -48], [1, -19]], zip, 1.6); line(g, [[-3, -27], [-9, -24]], sh, 1.4); line(g, [[6, -36], [11, -33]], sh, 1.4); line(g, [[5, -25], [11, -27]], sh, 1.4);
    line(g, [[-11, -46], [-17, -35], [-13 - w * 2, -26]], sh, 7);
    if (o.torch || boss) line(g, [[11, -46], [18, -40], [20, -47]], m, 7); else line(g, [[11, -46], [17, -35], [13 + w * 2, -26]], m, 7);
    ell(g, 0, -58, 12.5, 13.5, m); ell(g, -4, -57, 9, 12, sh);
  });
  ell(g, .5, -57, 8.8, 9.6, '#15171c'); ell(g, .5, -61, 6.8, 3, '#c99470');
  for (const e of [-2.8, 3.8]) { ell(g, e, -60.6, 1.5, 1.7, '#111'); line(g, [[e - 2, -63.6 + (e > 0 ? .9 : -.9)], [e + 2, -63.6 + (e > 0 ? -.9 : .9)]], '#111', 1.4); }
  ell(g, .5, -53, 6.5, 5, '#33373f'); const flt = c === 'w' || boss ? '#f2c21b' : '#5b626d';
  ell(g, -5.5, -51, 3.7, 3.7, flt); ell(g, 6.5, -51, 3.7, 3.7, flt); ell(g, -5.5, -51, 1.9, 1.9, '#2c6b45'); ell(g, 6.5, -51, 1.9, 1.9, '#2c6b45');
  if (o.torch && !o.stun) { line(g, [[20, -46], [22, -60]], '#6b4423', 3.5); flame(g, 22, -59, .9, t); }
  if (boss) { g.save(); g.translate(21, -52); g.rotate(-.5); scissors(g, 0, -14, .62, '#dfe6ee', Math.abs(Math.sin(t * 5)) * .35 + .1); g.restore(); }
  g.restore(); if (o.stun) stars(g, x - 42 * s, y - 24 * s, t);
}
function scissors(g, x, y, s, c, open = .3) { for (const d of [-1, 1]) { g.save(); g.translate(x, y); g.scale(s, s); g.rotate(d * open); poly(g, [[-3, 0], [3, 0], [d * 1.5, -46]], c); line(g, [[0, 0], [-d * 5, 14]], c, 5); g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.ellipse(-d * 9, 24, 8, 11, d * .3, 0, TAU); g.stroke(); g.restore(); } }

function drawTree(g, T, t) {
  const [kind, x, y, s] = T.d, b = T.burn; g.save(); g.translate(x, y); g.scale(s, s); ell(g, 0, 0, 32, 10, '#00000055');
  if (kind === 'xmas') {
    box(g, -5, -14, 10, 14, '#5b3517'); box(g, -13, -8, 26, 10, '#a11f26', 3);
    [[44, -10, 40], [35, -38, 36], [25, -64, 32], [15, -86, 26]].forEach(([w, y0, h], i) => {
      const c = b ? ['#1c1a18', '#2a2420'] : ['#14573a', '#1f7a4d']; g.fillStyle = c[0]; g.beginPath(); g.moveTo(0, y0 - h); g.quadraticCurveTo(w * .4, y0 - h * .3, w, y0); g.quadraticCurveTo(0, y0 + 9, -w, y0); g.quadraticCurveTo(-w * .4, y0 - h * .3, 0, y0 - h); g.fill();
      g.fillStyle = c[1]; g.beginPath(); g.moveTo(0, y0 - h); g.quadraticCurveTo(w * .4, y0 - h * .3, w, y0); g.quadraticCurveTo(w * .3, y0 + 5, 4, y0 - 2); g.closePath(); g.fill();
      if (!b) for (let k = -2; k <= 2; k++) { const on = Math.sin(t * 3 + k * 2 + i * 1.7) > -.4, col = ['#ffd040', '#ff5548', '#7fd4ff', '#ffffff'][(k + i + 6) % 4]; ell(g, k * w * .38, y0 - 3 + (2 - Math.abs(k)) * 1.6, 2.7, 2.7, on ? col : '#31543f'); } });
    if (!b) star(g, 0, -114, 10, '#ffd95a');
  } else {
    line(g, [[-2, 0], [-7, -14], [1, -26], [-5, -40]], '#6f5a42', 11); line(g, [[2, -20], [14, -36]], '#6f5a42', 7); line(g, [[-3, -26], [-17, -38]], '#6f5a42', 6); line(g, [[-5, -4], [-8, -16]], '#8f7758', 2.5);
    const c = b ? ['#1a1816', '#282320', '#332c27'] : ['#4c6442', '#6d8759', '#93a97c'];
    [[-22, -46, 20, 15], [20, -44, 20, 15], [0, -62, 26, 18]].forEach(q => ell(g, ...q, c[0])); [[-20, -51, 15, 10], [22, -49, 14, 9], [3, -67, 19, 11]].forEach(q => ell(g, ...q, c[1])); [[-16, -55, 7, 4], [25, -53, 6, 3.5], [8, -72, 9, 5]].forEach(q => ell(g, ...q, c[2]));
    if (kind === 'banyan') for (const q of [-24, -15, 11, 20, 27]) line(g, [[q, -40], [q * .9, -18], [q * .95, -2]], b ? '#282320' : '#8f7758', 2.6);
    if (!b && kind !== 'banyan') [[-28, -42], [-12, -48], [12, -40], [27, -38], [-4, -58], [14, -62]].forEach(p => ell(g, p[0], p[1], 2.2, 3, '#2b3a1f'));
  }
  if (b) [-22, -6, 10, 24].forEach((k, i) => flame(g, k, -14 - (i % 2) * 26, 1.7, t + i)); g.restore();
}

function drawProp(g, p, t) {
  const wob = p.open ? 0 : p.lit > 0 ? Math.sin(t * 34) * .05 * Math.min(1, p.lit * 3) : 0; g.save(); g.translate(p.x, p.y); g.rotate(wob); ell(g, 0, 0, p.k === 'taxi' ? 44 : 24, 8, '#00000050');
  const wh = (x) => { ell(g, x, -6, 7, 7, '#17181c'); ell(g, x, -6, 3, 3, '#8c939e'); };
  if (p.k === 'cart') { wh(-16); wh(16); box(g, -26, -30, 52, 20, '#2b7a86', 3); box(g, -26, -30, 52, 5, '#e8f1ee'); line(g, [[-23, -30], [-23, -62]], '#cfd6da', 2.5); line(g, [[23, -30], [23, -62]], '#cfd6da', 2.5);
    for (let i = 0; i < 6; i++) poly(g, [[-30 + i * 10, -72], [-20 + i * 10, -72], [-19 + i * 10, -58], [-31 + i * 10, -58]], i % 2 ? '#fff4df' : '#c9252d');
    for (const k of [-13, 1, 15]) { g.strokeStyle = '#c67c32'; g.lineWidth = 4; g.beginPath(); g.arc(k, -39, 6, 0, TAU); g.stroke(); } }
  if (p.k === 'cafe') { for (const k of [-24, 24]) { box(g, k - 6, -16, 12, 16, '#5b3517', 2); box(g, k - 6, -32, 12, 14, '#84532a', 3); } line(g, [[0, 0], [0, -22]], '#3b3f49', 5); ell(g, 0, -23, 20, 9, '#f1e6cf'); ell(g, -6, -25, 4, 2.4, '#7a3d1a'); ell(g, 7, -23, 4, 2.4, '#fff');
    line(g, [[0, -24], [0, -66]], '#8a8f9a', 3); g.fillStyle = '#b3242c'; g.beginPath(); g.moveTo(0, -84); g.quadraticCurveTo(34, -78, 40, -58); g.lineTo(-40, -58); g.quadraticCurveTo(-34, -78, 0, -84); g.fill(); g.fillStyle = '#f6ead2'; g.beginPath(); g.moveTo(0, -84); g.quadraticCurveTo(12, -76, 13, -58); g.lineTo(-13, -58); g.quadraticCurveTo(-12, -76, 0, -84); g.fill(); }
  if (p.k === 'taxi') { box(g, -44, -27, 88, 20, '#8f1d22', 7); g.fillStyle = '#8f1d22'; g.beginPath(); g.moveTo(-28, -26); g.lineTo(-18, -43); g.lineTo(16, -43); g.lineTo(28, -26); g.fill(); poly(g, [[-23, -27], [-16, -40], [-2, -40], [-2, -27]], '#a9c6d8'); poly(g, [[2, -27], [2, -40], [14, -40], [22, -27]], '#8fb0c6'); box(g, -9, -50, 18, 7, '#f4f0e2', 2); box(g, 39, -22, 5, 6, '#ffe08a'); box(g, -44, -22, 4, 6, '#ff5a4a'); box(g, -40, -16, 80, 2, '#ffffff66'); wh(-25); wh(25); }
  if (p.k === 'bush') { [[-15, -12, 16, 13], [15, -12, 16, 13], [0, -20, 20, 17]].forEach(q => ell(g, ...q, '#1f5a35')); [[-14, -17, 11, 8], [14, -17, 10, 7], [1, -28, 13, 8]].forEach(q => ell(g, ...q, '#33804b')); [[-16, -10], [4, -14], [17, -18], [-3, -28]].forEach(q => ell(g, q[0], q[1], 3, 3, '#e8487a')); }
  if (p.k === 'fountain') { ell(g, 0, -4, 40, 17, '#9c9079'); ell(g, 0, -10, 40, 17, '#d8c9a8'); ell(g, 0, -11, 33, 13, '#2f86ad'); ell(g, -6, -12, 20, 7, '#58add0'); box(g, -5, -36, 10, 26, '#c5b592', 2); ell(g, 0, -36, 15, 6, '#e3d6b8'); ell(g, 0, -37, 11, 4, '#58add0'); for (let i = 0; i < 6; i++) { const q = (t * 1.3 + i / 6) % 1, a = i * TAU / 6; ell(g, Math.cos(a) * 24 * q, -52 + q * q * 42 + Math.sin(a) * 6 * q, 2, 2.6, '#c9ecfa'); } }
  if (p.k === 'gifts') { box(g, -24, -24, 26, 24, '#2766a8', 2); box(g, -14, -24, 6, 24, '#f4f0e2'); box(g, 1, -18, 24, 18, '#b3242c', 2); box(g, 10, -18, 6, 18, '#ffd040'); box(g, -10, -42, 22, 18, '#2a8a57', 2); box(g, -2, -42, 6, 18, '#fff'); ell(g, -4, -45, 6, 3.5, '#fff', .5); ell(g, 6, -45, 6, 3.5, '#fff', -.5); }
  if (p.k === 'pot') { poly(g, [[-18, -24], [18, -24], [12, 0], [-12, 0]], '#a9542f'); box(g, -20, -28, 40, 7, '#c86d42', 2); [[-12, -40], [0, -52], [12, -40], [-6, -46], [8, -48]].forEach((q, i) => ell(g, q[0], q[1], 10, 10, i % 2 ? '#c72634' : '#2c7345')); ell(g, 0, -42, 4, 4, '#ffd040'); }
  if (p.k === 'crate') { box(g, -22, -36, 44, 36, '#8a5a2c', 2); box(g, -18, -32, 36, 28, '#a8713a'); line(g, [[-17, -31], [17, -5]], '#74481f', 5); line(g, [[-22, -18], [22, -18]], '#74481f', 2); }
  if (p.k === 'bin') { box(g, -20, -36, 40, 32, '#2f6e4c', 4); box(g, -23, -42, 46, 9, '#3f8a61', 3); for (const k of [-10, 0, 10]) line(g, [[k, -29], [k, -10]], '#24583c', 2.5); ell(g, -13, -3, 4, 4, '#17181c'); ell(g, 13, -3, 4, 4, '#17181c'); }
  g.restore();
  if (!p.open && p.lit > 0) { const yy = p.y - 98; g.lineWidth = 6; g.strokeStyle = '#081331cc'; g.beginPath(); g.arc(p.x, yy, 11, 0, TAU); g.stroke(); g.strokeStyle = '#ffd040'; g.lineWidth = 4; g.beginPath(); g.arc(p.x, yy, 11, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, p.lit)); g.stroke(); }
}
// AUB's campus cats. One ear tip is clipped flat, the sign of a cat that has been to the vet for the operation.
const FUR = [['#d9853b', '#f6dcb4'], ['#2a2c35', '#f4f1ea'], ['#8d929c', '#dfe2e6'], ['#f1eadc', '#d9853b'], ['#6b5140', '#d8bf9d']];
function drawCat(g, x, y, face, t, o) {
  const [c, b] = FUR[o.n % 5], ear = (a, d, cut) => poly(g, cut ? [[a - 4, d], [a - 3, d - 6], [a + 2, d - 6], [a + 4, d]] : [[a - 4, d], [a - 1, d - 10], [a + 4, d]], c);
  g.save(); g.translate(x, y); g.scale(face, 1);
  if (o.on) { const s = Math.sin(t * 34) * 4; line(g, [[-6, 14], [-14, 22], [-20 + s, 14]], c, 5); ell(g, 0, 6, 10, 13, c); for (const [p, q, k] of [[-9, 0, s], [9, 0, -s], [-8, 14, -s], [8, 14, s]]) line(g, [[p * .6, q], [p * 1.7, q + k]], c, 5.5); ell(g, 0, -10, 9.5, 8.5, c); ear(-5, -15, true); ear(5, -15); line(g, [[-4, 2], [4, 2]], b, 2.5); }
  else if (o.move) { const s = Math.sin(t * 20) * 9; ell(g, 0, 0, 20, 4, '#00000055'); for (const [p, k] of [[-11, s], [-7, -s], [9, -s], [13, s]]) line(g, [[p, -11], [p + k, -1]], c, 4.5); line(g, [[-15, -15], [-25, -22], [-29, -31 + s * .4]], c, 4.5); ell(g, 0, -14, 17, 8, c); ell(g, 2, -10, 11, 4, b); ell(g, 18, -21, 8.5, 7.5, c); ear(14, -26, true); ear(21, -26); ell(g, 21, -21, 1.7, 2, '#bff06a'); ell(g, 25, -18.5, 1.4, 1, '#e88a8a'); }
  else { const s = Math.sin(t * 1.7 + o.n) * 5; ell(g, 0, 0, 16, 4.5, '#00000055'); line(g, [[-9, -4], [-19, -3], [-22, -11 + s]], c, 5); ell(g, -1, -10, 11, 11.5, c); ell(g, 3, -8, 6, 8, b); line(g, [[5, -9], [6, -1]], c, 4.5); ell(g, 3, -27, 9.5, 8.5, c); ear(-2, -33, true); ear(8, -33); const w = Math.sin(t * .9 + o.n * 2) > .93; for (const e of [1, 8]) w ? line(g, [[e - 1.5, -27], [e + 1.5, -27]], '#1a1a1a', 1.4) : (ell(g, e, -27, 2, 2.3, '#bff06a'), ell(g, e, -27, .8, 2, '#111')); ell(g, 5, -23.5, 1.5, 1, '#e88a8a'); }
  g.restore();
}
// Bliss Street's public property, whole or wrecked
function drawStreet(g, q, t) {
  const b = q.broken; g.save(); g.translate(q.x + (q.dmg > 0 && !b ? Math.sin(t * 40) * 2.5 : 0), q.y); ell(g, 0, 0, q.k === 'shelter' ? 58 : 26, 7, '#00000050');
  if (q.k === 'bench') { if (!b) { for (const x of [-26, 26]) line(g, [[x, 0], [x, -30]], '#23262e', 4); for (const y of [-32, -25, -15]) box(g, -34, y, 68, 5, '#a8713a', 2); } else { g.save(); g.rotate(.3); box(g, -36, -14, 36, 5, '#8a5a2c', 2); box(g, -34, -22, 30, 5, '#a8713a', 2); g.restore(); g.save(); g.rotate(-.42); box(g, 2, -12, 34, 5, '#8a5a2c', 2); g.restore(); line(g, [[-26, 0], [-31, -15]], '#23262e', 4); line(g, [[24, -1], [32, -10]], '#23262e', 4); } }
  if (q.k === 'planter') { box(g, -28, -17, 56, 17, b ? '#7d776c' : '#b7ae9c', 2); if (!b) for (let i = 0; i < 7; i++) { ell(g, -21 + i * 7, -21 - i % 2 * 5, 7, 7, '#2f7a48'); ell(g, -21 + i * 7, -25 - i % 2 * 5, 3.2, 3.2, ['#ff6a8a', '#ffd95a', '#fff'][i % 3]); } else { poly(g, [[-4, -17], [6, -17], [0, 0]], '#3a2a1c'); ell(g, 14, 2, 17, 5, '#4a3524'); ell(g, 24, 0, 5, 4, '#2f7a48'); ell(g, -20, 3, 4, 3, '#ff6a8a'); } }
  if (q.k === 'sign') { if (b) g.rotate(1.05); line(g, [[0, 0], [0, -70]], '#7d8794', 4); g.translate(0, -78); if (b) g.rotate(.3); box(g, -37, -15, 74, 30, '#f4f6f8', 4); box(g, -34.5, -12.5, 69, 25, '#1f4f9a', 3); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 11px Cairo,sans-serif'; g.fillText('شارع بليس', 0, -1.5); g.font = '900 9px Cairo,sans-serif'; g.fillText('RUE BLISS', 0, 9); g.textAlign = 'start'; }
  if (q.k === 'light') { if (b) g.rotate(-1.2); line(g, [[0, 0], [0, -66]], '#23262e', 5); box(g, -9, -104, 18, 42, '#23262e', 4); const on = b ? -1 : (t / 3 | 0) % 3; ['#ff4a3c', '#ffc23c', '#4fd46c'].forEach((c, i) => ell(g, 0, -96 + i * 13, 5, 5, on === i ? c : '#4a4f5a')); }
  if (q.k === 'shelter') { for (const x of [-50, 50]) line(g, [[x, 0], [x, -66]], '#3b414c', 5); g.save(); if (b) { g.translate(0, 8); g.rotate(.1); } box(g, -60, -76, 120, 10, '#c9252d', 3); g.restore(); if (!b) { box(g, -46, -62, 92, 48, '#a9d6e866'); line(g, [[-36, -24], [-14, -56]], '#ffffff88', 4); box(g, 14, -58, 27, 38, '#fff4df', 2); ell(g, 27, -42, 8, 8, '#ffd040'); } else { poly(g, [[-46, -14], [-46, -52], [-34, -30], [-22, -44], [-14, -14]], '#a9d6e877'); poly(g, [[46, -14], [46, -40], [34, -20]], '#a9d6e877'); [[-20, 3], [0, 5], [18, 2], [32, 5], [-36, 5]].forEach(p => poly(g, [[p[0], p[1]], [p[0] + 7, p[1] - 4], [p[0] + 5, p[1] + 3]], '#cfeaf4')); } box(g, -40, -14, 80, 6, '#8a5a2c', 2); }
  g.restore();
}
function drawItem(g, it, t) {
  if (it.k === 'bench') { g.save(); g.translate(it.x, it.y + 2); g.scale(.62, .62); drawStreet(g, { k: 'bench', x: 0, y: -14 }, 0); g.restore(); return; }
  const y = it.y - 12 - Math.abs(Math.sin(t * 4)) * 7 - (it.hop || 0), x = it.x; ell(g, it.x, it.y, 11, 4, '#00000050');
  if (it.k === 'ball') return bauble(g, x, y, 12);
  if (it.k === 'kibbeh') { g.save(); g.translate(x, y); g.rotate(.4); g.fillStyle = '#7b431d'; g.beginPath(); g.moveTo(-18, 0); g.quadraticCurveTo(0, -17, 18, 0); g.quadraticCurveTo(0, 17, -18, 0); g.fill(); ell(g, -3, -4, 7, 2.4, '#a9683a'); g.restore(); }
  if (it.k === 'falafel') { ell(g, x, y, 11, 10, '#8a5a22'); ell(g, x - 3, y - 3, 5, 4, '#b17a35'); [[4, 2], [-5, 4], [2, -6]].forEach(q => ell(g, x + q[0], y + q[1], 1.4, 1.4, '#4f7a2d')); }
  if (it.k === 'labneh') { ell(g, x, y, 11, 10.5, '#f5f2e6'); ell(g, x + 3, y + 3, 7, 6, '#ddd7c2'); ell(g, x - 1, y - 6.5, 6.5, 3, '#b3a21c'); ell(g, x - 1, y - 7, 5.6, 2.3, '#d8c62f'); line(g, [[x + 3, y - 5.5], [x + 5, y - 1], [x + 4.6, y + 3]], '#d0be2a', 2.2); line(g, [[x - 4, y - 7.4], [x - 1, y - 7.8]], '#fffbd0', 1.2); [[-6, 1], [-1, 6], [7, -5]].forEach(q => ell(g, x + q[0], y + q[1], 1.2, 1.2, '#5e7a3a')); }
  if (it.k === 'olive') { ell(g, x, y, 13, 10, '#66752a'); ell(g, x - 3, y - 3, 5, 3, '#97a84e'); ell(g, x + 11, y, 2.6, 3, '#b3242c'); }
  if (it.k === 'foot') { ell(g, x, y, 12, 12, '#f4f4f4'); star(g, x, y, 6, '#1a1c22'); [[-9, -4], [9, -4], [-5, 9], [6, 9]].forEach(q => ell(g, x + q[0], y + q[1], 2.6, 2.6, '#1a1c22')); }
  if (it.k === 'disco') { ell(g, x, y, 13, 13, '#9fb0cc'); g.save(); g.beginPath(); g.arc(x, y, 13, 0, TAU); g.clip(); for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) if (Math.sin(i * 3 + j * 5 + t * 6) > .1) box(g, x + i * 5, y + j * 5, 4, 4, ['#fff', '#ff8ad0', '#7fd4ff'][(i + j + 9) % 3]); g.restore(); }
  if (it.k === 'cat') { const c = '#c9782e'; ell(g, x, y + 4, 11, 9, c); ell(g, x, y - 8, 8.5, 7.5, c); poly(g, [[x - 8, y - 10], [x - 7, y - 20], [x - 1, y - 14]], c); poly(g, [[x + 8, y - 10], [x + 7, y - 20], [x + 1, y - 14]], c); ell(g, x - 3, y - 9, 1.7, 2.2, '#bff06a'); ell(g, x + 3, y - 9, 1.7, 2.2, '#bff06a'); line(g, [[x + 10, y + 8], [x + 18, y + 2], [x + 17, y - 6]], c, 4); }
}
// labneh trail, drawn in passes over all puddles so they merge: thin oil edge, thick labneh, spoon swirls, oil pooled in the swirls
const wob = (p, n) => Math.sin(p.x * 1.7 + p.y * 2.3 + n * 4.1);
function drawSlick(g, ps) {
  const each = f => ps.forEach(p => { g.globalAlpha = Math.min(1, p.t); f(p, wob(p, 0), wob(p, 1), p.y + wob(p, 1) * 4); g.globalAlpha = 1; });
  each((p, a, b, y) => { ell(g, p.x + 1, y + 2.5, 36 + a * 4, 17.5 + b * 2, '#b3a21c'); ell(g, p.x + a * 28, y + 19, 4.5, 2.3, '#c2b01f'); });
  each((p, a, b, y) => ell(g, p.x, y + 1, 33 + a * 4, 15 + b * 2, '#d6cfb4'));
  each((p, a, b, y) => { ell(g, p.x, y - 1, 32 + a * 4, 13.6 + b * 2, '#fbf8ee'); ell(g, p.x - a * 22, y - 7, 11, 5, '#fbf8ee'); });
  each((p, a, b, y) => { g.strokeStyle = '#ddd6bf'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.ellipse(p.x + a * 3, y - 1, 19, 7.5, 0, .3, Math.PI * 1.25); g.stroke(); });
  each((p, a, b, y) => { const x = p.x + a * 5; for (const [d, c] of [[1, '#b3a21c'], [0, '#d8c62f']]) { ell(g, x, y - 1.5 + d * .6, 13 + b * 3 + d, 4.6 + a + d * .8, c); ell(g, x + (a > 0 ? 9 : -9), y + 1 + d * .6, 7 + d, 3 + d * .7, c); ell(g, x - (a > 0 ? 17 : -17), y + 3 + d * .4, 2.6 + d * .6, 1.4 + d * .5, c); } ell(g, x - 16, y + 4, 1.5, 1, '#6d8a44'); ell(g, x + 6, y - 8, 1.5, 1, '#6d8a44'); });
}
function oilShine(g, p, t) { const a = wob(p, 0), y = p.y + wob(p, 1) * 4, x = p.x + a * 5, s = .5 + .5 * Math.sin(t * 2.6 + p.x * .05); g.globalAlpha = Math.min(1, p.t) * (.3 + s * .5); line(g, [[x - 5, y - 2.4], [x + 1, y - 3]], '#fff3a0', 1.8); if (s > .85) star(g, x + 4, y - 3, 5, '#fffbd0'); g.globalAlpha = 1; }
function drawShield(g, q, t) { const s = q.d[3], h = q.d[0] === 'xmas' ? 62 : 42, a = q.shield < 4 ? .5 + .5 * Math.sin(t * 12) : 1; g.save(); g.translate(q.x, q.y - h * s); g.globalAlpha = .2 * a; ell(g, 0, 0, 58 * s, (h + 18) * s, '#c6e27a'); g.globalAlpha = .95 * a; g.strokeStyle = '#d6f08c'; g.lineWidth = 3.5; g.beginPath(); g.ellipse(0, 0, 58 * s, (h + 18) * s, 0, 0, TAU); g.stroke(); for (let i = 0; i < 8; i++) { const b = t * .8 + i * TAU / 8; ell(g, Math.cos(b) * 58 * s, Math.sin(b) * (h + 18) * s, 7, 3.6, i % 2 ? '#8fb04a' : '#b9d66e', b); } g.restore(); }
function drawCar(g, c) {
  g.save(); g.translate(c.x, c.y); g.scale(c.v > 0 ? 1 : -1, 1); const L = c.len / 2; ell(g, 0, 2, L + 4, 9, '#00000060');
  if (c.bus) { box(g, -L, -52, c.len, 46, '#f0ece0', 6); box(g, -L, -22, c.len, 8, '#b3242c'); for (let i = 0; i < 5; i++) box(g, -L + 8 + i * (c.len - 14) / 5, -45, (c.len - 14) / 5 - 5, 17, '#8fb0c6', 2); }
  else { box(g, -L, -27, c.len, 20, c.c, 7); poly(g, [[-L * .66, -26], [-L * .42, -44], [L * .3, -44], [L * .62, -26]], c.c); poly(g, [[-L * .54, -27], [-L * .36, -40], [-2, -40], [-2, -27]], '#a9c6d8'); poly(g, [[3, -27], [3, -40], [L * .27, -40], [L * .5, -27]], '#a9c6d8'); }
  for (const w of [-L * .58, L * .58]) { ell(g, w, -6, 7.5, 7.5, '#15161a'); ell(g, w, -6, 3, 3, '#9aa1ac'); } box(g, L - 5, -22, 5, 7, '#fff0a8'); box(g, -L, -22, 4, 7, '#ff4a3c'); g.restore();
}
function drawCarV(g, c) { // seen from the front or the back, for the roundabout
  const x = c.x, y = c.y; ell(g, x, y + 2, 28, 9, '#00000060'); for (const k of [-19, 19]) box(g, x + k - 4, y - 12, 8, 14, '#15161a', 2); box(g, x - 23, y - 33, 46, 29, c.c, 7); poly(g, [[x - 19, y - 32], [x - 14, y - 50], [x + 14, y - 50], [x + 19, y - 32]], c.c); poly(g, [[x - 15, y - 33], [x - 11, y - 46], [x + 11, y - 46], [x + 15, y - 33]], '#a9c6d8'); const down = c.vy > 0; for (const k of [-16, 16]) ell(g, x + k, y - 21, 4.5, 4, down ? '#fff0a8' : '#ff4a3c'); box(g, x - 8, y - 16, 16, 6, '#e6e2d2', 1); }
function drawScooter(g, c, t) { g.save(); g.translate(c.x, c.y + Math.sin(t * 20) * .6); g.scale(c.v > 0 ? 1 : -1, 1); ell(g, 0, 2, 26, 6, '#00000060'); for (const w of [-17, 17]) { ell(g, w, -6, 7, 7, '#15161a'); ell(g, w, -6, 2.8, 2.8, '#9aa1ac'); } line(g, [[-17, -10], [4, -10], [14, -24], [17, -8]], '#d8343c', 5); line(g, [[14, -24], [11, -34]], '#3b414c', 3.5); box(g, -29, -42, 20, 20, '#2a8a57', 3); box(g, -29, -34, 20, 4, '#fff4df'); line(g, [[-3, -20], [6, -18], [5, -8]], '#2c3448', 6); line(g, [[-3, -20], [-1, -38]], '#3f5fa8', 11); line(g, [[0, -36], [11, -31]], '#3f5fa8', 4.5); ell(g, 1, -49, 8, 8, '#f4f0e2'); box(g, 2, -51, 8, 5, '#2c3448', 2); ell(g, 19, -24, 3, 3, '#fff0a8'); g.restore(); }
// a pub-goer with a beer. o.n picks the look, o.up is how far the bottle is raised (0 to 1)
const LOOK = [['#d9485f', '#2b3350', '#2b1a12', '#e0ac82'], ['#3f94c4', '#3a3f4a', '#5a3418', '#f0c8a0'], ['#e8a13c', '#27324f', '#17120f', '#c98f63'], ['#5fae7c', '#4a3b52', '#8a5a2a', '#e8bd95'], ['#a06bc4', '#20242e', '#1d1512', '#d9a077']];
function drawFolk(g, x, y, face, t, o) {
  const [top, leg, hair, skin] = LOOK[o.n % 5], w = o.move ? Math.sin(t * 14) : 0, bob = o.move ? Math.abs(w) * 2 : Math.sin(t * 2 + o.n) * .7, long = o.n % 2; g.save(); g.translate(x, y); ell(g, 0, 0, 15, 5, '#00000055'); g.scale(face, 1);
  line(g, [[-4, -20], [-5 + w * 5, -3]], leg, 7); line(g, [[4, -20], [5 - w * 5, -3]], leg, 7); ell(g, -4 + w * 5, -2, 5.5, 3, '#15161a'); ell(g, 7 - w * 5, -2, 5.5, 3, '#15161a'); g.translate(0, -bob);
  if (long) ell(g, -2, -50, 10.5, 14, hair); box(g, -10, -43, 20, 26, top, 7); box(g, -10, -43, 7, 26, '#00000022', 6); line(g, [[-9, -39], [-13, -28], [-8, -22]], top, 5.5);
  ell(g, 1, -53, 8.5, 9.5, skin); g.fillStyle = hair; g.beginPath(); g.arc(0, -55, 9.8, Math.PI * .95, Math.PI * 1.95); g.quadraticCurveTo(4, -58, -9, -52); g.fill(); ell(g, 4, -53, 1.3, 1.6, '#20120a'); ell(g, 0, -53, 1.3, 1.6, '#20120a'); if (o.up) ell(g, 3, -48, 2.6, 2.2, '#7a2a22'); else line(g, [[0, -48.5], [4, -48.5]], '#7a3a2a', 1.4);
  if (o.student) { box(g, -15, -42, 8, 19, ['#c9252d', '#27324f', '#e8c84a'][o.n % 3], 3); line(g, [[-8, -41], [-6, -28]], '#15161a', 2); }
  if (o.n % 5 < 2 && !o.student) { // tarboush, with a tassel that swings when they run
    const q = o.move ? Math.sin(t * 14) * 3 : Math.sin(t * 2 + o.n) * .8; poly(g, [[-9.5, -59], [9.5, -59], [7, -75], [-7, -75]], '#b81f2b'); poly(g, [[-9.5, -59], [-3.5, -59], [-3, -75], [-7, -75]], '#8c1520'); ell(g, 0, -59, 9.5, 2.4, '#a01a25'); ell(g, 0, -75, 7, 2, '#d13440'); line(g, [[0, -75.5], [-7, -74.5], [-10 - q, -66]], '#15161a', 1.6); line(g, [[-10 - q, -67], [-10.5 - q * 1.3, -61]], '#15161a', 3.6); }
  const a = -.5 - o.up * 1.5, hx = 9 + Math.cos(a) * 14, hy = -38 + Math.sin(a) * 14; line(g, [[9, -39], [hx, hy]], top, 5.5); ell(g, hx, hy, 3.4, 3.4, skin);
  if (o.student) box(g, hx - 6, hy - 9, 13, 10, ['#2766a8', '#fff4df', '#2a8a57'][o.n % 3], 1);
  if (!o.empty) { g.translate(hx, hy); g.rotate(o.up * -.5); box(g, -3.6, -9, 7.2, 14, '#3c8a4a', 2); box(g, -1.7, -17, 3.4, 9, '#3c8a4a', 1); box(g, -3.6, -5, 7.2, 6, '#f4e6b8'); box(g, -2, -18.5, 4, 2.4, '#e8c84a'); line(g, [[-1.8, -7.5], [-1.8, 3.5]], '#8fd49a', 1.2); } g.restore();
}
function drawPalm(g, x, y, t) { ell(g, x, y, 16, 5, '#00000050'); line(g, [[x, y], [x + 3, y - 40], [x, y - 84]], '#7b5c38', 8); line(g, [[x + 2, y - 4], [x + 5, y - 42], [x + 2, y - 82]], '#a17e52', 2.5);
  for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI, dx = Math.cos(a) * 42, s = Math.sin(t + i) * 1.5; g.strokeStyle = i % 2 ? '#2d7346' : '#1d5635'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 84); g.quadraticCurveTo(x + dx * .6, y - 98 - Math.sin(a) * 22, x + dx, y - 74 - Math.sin(a) * 24 + s); g.stroke(); } }
function drawLamp(g, x, y) { ell(g, x, y, 9, 3, '#00000050'); line(g, [[x, y], [x, y - 66]], '#20242e', 4); box(g, x - 7, y - 80, 14, 15, '#ffe39a', 3); poly(g, [[x - 10, y - 79], [x, y - 89], [x + 10, y - 79]], '#20242e'); }
function drawYacht(g, x, y, s, t) { g.save(); g.translate(x, y + Math.sin(t * 1.3 + x) * 2); g.rotate(Math.sin(t + x) * .012); g.scale(s, s); ell(g, 0, 8, 74, 12, '#071a3866');
  g.fillStyle = '#f4f6f8'; g.beginPath(); g.moveTo(-68, -14); g.lineTo(76, -18); g.quadraticCurveTo(58, 8, 40, 10); g.lineTo(-58, 10); g.closePath(); g.fill(); poly(g, [[-62, 0], [62, -2], [40, 10], [-58, 10]], '#24477a'); poly(g, [[-48, -14], [-40, -36], [18, -36], [40, -16]], '#dfe5ea'); box(g, -36, -32, 52, 9, '#ffdf90', 3); poly(g, [[-34, -36], [-28, -50], [2, -50], [12, -36]], '#f4f6f8'); line(g, [[-16, -50], [-16, -78]], '#aab4c0', 2.5); g.restore(); }
function drawStatue(g, x, y) { ell(g, x, y, 60, 18, '#00000050'); poly(g, [[x - 52, y - 4], [x + 52, y - 4], [x + 42, y - 34], [x - 42, y - 34]], '#b9a98a'); box(g, x - 56, y - 8, 112, 12, '#d6c7a6', 2); const c = '#4f6e63', h = '#7ba08f';
  const man = (a, b, s, up) => { line(g, [[a - 5 * s, b], [a, b - 24 * s], [a + 6 * s, b]], c, 6 * s); line(g, [[a, b - 24 * s], [a, b - 46 * s]], c, 11 * s); ell(g, a, b - 56 * s, 6 * s, 7 * s, h); line(g, [[a, b - 44 * s], [a + (up ? 14 : -12) * s, b - (up ? 72 : 28) * s]], h, 4.5 * s); line(g, [[a, b - 44 * s], [a + (up ? -12 : 12) * s, b - 30 * s]], c, 4.5 * s); };
  man(x - 12, y - 34, 1.05, 0); man(x + 12, y - 34, 1.25, 1); ell(g, x + 32, y - 73 - 52, 5, 5, h); poly(g, [[x + 25, y - 125], [x + 39, y - 125], [x + 32, y - 140]], h); line(g, [[x - 40, y - 36], [x - 26, y - 44]], c, 9); line(g, [[x + 34, y - 36], [x + 46, y - 42]], c, 9); }
function drawWheel(g, x, y, r, t) { line(g, [[x - 40, y], [x, y - r - 14], [x + 40, y]], '#6d7688', 6); g.strokeStyle = '#c9d2e0'; g.lineWidth = 4; g.beginPath(); g.arc(x, y - r - 14, r, 0, TAU); g.stroke(); g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 10; i++) { const a = t * .25 + i * TAU / 10; g.moveTo(x, y - r - 14); g.lineTo(x + Math.cos(a) * r, y - r - 14 + Math.sin(a) * r); } g.stroke();
  for (let i = 0; i < 10; i++) { const a = t * .25 + i * TAU / 10, X = x + Math.cos(a) * r, Z = y - r - 14 + Math.sin(a) * r; box(g, X - 8, Z, 16, 13, ['#c9252d', '#2766a8', '#2a8a57', '#ffd040'][i % 4], 4); ell(g, X, Z, 3, 3, '#fff0a8'); } }

// ---- pre-rendered buildings and ground ----
const HP = 40;
const NEON = [['BAR', '#ff5fa8'], ['عرق', '#5fe3ff'], ['MEZZE', '#7dff9a'], ['ARAK', '#ffb14a'], ['سهرة', '#ff5fa8'], ['LIVE', '#c79bff']], neon = s => s.sign || NEON[(Math.round(s.r[0] / 230) + (s.r[1] > 600 ? 2 : 0)) % NEON.length];
function buildHouse(s, R) {
  const [, , w, h] = s.r, H = s.H, k = s.k, up = k === 'mosque' ? 190 : k === 'church' ? 130 : k === 'clock' ? 60 : k === 'lighthouse' ? 60 : k === 'college' ? 120 : 24, c = mk((w + HP * 2) * R, (h + H + up + 10) * R), g = c.getContext('2d'); g.scale(R, R); g.translate(HP, up);
  const rand = seeded(s.r[0] * 31 + s.r[1] * 7 + 3), wall = s.c, top = h, win = '#ffd070', dark = '#3b4260';
  const arch = (x, y, a, b, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(x, y + b); g.lineTo(x, y + a / 2); g.arc(x + a / 2, y + a / 2, a / 2, Math.PI, 0); g.lineTo(x + a, y + b); g.fill(); };
  if (k === 'lighthouse') { const x = w / 2, by = h + H; for (let i = 0; i < 8; i++) { const a = 30 - i * 1.6, b = 30 - (i + 1) * 1.6, y0 = by - i * H / 8, y1 = by - (i + 1) * H / 8; poly(g, [[x - a, y0], [x + a, y0], [x + b, y1], [x - b, y1]], i % 2 ? '#23262e' : '#efefef'); poly(g, [[x + a * .3, y0], [x + a, y0], [x + b, y1], [x + b * .3, y1]], '#0000002e'); } box(g, x - 23, h - 6, 46, 8, '#23262e', 2); box(g, x - 13, h - 32, 26, 27, '#fff0b0', 3); poly(g, [[x - 18, h - 31], [x, h - 50], [x + 18, h - 31]], '#c9252d'); return { c, up }; }
  if (k === 'clock') { box(g, 0, h, w, H, wall); box(g, w * .66, h, w * .34, H, '#00000022'); box(g, -5, h + H - 14, w + 10, 14, '#b39d74'); arch(w / 2 - 9, h + H - 48, 18, 34, dark); box(g, -5, h - 6, w + 10, 9, '#efe0bd'); box(g, 5, h - 50, w - 10, 46, wall); box(g, 0, h - 56, w, 8, '#efe0bd'); poly(g, [[4, h - 56], [w / 2, h - 86], [w - 4, h - 56]], '#b39d74'); for (const y of [h - 27, h + 28]) { ell(g, w / 2, y, 17, 17, '#4a3a22'); ell(g, w / 2, y, 14.5, 14.5, '#fff8e2'); line(g, [[w / 2, y], [w / 2, y - 10]], '#222', 2.4); line(g, [[w / 2, y], [w / 2 + 6, y + 3]], '#222', 2.4); } return { c, up }; }
  if (k === 'wall' || k === 'pillar') { box(g, 0, 0, w, h, '#efdfba'); box(g, 0, h, w, H, wall); const r = seeded(s.r[0] + 5); for (let y = 0; y < H; y += 14) for (let x = (y / 14 % 2) * 14; x < w; x += 28) { box(g, x + 1, h + y + 1, Math.min(26, w - x - 1), 12, r() > .6 ? '#c9b185' : '#d3bd91'); } box(g, k === 'wall' ? 0 : -5, h - 5, w + (k === 'wall' ? 0 : 10), 8, '#f6e9c9'); if (k === 'wall') { const n = Math.floor(w / 9); for (let i = 1; i < n; i++) line(g, [[i * w / n, h - 4], [i * w / n, h - 25]], '#2c3a33', 2); line(g, [[2, h - 20], [w - 2, h - 20]], '#2c3a33', 2.5); } else { box(g, w / 2 - 6, h - 22, 12, 14, '#ffe39a', 3); } return { c, up }; }
  if (k === 'college') { // College Hall with its clock tower
    box(g, 0, 0, w, h, '#b0593c'); poly(g, [[0, h], [18, 0], [w - 18, 0], [w, h]], '#c46a48'); for (let i = 1; i < 6; i++) line(g, [[18 - i * 3, i * h / 6], [w - 18 + i * 3, i * h / 6]], '#a5502f', 2); box(g, 0, h, w, H, wall); box(g, -4, h - 5, w + 8, 8, '#f1e2bd'); for (let i = 0; i < 9; i++) if (i !== 4) arch(10 + i * (w - 20) / 9 + 5, h + 16, (w - 20) / 9 - 10, H - 30, i % 3 ? win : dark); const x = w / 2; box(g, x - 25, -58, 50, h + H + 58, '#e3ca95'); box(g, x + 9, -58, 16, h + H + 58, '#00000020'); box(g, x - 30, -62, 60, 8, '#f1e2bd'); arch(x - 9, h + H - 36, 18, 36, '#5b3517'); arch(x - 7, h - 8, 14, 26, win); ell(g, x, -30, 17, 17, '#4a3a22'); ell(g, x, -30, 14.5, 14.5, '#fff8e2'); line(g, [[x, -30], [x, -40]], '#222', 2.4); line(g, [[x, -30], [x + 7, -27]], '#222', 2.4); arch(x - 16, -86, 12, 22, dark); arch(x + 4, -86, 12, 22, dark); poly(g, [[x - 30, -84], [x, -116], [x + 30, -84]], '#b0593c'); return { c, up }; }
  if (k === 'train') { // the old station's rusting locomotive
    const y = h + H; box(g, 4, y - 14, w - 8, 9, '#23262e'); for (let i = 0; i < 12; i++) { ell(g, 26 + i * (w - 52) / 11, y - 7, 11, 11, '#1a1c22'); ell(g, 26 + i * (w - 52) / 11, y - 7, 5, 5, '#6b5148'); }
    box(g, 0, y - 62, w * .56, 48, wall, 5); box(g, 0, y - 62, w * .56, 9, '#5a201c', 4); for (let i = 0; i < 6; i++) box(g, 14 + i * w * .09, y - 48, w * .062, 19, i % 3 === 1 ? win : '#2c3448', 2); box(g, w * .58, y - 52, w * .36, 36, '#2f343d', 16); box(g, w * .58, y - 70, w * .1, 54, '#3b414c', 3); box(g, w * .6, y - 62, w * .06, 16, win, 2); poly(g, [[w * .86, y - 50], [w * .85, y - 78], [w * .91, y - 78], [w * .9, y - 50]], '#2f343d'); for (const q of [.7, .76, .82]) box(g, w * q, y - 52, 4, 36, '#8a4a30'); ell(g, w * .945, y - 36, 7, 7, '#ffe9a0'); poly(g, [[w * .94, y - 14], [w, y - 4], [w * .94, y - 4]], '#8a4a30'); return { c, up }; }
  if (k === 'edl') { // the electricity company: a grey slab where hardly any light works
    box(g, 0, 0, w, h, '#9a9da3'); box(g, 8, 8, w - 16, h - 16, '#83868d'); for (let i = 0; i < 5; i++) box(g, 24 + i * 64, 30, 40, 30, '#6b6e75'); line(g, [[w - 60, 130], [w - 60, 60]], '#5a5d64', 4); line(g, [[w - 78, 82], [w - 42, 82]], '#5a5d64', 3); box(g, 0, h, w, H, '#b3b5b8'); for (let r = 0; r < 4; r++) for (let i = 0; i < 14; i++) { box(g, 9 + i * (w - 18) / 14, h + 32 + r * 21, (w - 18) / 14 - 5, 14, i === 9 && r === 1 ? win : '#2c3448'); } for (let i = 0; i <= 14; i++) box(g, 6 + i * (w - 18) / 14, h + 28, 3, H - 28, '#d2d3d4'); box(g, 0, h, w, 26, '#5b5f68'); g.fillStyle = '#e9ebee'; g.font = '700 17px Cairo,sans-serif'; g.textAlign = 'center'; g.fillText('كهرباء لبنان', w * .3, h + 19); g.fillText('ELECTRICITY', w * .72, h + 19); g.textAlign = 'start'; return { c, up }; }
  if (k === 'mall') { box(g, 0, 0, w, h, '#b9c3cb'); box(g, 8, 8, w - 16, h - 16, '#9ba8b3'); box(g, w * .2, h * .2, w * .6, h * .56, '#e7eef2', 40); const z = g.createLinearGradient(w * .2, 0, w * .8, h * .7); z.addColorStop(0, '#9fd3ea'); z.addColorStop(1, '#ffd98a'); g.fillStyle = z; g.beginPath(); g.roundRect(w * .2 + 7, h * .2 + 7, w * .6 - 14, h * .56 - 14, 34); g.fill(); g.strokeStyle = '#f6fafc'; g.lineWidth = 3; g.beginPath(); for (let i = 1; i < 9; i++) { const x = w * (.2 + i * .6 / 9); g.moveTo(x, h * .2 + 8); g.lineTo(x, h * .76 - 8); } g.moveTo(w * .21, h * .48); g.lineTo(w * .79, h * .48); g.stroke();
    box(g, 0, h, w, H, '#d9e0e4'); for (let i = 0; i < 9; i++) for (let r = 0; r < 2; r++) box(g, 10 + i * (w - 20) / 9, h + 12 + r * 48, (w - 20) / 9 - 7, r ? 50 : 40, r && i === 4 ? '#7a4a2a' : (i + r) % 3 ? win : '#8fb9d0', 2); for (let i = 0; i < 7; i++) star(g, 40 + i * (w - 80) / 6, h + 4, 12, i % 2 ? '#ff6a5e' : '#ffd95a'); box(g, w / 2 - 34, h + 54, 68, 7, '#c9252d'); return { c, up }; }
  box(g, 0, 0, w, h, k === 'mosque' ? '#e6d2a4' : '#a88f78'); box(g, 6, 6, w - 12, h - 12, k === 'mosque' ? '#d9c290' : '#8f7966');
  if (k === 'house' || k === 'bar') { g.strokeStyle = '#ffffff22'; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12); for (let i = 0; i < w / 70; i++) { const x = 18 + rand() * (w - 60), y = 14 + rand() * (h - 44); if (rand() > .5) { box(g, x, y, 24, 17, '#6f7f8e', 3); ell(g, x + 12, y + 2, 12, 5, '#9fb0be'); } else { box(g, x, y, 28, 20, '#5e5048'); box(g, x + 3, y + 3, 22, 14, '#2f4d78'); } } }
  const q = g.createLinearGradient(0, h, 0, h + H); q.addColorStop(0, wall); q.addColorStop(1, '#8b6f55'); g.fillStyle = q; g.fillRect(0, h, w, H); box(g, -4, h - 5, w + 8, 8, '#eedfbe', 1);
  if (k === 'mosque') {
    for (let i = 0; i < 9; i++) arch(16 + i * (w - 32) / 9 + 6, h + 18, (w - 32) / 9 - 12, H - 18, i === 4 ? win : '#6b5330'); const dome = (x, y, r) => { box(g, x - r, y - 5, r * 2, 18, '#e9d6a8'); for (let i = 0; i < 7; i++) box(g, x - r + 4 + i * (r * 2 - 6) / 7, y, 4, 8, win); const z = g.createLinearGradient(x - r, 0, x + r, 0); z.addColorStop(0, '#5ea7d8'); z.addColorStop(1, '#1c4f86'); g.fillStyle = z; g.beginPath(); g.moveTo(x - r, y - 5); g.bezierCurveTo(x - r * 1.12, y - r * .95, x - r * .35, y - r * 1.15, x, y - r * 1.42); g.bezierCurveTo(x + r * .35, y - r * 1.15, x + r * 1.12, y - r * .95, x + r, y - 5); g.fill(); line(g, [[x, y - r * 1.42], [x, y - r * 1.42 - 13]], '#ffd040', 2.5); };
    dome(w * .27, h * .5, 27); dome(w * .73, h * .5, 27); dome(w / 2, h * .55, 60); const min = x => { box(g, x - 8, -70, 16, h + 70, '#e2cb98'); box(g, x + 2, -70, 6, h + 70, '#00000022'); box(g, x - 12, -34, 24, 6, '#f2e2bb'); box(g, x - 12, -74, 24, 6, '#f2e2bb'); poly(g, [[x - 8, -74], [x, -126], [x + 8, -74]], '#2f74ac'); }; min(14); min(w - 14); }
  else if (k === 'church') { poly(g, [[0, h], [w / 2 - 12, h - 62], [w - 60, h]], '#eedfbe'); ell(g, w / 2 - 28, h - 18, 13, 13, dark); ell(g, w / 2 - 28, h - 18, 9, 9, win); for (let i = 0; i < 3; i++) arch(18 + i * 46, h + 16, 28, H - 16, i === 1 ? '#5b3517' : win); box(g, w - 50, -44, 44, h + H + 44, '#e0c593'); box(g, w - 20, -44, 14, h + H + 44, '#00000022'); arch(w - 38, -28, 20, 32, dark); poly(g, [[w - 54, -44], [w - 28, -82], [w - 2, -44]], '#a8452f'); line(g, [[w - 28, -82], [w - 28, -106]], '#f2ecd8', 3.5); line(g, [[w - 36, -97], [w - 20, -97]], '#f2ecd8', 3.5); }
  else { const n = Math.max(2, Math.floor(w / 38)), gap = w / n; for (let i = 0; i < n; i++) { const lit = rand() > .42; if (H >= 70) arch(i * gap + gap / 2 - 7, h + 11, 14, 22, lit ? win : dark); const y = H >= 70 ? h + H - 36 : h + 12, b = H >= 70 ? 36 : H - 12; arch(i * gap + gap / 2 - 11, y, 22, b, rand() > .5 ? win : '#4b3a34'); if (i % 3 === 1) for (let j = 0; j < 4; j++) box(g, i * gap + gap / 2 - 20 + j * 10, y - 6, 10, 9, j % 2 ? '#fff4df' : '#b3242c'); } g.strokeStyle = '#2d3a2f'; g.lineWidth = 1.5; for (let i = 0; i < w / 24; i++) ell(g, 10 + i * 24, h + 6 + Math.sin(i * 1.2) * 3, 2.4, 2.4, [win, '#ff6a5e', '#8bd8ff'][i % 3]); }
  if (k === 'bar') { const [txt, col] = neon(s); g.font = '900 30px Cairo,sans-serif'; g.textAlign = 'center'; const tw = g.measureText(txt).width; line(g, [[w / 2 - tw / 2, h - 4], [w / 2 - tw / 2, h - 20]], '#23262e', 3); line(g, [[w / 2 + tw / 2, h - 4], [w / 2 + tw / 2, h - 20]], '#23262e', 3); box(g, w / 2 - tw / 2 - 13, h - 46, tw + 26, 36, '#151827', 7); g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); g.roundRect(w / 2 - tw / 2 - 10, h - 43, tw + 20, 30, 6); g.stroke(); g.fillStyle = col; g.fillText(txt, w / 2, h - 18); g.textAlign = 'start'; }
  return { c, up };
}
function water(g, x, y, w, h) { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#0d2b57'); q.addColorStop(1, '#1b6480'); g.fillStyle = q; g.fillRect(x, y, w, h); const r = seeded(77); for (let i = 0; i < w * h / 9000; i++) { const a = x + r() * w, b = y + r() * h, l = 14 + r() * 34; g.strokeStyle = r() > .5 ? '#ffffff1c' : '#04163a40'; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + l / 2, b - 5, a + l, b); g.stroke(); } }
function planks(g, [x, y, w, h]) { box(g, x, y + 12, w, h, '#2c1c10'); box(g, x, y, w, h, '#9a7146'); g.fillStyle = '#6e4c2a'; if (h > w) for (let i = 0; i < h; i += 14) g.fillRect(x, y + i, w, 2); else for (let i = 0; i < w; i += 14) g.fillRect(x + i, y, 2, h); g.strokeStyle = '#c59a66'; g.lineWidth = 3; g.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); }
function tiles(g, x, y, w, h, a, b, s = 40) { box(g, x, y, w, h, a); const r = seeded(9); g.fillStyle = b; for (let i = 0; i * s < w; i++) for (let j = 0; j * s < h; j++) { if ((i + j) % 2) g.fillRect(x + i * s, y + j * s, Math.min(s, w - i * s), Math.min(s, h - j * s)); else if (r() > .85) { g.fillStyle = '#0000000d'; g.fillRect(x + i * s, y + j * s, s, s); g.fillStyle = b; } } }
function rail(g, y, W, gaps = []) { const no = x => gaps.some(q => x > q[0] && x < q[1]); for (let x = 0; x < W; x += 24) if (!no(x) && !no(x + 24)) { line(g, [[x, y], [x, y - 20]], '#7fa3bd', 3); line(g, [[x, y - 19], [x + 24, y - 19]], '#a9c8dc', 3); line(g, [[x, y - 9], [x + 24, y - 9]], '#7fa3bd', 2); } }
// Raouché's rocks. x, y, rx, ry is the walkable top; d is the cliff height. Rock 0 is the famous one, with the arch.
function seaRock(g, x, y, rx, ry, d, i) {
  const r = seeded(11 + i * 7), foot = i === 1 ? .74 : .93, half = s => rx * (s < .12 ? 1 + s * .25 : 1.03 - (1.03 - foot) * ((s - .12) / .88) ** 1.3), edge = (u, s) => y + ry * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - s * .55) + d * s, base = y + d + ry * .45;
  const side = [[], []]; for (let k = 0; k <= 13; k++) for (const n of [0, 1]) side[n].push([x + (n ? 1 : -1) * (half(k / 13) + (k ? r() * 15 - 6 : 0)), y + d * k / 13]);
  for (const [m, c] of [[1.16, '#ffffff1f'], [1.08, '#ffffff40']]) ell(g, x, y + d + 8, rx * foot * m, ry * .62 * m, c);
  g.save(); g.beginPath(); side[0].forEach((p, k) => k ? g.lineTo(...p) : g.moveTo(...p)); for (let u = -1; u <= 1.001; u += .1) g.lineTo(x + u * half(1), edge(u, 1) + r() * 7); side[1].reverse().forEach(p => g.lineTo(...p)); g.closePath(); g.clip();
  // limestone layers
  const cols = ['#e2cda3', '#d2b888', '#dcc497', '#c2a474', '#d8be90', '#b99a6b', '#cfb585']; let s = 0, n = 0; box(g, x - rx * 1.2, y, rx * 2.4, d + ry * 2, '#cdb384');
  while (s < 1) { const h = .035 + r() * .06, ph = r() * 9; g.fillStyle = cols[n++ % 7]; g.beginPath(); for (let u = -1.1; u <= 1.11; u += .1) g.lineTo(x + u * rx, edge(u, s) + Math.sin(u * 7 + ph) * 4); for (let u = 1.1; u >= -1.11; u -= .1) g.lineTo(x + u * rx, edge(u, s + h) + 14); g.fill(); g.strokeStyle = '#80654099'; g.lineWidth = 2.2; g.beginPath(); for (let u = -1.1; u <= 1.11; u += .05) g.lineTo(x + u * rx, edge(u, s) + Math.sin(u * 7 + ph) * 4 + r() * 3); g.stroke(); s += h; }
  // cracks, hollows and scrub clinging to the face
  for (let j = 0; j < rx / 9; j++) { const u = r() * 1.8 - .9, t = r() * .6; let px = x + u * rx, py = edge(u, t); const pts = [[px, py]]; for (let q = 0; q < 4; q++) pts.push([px += r() * 14 - 7, py += 14 + r() * 22]); line(g, pts, '#6f563799', 2 + r() * 2.5); }
  for (let j = 0; j < rx / 16; j++) { const u = r() * 1.7 - .85, t = .12 + r() * .7; ell(g, x + u * rx, edge(u, t), 5 + r() * 11, 4 + r() * 6, '#6b533688'); }
  for (let j = 0; j < rx / 14; j++) { const u = r() * 1.9 - .95; ell(g, x + u * rx, edge(u, r() * .13), 9 + r() * 13, 6 + r() * 7, '#4d6e3b'); }
  const sh = g.createLinearGradient(x - rx, 0, x + rx, 0); sh.addColorStop(0, '#fff2cc40'); sh.addColorStop(.4, '#00000000'); sh.addColorStop(.72, '#2a1a0a38'); sh.addColorStop(1, '#2a1a0a80'); g.fillStyle = sh; g.fillRect(x - rx * 1.2, y, rx * 2.4, d + ry * 2);
  g.fillStyle = '#3d3324aa'; g.beginPath(); for (let u = -1.1; u <= 1.11; u += .05) g.lineTo(x + u * rx, edge(u, .94) + r() * 6); g.lineTo(x + rx * 1.2, base + ry); g.lineTo(x - rx * 1.2, base + ry); g.fill(); // wet line
  if (!i) { // the arch: tall, pointed, leaning a little, with the far wall of the tunnel showing on the right
    const ax = x + 2, B = base + 30, arch = (o, m) => { g.beginPath(); [[-72, 0], [-66, -58], [-70, -96], [-50, -142], [-30, -178], [2, -204], [26, -186], [44, -146], [60, -104], [58, -52], [70, 0]].forEach(([p, q], k) => k ? g.lineTo(ax + p * m + o, B + q * m) : g.moveTo(ax + p * m + o, B + q * m)); g.closePath(); };
    arch(0, 1.09); g.fillStyle = '#8a6d46'; g.fill(); arch(0, 1); g.fillStyle = '#4b3a27'; g.fill(); g.save(); arch(0, 1); g.clip(); arch(-22, .94); const w = g.createLinearGradient(0, B - 200, 0, B); w.addColorStop(0, '#3f78a0'); w.addColorStop(.5, '#2c6488'); w.addColorStop(1, '#164a66'); g.fillStyle = w; g.fill(); for (let j = 0; j < 13; j++) { const a = ax - 78 + r() * 100, q = B - r() * 105; line(g, [[a, q], [a + 14 + r() * 18, q]], '#ffffff3d', 2); } for (let j = 0; j < 8; j++) line(g, [[ax + 34 + r() * 26, B - 20 - j * 19], [ax + 74, B - 26 - j * 19]], '#7d6240', 3); g.restore();
    ell(g, x - 160, y + 232, 62, 58, '#fff0b8'); g.save(); g.translate(x - 162, y + 229); g.rotate(.7); scissors(g, 0, 0, 1, '#5a4a34', .32); g.restore();
  }
  g.restore();
  for (let j = 0; j < 15; j++) { const u = r() * 2 - 1; if (!i && Math.abs(u * half(1)) < 74) continue; const px = x + u * half(1), py = edge(u, 1) + 2; ell(g, px, py + 5, 20 + r() * 12, 5, '#ffffff66'); if (r() > .45) { ell(g, px, py, 9 + r() * 10, 6 + r() * 4, '#6a5a43'); ell(g, px - 2, py - 3, 6 + r() * 5, 3, '#a08a64'); } }
  // ragged top: bare limestone rim, then scrub
  const top = (m, c, j) => { g.fillStyle = c; g.beginPath(); for (let q = 0; q < 46; q++) { const t = q / 46 * TAU, k = m + r() * j; g.lineTo(x + Math.cos(t) * rx * k, y + Math.sin(t) * ry * k); } g.fill(); };
  top(1, '#e9d8b2', .045); top(.9, '#53763f', .055); g.save(); g.translate(0, -3); top(.82, '#648a4c', .07); g.restore();
  for (let j = 0; j < rx / 24; j++) { const t = r() * TAU, q = .55 + r() * .35; ell(g, x + Math.cos(t) * rx * q, y + Math.sin(t) * ry * q, 8 + r() * 12, 4 + r() * 4, '#cdbb93'); }
  for (let j = 0; j < 46; j++) { const t = r() * TAU, q = Math.sqrt(r()) * .82, a = x + Math.cos(t) * rx * q, b = y + Math.sin(t) * ry * q; line(g, [[a, b], [a + 3, b - 7]], '#86a862', 2); }
}
function buildGround(L, R) {
  const c = mk(L.W * R, L.H * R), g = c.getContext('2d'); g.scale(R, R); const { W, H } = L;
  if (L.ground === 'plaza') { tiles(g, 0, 0, W, H, '#b39a76', '#a98f6b', 44); box(g, 540, 480, 720, 460, '#c9b48e', 20); g.strokeStyle = '#8f7550'; g.lineWidth = 6; g.strokeRect(556, 496, 688, 428); ell(g, 560, 740, 96, 44, '#7c2a2c'); ell(g, 560, 740, 84, 37, '#a8343a'); const [x, y, w, h] = L.road; box(g, x - 10, y, w + 20, h, '#d8c8a6'); box(g, x, y, w, h, '#3c414d'); for (let i = y; i < y + h; i += 56) box(g, x + w / 2 - 3, i, 6, 30, '#e6e2d2'); for (let i = 0; i < 7; i++) box(g, x + 6 + i * 22, 700, 14, 60, '#e6e2d2'); }
  if (L.ground === 'star') { tiles(g, 0, 0, W, H, '#a8957a', '#9d8a6f', 36); const x = 900, y = 750; for (let r = 330; r > 40; r -= 48) ell(g, x, y, r, r * .92, (r / 48 | 0) % 2 ? '#c4ae88' : '#b39c76'); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(g, [[x, y], [x + Math.cos(a) * 320, y + Math.sin(a) * 294]], '#8f7752', 5); } }
  if (L.ground === 'dock') { water(g, 0, 0, W, 800); tiles(g, 0, 800, W, 460, '#b28a5b', '#a97f50', 40); for (let y = 800; y < 1260; y += 20) box(g, 0, y, W, 2, '#7d5a34'); box(g, 0, 794, W, 12, '#dccaa4'); tiles(g, 0, 1260, W, 180, '#6e7280', '#686c7a', 60); box(g, 0, 1256, W, 8, '#d0c5ac'); L.floors.forEach(f => planks(g, f)); }
  if (L.ground === 'corniche') { water(g, 0, 0, W, 250); for (let i = 0; i < W; i += 70) { ell(g, i + 20, 246 + (i % 3) * 4, 46, 20, '#5d5347'); ell(g, i + 14, 240, 30, 12, '#7d705f'); } tiles(g, 0, 250, W, 230, '#c7b18b', '#bca57d', 42); rail(g, 256, W); box(g, 0, 476, W, 10, '#e6dabb'); box(g, 0, 486, W, 290, '#393e4a'); box(g, 0, 596, W, 56, '#3f6b45'); box(g, 0, 594, W, 6, '#e6dabb'); box(g, 0, 650, W, 6, '#e6dabb'); for (let x = 0; x < W; x += 70) { box(g, x, 546, 38, 5, '#e6e2d2'); box(g, x, 708, 38, 5, '#e6e2d2'); } for (const x of [380, 1080, 1820]) for (let j = 0; j < 6; j++) { box(g, x + j * 24, 490, 14, 102, '#e6e2d2'); box(g, x + j * 24, 658, 14, 114, '#e6e2d2'); } box(g, 0, 772, W, 10, '#e6dabb'); tiles(g, 0, 782, W, H - 782, '#a8957a', '#9d8a6f', 42); }
  if (L.ground === 'mar') {
    tiles(g, 0, 0, W, 330, '#9d8c74', '#93826a', 40); tiles(g, 0, 330, W, 260, '#a8957a', '#9d8a6f', 40); const pal = ['#d94f5c', '#e88a3c', '#e8c84a', '#4fae74', '#3f94c4', '#7d63b8', '#d468a0'];
    for (const [j, x] of [560, 1200, 1840].entries()) { for (let i = 0; i < 14; i++) { box(g, x, 310 + i * 14, 120, 14, pal[(i + j * 2) % 7]); box(g, x, 321 + i * 14, 120, 3, '#00000038'); for (let q = 0; q < 4; q++) { g.fillStyle = '#ffffff44'; g.fillRect(x + ((q * 30 + i * 11 + j * 7) % 112), 312 + i * 14, 8, 8); } } box(g, x - 6, 308, 6, 200, '#d8c8a6'); box(g, x + 120, 308, 6, 200, '#d8c8a6'); }
    box(g, 0, 604, W, 8, '#d8c8a6'); box(g, 0, 612, W, 138, '#353945'); for (let x = 0; x < W; x += 64) box(g, x, 678, 34, 5, '#e6e2d2'); for (const x of [600, 1240, 1880]) for (let j = 0; j < 5; j++) box(g, x + j * 22 - 20, 616, 13, 130, '#e6e2d2'); box(g, 0, 750, W, 8, '#d8c8a6'); tiles(g, 0, 758, W, 330, '#a8957a', '#9d8a6f', 40);
    box(g, 0, 1088, W, H - 1088, '#6b6355'); const r = seeded(21); for (let i = 0; i < 700; i++) ell(g, r() * W, 1090 + r() * (H - 1090), 2 + r() * 3, 1.5 + r() * 2, r() > .5 ? '#7d7464' : '#575044'); for (let x = 0; x < W; x += 26) box(g, x, 1202, 11, 44, '#4a3524'); box(g, 0, 1208, W, 5, '#a3a8b0'); box(g, 0, 1232, W, 5, '#a3a8b0'); for (let i = 0; i < 60; i++) { const x = r() * W, y = 1100 + r() * 210; line(g, [[x, y], [x - 4, y - 11]], '#6f8a4a', 2.5); line(g, [[x, y], [x + 4, y - 9]], '#84a058', 2.5); } }
  if (L.ground === 'sassine') {
    tiles(g, 0, 0, W, H, '#b5a285', '#ab977a', 42); const [x, y] = L.ring, kerb = '#e2d5b6', road = '#383d49'; box(g, 852, 0, 196, H, kerb); box(g, 0, 682, W, 196, kerb); ell(g, x, y, 438, 328, kerb); box(g, 860, 0, 180, H, road); box(g, 0, 690, W, 180, road); ell(g, x, y, 430, 320, road);
    for (let i = 0; i < 40; i++) if (i % 2) { g.strokeStyle = '#e6e2d2'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, 340, 245, 0, i * TAU / 40, (i + .8) * TAU / 40); g.stroke(); } for (let i = 0; i < 8; i++) { box(g, 868 + i * 21, 400, 13, 44, '#e6e2d2'); box(g, 868 + i * 21, 1116, 13, 44, '#e6e2d2'); box(g, 455, 698 + i * 21, 44, 13, '#e6e2d2'); box(g, 1401, 698 + i * 21, 44, 13, '#e6e2d2'); } for (const q of [20, 100, 180, 260, 1220, 1300, 1380, 1460]) box(g, 947, q, 6, 40, '#e6e2d2'); for (const q of [30, 120, 210, 300, 390, 1470, 1560, 1650, 1740, 1830]) box(g, q, 777, 44, 6, '#e6e2d2');
    ell(g, x, y, 256, 176, kerb); ell(g, x, y, 246, 167, '#4f7a4a'); ell(g, x, y, 214, 140, '#c9b48e'); ell(g, x, y + 40, 128, 58, '#8c2429'); ell(g, x, y + 40, 116, 50, '#b3353b'); for (let i = 0; i < 44; i++) { const a = i * TAU / 44; ell(g, x + Math.cos(a) * 230, y + Math.sin(a) * 154, 4, 4, ['#ffd95a', '#ff6a5e', '#8bd8ff', '#ffffff'][i % 4]); } }
  if (L.ground === 'bliss') {
    const r = seeded(31); box(g, 0, 0, W, 285, '#4f7d47'); for (let i = 0; i < 420; i++) { const x = r() * W, y = r() * 270; line(g, [[x, y], [x + 2, y - 7]], r() > .5 ? '#6c9a58' : '#41693c', 2); } for (const [x, w] of [[1140, 120], [360, 80], [2000, 80]]) tiles(g, x, 60, w, 230, '#d6c4a0', '#c9b58e', 20); tiles(g, 0, 60, W, 34, '#d6c4a0', '#c9b58e', 17); tiles(g, 540, 170, 340, 30, '#d6c4a0', '#c9b58e', 15);
    tiles(g, 0, 280, W, 150, '#b7a487', '#ac997b', 38); box(g, 0, 422, W, 9, '#e2d5b6'); box(g, 0, 431, W, 148, '#373c48'); for (let x = 0; x < W; x += 66) box(g, x, 502, 36, 5, '#e6e2d2'); for (const x of [380, 1200, 2020]) for (let j = 0; j < 6; j++) box(g, x + j * 22 - 56, 436, 13, 138, '#e6e2d2'); box(g, 0, 579, W, 9, '#e2d5b6'); tiles(g, 0, 588, W, 342, '#b7a487', '#ac997b', 38); tiles(g, 0, 930, W, H - 930, '#8f8371', '#867a68', 44); }
  if (L.ground === 'raouche') { water(g, 0, 0, W, 990); L.rocks.forEach((k, i) => seaRock(g, ...k, [300, 330, 210][i], i)); L.floors.forEach(f => { planks(g, f); const v = f[3] > f[2]; for (let i = 10; i < (v ? f[3] : f[2]); i += 26) for (const s of [0, 1]) ell(g, v ? f[0] + s * f[2] : f[0] + i, v ? f[1] + i : f[1] + s * f[3], 3.4, 3.4, ['#ffd95a', '#ff6a5e', '#8bd8ff'][(i / 26 | 0) % 3]); });
    tiles(g, 0, 980, W, H - 980, '#c7b18b', '#bca57d', 42); box(g, 0, 976, W, 12, '#8d7a5b'); rail(g, 990, W, [[636, 724], [1596, 1684]]); box(g, 0, 1440, W, 60, '#393e4a'); }
  return c;
}

// ---- title poster ----
let sky; 
function drawTitle(g, W, H, t) {
  const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#071130'); q.addColorStop(.6, '#1c3a6b'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  const r = seeded(42), hz = H * (W < 600 ? .39 : .5), u = Math.min(W / 1000, H / 620); for (let i = 0; i < 130; i++) { const x = r() * W, y = r() * hz; ell(g, x, y, .6 + r() * 1.2, .6 + r() * 1.2, `rgba(255,255,255,${(.45 + .4 * Math.sin(t * 2 + i)).toFixed(2)})`); }
  const mx = W - 74 * u, my = 78 * u; g.save(); g.beginPath(); g.rect(0, 0, W, H); g.arc(mx - 15 * u, my - 9 * u, 31 * u, 0, TAU, true); g.clip('evenodd'); ell(g, mx, my, 35 * u, 35 * u, '#fdf0c4'); g.restore();
  g.fillStyle = '#15294f'; g.beginPath(); g.moveTo(W * .4, hz); for (let i = 0; i <= 12; i++) g.lineTo(W * (.4 + i * .05), hz - (14 + 26 * Math.sin(i * .9 + 1) ** 2 + i * 3) * u); g.lineTo(W, hz); g.fill(); for (let i = 0; i < 90; i++) ell(g, W * (.5 + r() * .5), hz - r() * 34 * u, 1.2, 1.2, '#ffc861');
  const s = g.createLinearGradient(0, hz, 0, H); s.addColorStop(0, '#12305a'); s.addColorStop(1, '#0c4a63'); g.fillStyle = s; g.fillRect(0, hz, W, H); for (let i = 0; i < 60; i++) { const x = r() * W, y = hz + r() * (H - hz); line(g, [[x + Math.sin(t + i) * 6, y], [x + 30 + Math.sin(t + i) * 6, y]], '#ffffff16', 2); }
  // city
  for (let i = 0; i < 17; i++) { const w = (26 + r() * 28) * u, h = (50 + r() * 120) * u, x = W * .62 + i * W * .025, y = hz + (18 + i * 4) * u; box(g, x, y - h, w, h + 60 * u, ['#6e5f58', '#8a745f', '#4c5670', '#a08664'][i % 4]); box(g, x + w * .7, y - h, w * .3, h + 60 * u, '#0000002e'); for (let a = 0; a < 3; a++) for (let b = 0; b < h / (15 * u); b++) if (r() > .45) box(g, x + (a + .5) * w / 3.4, y - h + (b + .5) * 14 * u, 4.5 * u, 6.5 * u, '#ffd070'); }
  g.fillStyle = '#c0a67c'; g.beginPath(); g.moveTo(W, hz + 60 * u); g.quadraticCurveTo(W * .62, hz + 70 * u, W * .5, H); g.lineTo(W, H); g.fill(); g.fillStyle = '#383d49'; g.beginPath(); g.moveTo(W, hz + 92 * u); g.quadraticCurveTo(W * .7, hz + 110 * u, W * .59, H); g.lineTo(W, H); g.fill();
  // rocks
  const rock = (x, y, w, h, arch) => { g.save(); g.translate(x, y); g.beginPath(); g.moveTo(-w * .5, 0); g.bezierCurveTo(-w * .4, -h * .4, -w * .52, -h * .8, -w * .36, -h * .95); g.quadraticCurveTo(0, -h * 1.12, w * .4, -h * .92); g.bezierCurveTo(w * .52, -h * .6, w * .42, -h * .3, w * .54, 0); if (arch) { g.lineTo(w * .3, 0); g.quadraticCurveTo(w * .2, -h * .5, w * .06, -h * .42); g.quadraticCurveTo(-.02 * w, -h * .3, 0, 0); } g.closePath(); g.fillStyle = '#c3aa82'; g.fill(); g.clip(); box(g, w * .24, -h * 1.2, w * .5, h * 1.3, '#00000038'); for (let i = 0; i < 16; i++) { const a = -w * .5 + r() * w, b = -h * r(); line(g, [[a, b], [a + w * .1, b + 3]], '#8b7351', 2.5 * u); } ell(g, 0, -h, w * .5, h * .12, '#557a45'); g.restore(); };
  const rx = Math.max(130 * u, W * .15), ry = hz + 90 * u, rw = 210 * u, rh = 165 * u, fy = H * (W < 600 ? .32 : .37) + Math.sin(t * 1.6) * 6 * u, fx = W * .56, fs = 1.5 * u;
  rock(rx + rw * .92, ry + 6 * u, 74 * u, 130 * u); rock(rx, ry, rw, rh, 1);
  const n = [fx - 41 * fs, fy - 53 * fs], cx = rx - rw * .2, cy = ry - rh * .5; g.save(); g.globalCompositeOperation = 'lighter'; const z = g.createLinearGradient(n[0], n[1], cx, cy); z.addColorStop(0, '#ffe27acc'); z.addColorStop(1, '#ffd04033'); poly(g, [n, [cx + 4 * u, cy - 42 * u], [cx + 34 * u, cy + 34 * u]], z); g.restore();
  ell(g, cx, cy, 38 * u, 42 * u, '#ffeeb0'); g.save(); g.translate(cx, cy - 2 * u); g.rotate(.7); scissors(g, 0, 0, .72 * u, '#4d3d28', .28 + Math.sin(t * 3) * .12); g.restore();
  g.save(); g.translate(fx, fy); g.scale(fs, fs); drawRudolf(g, 0, 0, -1, t, { fly: 1, got: 0 }); glow(g, LT.nose, -41, -53, 34, .7); g.restore();
  // crew on the promenade
  const by = hz + 178 * u, k = 1.35 * u; [['w', .73], ['y', .82], ['b', .91]].forEach(([c, x], i) => { drawHench(g, W * x, by + i % 2 * 12 * u, c, t + i, { torch: 1, s: k }); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, LT.fire, W * x + 22 * k, by - 66 * k, 46 * u, .5); g.restore(); });
}
