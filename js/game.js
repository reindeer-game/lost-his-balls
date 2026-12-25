// This game only runs at its own address.
if (location.hostname !== "reindeer-game.github.io") {
  const home = "https://reindeer-game.github.io/lost-his-balls/", a = document.createElement('a'), box = document.createElement('main'), line = t => { const p = document.createElement('p'); p.dir = 'auto'; p.textContent = t; box.append(p); };
  box.style.cssText = 'min-height:100vh;display:grid;place-content:center;gap:14px;padding:24px;text-align:center;font-size:20px';
  line('This copy of the game has lost its balls too. The real one is here:'); line('هالنسخة كمان ضيّعت بيضاتها. اللعبة الأصلية هون:');
  a.href = home; a.textContent = home.replace('https://', ''); a.style.cssText = 'color:#ffd25a;font-weight:900;overflow-wrap:anywhere'; box.append(a);
  document.body.replaceChildren(box); document.body.style.overflow = 'auto';
  throw new Error('Play the original at ' + home);
}
const $ = id => document.getElementById(id), cv = $('c'), ctx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let store = {}; try { store = JSON.parse(localStorage.getItem('rudolf') || '{}'); } catch { }
const save = () => { try { localStorage.setItem('rudolf', JSON.stringify(store)); } catch { } };
store.stars ||= [];
// v2 slotted Bliss Street and Mar Mikhael in as levels 4 and 5: move older Corniche and Raouché stars along
if (!store.v) { const s = store.stars; if (s.length > 3) store.stars = [s[0], s[1], s[2], 0, 0, s[3] || 0, s[4] || 0]; store.v = 2; save(); }
let G = null, mode = 'title', pick = 0, T = 0, VW, VH, DPR, Z, lightC = mk(8, 8), lg = lightC.getContext('2d');
const keys = {}, stick = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
const RANGE = 340, HALF = .4, CELL = 40, hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v, any = a => a[Math.random() * a.length | 0];

function resize() { DPR = Math.min(devicePixelRatio || 1, 2); VW = innerWidth; VH = innerHeight; cv.width = VW * DPR; cv.height = VH * DPR; Z = clamp(Math.sqrt(VW * VH / (1120 * 700)), .72, 2.2); lightC.width = Math.ceil(VW / 2); lightC.height = Math.ceil(VH / 2); }
addEventListener('resize', resize); resize();

// ---- level setup ----
const inR = (x, y, r, m = 0) => x > r[0] - m && x < r[0] + r[2] + m && y > r[1] - m && y < r[1] + r[3] + m;
function wet(x, y) { const L = G.L; return !!L.water?.some(w => inR(x, y, w)) && !L.floors?.some(f => inR(x, y, f)) && !L.rocks?.some(k => ((x - k[0]) / k[2]) ** 2 + ((y - k[1]) / k[3]) ** 2 < 1); }
function blocked(x, y, r) {
  if (x < r || y < r + 20 || x > G.L.W - r || y > G.L.H - r) return true;
  for (const s of G.L.solids) if (inR(x, y, s.r, r)) return true;
  for (const o of G.round) if ((x - o[0]) ** 2 + ((y - o[1]) * 1.5) ** 2 < (o[2] + r * .7) ** 2) return true;
  return wet(x - r, y) || wet(x + r, y) || wet(x, y - r) || wet(x, y + r * .6);
}
function newGame(i) {
  CB = $('cb').checked; EGG = LANG === 'ar';
  const L = LEVELS[i], R = matchMedia('(pointer:coarse)').matches ? 1 : 1.4;
  G = { i, L, t: L.time, time: 0, ground: buildGround(L, R), R, houses: L.solids.map(s => ({ s, ...buildHouse(s, R) })), puddles: [], parts: [], floats: [], items: [], cars: [], round: [], got: 0, hits: 0, shake: 0, jing: 0, arson: Math.max(22, L.arson || 0), cut: 0, cutT: L.cut ? 9 : 1e9, warm: 0, over: 0 };
  G.props = L.props.map(([k, x, y]) => ({ k, x, y, lit: 0, open: 0, has: null }));
  const rad = { cart: 24, cafe: 16, taxi: 38, fountain: 36, gifts: 20, pot: 16, crate: 20, bin: 20 };
  G.trees = L.trees.map(d => ({ d, x: d[1], y: d[2], fuse: 0, burn: 0, shield: 0 }));
  for (const p of G.props) if (rad[p.k]) G.round.push([p.x, p.y - 6, rad[p.k]]);
  for (const q of G.trees) G.round.push([q.x, q.y - 4, 15 * q.d[3]]);
  if (L.statue) G.round.push([L.statue[0], L.statue[1] - 8, 50]);
  G.P = { x: L.start[0], y: L.start[1], aim: -Math.PI / 2, face: 1, vx: 0, vy: 0, stun: 0, safe: 1.5, dash: 0, cool: 0, fast: 0, strong: 0, drip: 0, dripT: 0 };
  buildGrid();
  const order = [...G.props].sort(() => Math.random() - .5), chosen = [];
  for (const gap of [330, 220, 0]) for (const p of order) if (chosen.length < L.balls && !chosen.includes(p) && hyp(p.x - G.P.x, p.y - G.P.y) > 160 && chosen.every(q => hyp(q.x - p.x, q.y - p.y) > gap)) chosen.push(p);
  chosen.forEach(p => p.has = { k: 'ball' }); const fill = () => DECOYS.filter(d => i > 0 || d.k !== 'olive').sort(() => Math.random() - .5); let bag = fill();
  order.filter(p => !p.has).forEach((p, n) => { if (n % 4 !== 3) { p.has = bag.pop(); if (!bag.length) bag = fill(); } });
  const sp = { w: [80, 142], b: [84, 152], y: [112, 180], boss: [88, 158] };
  G.crew = L.crew.map(([c, x, y]) => { const n = near(x, y); return { c, x: n[0], y: n[1], hx: n[0], hy: n[1], sp: sp[c], st: 'walk', path: [], re: 0, lose: 0, stun: 0, wait: rnd(0, 1.5), t: rnd(0, 9), job: null }; });
  if (L.lanes) L.lanes.forEach(([y, d], n) => { for (let k = 0; k < (L.scoot ? 4 : 3); k++) { if (L.scoot) { const sc = k % 2; G.cars.push({ x: k * L.W / 4 + n * 260, y, v: d * (sc ? 285 : 285), sc, len: sc ? 50 : 86, c: any(['#8f1d22', '#d8dde3', '#2f5f96', '#33383f', '#e3b425']), honk: 0 }); continue; } const bus = n === 1 && k === 0; G.cars.push({ x: k * L.W / 3 + n * 190, y, v: d * (n % 2 ? 235 : 300), len: bus ? 150 : 86, bus, c: any(['#8f1d22', '#d8dde3', '#2f5f96', '#33383f', '#e3b425']), honk: 0 }); } });
  if (L.ring) for (let k = 0; k < L.ring[4]; k++) G.cars.push({ a: k * TAU / L.ring[4], ring: 1, x: 0, y: 0, v: 1, vy: 0, len: 86, c: ['#8f1d22', '#d8dde3', '#2f5f96', '#33383f', '#e3b425', '#8f1d22'][k % 6] });
  G.street = (L.street || []).map(([k, x, y]) => ({ k, x, y, dmg: 0, fix: 0, broken: 0 })); G.vand = 7;
  G.cats = (L.cats || []).map(([x, y], n) => { const h = near(x, y); return { n, x: h[0], y: h[1], hx: h[0], hy: h[1], st: 'idle', path: [], re: 0, rest: 0, t: rnd(0, 9), face: n % 2 ? 1 : -1 }; }); G.claw = 0;
  G.folk = (L.folk || L.students || []).map(([x, y], n) => { const h = near(x, y); return { n, x: h[0], y: h[1], hx: h[0], hy: h[1], st: 'idle', path: [], re: 0, t: rnd(0, 9), face: n % 2 ? 1 : -1, up: 0, empty: 0, student: !!L.students }; }); if (L.students) G.folk.forEach(f => f.empty = 1e9); G.brawl = L.students ? 1e9 : 7;
  $('title').hidden = true; $('hud').hidden = false; hud(true); camera(1);
}
function buildGrid() {
  const { W, H } = G.L, w = G.gw = Math.floor(W / CELL), h = G.gh = Math.floor(H / CELL), ok = new Uint8Array(w * h); G.ok = ok;
  const free = (i, j) => i >= 0 && j >= 0 && i < w && j < h && !blocked(i * CELL + 20, j * CELL + 20, 14);
  const q = [[G.P.x / CELL | 0, G.P.y / CELL | 0]]; ok[q[0][1] * w + q[0][0]] = 1;
  while (q.length) { const [i, j] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (free(i + a, j + b) && !ok[(j + b) * w + i + a]) { ok[(j + b) * w + i + a] = 1; q.push([i + a, j + b]); } }
}
function near(x, y, minD = 0) { let best = null, bd = 1e9; for (let j = 0; j < G.gh; j++) for (let i = 0; i < G.gw; i++) if (G.ok[j * G.gw + i]) { const a = i * CELL + 20, b = j * CELL + 20, d = hyp(a - x, b - y) + (b < y ? 14 : 0); if (d < bd && d >= minD) { bd = d; best = [a, b]; } } return best; }
function route(x0, y0, x1, y1) {
  const w = G.gw, a = near2(x0, y0), b = near2(x1, y1); if (a < 0 || b < 0) return []; const prev = new Int32Array(w * G.gh).fill(-1), q = [b]; prev[b] = b;
  for (let n = 0; n < q.length && prev[a] < 0; n++) { const c = q[n], i = c % w; for (const d of [1, -1, w, -w]) { const e = c + d; if (e < 0 || e >= prev.length || (d === 1 && i === w - 1) || (d === -1 && i === 0) || !G.ok[e] || prev[e] >= 0) continue; prev[e] = c; q.push(e); } }
  if (prev[a] < 0) return []; const out = []; for (let c = a; c !== b;) { c = prev[c]; out.push([c % w * CELL + 20, (c / w | 0) * CELL + 20]); } return out;
}
function near2(x, y) { const i = clamp(x / CELL | 0, 0, G.gw - 1), j = clamp(y / CELL | 0, 0, G.gh - 1), k = j * G.gw + i; if (G.ok[k]) return k; const n = near(x, y); return n ? (n[1] / CELL | 0) * G.gw + (n[0] / CELL | 0) : -1; }
function clear(x0, y0, x1, y1, r) { const d = hyp(x1 - x0, y1 - y0), n = Math.ceil(d / 12); for (let i = 1; i <= n; i++) if (blocked(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r)) return false; return true; }
function ray(x, y, dx, dy, max) { let m = max; for (const s of G.L.solids) { const r = s.r; let a = -1e9, b = 1e9; for (const [o, d, lo, hi] of [[x, dx, r[0], r[0] + r[2]], [y, dy, r[1], r[1] + r[3]]]) { if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { a = 1e9; } continue; } const p = (lo - o) / d, q = (hi - o) / d; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); } if (a < b && b > 0 && a < m && a > 0) m = a; } return m; }
const sees = (x0, y0, x1, y1) => { const d = hyp(x1 - x0, y1 - y0) || 1; return ray(x0, y0, (x1 - x0) / d, (y1 - y0) / d, d) >= d - 1; };

// ---- update ----
const float = (x, y, s, c = '#fff') => G.floats.push({ x, y, s, c, t: 1.3 });
function burst(x, y, n, c, sp = 140, up = 60) { for (let i = 0; i < (calm ? n / 3 : n); i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * sp; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, t: rnd(.4, .9), c: any(c), r: rnd(2, 4.5) }); } }
let toastT; function toast(s, ms = 2800) { $('toast').textContent = s; $('toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('show'), ms); }
function hurt(line, ax, ay, snd = 'ouch') { const P = G.P; if (P.safe > 0 || P.stun > 0 || G.over) return false; P.stun = 1; P.safe = 2.8; P.dash = 0; const d = hyp(P.x - ax, P.y - ay) || 1; P.vx = (P.x - ax) / d * 330; P.vy = (P.y - ay) / d * 330; G.t -= 5; G.hits++; G.shake = .35; Snd.fx(snd); Snd.fx('ouch'); float(P.x, P.y - 95, S('sec')(5), '#ff8a7e'); toast(line); return true; }
function dash() { if (mode !== 'play' || G.over) return; const P = G.P; if (P.cool > 0 || P.stun > 0) return; const [mx, my] = input(), a = mx || my ? Math.atan2(my, mx) : P.aim; P.dash = .2; P.cool = .75; P.da = a; if (Math.abs(Math.cos(a)) > .2) P.face = Math.cos(a) > 0 ? 1 : -1; Snd.fx('dash'); }
function input() { let x = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), y = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0); const n = hyp(x, y); if (n) { x /= n; y /= n; } if (stick.id !== null) { x = stick.dx; y = stick.dy; } return [x, y]; }
function slide(o, dx, dy, r) {
  const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 6) || 1, d = hyp(dx, dy); if (!d) return; const ux = dx / d, uy = dy / d, q = d / n;
  for (let i = 0; i < n; i++) { const x = o.x, y = o.y; if (!blocked(o.x + dx / n, o.y, r)) o.x += dx / n; if (!blocked(o.x, o.y + dy / n, r)) o.y += dy / n;
    // stuck on a corner: step sideways towards whichever side opens up first
    if (hyp(o.x - x, o.y - y) < q * .3) find: for (const k of [8, 16, 26, 38]) for (const s of [1, -1]) { const px = -uy * s, py = ux * s; if (!blocked(o.x + px * k + ux * 8, o.y + py * k + uy * 8, r) && !blocked(o.x + px * q, o.y + py * q, r)) { o.x += px * q * .8; o.y += py * q * .8; break find; } } }
}

function step(dt) {
  const { P, L } = G; G.time += dt;
  for (const p of G.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g ?? 260) * dt; } G.parts = G.parts.filter(p => p.t > 0);
  for (const f of G.floats) { f.t -= dt; f.y -= 34 * dt; } G.floats = G.floats.filter(f => f.t > 0); G.shake = Math.max(0, G.shake - dt);
  for (const q of G.trees) if (q.burn && Math.random() < dt * 9) G.parts.push({ x: q.x + rnd(-20, 20), y: q.y - rnd(30, 90) * q.d[3], vx: rnd(-12, 12), vy: -rnd(40, 90), g: -20, t: rnd(.7, 1.5), c: any(['#ff8a3c', '#4a4440', '#2c2826']), r: rnd(2, 6) });
  if (L.cut && !G.over) { G.cutT -= dt; if (G.cutT <= 0) { G.off = !G.off; G.cutT = L.cut[G.off ? 1 : 0]; Snd.fx(G.off ? 'cut' : 'power'); toast(S(G.off ? 'cutOn' : 'cutOff'), 1900); } } if (G.over) G.off = false; G.cut += ((G.off ? 1 : 0) - G.cut) * Math.min(1, dt * 7);
  for (const c of G.cars) if (c.ring) { const [cx, cy, rx, ry] = L.ring, dx = Math.sin(c.a) * rx, dy = -Math.cos(c.a) * ry, n = hyp(dx, dy); c.a -= 215 * dt / n; c.x = cx + Math.cos(c.a) * rx; c.y = cy + Math.sin(c.a) * ry + 6; c.v = dx / n * 215; c.vy = dy / n * 215; c.up = Math.abs(dy) > Math.abs(dx) * 1.1; if (!G.over && Math.abs(P.y - 4 - c.y) < (c.up ? 30 : 20) && Math.abs(P.x - c.x) < (c.up ? 34 : c.len / 2 + 14)) hurt(S('horn'), c.x, c.y, 'horn'); }
  for (const c of G.cars) { if (c.ring) continue; c.x += c.v * dt; if (c.x > L.W + 160) c.x = -160; if (c.x < -160) c.x = L.W + 160; c.honk -= dt; if (!G.over && Math.abs(P.y - 4 - c.y) < 20 && Math.abs(P.x - c.x) < c.len / 2 + 14) hurt(S('horn'), c.x, P.y < (L.mid || 624) ? P.y + 40 : P.y - 40, 'horn'); }
  if (G.over) { G.over -= dt; crew(dt); if (G.over <= 0) finish(); return; }

  // Rudolf
  P.safe -= dt; P.cool -= dt; P.fast -= dt; P.strong -= dt; P.drip -= dt;
  if (P.drip > 0 && P.move) { P.dripT -= dt; if (P.dripT <= 0) { P.dripT = .2; G.puddles.push({ x: P.x, y: P.y + 2, t: 9 }); } }
  for (const p of G.puddles) p.t -= dt; G.puddles = G.puddles.filter(p => p.t > 0); for (const q of G.trees) q.shield = Math.max(0, q.shield - dt);
  const [mx, my] = input(); P.move = false;
  if (P.stun > 0) { P.stun -= dt; slide(P, P.vx * dt, P.vy * dt, 14); P.vx *= .9; P.vy *= .9; }
  else if (P.dash > 0) { P.dash -= dt; P.move = true; slide(P, Math.cos(P.da) * 640 * dt, Math.sin(P.da) * 640 * dt, 14); }
  else if (mx || my) { P.move = true; const v = 215 * (P.fast > 0 ? 1.35 : 1); slide(P, mx * v * dt, my * v * dt, 14); }
  let want = P.aim; if (mx || my) want = Math.atan2(my, mx);
  const da = Math.atan2(Math.sin(want - P.aim), Math.cos(want - P.aim)); P.aim += da * Math.min(1, dt * 13); if (Math.abs(Math.cos(P.aim)) > .12 && P.dash <= 0) P.face = Math.cos(P.aim) > 0 ? 1 : -1;

  // light reveals hiding spots
  let bd = 1e9; const rate = 1.9;
  for (const p of G.props) { if (p.open) continue; const dx = p.x - P.x, dy = p.y - 14 - (P.y - 10), d = hyp(dx, dy), a = Math.atan2(dy, dx) - P.aim; const on = d < 60 || (d < RANGE * .92 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < HALF + 12 / d && sees(P.x, P.y - 10, p.x, p.y - 14));
    if (p.has?.k === 'ball') bd = Math.min(bd, d);
    if (on && P.stun <= 0) { p.lit += dt * rate; if (p.lit >= 1) { p.open = 1; Snd.fx('pop'); burst(p.x, p.y - 30, 10, ['#ffd95a', '#fff']); if (p.has) { const s = near(p.x, p.y + 26); G.items.push({ ...p.has, sx: p.x, sy: p.y, ex: s[0], ey: s[1], x: p.x, y: p.y, a: 0 }); } } } else p.lit = Math.max(0, p.lit - dt * .8); }
  for (const it of G.items) { it.a = Math.min(1, it.a + dt * 2.4); it.x = it.sx + (it.ex - it.sx) * it.a; it.y = it.sy + (it.ey - it.sy) * it.a; it.hop = Math.sin(it.a * Math.PI) * 44; if (it.k === 'ball') bd = Math.min(bd, hyp(it.x - P.x, it.y - P.y));
    if (it.a >= .8 && hyp(it.x - P.x, it.y - P.y) < 40) { it.gone = 1;
      if (it.k === 'ball') { G.got++; Snd.fx('ball'); burst(it.x, it.y - 14, 26, ['#ffd040', '#fff', '#ffb52e'], 210); float(it.x, it.y - 60, `${G.got}/${L.balls}`, '#ffe07a'); toast(L.balls - G.got === 1 ? S('last') : any(foundLines())); if (G.got >= L.balls) { G.won = 1; G.over = 2; Snd.fx('win'); } }
      else { Snd.fx('decoy'); toast(decoyLine(it)); eat(it.k); } } }
  G.items = G.items.filter(i => !i.gone);
  G.warm = clamp(1 - (bd - 40) / 900, 0, 1); G.jing -= dt; if (G.jing <= 0 && bd < 640) { Snd.fx('jingle', .25 + G.warm * .75); G.jing = .22 + (1 - G.warm) * 4.2; }

  // clock and arson
  const was = G.t; G.t -= dt; if (G.t < 20 && !G.low) { G.low = 1; Snd.hurry = true; toast(S('low'), 3500); Snd.fx('alarm'); } if (G.t < 10 && Math.ceil(G.t) !== Math.ceil(was)) Snd.fx('tick');
  if (G.i > 0 && !G.low) { G.arson -= dt; if (G.arson <= 0) { const alive = G.trees.filter(q => !q.burn && !G.crew.some(h => h.job === q)), idle = G.crew.filter(h => h.c !== 'boss' && h.st === 'walk' && !h.job && h.stun <= 0); if (alive.length && idle.length) { any(idle).job = L.vip && alive.includes(G.trees[0]) && Math.random() < .75 ? G.trees[0] : any(alive); } G.arson = L.arson || 25 - G.i * 2; } }
  crew(dt);
  if (L.vip && G.trees[0].burn) lose('vip'); else if (G.trees.every(q => q.burn)) lose('trees'); else if (G.t <= 0) { G.t = 0; lose('time'); }
}
function lose(why) { if (G.over) return; G.won = 0; G.why = why; G.over = 3.6; G.trees.forEach(q => q.burn = 1); G.shake = .6; Snd.fx('fire'); Snd.fx('lose'); $('toast').classList.remove('show'); }

// each food has its own power
const POWER = { falafel: ['fast', 6], kibbeh: ['strong', 10], labneh: ['drip', 6] };
function eat(k) {
  const P = G.P; if (POWER[k]) P[POWER[k][0]] = POWER[k][1];
  if (k === 'olive') { const up = G.trees.filter(q => !q.burn), threat = q => (q.fuse > 0 ? 2 : 0) + (G.crew.some(h => h.job === q) ? 1 : 0), d = q => hyp(q.x - P.x, q.y - P.y); up.sort((a, b) => threat(b) - threat(a) || a.shield - b.shield || d(a) - d(b)); if (up[0]) { up[0].shield = 25; up[0].fuse = 0; burst(up[0].x, up[0].y - 50, 22, ['#c6e27a', '#fff'], 170); } }
}
function flatten(h, sec, kx, ky) { h.wreck = null; h.stun = sec; h.kx = kx; h.ky = ky; h.k = 1; h.st = 'walk'; h.path = []; if (h.job) { h.job.fuse = 0; h.job = null; } }

// Bliss Street: henchmen wreck public property, Rudolf repairs it by standing next to it
function street(dt) {
  const { P } = G; G.vand -= dt;
  if (G.vand <= 0 && !G.low) { const free = G.street.filter(q => !q.broken && !G.crew.some(h => h.wreck === q)), idle = G.crew.filter(h => h.st === 'walk' && !h.job && !h.wreck && h.stun <= 0); let best = null, bd = 1e9; for (const h of idle) for (const q of free) { const d = hyp(h.x - q.x, h.y - q.y) + rnd(0, 350); if (d < bd) { bd = d; best = [h, q]; } } if (best) { best[0].wreck = best[1]; best[0].path = []; best[0].re = 0; } G.vand = rnd(5.5, 8); }
  for (const q of G.street) {
    if (!q.broken) { if (q.dmg && !G.crew.some(h => h.wreck === q && h.st === 'walk')) q.dmg = Math.max(0, q.dmg - dt * .5); continue; }
    if (P.stun <= 0 && hyp(P.x - q.x, (P.y - q.y) * 1.2) < 62) { q.fix += dt / 1.2; if (Math.random() < dt * 14) burst(q.x + rnd(-20, 20), q.y - 20, 1, ['#ffe07a', '#fff'], 60); if (q.fix >= 1) { q.broken = q.dmg = q.fix = 0; const win = q.paid ? 4 : 15; q.paid = 1; G.t += win; Snd.fx('fixed'); burst(q.x, q.y - 30, 20, ['#ffe07a', '#8fe0a8', '#fff'], 170); float(q.x, q.y - 90, '+' + win, '#8fe0a8'); const s = G.folk.slice().sort((a, b) => hyp(a.x - q.x, a.y - q.y) - hyp(b.x - q.x, b.y - q.y))[0]; float(s && hyp(s.x - q.x, s.y - q.y) < 320 ? s.x : q.x, (s && hyp(s.x - q.x, s.y - q.y) < 320 ? s.y : q.y - 34) - 76, any(S('fixed'))); } } else q.fix = Math.max(0, q.fix - dt);
  }
}
// The campus cats: when someone starts smashing the street, the closest one goes for his mask, then needs a rest
function cats(dt) {
  G.claw -= dt;
  if (G.claw <= 0) { let best = null, bd = 460; for (const h of G.crew) if (h.wreck && h.wreck.dmg > .15 && h.stun <= 0) for (const c of G.cats) { const d = hyp(c.x - h.x, c.y - h.y); if (c.st === 'idle' && c.rest <= 0 && d < bd) { bd = d; best = [c, h]; } }
    if (best) { const [c, h] = best; c.st = 'go'; c.tgt = h; c.left = 4; c.re = 0; c.path = []; G.claw = rnd(9, 13); const s = G.folk.slice().sort((a, b) => hyp(a.x - c.x, a.y - c.y) - hyp(b.x - c.x, b.y - c.y))[0]; if (s && hyp(s.x - c.x, s.y - c.y) < 420) float(s.x, s.y - 76, S('bsss')); } }
  for (const c of G.cats) {
    c.t += dt; c.re -= dt; c.rest -= dt; c.move = false; if (c.st === 'idle') continue; const h = c.tgt;
    if (c.st === 'on') { c.x = h.x; c.y = h.y; if (!(h.cat > 0)) { c.st = 'back'; c.path = []; c.re = 0; const n = near(h.x + c.face * 30, h.y + 10); c.x = n[0]; c.y = n[1]; } continue; }
    if (c.st === 'go') { const d = hyp(h.x - c.x, h.y - c.y); c.left -= dt; if (h.stun > 0 || c.left <= 0) { c.st = 'back'; c.path = []; c.re = 0; }
      else if (d < 34) { flatten(h, 4.4, 0, 0); h.cat = 2.6; c.st = 'on'; Snd.fx('meow'); burst(h.x, h.y - 56, 12, ['#fff', '#ffd95a'], 150); float(h.x, h.y - 96, any(S('miaou')), '#ffd95a'); if (!G.mew) { G.mew = 1; toast(S('cats')); } continue; }
      else if (c.re <= 0) { c.re = .3; c.path = clear(c.x, c.y, h.x, h.y, 10) ? [[h.x, h.y]] : route(c.x, c.y, h.x, h.y); } }
    if (c.st === 'back') { if (hyp(c.hx - c.x, c.hy - c.y) < 8) { c.st = 'idle'; c.rest = 10; continue; } if (c.re <= 0 && !c.path.length) { c.re = 1; c.path = route(c.x, c.y, c.hx, c.hy); if (!c.path.length) c.path = [[c.hx, c.hy]]; } }
    while (c.path.length > 1 && clear(c.x, c.y, c.path[1][0], c.path[1][1], 10)) c.path.shift();
    if (c.path.length) { const [a, b] = c.path[0], e = hyp(a - c.x, b - c.y), v = (c.st === 'go' ? 310 : 95) * dt; c.move = true; if (Math.abs(a - c.x) > 3) c.face = a > c.x ? 1 : -1; if (e <= v) { c.x = a; c.y = b; c.path.shift(); } else { c.x += (a - c.x) / e * v; c.y += (b - c.y) / e * v; } }
  }
}
function wreck(h, dt) {
  const q = h.wreck; if (q.broken || G.low) { h.wreck = null; h.path = []; return; }
  if (hyp(q.x - h.x, q.y - h.y) < 46) { h.path = []; if (!q.dmg && !G.wk) { G.wk = 1; toast(S('wreck')); Snd.fx('alarm'); } q.dmg += dt / 3.6; h.hit = (h.hit || 0) - dt; if (h.hit <= 0) { h.hit = .5; if (hyp(h.x - G.P.x, h.y - G.P.y) < 700) Snd.fx('whack'); burst(q.x, q.y - 26, 4, ['#c9b48e', '#8a5a2c', '#fff'], 110); }
    if (q.dmg >= 1) { q.broken = 1; q.fix = 0; h.wreck = null; G.t -= 4; Snd.fx('smash'); burst(q.x, q.y - 30, 24, ['#8a5a2c', '#cfeaf4', '#9aa1ac'], 200); float(q.x, q.y - 90, S('sec')(4), '#ff8a7e'); toast(S(q.paid ? 'wrecked2' : 'wrecked')); } }
  else if (h.re <= 0) { h.re = 1.5; h.path = route(h.x, h.y, q.x, q.y); if (!h.path.length || (h.path.length < 2 && hyp(q.x - h.x, q.y - h.y) < 70)) h.path = [[q.x, q.y + 6]]; }
}

// Mar Mikhael's pub crowd: every so often the closest one runs over and breaks a bottle on a henchman
function pubs(dt) {
  G.brawl -= dt; if (G.brawl <= 0) { let best = null, bd = 330; for (const f of G.folk) if (f.st === 'idle' && !f.empty) for (const h of G.crew) { const d = hyp(f.x - h.x, f.y - h.y); if (h.stun <= 0 && d < bd) { bd = d; best = [f, h]; } } if (best) { best[0].st = 'go'; best[0].tgt = best[1]; best[0].left = 5; best[0].re = 0; G.brawl = rnd(7, 12); } else G.brawl = .6; }
  for (const f of G.folk) {
    f.t += dt; f.re -= dt; f.move = false; f.empty = Math.max(0, f.empty - dt); f.up += ((f.st === 'go' ? 1 : 0) - f.up) * Math.min(1, dt * 9); if (f.st === 'idle') continue;
    if (f.st === 'go') { const h = f.tgt, d = hyp(h.x - f.x, h.y - f.y); f.left -= dt; if (h.stun > 0 || f.left <= 0) { f.st = 'back'; f.path = []; f.re = 0; continue; }
      if (d < 34) { flatten(h, 4, (h.x - f.x) * 9, (h.y - f.y) * 9); f.st = 'back'; f.path = []; f.re = .5; f.wait = .5; f.empty = 9; Snd.fx('smash', 1); burst(h.x, h.y - 56, 18, ['#3c8a4a', '#8fd49a', '#5fb06c'], 190); burst(h.x, h.y - 56, 14, ['#f2c14a', '#fff4d0'], 130, 90); float(h.x, h.y - 84, any(S('smash'))); if (!G.pub) { G.pub = 1; toast(S('pub')); } continue; }
      if (f.re <= 0) { f.re = .3; f.path = clear(f.x, f.y, h.x, h.y, 10) ? [[h.x, h.y]] : route(f.x, f.y, h.x, h.y); } }
    else { f.wait = (f.wait || 0) - dt; if (f.wait > 0) continue; if (hyp(f.hx - f.x, f.hy - f.y) < 8) { f.st = 'idle'; continue; } if (f.re <= 0 && !f.path.length) { f.re = 1; f.path = route(f.x, f.y, f.hx, f.hy); if (!f.path.length) f.path = [[f.hx, f.hy]]; } }
    while (f.path.length > 1 && clear(f.x, f.y, f.path[1][0], f.path[1][1], 11)) f.path.shift(); if (f.path.length) { const [a, b] = f.path[0], e = hyp(a - f.x, b - f.y), v = (f.st === 'go' ? 215 : 110) * dt; f.move = true; if (Math.abs(a - f.x) > 3) f.face = a > f.x ? 1 : -1; if (e <= v) { f.x = a; f.y = b; f.path.shift(); } else { f.x += (a - f.x) / e * v; f.y += (b - f.y) / e * v; } }
  }
}

function crew(dt) {
  if (G.folk.length && !G.over) pubs(dt); if (G.street.length && !G.over) street(dt); if (G.cats.length && !G.over) cats(dt);
  const { P } = G;
  for (const h of G.crew) {
    h.t += dt; h.move = false; if (h.stun > 0) { h.stun -= dt; if (h.cat > 0) { h.cat -= dt; h.move = true; slide(h, Math.cos(h.t * 5) * 95 * dt, Math.sin(h.t * 3.3) * 60 * dt, 10); if (h.cat <= 0) Snd.fx('bonk'); } else if (h.k) { slide(h, h.kx * dt, h.ky * dt, 10); h.kx *= .88; h.ky *= .88; } if (h.stun <= 0) { h.path = []; h.re = 0; } continue; }
    const boss = h.c === 'boss', d = hyp(P.x - h.x, P.y - h.y), ghost = P.safe > 0 || P.stun > 0;
    if (!G.over) {
      if (P.dash > 0 && d < (boss ? 58 : 46)) { const big = P.strong > 0, secs = b => (b ? 3 : 5) * (big ? 2 : 1); flatten(h, secs(boss), Math.cos(P.da) * 420, Math.sin(P.da) * 420);
        if (big) { for (const o of G.crew) { const e = hyp(o.x - h.x, o.y - h.y); if (o !== h && e < 170 && o.stun <= 0) { flatten(o, secs(o.c === 'boss'), (o.x - h.x) / (e || 1) * 380, (o.y - h.y) / (e || 1) * 380); float(o.x, o.y - 80, any(S('bonk'))); } } burst(h.x, h.y - 20, 30, ['#d98c4a', '#fff'], 300, 20); }
        G.shake = big ? .4 : .18; Snd.fx('bonk'); burst(h.x, h.y - 40, 12, ['#fff', '#ff8a7e']); float(h.x, h.y - 80, any(S('bonk'))); P.dash = Math.min(P.dash, .06); P.safe = Math.max(P.safe, .5); continue; }
      const slip = G.puddles.find(p => hyp(p.x - h.x, (p.y - h.y) * 1.6) < 24); if (slip) { slip.t = Math.min(slip.t, .3); flatten(h, boss ? 2 : 3.5, rnd(-160, 160), rnd(-60, 60)); Snd.fx('slip'); float(h.x, h.y - 80, any(S('bonk'))); continue; }
      if (d < (boss ? 38 : 30) && !ghost) { if (hurt(boss ? S('snip') : any(caughtLines()), h.x, h.y, boss ? 'snip' : 'bonk')) { h.st = 'walk'; h.wait = 1.6; h.path = []; } }
      const vis = (boss ? 420 : h.c === 'y' ? 190 : 225) * (1 - G.cut * .5);
      if (h.st === 'walk' && !(h.job && h.job.fuse > 0) && !(h.wreck && h.wreck.dmg > 0) && !ghost && d < vis && sees(h.x, h.y, P.x, P.y)) { h.st = 'chase'; h.lose = 0; h.re = 0; if (!(CB && h.c === 'y')) { h.bang = .8; Snd.fx('spot'); } }
      if (h.st === 'chase') { h.lose = d > vis * 1.4 || ghost ? h.lose + dt : Math.max(0, h.lose - dt); if (h.lose > 1.4) { h.st = 'walk'; h.path = []; h.wait = .8; } }
    } else if (h.st === 'chase') h.st = 'walk';
    h.bang = (h.bang || 0) - dt; h.re -= dt; h.wait -= dt;
    if (G.low && !h.job && !boss && !G.won) h.job = G.trees[G.crew.indexOf(h) % G.trees.length];
    if (h.st === 'chase') { if (h.re <= 0) { h.re = .35; h.path = clear(h.x, h.y, P.x, P.y, 10) ? [[P.x, P.y]] : route(h.x, h.y, P.x, P.y); } }
    else if (h.job) { const q = h.job; if (q.burn && !G.low) { h.job = null; continue; } const near = hyp(q.x - h.x, q.y - h.y) < 66 + 14 * q.d[3];
      if (near && q.shield > 0 && !G.low) { flatten(h, 3, (h.x - q.x) * 6, (h.y - q.y) * 6); Snd.fx('bonk'); toast(S('shield')); continue; }
      if (near) { h.path = []; if (!G.low && !q.burn) { if (!q.fuse) { toast(S(G.L.vip && q === G.trees[0] ? 'vip' : 'arson')); Snd.fx('alarm'); } q.fuse += dt / (G.L.vip && q === G.trees[0] ? 11 : 8); if (q.fuse >= 1) { q.burn = 1; h.job = null; G.t -= 12; G.shake = .4; Snd.fx('fire'); toast(S('burnt')); float(q.x, q.y - 110, S('sec')(12), '#ff8a7e'); } } }
      else if (h.re <= 0) { h.re = 2; h.path = route(h.x, h.y, q.x, q.y + 40); } }
    else if (h.wreck && !G.over) wreck(h, dt);
    else if (!h.path.length && h.wait <= 0) { const n = near2(h.hx + rnd(-330, 330), h.hy + rnd(-260, 260)); if (n >= 0) h.path = route(h.x, h.y, n % G.gw * CELL + 20, (n / G.gw | 0) * CELL + 20); h.wait = rnd(.6, 2.2); }
    if (h.path.length) { while (h.path.length > 1 && clear(h.x, h.y, h.path[1][0], h.path[1][1], 11)) h.path.shift(); const [a, b] = h.path[0], e = hyp(a - h.x, b - h.y), v = (h.st === 'chase' || h.job || h.wreck ? h.sp[1] : h.sp[0]) * dt; h.move = true; if (e <= v) { h.x = a; h.y = b; h.path.shift(); if (!h.path.length) h.wait = rnd(.5, 1.8); } else { h.x += (a - h.x) / e * v; h.y += (b - h.y) / e * v; } }
  }
  for (const q of G.trees) if (q.fuse && !q.burn && !G.crew.some(h => h.job === q)) q.fuse = 0;
}

// ---- drawing ----
function camera(k) { const { P, L } = G, w = VW / Z, h = VH / Z; let tx = P.x + Math.cos(P.aim) * 70, ty = P.y - 30 + Math.sin(P.aim) * 50; if (G.over && !G.won) { const q = G.trees.reduce((a, b) => hyp(a.x - P.x, a.y - P.y) < hyp(b.x - P.x, b.y - P.y) ? a : b); tx = q.x; ty = q.y - 40; }
  const cx = w > L.W ? (L.W - w) / 2 : clamp(tx - w / 2, 0, L.W - w), cy = h > L.H + 60 ? (L.H - h) / 2 : clamp(ty - h / 2, -60, L.H - h); G.cx = k === 1 ? cx : G.cx + (cx - G.cx) * k; G.cy = k === 1 ? cy : G.cy + (cy - G.cy) * k; }
const neonC = {}; function neonLight(c) { return neonC[c] ||= (() => { const n = parseInt(c.slice(1), 16), k = mk(128, 128), x = k.getContext('2d'), q = x.createRadialGradient(64, 64, 0, 64, 64, 64), f = `${n >> 16},${n >> 8 & 255},${n & 255}`; q.addColorStop(0, `rgba(${f},.8)`); q.addColorStop(1, `rgba(${f},0)`); x.fillStyle = q; x.fillRect(0, 0, 128, 128); return k; })(); }
function render() {
  const g = ctx, { P, L } = G, t = G.time; const sh = calm ? 0 : G.shake * 16, ox = rnd(-sh, sh), oy = rnd(-sh, sh);
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.fillStyle = '#0a1534'; g.fillRect(0, 0, VW, VH); g.setTransform(DPR * Z, 0, 0, DPR * Z, (-G.cx * Z + ox) * DPR, (-G.cy * Z + oy) * DPR);
  g.drawImage(G.ground, 0, 0, L.W, L.H);
  const vw = VW / Z, vh = VH / Z, vis = (x, y, m = 170) => x > G.cx - m && x < G.cx + vw + m && y > G.cy - 60 && y < G.cy + vh + m, D = [];
  const slick = G.puddles.filter(p => vis(p.x, p.y)); drawSlick(g, slick);
  for (const h of G.houses) { const [x, y, w, d] = h.s.r; D.push([y + d, () => { const hid = P.y < y + d && P.x > x - 26 && P.x < x + w + 26 && P.y > y - h.s.H - h.up; g.globalAlpha = hid ? .5 : 1; g.drawImage(h.c, x - HP, y - h.s.H - h.up, h.c.width / G.R, h.c.height / G.R); g.globalAlpha = 1; }]); }
  for (const p of G.props) if (vis(p.x, p.y)) D.push([p.y, () => drawProp(g, p, t)]);
  for (const q of G.street) if (vis(q.x, q.y)) D.push([q.y, () => drawStreet(g, q, t)]);
  if (L.ground === 'bliss') D.push([285, () => { box(g, 1122, 122, 156, 26, '#e3ca95', 3); box(g, 1116, 116, 168, 8, '#f6e9c9', 2); g.font = '900 17px Cairo,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#5a4526'; g.fillText('MAIN GATE', 1200, 141); g.textAlign = 'start'; }]);
  for (const q of G.trees) if (vis(q.x, q.y, 360)) D.push([q.y, () => { const s = q.d[3]; if (s > 2 && P.y < q.y && P.y > q.y - 125 * s && Math.abs(P.x - q.x) < 50 * s) g.globalAlpha = .5; drawTree(g, q, t); g.globalAlpha = 1; if (q.shield > 0 && !q.burn) drawShield(g, q, t); }]);
  for (const it of G.items) D.push([it.y + 8, () => drawItem(g, it, t)]);
  for (const l of L.lamps) if (vis(...l)) D.push([l[1], () => drawLamp(g, ...l)]);
  for (const c of G.cars) if (vis(c.x, c.y)) D.push([c.y + 4, () => c.sc ? drawScooter(g, c, t) : c.up ? drawCarV(g, c) : drawCar(g, c)]);
  for (const x of L.palms || []) if (vis(x, 626)) D.push([626, () => drawPalm(g, x, 626, t)]);
  for (const y of L.yachts || []) if (vis(y[0], y[1])) D.push([y[1], () => drawYacht(g, ...y, t)]);
  if (L.statue) D.push([L.statue[1], () => drawStatue(g, ...L.statue)]); if (L.wheel) D.push([L.wheel[1], () => drawWheel(g, ...L.wheel, t)]);
  for (const h of G.crew) if (vis(h.x, h.y)) D.push([h.y, () => drawHench(g, h.x, h.y, h.c, h.t, { move: h.move, torch: h.c !== 'boss' && (h.job || G.low), stun: h.stun > 0 && !(h.cat > 0) })]);
  for (const c of G.cats) if (vis(c.x, c.y)) D.push(c.st === 'on' ? [c.tgt.y + .5, () => drawCat(g, c.tgt.x, c.tgt.y - 58, c.face, c.t, { n: c.n, on: 1 })] : [c.y, () => drawCat(g, c.x, c.y, c.face, c.t, c)]);
  for (const f of G.folk) if (vis(f.x, f.y)) D.push([f.y, () => drawFolk(g, f.x, f.y, f.face, f.t, f)]);
  D.push([P.y, () => { if (P.safe > 0 && P.stun <= 0 && G.hits && Math.sin(t * 30) > .3) g.globalAlpha = .45; drawRudolf(g, P.x, P.y, P.face, t, { move: P.move, stun: P.stun > 0, dash: P.dash > 0, got: G.got }); g.globalAlpha = 1; }]);
  D.sort((a, b) => a[0] - b[0]).forEach(d => d[1]());

  // night, with holes cut for every light. A power cut dims every lamp, sign and window, with a flicker
  const cut = calm ? G.cut : G.cut > .03 && G.cut < .97 ? clamp(G.cut + Math.sin(t * 70) * .3, 0, 1) : G.cut, pw = 1 - cut;
  const n = NOSE(P.x, P.y, P.face), pts = [n], R = RANGE; for (let i = 0; i <= 36; i++) { const a = P.aim - HALF + i / 36 * HALF * 2, c = Math.cos(a), s = Math.sin(a), m = ray(P.x, P.y - 10, c, s, R); pts.push([P.x + c * Math.min(R, m + 34), P.y - 10 + s * Math.min(R, m + 34)]); }
  lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, lightC.width, lightC.height); const win = G.won ? 1 - G.over / 2 : 0, dk = (G.over && !G.won ? .5 : L.dark + (.95 - L.dark) * cut) * (1 - win * .7);
  lg.fillStyle = `rgba(6,12,42,${dk})`; lg.fillRect(0, 0, lightC.width, lightC.height); lg.globalCompositeOperation = 'destination-out'; lg.setTransform(Z / 2, 0, 0, Z / 2, -G.cx * Z / 2, -G.cy * Z / 2);
  for (const l of L.lamps) if (vis(l[0], l[1], 260)) glow(lg, LT.hole, l[0], l[1] - 24, 150, .72 * pw);
  for (const q of G.trees) if (q.burn) glow(lg, LT.hole, q.x, q.y - 40, 330, .9); else if (q.d[0] === 'xmas') glow(lg, LT.hole, q.x, q.y - 60 * q.d[3], 130 * q.d[3], .8 * pw);
  for (const h of G.crew) if (h.c !== 'boss' && (h.job || G.low) && h.stun <= 0) glow(lg, LT.hole, h.x + 22, h.y - 60, 110, .7);
  for (const c of G.cars) glow(lg, LT.hole, c.x + (c.up ? 0 : Math.sign(c.v) * (c.len / 2 + 50)), c.y - 10 + (c.up ? Math.sign(c.vy) * 60 : 0), c.sc ? 75 : 100, .7);
  for (const p of slick) glow(lg, LT.hole, p.x, p.y, 62, .5 * Math.min(1, p.t));
  for (const it of G.items) glow(lg, LT.hole, it.x, it.y - 12, 60, .9);
  glow(lg, LT.hole, P.x, P.y - 28, 105, .8); const cone = (x, c0, c1) => { const q = x.createRadialGradient(n[0], n[1], 0, n[0], n[1], R + 30); q.addColorStop(0, c0); q.addColorStop(1, c1); poly(x, pts, q); }; cone(lg, 'rgba(0,0,0,1)', 'rgba(0,0,0,.4)');
  let sweep; if (L.name === 'The Corniche') { const a = t * .7, x = 2152, y = 118; sweep = [[x, y], [x + Math.cos(a - .1) * 900, y + 200 + Math.sin(a - .1) * 520], [x + Math.cos(a + .1) * 900, y + 200 + Math.sin(a + .1) * 520]]; poly(lg, sweep, 'rgba(0,0,0,.55)'); }
  if (L.rocks) { glow(lg, LT.hole, 380, 632, 130, .9); glow(lg, LT.hole, 540, 640, 330, .5); glow(lg, LT.hole, 1140, 600, 240, .35); }
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(lightC, 0, 0, VW, VH); g.setTransform(DPR * Z, 0, 0, DPR * Z, (-G.cx * Z + ox) * DPR, (-G.cy * Z + oy) * DPR);
  g.globalCompositeOperation = 'lighter'; for (const p of slick) oilShine(g, p, calm ? 0 : t); cone(g, 'rgba(255,214,70,.42)', 'rgba(255,190,50,.06)'); glow(g, LT.nose, n[0], n[1], 26 + Math.sin(t * 6) * 2, .85);
  if (sweep) poly(g, sweep, 'rgba(255,250,220,.07)');
  for (const l of L.lamps) if (vis(l[0], l[1], 200)) { glow(g, LT.gold, l[0], l[1] - 72, 34, .55 * pw); glow(g, LT.gold, l[0], l[1] - 10, 110, .16 * pw); }
  for (const h of G.houses) if (h.s.k === 'bar') { const [x, y, w, d] = h.s.r, X = x + w / 2, Yy = y + d - h.s.H - 28; if (vis(X, Yy, 200)) glow(g, neonLight(neon(h.s)[1]), X, Yy, 95, .5 * pw); }
  for (const q of G.trees) if (q.burn) glow(g, LT.fire, q.x, q.y - 50, 190, .5 + Math.sin(t * 13) * .06); else if (q.d[0] === 'xmas') glow(g, LT.gold, q.x, q.y - 60 * q.d[3], 100 * q.d[3], .22 * pw);
  for (const h of G.crew) if (h.c !== 'boss' && (h.job || G.low) && h.stun <= 0 && vis(h.x, h.y)) glow(g, LT.fire, h.x + 22, h.y - 66, 48, .55);
  for (const it of G.items) if (it.k === 'ball') glow(g, LT.gold, it.x, it.y - 14, 44, .5);
  g.globalCompositeOperation = 'source-over';
  for (const p of G.parts) { g.globalAlpha = Math.min(1, p.t * 2); ell(g, p.x, p.y, p.r, p.r, p.c); } g.globalAlpha = 1;
  g.textAlign = 'center'; g.lineJoin = 'round'; const say = (s, x, y, z, c) => { g.font = `900 ${z}px Cairo,sans-serif`; g.lineWidth = 5; g.strokeStyle = '#0a1534'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); };
  for (const h of G.crew) if (h.bang > 0) say('!', h.x, h.y - (h.c === 'boss' ? 116 : 82), 30, '#ff6a5e'); const soft = document.body.classList.contains('touch'); for (const f of G.floats) { g.globalAlpha = Math.min(1, f.t * 2) * (soft ? .6 : 1); say(f.s, f.x, f.y, soft ? 20 : 24, f.c); g.globalAlpha = 1; }
  for (const q of G.trees) if (q.fuse && !q.burn) { const y = q.y - 132 * (q.d[0] === 'xmas' ? q.d[3] : .8); box(g, q.x - 32, y, 64, 11, '#0a1534', 5); box(g, q.x - 30, y + 2, 60 * q.fuse, 7, '#ff4a3c', 4); }
  for (const q of G.street) if ((q.dmg > 0 && !q.broken) || q.fix > 0) { const y = q.y - (q.k === 'bench' || q.k === 'planter' ? 58 : 120); box(g, q.x - 28, y, 56, 11, '#0a1534', 5); box(g, q.x - 26, y + 2, 52 * (q.broken ? q.fix : q.dmg), 7, q.broken ? '#5fd48a' : '#ff9a3c', 4); }
  // edge arrows to trees being lit
  g.setTransform(DPR, 0, 0, DPR, 0, 0); for (const h of G.crew) if (h.job && !G.low && !h.job.burn) { const q = h.job, x = (q.x - G.cx) * Z, y = (q.y - 50 - G.cy) * Z; if (x > 30 && x < VW - 30 && y > 80 && y < VH - 30) continue; const X = clamp(x, 40, VW - 40), W = clamp(y, 130, VH - 50), a = Math.atan2(y - W, x - X); g.save(); g.translate(X, W); ell(g, 0, 0, 21, 21, '#c9252d'); flame(g, 0, 10, .95, t); g.rotate(a); poly(g, [[24, -9], [36, 0], [24, 9]], '#c9252d'); g.restore(); }
  if (stick.id !== null) { ell(g, stick.x, stick.y, 52, 52, '#ffffff1f'); ell(g, stick.x + stick.dx * 40, stick.y + stick.dy * 40, 24, 24, '#ffffff66'); }
}
const icons = {}, pows = () => [...(G.street.length ? [['bench', G.street.filter(q => !q.broken).length + '/' + G.street.length]] : []), ...Object.entries(POWER).map(([k, [f]]) => [k, Math.ceil(G.P[f])]), ['olive', Math.ceil(Math.max(...G.trees.map(q => q.burn ? 0 : q.shield)))]].filter(p => p[0] === 'bench' || p[1] > 0);
let hudKey = ''; function hud(force) {
  const s = Math.max(0, Math.ceil(G.t)), up = G.trees.filter(q => !q.burn).length, k = [s, G.got, up, LANG, G.i, ...pows().map(p => p[0] + p[1])].join(); $('warm').firstElementChild.style.width = G.warm * 100 + '%'; $('warmt').textContent = S('temp')[G.warm > .93 ? 4 : G.warm > .74 ? 3 : G.warm > .5 ? 2 : G.warm > .25 ? 1 : 0]; if (k === hudKey && !force) return; hudKey = k;
  $('clock').textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; $('clock').classList.toggle('low', s <= 20); $('place').textContent = lvText(G.i)[0];
  $('pow').innerHTML = pows().map(([k, n]) => `<span><img src="${icons[k] ||= icon(k)}" alt="">${n}</span>`).join('');
  $('balls').innerHTML = Array.from({ length: G.L.balls }, (_, i) => `<i class="${i < G.got ? 'on' : ''}"></i>`).join(''); $('balls').setAttribute('aria-label', S('balls')(G.got, G.L.balls));
  $('trees').innerHTML = G.trees.map(q => `<svg viewBox="0 0 22 24"><path d="${q.d[0] === 'xmas' ? 'M11 0l6 8h-3l5 7h-3l4 6H2l4-6H3l5-7H5zM9 21h4v3H9z' : 'M11 1a7 7 0 0 1 7 6 5 5 0 0 1-3 9h-3v8H9v-8H6a5 5 0 0 1-2-9 7 7 0 0 1 7-6z'}" fill="${q.burn ? '#c9452d' : q.d[0] === 'xmas' ? '#3fae70' : '#a9bf8a'}" opacity="${q.burn ? .45 : 1}"/></svg>`).join(''); $('trees').setAttribute('aria-label', S('trees')(up, G.trees.length));
}

// ---- screens ----
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Anonymous play counts, only where the page names a stats address. Opening the game once with
// #dont-count-me at the end of the address leaves this browser out; #count-me puts it back.
const STATS = document.querySelector('meta[name="game-stats"]')?.content || '';
if (location.hash === '#dont-count-me') { store.quiet = 1; save(); } else if (location.hash === '#count-me') { delete store.quiet; save(); }
function track(p, more) { if (!STATS || store.quiet) return; const u = STATS + '?' + new URLSearchParams({ p, rnd: Math.random().toString(36).slice(2, 8), ...(more || { e: 'true' }) }); try { if (!navigator.sendBeacon?.(u)) new Image().src = u; } catch { } }
const lvSlug = i => `${i + 1}-${LEVELS[i].name.normalize('NFD').replace(/[^\w ]/g, '').toLowerCase().replace(/ /g, '-')}`;
track(location.pathname, { t: 'Game opened', r: document.referrer, s: `${innerWidth},${innerHeight},${devicePixelRatio || 1}` });

// Sharing: plain links, so nothing is loaded from any social network until someone clicks.
// The address drops ?tracking bits, and a copy opened from a folder never shares its file path.
function gameUrl() { const m = document.querySelector('meta[name="game-url"]').content.trim(); return m || (/^https?:$/.test(location.protocol) ? location.origin + location.pathname.replace(/index\.html$/, '') : ''); }
function shareBar(el, text) {
  const u = gameUrl(), e = encodeURIComponent, both = u ? text + ' ' + u : text, a = (c, n, h) => `<a class="${c}" href="${esc(h)}" target="_blank" rel="noopener noreferrer">${n}</a>`;
  el.classList.toggle('nat', !!navigator.share); // small phones then find Telegram and X under More
  el.innerHTML = `<b>${esc(S('shareT'))}</b>` + a('wa', 'WhatsApp', 'https://wa.me/?text=' + e(both)) + (u ? a('tg', 'Telegram', `https://t.me/share/url?url=${e(u)}&text=${e(text)}`) + a('fb', 'Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + e(u)) : '') + a('x', 'X', `https://x.com/intent/post?text=${e(text)}${u ? '&url=' + e(u) : ''}`) + `<button class="cp" type="button">${esc(S('copy'))}</button>` + (navigator.share ? `<button class="mo" type="button">${esc(S('more'))}</button>` : '');
  el.onclick = e => { const b = e.target.closest('a,button'); if (b) track('share-' + ({ wa: 'whatsapp', tg: 'telegram', fb: 'facebook', x: 'x', cp: 'copy-link', mo: 'more' }[b.className])); };
  const cp = el.querySelector('.cp'), mo = el.querySelector('.mo');
  cp.onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(u || text); } catch { const t = document.createElement('textarea'); t.value = u || text; el.append(t); t.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } t.remove(); } cp.textContent = S(ok ? 'copied' : 'copyNo'); setTimeout(() => cp.textContent = S('copy'), 1800); };
  if (mo) mo.onclick = () => navigator.share(u ? { title: S('title'), text, url: u } : { title: S('title'), text }).catch(() => { });
}
function winShare(text) { if (!$('share')) return; const d = document.createElement('div'); d.className = 'share'; $('card').firstElementChild.append(d); shareBar(d, text); }
function card(html, btns, wide) { const c = $('card'); c.className = wide ? 'wide' : ''; c.firstElementChild.innerHTML = html + `<div class="row">${btns.map((b, i) => `<button class="${i ? 'alt' : 'go'}">${esc(b[0])}</button>`).join('')}</div>`; c.querySelectorAll('.row button').forEach((b, i) => b.onclick = () => { c.hidden = true; btns[i][1](); }); c.hidden = false; c.querySelector('.go').focus({ preventScroll: true }); c.scrollTop = 0; }
const starRow = n => `<div class="stars" role="img" aria-label="${n}/3">${'★'.repeat(n)}${'☆'.repeat(3 - n)}</div>`;
function brief(i) { Snd.start(); Snd.hurry = false; newGame(i); mode = 'brief'; const [n, j, tw] = lvText(i), L = LEVELS[i]; card(`<h2>${esc(n)}</h2><p>${esc(j)}</p><p><b>${esc(S('need')(L.balls, L.time))}</b> ${esc(tw)}</p>${CB ? `<p>${esc(S('night'))}</p>` : ''}`, [[S('go'), () => { mode = 'play'; track('start-' + lvSlug(i)); document.activeElement?.blur(); }], [S('back'), menu]]); }
function menu() { mode = 'title'; G = null; Snd.hurry = false; $('hud').hidden = true; $('card').hidden = true; $('title').hidden = false; CB = $('cb').checked; labels(); }
function pause() { if (mode !== 'play') return; mode = 'pause'; for (const k in keys) keys[k] = 0; stick.id = null; stick.dx = stick.dy = 0; card(`<h2>${esc(S('paused'))}</h2><p>${esc(S('pausedP'))}</p>`, [[S('resume'), () => { mode = 'play'; document.activeElement?.blur(); }], [S('again'), () => brief(G.i)], [S('back'), menu]]); }
function finish() {
  mode = 'done'; Snd.hurry = false; track((G.won ? 'win-' : 'lose-') + lvSlug(G.i) + (G.won ? '' : '-' + G.why)); const i = G.i, up = G.trees.filter(q => !q.burn).length, tt = G.trees.length;
  if (!G.won) return card(`<h2>${esc(S('loseT'))}</h2><p>${esc(S({ time: 'loseTime', vip: 'loseVip', trees: 'loseTrees' }[G.why]))}</p><p><b>${esc(S('loseN')(G.got, G.L.balls))}</b></p>`, [[S('again'), () => brief(i)], [S('back'), menu]]);
  const st = 1 + (up === tt) + (G.t >= G.L.time * .25); const brag = i === MAIN - 1 ? S('shareEnd') : S('shareWin')(lvText(i)[0], Math.ceil(G.t)); if (i < MAIN) { store.stars[i] = Math.max(store.stars[i] || 0, st); save(); } const stat = `<p>${esc(S('stat')(Math.ceil(G.t), up, tt, G.hits))}</p>${G.street.length ? `<p>${esc(S('street')(G.street.filter(q => !q.broken).length, G.street.length))}</p>` : ''}`;
  if (i >= MAIN) card(`<h2>${esc(S('winT'))}</h2>${starRow(st)}<p>${esc(S('winP')[i])}</p>${stat}`, [[S('other'), () => brief(MAIN + (i - MAIN + 1) % (LEVELS.length - MAIN))], [S('again'), () => brief(i)], [S('back'), menu]]);
  else if (i === MAIN - 1) card(`<img src="postcard.webp" alt="${esc(S('endAlt'))}"><h2>${esc(S('endT'))}</h2>${starRow(st)}<p>${esc(S('endP'))}${CB ? ' ' + esc(S('endCB')) : ''}</p>${stat}`, [[S('back'), menu], [S('again'), () => brief(i)]], true);
  else { pick = i + 1; card(`<h2>${esc(S('winT'))}</h2>${starRow(st)}<p>${esc(S('winP')[i])}</p>${stat}`, [[S('next'), () => brief(i + 1)], [S('again'), () => brief(i)], [S('back'), menu]]); }
  winShare(brag);
}
function labels() {
  document.documentElement.lang = LANG; document.documentElement.dir = S('dir'); document.title = S('title'); document.querySelectorAll('[data-t]').forEach(e => e.textContent = S(e.dataset.t)); $('snd2').textContent = S(Snd.on ? 'sndOn' : 'sndOff'); $('wave').style.opacity = Snd.on ? 1 : .15; $('snd').setAttribute('aria-label', S('sound')); $('pause').setAttribute('aria-label', S('pause')); $('levels').setAttribute('aria-label', S('pickLevel'));
  if ($('share')) shareBar($('share'), S('shareMsg'));
  const done = LEVELS.findIndex((_, i) => !store.stars[i]), max = done < 0 ? MAIN - 1 : Math.min(done, MAIN - 1); if (pick < MAIN || pick >= LEVELS.length) pick = Math.min(pick, max);
  const btn = i => `<button data-i="${i}" aria-pressed="${i === pick}" ${i > max && i < MAIN && !store.stars[i] ? 'disabled' : ''}>${esc(lvText(i)[0])}${i < MAIN ? `<span>${store.stars[i] ? '★'.repeat(store.stars[i]) : ''}</span>` : ''}</button>`, all = LEVELS.map((_, i) => btn(i));
  $('levels').innerHTML = all.slice(0, MAIN).join(''); $('trials').innerHTML = `<b>${esc(S('trialT'))}</b>` + all.slice(MAIN).join(''); $('trials').hidden = all.length <= MAIN;
}
$('levels').onclick = $('trials').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { pick = +b.dataset.i; labels(); document.querySelector(`[data-i="${pick}"]`).focus(); } };
function icon(k) { const c = mk(96, 96), g = c.getContext('2d'); g.scale(2, 2); drawItem(g, { k, x: 23, y: 40 }, 0); return c.toDataURL(); }
const guide = () => `<h3>${esc(S('itemsT'))}</h3><ul class="items">${S('itemsL').map(r => `<li><img src="${icon(r[0])}" alt=""><span><b>${esc(r[1])}</b>${esc(r[2])}</span></li>`).join('')}</ul><p>${esc(S('itemsCB'))}</p>`;
$('play').onclick = () => { track('play'); brief(pick); }; $('how').onclick = () => card(`<h2>${esc(S('howT'))}</h2><dl>${S('howL').map(r => `<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>${guide()}`, [[S('ok'), () => { }]], true);
$('snd').onclick = $('snd2').onclick = () => { Snd.start(); Snd.set(!Snd.on); store.mute = !Snd.on; save(); labels(); document.activeElement?.blur(); };
$('lang').onclick = () => { LANG = LANG === 'en' ? 'ar' : 'en'; EGG = LANG === 'ar'; store.lang = LANG; save(); labels(); };
$('cb').onchange = () => { CB = $('cb').checked; store.cb = CB; save(); };
$('pause').onclick = pause; $('butt').addEventListener('pointerdown', e => { e.preventDefault(); dash(); });

// ---- input ----
let touch = false;
addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') pause(); else if (mode === 'pause' && !$('card').hidden) $('card').querySelector('.go').click(); return; } if (e.code === 'KeyM') return $('snd').click(); if (mode !== 'play') return; keys[e.code] = 1; if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.code === 'Space' && !e.repeat) dash(); });
addEventListener('keyup', e => { keys[e.code] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); Snd.ctx?.suspend(); } else Snd.ctx?.resume(); });
cv.addEventListener('pointerdown', e => { if (mode !== 'play') return; if (e.pointerType === 'mouse') return dash(); touch = true; document.body.classList.add('touch'); if (stick.id === null) { stick.id = e.pointerId; stick.x = e.clientX; stick.y = e.clientY; stick.dx = stick.dy = 0; try { cv.setPointerCapture(e.pointerId); } catch { } } else dash(); });
addEventListener('pointermove', e => { if (e.pointerId === stick.id) { let x = e.clientX - stick.x, y = e.clientY - stick.y; const d = hyp(x, y); if (d < 8) { stick.dx = stick.dy = 0; return; } const m = Math.min(1, d / 46); stick.dx = x / d * m; stick.dy = y / d * m; } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; } });
cv.addEventListener('contextmenu', e => e.preventDefault());
if (matchMedia('(pointer:coarse)').matches) { touch = true; document.body.classList.add('touch'); }

LANG = store.lang === 'ar' ? 'ar' : 'en'; EGG = LANG === 'ar'; Snd.on = !store.mute; $('cb').checked = CB = !!store.cb; pick = 9; menu();
let last = 0; function frame(ms) { const dt = Math.min(.04, (ms - last) / 1000 || 0); last = ms; T += dt; if (mode === 'title') { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); drawTitle(ctx, VW, VH, calm ? 1 : T); } else if (G) { if (mode === 'play') step(dt); if (G) { camera(Math.min(1, dt * 6)); render(); hud(); } } requestAnimationFrame(frame); }
requestAnimationFrame(frame);
