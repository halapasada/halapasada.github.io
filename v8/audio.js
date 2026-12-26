/* HALA PASADA — every sound is synthesized here: engines, horns, festival drums and lyre. */
'use strict';
const Snd = {
  ctx: null, vol: { m: .5, s: .8 }, eng: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { this.ctx = new AC() } catch (e) { return }
    const c = this.ctx, comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(c.destination); this.mus = c.createGain(); this.sfx = c.createGain(); this.mus.connect(comp); this.sfx.connect(comp); this.setVol();
    const n = c.sampleRate; this.nz = c.createBuffer(1, n, n); const d = this.nz.getChannelData(0); for (let i = 0; i < n; i++)d[i] = Math.random() * 2 - 1;
    this.loops = [0, 1, 2, 3].map(k => this.engine(k)); this.timer = setInterval(() => this.tick(), 40);
  },
  setVol() { if (!this.ctx) return; this.mus.gain.value = this.vol.m * .5; this.sfx.gain.value = this.vol.s * .75 },
  engine(kind) { // one-cylinder pulse loop
    const c = this.ctx, sr = c.sampleRate, P = 12, per = Math.floor(sr / 34), b = c.createBuffer(1, per * P, sr), d = b.getChannelData(0), r = RNG(kind + 3); const cf = [[95, 210, 520], [120, 260, 640], [90, 200, 430], [68, 150, 360]][kind], rough = [.55, .12, .10, .14][kind], dec = [16, 26, 20, 14][kind];
    for (let p = 0; p < P; p++) { const a = 1 - rough * r(), o = Math.floor(per * p + rough * per * .22 * (r() - .5)); for (let i = 0; i < per * 1.6; i++) { const t = i / sr, k = (o + i + d.length) % d.length, e = Math.exp(-t * dec * 3) * a; d[k] += e * (Math.sin(6.283 * cf[0] * t) * .8 + Math.sin(6.283 * cf[1] * t + .5) * .4 + Math.sin(6.283 * cf[2] * t) * .18 + (r() * 2 - 1) * (kind === 0 ? .4 : .16) * Math.exp(-t * 90)) } }
    let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < d.length; i++)d[i] = Math.tanh(d[i] / m * 1.7) * .8; return b;
  },
  start(kind) { if (!this.ctx) return; this.stop(); const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = this.loops[kind]; s.loop = true; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0; s.connect(f).connect(g).connect(this.sfx); s.start(); this.eng = { s, g, f } },
  rpm(v, load) { const e = this.eng; if (!e) return; const t = this.ctx.currentTime; e.s.playbackRate.setTargetAtTime(.62 + v * 1.75, t, .07); e.f.frequency.setTargetAtTime(500 + v * 1700 + load * 900, t, .08); e.g.gain.setTargetAtTime(.20 + load * .16, t, .08) },
  hush() { if (this.eng) this.eng.g.gain.setTargetAtTime(0, this.ctx.currentTime, .05) },
  stop() { if (this.eng) { const e = this.eng, t = this.ctx.currentTime; e.g.gain.setTargetAtTime(0, t, .08); e.s.stop(t + .5); this.eng = null } },
  tone(f, t0, d, type = 'sine', g = .3, out, bend = 0) { const c = this.ctx, o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (bend) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * bend), t0 + d); a.gain.setValueAtTime(0, t0); a.gain.linearRampToValueAtTime(g, t0 + .006); a.gain.exponentialRampToValueAtTime(.0008, t0 + d); o.connect(a).connect(out || this.sfx); o.start(t0); o.stop(t0 + d + .02) },
  noise(t0, d, f, q, g, type = 'bandpass', out) { const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = this.nz; b.type = type; b.frequency.value = f; b.Q.value = q; a.gain.setValueAtTime(g, t0); a.gain.exponentialRampToValueAtTime(.0008, t0 + d); s.connect(b).connect(a).connect(out || this.sfx); s.start(t0, Math.random() * .5); s.stop(t0 + d + .02) },
  horn(k) { if (!this.ctx) return; const t = this.ctx.currentTime; if (k === 3) { this.play('quack'); setTimeout(() => this.play('quack'), 190); return } if (k === 4) { for (let i = 0; i < 11; i++) this.tone(i % 2 ? 470 : 415, t + i * .062, .075, 'sawtooth', .13 * (1 - i * .05)); return } if (k === 5) { [[620, .13, 1.2], [760, .13, 1.1], [820, .2, 1.25], [980, .62, .62]].reduce((q, [f, d, b]) => { this.tone(f, q, d, 'sawtooth', .13, null, b); this.tone(f * 2, q, d, 'triangle', .05, null, b); return q + d * .93 }, t); return } if (k === 1) [523, 659, 784, 1047, 784, 1047].forEach((f, i) => { this.tone(f, t + i * .11, .15, 'square', .13); this.tone(f * 1.5, t + i * .11, .15, 'square', .05) }); else if (k === 2) for (const f of [185, 233, 277]) this.tone(f, t, .75, 'sawtooth', .16); else for (const d of [0, .17]) { this.tone(415, t + d, .13, 'square', .15); this.tone(523, t + d, .13, 'square', .12) } },
  play(n, a) {
    if (!this.ctx) return; const t = this.ctx.currentTime, T = this.tone.bind(this), N = this.noise.bind(this);
    switch (n) {
      case 'coin': T(988, t, .07, 'square', .08); T(1319, t + .06, .2, 'square', .09); break;
      case 'crash': N(t, .35, 420, .7, .9, 'lowpass'); N(t, .16, 2600, 1.2, .35); T(95, t, .25, 'sine', .5, null, .4); break;
      case 'bump': T(110, t, .14, 'sine', .4, null, .5); N(t, .08, 700, 1, .2); break;
      case 'near': N(t, .28, 1500, 2.5, .3); T(740, t, .1, 'triangle', .14, null, 1.5); break;
      case 'boost': N(t, .8, 900, .8, .35); T(180, t, .5, 'sawtooth', .12, null, 3); break;
      case 'hop': [660, 880].forEach((f, i) => T(f, t + i * .08, .14, 'triangle', .22)); break;
      case 'cash': [784, 988, 1319, 1568].forEach((f, i) => T(f, t + i * .06, .18, 'triangle', .16)); break;
      case 'beep': T(a ? 1047 : 523, t, a ? .5 : .16, 'square', .16); break;
      case 'ui': T(620, t, .06, 'triangle', .16); break;
      case 'win': [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { T(f, t + i * .12, .3, 'triangle', .22); T(f / 2, t + i * .12, .3, 'square', .05) }); break;
      case 'lose': [392, 349, 311, 262].forEach((f, i) => T(f, t + i * .2, .3, 'triangle', .2)); break;
      case 'cough': N(t, .12, 240, 1, .7); N(t + .13, .1, 200, 1, .5); break;
      case 'skid': N(t, .3, 1900, 3, .16); break;
      case 'star': T(880 + a * 220, t, .35, 'triangle', .24); break;
      case 'whistle': for (const d of [0, .22]) { T(2350, t + d, .18, 'square', .06); T(2470, t + d, .18, 'sine', .12); N(t + d, .16, 2500, 6, .12) } break;
      case 'nice': [784, 1175].forEach((f, i) => T(f, t + i * .09, .22, 'triangle', .18)); break;
      case 'oops': [330, 247].forEach((f, i) => T(f, t + i * .13, .24, 'triangle', .2)); break;
      case 'siren': T(a[0] ? 960 : 720, t, .48, 'triangle', .16 * a[1]); T(a[0] ? 1440 : 1080, t, .48, 'sine', .05 * a[1]); break;
      case 'bark': for (const d of [0, .13]) { T(460, t + d, .09, 'sawtooth', .17, null, .5); N(t + d, .07, 900, 1.2, .22) } break;
      case 'quack': T(330, t, .13, 'sawtooth', .16, null, .72); N(t, .11, 1150, 3, .2); break;
      case 'oink': for (const d of [0, .16]) { T(170, t + d, .12, 'sawtooth', .16, null, 1.7); N(t + d, .11, 520, 2, .35) } break;
      case 'whoosh': N(t, .6, 700, 1.4, .3); T(260, t, .6, 'sine', .08, null, 2.6); break;
      case 'slap': N(t, .07, 2300, .8, .7); T(190, t, .12, 'sine', .5, null, .5); break;
      case 'yelp': T(900, t, .16, 'sine', .16, null, 1.6);
    }
  },
  // ---- music: a sixteen-step festival groove with a lyre on top
  song: null, step: 0, next: 0,
  SONGS: {
    fest: { bpm: 126, bass: 'x..x..x.x..x..x.', sn: '....x..x....x.xx', tom: '..x...x...x.x...', hat: 'x.x.x.x.x.x.x.xx', mel: [[7, 0, 7, 9, 0, 7, 4, 0, 5, 0, 5, 7, 0, 4, 2, 0], [4, 0, 4, 5, 0, 7, 9, 0, 7, 0, 5, 4, 0, 2, 0, 0], [7, 0, 7, 9, 0, 12, 11, 0, 9, 0, 7, 9, 0, 7, 4, 0], [5, 0, 4, 2, 0, 4, 5, 0, 7, 0, 0, 7, 9, 11, 12, 0]], ch: [0, 5, 0, 7], root: 60 },
    road: { bpm: 112, bass: 'x.....x.x.......', sn: '....x.......x...', tom: '..............x.', hat: 'x.x.x.x.x.x.x.x.', mel: [[4, 0, 0, 7, 0, 0, 9, 0, 7, 0, 0, 4, 0, 2, 0, 0], [0, 0, 4, 0, 5, 0, 7, 0, 9, 0, 0, 7, 0, 0, 0, 0], [12, 0, 0, 9, 0, 0, 7, 0, 5, 0, 0, 7, 0, 4, 0, 0], [2, 0, 4, 0, 5, 0, 4, 0, 2, 0, 0, 0, 0, 0, 0, 0]], ch: [0, 9, 5, 7], root: 62 },
    calm: { bpm: 84, bass: 'x.......x.......', sn: '................', tom: '......x.......x.', hat: 'x...x...x...x...', mel: [[7, 0, 0, 0, 4, 0, 0, 0, 5, 0, 7, 0, 9, 0, 0, 0], [12, 0, 0, 0, 9, 0, 0, 0, 7, 0, 0, 0, 0, 0, 4, 0], [5, 0, 0, 0, 9, 0, 0, 0, 7, 0, 5, 0, 4, 0, 0, 0], [2, 0, 0, 0, 4, 0, 5, 0, 7, 0, 0, 0, 0, 0, 0, 0]], ch: [0, 9, 5, 7], root: 60 }
  },
  music(n) { if (this.song === n) return; this.song = n; this.step = 0; if (this.ctx) this.next = this.ctx.currentTime + .1 },
  tick() {
    const c = this.ctx, s = this.SONGS[this.song]; if (!s || c.state !== 'running' || this.vol.m <= 0 || document.hidden) return; if (this.next < c.currentTime - .3) this.next = c.currentTime + .05; const dt = 60 / s.bpm / 4;
    while (this.next < c.currentTime + .16) {
      const i = this.step % 16, bar = (this.step >> 4) % 4, t = this.next, M = this.mus, mf = m => 440 * 2 ** ((m - 69) / 12); if (s.bass[i] === 'x') { this.tone(88, t, .26, 'sine', .62, M, .45); this.noise(t, .03, 300, 1, .25, 'lowpass', M) } if (s.sn[i] === 'x') { this.noise(t, .13, 1900, .8, .32, 'bandpass', M); this.tone(210, t, .08, 'triangle', .16, M, .7) } if (s.tom[i] === 'x') this.tone(165, t, .17, 'sine', .34, M, .62); if (s.hat[i] === 'x') this.noise(t, .035, 7200, 1.2, .10, 'highpass', M);
      const m = s.mel[bar][i]; if (m) { const f = mf(s.root + 12 + m); this.tone(f, t, .5, 'sine', .17, M); this.tone(f * 3.01, t, .16, 'sine', .055, M); this.tone(f * 5.4, t, .07, 'sine', .03, M) } if (i % 8 === 0) { const b = s.root - 12 + s.ch[bar]; this.tone(mf(b - (s.ch[bar] > 6 ? 12 : 0)), t, dt * 6, 'triangle', .26, M) } if (i % 4 === 2) for (const q of [0, 4, 7]) this.tone(mf(s.root + s.ch[bar] - (s.ch[bar] > 4 ? 12 : 0) + (q === 4 && s.ch[bar] === 9 ? 3 : q)), t, .13, 'triangle', .06, M); this.next += dt; this.step++
    }
  }
};
