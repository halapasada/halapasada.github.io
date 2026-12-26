/* HALA PASADA — the locals: one made-up character for each barangay, and a cameo at the road safety booth.
   Every line here is easy to change. Each local has three lines; the third visit brings a small gift. */
'use strict';
const NPC = {
  kardo: { b: 'pob', n: 'Kardo Kape', j: 'Coffee vendor', l: ['My coffee is so strong, it parks itself.', 'One cup before driving. Zero beer before driving.', 'You again! This cup is on me. Not literally, please.'] },
  soon: { b: 'est', n: 'Attorney Soon', j: 'Law student, year nine', l: ['I know every traffic law. I do not know where I parked.', 'Ignorance of the sign excuses no one. I read that somewhere in this pile.', 'I passed one exam! The other eleven are resting.'] },
  ball: { b: 'tin', n: 'Nonoy Number Zero', j: 'Basketball star, almost', l: ['I am not short. The ring is tall.', 'No ball games near the road. Even I know that foul.', 'I scored today! In the wrong ring, but still.'] },
  upo: { b: 'mob', n: 'Nanay Kalabasa', j: 'Farmer, champion', l: ['This squash is older than your motor.', 'Good for the eyes, Noy. You need it at night.', 'I named this one after you. It is also round.'] },
  akyat: { b: 'tig', n: 'Boy Akyat', j: 'Hiker, looking for signal', l: ['I climbed the whole hill for one bar of signal.', 'I packed everything except water. Do not be like me.', 'I found signal! It was my mother, asking where I am.'] },
  taps: { b: 'lin', n: 'Sir Taps', j: 'Retired teacher', l: ['It is “slower”, not “more slow”. But please do it.', 'You passed the crossing properly. Ninety-four. Your handwriting?', 'Class dismissed. You may now horn once, softly.'] },
  robot: { b: 'bol', n: 'Doc Sirit', j: 'Inventor, age 12', l: ['My robot can drive! It just cannot stop.', 'Reaction time matters. My robot needs eleven minutes.', 'We fixed the brakes! Now it cannot go.'] },
  crab: { b: 'bne', n: 'Kuya Bakhaw', j: 'Mangrove guide', l: ['This is Kevin. He pinches people who litter.', 'These roots hold the shore together. Kevin holds my hat together.', 'Kevin likes you. He pinched me instead.'] },
  zumba: { b: 'bas', n: 'Coach Indak', j: 'Dance instructor', l: ['Left! Right! Left! Not you. You stay in your lane!', 'Good drivers have rhythm: slow, slow, stop.', 'You did not swerve once. That is terrible zumba. Great driving!'] },
  lambat: { b: 'ban', n: 'Lolo Lambat', j: 'Fisherman, storyteller', l: ['The big one got away. I have a photo. It is blurry.', 'The sea taught me patience. Traffic is testing it.', 'Yesterday it was THIS big. Today it is bigger.'] },
  vlog: { b: 'and', n: 'Dayday Vlogs', j: 'Eleven followers', l: ['Hi, guys! Never film while driving. I am standing, so it is okay.', 'Say hi to my followers! All eleven. Nine are cousins.', 'You are in my video! It got twelve views. Twelve!'] },
  sorbet: { b: 'caa', n: 'Manong Sorbetes', j: 'Ice cream vendor', l: ['Ice cream lesson: go slowly, or everything falls.', 'Three flavors: purple, yellow and mystery.', 'For you, double scoop. Eat it parked.'] },
  erning: { b: 'poo', n: 'Erning Eroplano', j: 'Plane spotter', l: ['That plane is early. Wait. That is a bird.', 'Even pilots use a checklist. Brakes, lights, horn. You try.', 'I waved at a pilot today. He was a passenger. He waved back!'] },
  palay: { b: 'nal', n: 'Aling Butil', j: 'Rice farmer', l: ['Every grain has a name. That one is Roberto.', 'Drive around the palay, please. Roberto is scared.', 'Roberto smiled when you passed. He does not smile at everyone.'] },
  kulig: { b: 'mab', n: 'Mekaniko Tikboy', j: 'Can fix anything, almost', l: ['I can fix everything except love and carburetors.', 'Strange noise? Turn up the radio. Joke! Check your brakes.', 'I put your motor back together. I have only four extra screws.'] },
  kalabaw: { b: 'bri', n: 'Neneng and Turbo', j: 'Carabao racer', l: ['His name is Turbo. Zero to five in one hour.', 'He wears a helmet. What is your excuse?', 'Turbo overtook a parked car today. We are so proud.'] },
  /* cameo of a real person. Add only lines he has agreed to: [Akeanon, English] */
  matt: { b: '', real: 1, n: 'Hon. Matt Aaron P. Guzman', j: 'Sangguniang Bayan Member', l: [['Dahan sa pagpasada!', 'Go easy on the road!']] }
};
const NPCS = Object.keys(NPC).filter(k => !NPC[k].real), byB = Object.fromEntries(NPCS.map(k => [NPC[k].b, k]));
ENC.matt = { f: 'c_n_matt', photo: 'img/guzman.jpg', who: 'Hon. Matt Aaron P. Guzman', ak: 'Dahan sa pagpasada!', en: 'Go easy on the road!', o: [['Park well, wave back, read the safety board', 8, 6, 0, 'In real life, he chairs Kalibo’s Committee on Transportation. Read about his road safety work under Quests.'], ['Stop in the middle of the road for a selfie', -9, -10, 0, 'Nice photo. Forty vehicles are in the background, and nobody is smiling.'], ['Horn ten times to say hello', -6, -6, 0, 'One beep is hello. Ten beeps is a slipper.']] };
QUESTS.push({ k: 'npc', n: 'Kilaea ko Tanan', d: 'Greet the local character of all 16 barangays', max: 16, pay: 1500, v: () => NPCS.filter(k => SAVE.q.npc[k]).length });

/* a floating name plate, drawn once per character */
const plates = {}; function plate(k) {
  if (plates[k]) return plates[k]; const n = NPC[k].n, c = document.createElement('canvas'), x = c.getContext('2d'), F = '700 40px "Barlow Semi Condensed","Arial Narrow",sans-serif'; x.font = F; const w = c.width = Math.ceil(x.measureText(n).width) + 40, h = c.height = 58; x.font = F; x.fillStyle = '#17212b'; x.beginPath(); x.roundRect(0, 0, w, h, 14); x.fill(); x.fillStyle = NPC[k].real ? '#ffe14a' : '#ffffff'; x.textAlign = 'center'; x.fillText(n, w / 2, 42);
  return plates[k] = { tex: E.tex(c), aux: null, lit: 0, u0: 0, v0: 0, u1: 1, v1: 1, w, h, ax: w / 2, ay: h, ppm: 118 }
}
/* The framed board before the booth: his real photo, whole and unretouched, approved by him on December 26, 2026. */
let BOARD = null; function board() {
  if (BOARD === null) { BOARD = 0; img('img/guzman.jpg', 1).then(i => {
    const W = 600, P = 24, pw = W - 2 * P, ph = Math.round(pw * i.height / i.width), top = 92, y1 = top + P + ph, H0 = y1 + 156, H = H0 + 170, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
    x.fillStyle = '#6f7c88'; x.fillRect(84, H0 - 10, 26, H - H0 + 10); x.fillRect(W - 110, H0 - 10, 26, H - H0 + 10); x.fillStyle = '#17212b'; x.beginPath(); x.roundRect(0, 0, W, H0, 26); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(9, 9, W - 18, H0 - 18, 18); x.fill();
    x.fillStyle = '#1f62c9'; x.beginPath(); x.roundRect(9, 9, W - 18, top - 6, [18, 18, 0, 0]); x.fill(); x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = '400 54px Bungee,Impact,sans-serif'; x.fillText('ROAD SAFETY', W / 2, 74); x.imageSmoothingQuality = 'high'; x.drawImage(i, P, top + P, pw, ph); x.strokeStyle = '#17212b'; x.lineWidth = 4; x.strokeRect(P, top + P, pw, ph);
    x.fillStyle = '#17212b'; x.font = '700 47px "Barlow Semi Condensed","Arial Narrow",sans-serif'; x.fillText('Hon. Matt Aaron P. Guzman', W / 2, y1 + 66); x.fillStyle = '#1f62c9'; x.font = '700 38px "Barlow Semi Condensed","Arial Narrow",sans-serif'; x.fillText('Sangguniang Bayan Member', W / 2, y1 + 114);
    BOARD = { tex: E.tex(c), aux: null, lit: 0, u0: 0, v0: 0, u1: 1, v1: 1, w: W, h: H, ax: W / 2, ay: H, ppm: 250 } }) }
  return BOARD
}
{ const R = Run.prototype, si = R.sideInit, st = R.street, ho = R.honk, ss = R.sideSprites, me = R.meet;
  R.sideInit = function () {
    si.call(this); this.loc = []; const m = this.m, tr = this.tr; const race = m.type === 'race'; if (!this.mn && !race) return; const end = (m.type === 'pasada' ? Math.max(...this.stops.map(s => s.s)) : tr.end) - 60, busy = (s, r) => this.stops.some(q => Math.abs(q.s - s) < r) || this.ev.some(e => s > e.s - r && s < (e.e || e.s) + r) || (this.side && Math.abs(this.side.s - s) < 60) || (this.gag && this.gag.k === 'itik' && Math.abs(this.gag.s - s) < 50) || this.loc.some(l => Math.abs(l.s - s) < 90);
    const put = (k, a, b) => { for (let i = 0; i < 70; i++) { const s = a + Math.random() * (b - a); if (s < end && s > tr.start + 140 && !busy(s, 34)) { this.loc.push({ k, s, st: 0, w: 0 }); return } } };
    const A0 = m.arch || (m.br ? [[0, m.br]] : []), L = m.br && m.arch ? [[0, m.br], ...m.arch] : A0; L.forEach(([d, b], i) => { const nx = L[i + 1] ? L[i + 1][0] : 1e9, a = d + 60 + 110, z = Math.min(nx + 60, end); if (byB[b] && z > a + 40) put(byB[b], a, z); if (b === 'pob' && SAVE.cameo !== false && (m.id === 'b4' || m.id === 'b6' || m.id === '')) put('matt', a, z) }); this.loc.sort((a, b) => a.s - b.s)
  };
  R.hello = function (l) {
    const N = NPC[l.k]; l.st = 1; if (N.real) { const [a, e] = pick(N.l); UI.local(l.k, `${a}<i>${e}</i>`, true); Snd.play('nice'); return } const c = SAVE.q.npc[l.k] = (SAVE.q.npc[l.k] || 0) + 1, line = N.l[Math.min(c, 3) - 1 + (c > 3 ? -(c % 3) : 0)]; UI.local(l.k, line, c === 1); this.gain(2); if (c === 3) { this.earn += 100; setTimeout(() => run === this && UI.pop('GIFT!', 'good', `${N.n} gives you ₱100`), 1500) } save(); Snd.play('nice')
  };
  R.locStep = function (dt) {
    const p = this.p; for (const l of this.loc) { const ds = l.s - p.s; if (ds > 130 || ds < -20) continue; const N = NPC[l.k]; if (this.mn && ds < 95 && !l.tip) { l.tip = 1; if (!this.lt && Object.keys(SAVE.q.npc).length < 3) { this.lt = 1; UI.tip('A local is waving. Beep once, or pass slowly, to say hello.') } }
      if (l.st === 0 && ds > -3 && (this.mn ? ds < 16 && p.v * KMH < 31 : ds < 32)) this.hello(l); if (N.real && !l.done && ds < 8 && ds > -10 && p.x > this.tr.hw(l.s) - 4.6 && p.v < 7.5) { l.w += dt; p.v *= Math.exp(-dt * 6); if (l.w > .35) { l.done = 1; p.v = 0; this.meet('matt') } } }
  };
  R.street = function (dt) { st.call(this, dt); if ((this.mn || this.m.type === 'race') && !this.talk && !this.over) this.locStep(dt) };
  R.honk = function () { const l = this.loc && this.loc.find(l => l.st === 0 && l.s - this.p.s < 60 && l.s - this.p.s > -4); if (l) { this.hello(l); return } ho.call(this) };
  R.meet = function (id, cb) { me.call(this, id, cb) };
  R.sideSprites = function (add, shadow, N) {
    ss.call(this, add, shadow, N); if (!this.loc) return; for (const l of this.loc) { if (l.s < this.cs - 1 || l.s > this.cs + 210) continue; const hw = this.tr.hw(l.s), K = this.tr.zn(l.s) === 'K', real = NPC[l.k].real, x0 = hw + (real ? 2.2 : 1.45), z0 = K ? .16 : .03, f = (this.clock * (l.st ? 7 : 3.4) | 0) & 1; shadow(l.s, x0, .55, .38, 95); if (real && board()) { const b = l.s - 11, bw = this.tr.hw(b); if (b > this.cs - 1) { shadow(b, bw + 1.85, 1.1, .3, 95); add(b, bw + 1.85, (x, y, z) => E.spr(BOARD, x, y, z + z0, 1, false, null, undefined, .4)) } } if (real) add(l.s + 1.5, hw + 3.1, (x, y, z) => E.spr(A.spr.s_rsb, x, y, z + z0, 1, false, null, undefined, .3)); add(l.s, x0, (x, y, z) => { const b = l.st ? Math.abs(Math.sin(this.clock * 8)) * .12 : 0; E.spr(A.spr[`n_${l.k}_${f}`], x, y, z + z0 + b, 1.12, false, null, undefined, .7) }); if (l.s < this.cs + 95 && !(real && BOARD)) add(l.s - .1, x0 - (real ? 1.5 : .2), (x, y, z) => { const d = clamp((l.s - this.cs) / 17, 1, 2.7); E.spr(plate(l.k), x, y, z + (real ? 2.75 : 2.62), d, false, null, undefined, .8) }) }
  } }
UI_FUN.local = function (k, t) { if (SAVE.talk === false && !NPC[k].real) return; this.note({ k: 'lo', ic: `<img src="img/c_n_${k}.webp" alt="">`, b: NPC[k].n + ':', t, p: 2 }) };

/* the people album on the quest screen */
function drawLocals() {
  const box = document.createElement('div'); box.className = 'ff'; box.innerHTML = `<h3>The locals</h3><div class="locs">${NPCS.map(k => { const c = SAVE.q.npc[k] || 0; return `<button data-n="${k}" class="${c ? '' : 'no'}"><img src="img/c_n_${k}.webp" alt=""><b>${c ? NPC[k].n : BRGY[NPC[k].b].n}</b><small>${c ? '♥'.repeat(Math.min(3, c)) + '<i>' + '♥'.repeat(3 - Math.min(3, c)) + '</i>' : 'Not met yet'}</small></button>` }).join('')}</div><p id="lf" class="note">Beep once or pass slowly when a local waves. Visit three times for a gift.</p>`; $('#quest').append(box);
  for (const b of box.querySelectorAll('[data-n]')) b.onclick = () => { const N = NPC[b.dataset.n], c = SAVE.q.npc[b.dataset.n] || 0; Snd.play('ui'); $('#lf').innerHTML = c ? `<b>${N.n}, ${BRGY[N.b].n}.</b> ${N.j}. “${N.l[Math.min(3, c) - 1]}”` : `<b>Somebody in ${BRGY[N.b].n}.</b> Drive there and say hello.` }
}
