// All sound is synthesised. The tune is an original loop in D hijaz over a maqsum beat with sleigh bells.
const Snd = { on: true, ctx: null, step: 0, next: 0, hurry: false,
  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const a = this.ctx = new AC();
    this.out = a.createGain(); this.out.gain.value = this.on ? .5 : 0;
    const comp = a.createDynamicsCompressor(); this.out.connect(comp); comp.connect(a.destination);
    this.mus = a.createGain(); this.mus.gain.value = .42; this.mus.connect(this.out);
    const b = this.noise = a.createBuffer(1, a.sampleRate * .5, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.next = a.currentTime + .1; setInterval(() => this.tick(), 60);
  },
  set(on) { this.on = on; if (this.ctx) this.out.gain.setTargetAtTime(on ? .5 : 0, this.ctx.currentTime, .03); },
  tone(f, t, len, type, vol, dest, to) {
    if (!this.ctx) return; const a = this.ctx, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + len);
    o.connect(g); g.connect(dest || this.out); o.start(t); o.stop(t + len + .02);
  },
  hiss(t, len, freq, vol, dest, type) {
    if (!this.ctx) return; const a = this.ctx, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = this.noise; s.loop = true; f.type = type || 'highpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len);
    s.connect(f); f.connect(g); g.connect(dest || this.out); s.start(t, Math.random() * .3); s.stop(t + len);
  },
  tick() {
    const a = this.ctx; if (!a || a.state !== 'running') return;
    if (this.next < a.currentTime - .3) this.next = a.currentTime + .05;
    // semitones above D4; hijaz = 0 1 4 5 7 8 10
    const tune = [7,null,8,7,5,4,5,null, 4,null,5,4,1,0,1,null, 0,4,5,7,8,null,7,5, 7,null,null,null,12,null,7,null,
                  12,null,13,12,10,8,10,null, 8,null,10,8,7,5,7,null, 5,7,8,7,5,4,1,4, 0,null,null,0,0,null,null,null];
    const bass = [0,0,0,0,5,5,0,0], beat = 'DT.TD.T.';
    while (this.next < a.currentTime + .18) {
      const i = this.step, t = this.next, m = this.mus, n = tune[i % 64], b = beat[i % 8], D = 293.66;
      if (n !== null) { const f = D * 2 ** (n / 12); this.tone(f, t, .38, 'triangle', .3, m); this.tone(f * 2, t, .16, 'sawtooth', .035, m); }
      if (i % 4 === 0) this.tone(D / 4 * 2 ** (bass[(i >> 3) % 8] / 12), t, .34, 'triangle', .42, m);
      if (b === 'D') this.tone(150, t, .2, 'sine', .55, m, 55); if (b === 'T') this.hiss(t, .06, 2600, .14, m, 'bandpass');
      this.hiss(t, .05, 7500, i % 2 ? .05 : .09, m); if (i % 4 === 2) this.tone(4200, t, .08, 'sine', .03, m);
      this.step++; this.next += 60 / (this.hurry ? 158 : 118) / 2;
    }
  },
  fx(k, v = 1) {
    if (!this.ctx || !this.on) return; const t = this.ctx.currentTime, T = (...x) => this.tone(...x);
    if (k === 'jingle') [2637, 3520].forEach((f, i) => T(f, t + i * .05, .14, 'sine', .11 * v));
    if (k === 'pop') T(300, t, .16, 'sine', .35, null, 900);
    if (k === 'ball') [587, 740, 880, 1175, 1480].forEach((f, i) => T(f, t + i * .07, .35, 'triangle', .28));
    if (k === 'decoy') { T(330, t, .2, 'square', .1, null, 220); T(247, t + .18, .3, 'square', .1, null, 160); }
    if (k === 'dash') this.hiss(t, .18, 900, .3, null, 'bandpass');
    if (k === 'bonk') { T(190, t, .22, 'square', .3, null, 60); this.hiss(t, .1, 700, .4, null, 'lowpass'); }
    if (k === 'ouch') { T(520, t, .4, 'sawtooth', .18, null, 110); }
    if (k === 'meow') { T(520, t, .15, 'sawtooth', .1, null, 900); T(880, t + .14, .3, 'sawtooth', .1, null, 400); this.hiss(t + .1, .3, 5200, .12); }
    if (k === 'whack') { T(130, t, .1, 'square', .18, null, 60); this.hiss(t, .07, 1800, .22, null, 'bandpass'); }
    if (k === 'fixed') [784, 988, 1319].forEach((f, i) => T(f, t + i * .06, .2, 'triangle', .22));
    if (k === 'smash') { this.hiss(t, .22, 4200, .4); [3100, 4300, 5200, 3700].forEach((f, i) => T(f, t + .02 + i * .035, .12, 'sine', .09)); T(170, t, .12, 'square', .22, null, 70); }
    if (k === 'cut') T(420, t, .7, 'sawtooth', .16, null, 40);
    if (k === 'power') { T(60, t, .8, 'sawtooth', .16, null, 130); T(880, t + .5, .15, 'sine', .15); }
    if (k === 'slip') T(900, t, .35, 'sine', .3, null, 180);
    if (k === 'spot') { T(880, t, .09, 'square', .1); T(1175, t + .09, .14, 'square', .1); }
    if (k === 'alarm') [0, .16, .32].forEach(d => T(988, t + d, .11, 'square', .12));
    if (k === 'tick') T(1500, t, .04, 'square', .09);
    if (k === 'fire') this.hiss(t, .9, 500, .55, null, 'lowpass');
    if (k === 'horn') { T(415, t, .35, 'sawtooth', .13); T(523, t, .35, 'sawtooth', .13); }
    if (k === 'snip') [0, .1].forEach(d => this.hiss(t + d, .05, 5000, .25));
    if (k === 'win') [587, 740, 880, 1175, 880, 1175, 1480].forEach((f, i) => T(f, t + i * .13, .5, 'triangle', .3));
    if (k === 'lose') [440, 415, 370, 294].forEach((f, i) => T(f, t + i * .28, .5, 'sawtooth', .16));
  } };
