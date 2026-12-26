/* HALA PASADA — progress code (move a game to another phone or browser), leaving Messenger, Home Screen help. */
'use strict';
const KOLD = 'hala-pasada-old', AZ = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
/* version 1 of the code. These lists never change order; a new version gets new lists. */
const K1 = {
  m: ['m1', 'm2', 'b1', 'm3', 'b4', 'm4', 'est', 'b3', 'mob', 'tig', 'm7', 'bol', 'bne', 'b2', 'ban', 'and', 'm8', 'm6', 'nal', 'b5', 'm9', 'b6', 'm10'],
  b: ['karag', 'rusi', 'yam', 'tmx', 'bar'], t: ['r1', 'r2', 'r3', 'r4'], p: ['santa', 'itik', 'manok', 'aircon', 'kaldero', 'lechon', 'disco'],
  s: ['stop', 'yield', 'lim', 'noentry', 'noleft', 'nouturn', 'nopark', 'ped', 'school', 'curve', 'slip', 'hosp'],
  h: ['plat', 'nawala', 'helmet', 'lubak', 'lasing', 'tawiran', 'nahueog', 'bulag', 'truck', 'bote', 'baha', 'disgrasya'], k: ['una', 'signs', 'preno', 'sukli', 'selpon'],
  c: ['klase', 'brgy', 'signs', 'helps', 'trash', 'kind', 'clean', 'amb', 'fun', 'npc'], f: ['tsinelas', 'dog', 'itik', 'baboy', 'libo', 'chika', 'tulog', 'kambing', 'videoke', 'puti'],
  n: ['kardo', 'soon', 'ball', 'upo', 'akyat', 'taps', 'robot', 'crab', 'zumba', 'lambat', 'vlog', 'sorbet', 'erning', 'palay', 'kulig', 'kalabaw']
};
/* one walk over the save, used both ways: io(bits, value) writes the value or hands back the one it read */
function walk(io, S) {
  const D = { stars: {}, up: {}, q: Q0() }, L = K1, q = S.q, at = (a, v) => Math.max(0, a.indexOf(v) + 1);
  for (const k of L.m) { const s = S.stars[k] || [], a = [0, 1, 2].map(i => !!io(1, s[i] ? 1 : 0)); if (a[0] || a[1] || a[2]) D.stars[k] = a }
  D.bikes = L.b.filter(k => io(1, S.bikes.includes(k) ? 1 : 0)); D.bike = L.b[io(3, Math.max(0, L.b.indexOf(S.bike)))];
  for (const k of L.b) { const u = S.up[k] || [], a = [0, 1, 2].map(i => io(2, u[i] || 0)); if (a[0] || a[1] || a[2]) D.up[k] = a }
  D.toda = L.t[io(3, at(L.t, S.toda)) - 1] || null; D.horn = io(3, S.horn); D.horns = [0, 1, 2, 3, 4, 5].filter(i => io(1, S.horns.includes(i) ? 1 : 0));
  D.top = L.p[io(3, at(L.p, S.top)) - 1] || ''; D.tops = L.p.filter(k => io(1, S.tops.includes(k) ? 1 : 0)); D.rep = io(7, Math.round(S.rep)); D.money = io(24, Math.round(S.money)); D.film = io(1, S.film ? 1 : 0);
  D.q.signs = L.s.filter(k => io(1, q.signs.includes(k) ? 1 : 0)); for (const [f, l] of [['helps', L.h], ['claimed', L.c], ['fun', L.f]]) for (const k of l) if (io(1, q[f][k] ? 1 : 0)) D.q[f][k] = 1;
  D.q.trash = io(10, q.trash); D.q.kind = io(10, q.kind); D.q.amb = io(6, q.amb); D.q.clean = io(3, q.clean);
  for (const k of L.k) { const v = io(2, q.klase[k] || 0); if (v) D.q.klase[k] = v } for (const k of L.n) { const v = io(2, Math.min(3, q.npc[k] || 0)); if (v) D.q.npc[k] = v } return D
}
const ksum = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return [0, 5, 10, 15].map(b => AZ[h >>> b & 31]).join('') };
function codeOf(S) {
  let b = ''; const w = (n, v) => { v = clamp(Math.floor(v) || 0, 0, 2 ** n - 1); b += v.toString(2).padStart(n, '0'); return v }; w(5, 1); walk(w, S); while (b.length % 20) b += '0';
  let s = ''; for (let i = 0; i < b.length; i += 5) s += AZ[parseInt(b.slice(i, i + 5), 2)]; s += ksum(s); return 'HALA-' + s.match(/.{4}/g).join('-')
}
/* accepts the code alone or inside a longer message; spaces, dashes, line breaks and small letters are fine */
function codeIn(t) {
  t = String(t || ''); const N = codeOf(heal({})).replace(/\W/g, '').length - 4; let seen = 0;
  for (const x of t.matchAll(/h[^0-9a-z]*a[^0-9a-z]*l[^0-9a-z]*a/gi)) {
    const s = t.slice(x.index + x[0].length).replace(/[^0-9a-z]/gi, '').toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').slice(0, N); if (s.length > 12) seen = 1; if (s.length < N || ksum(s.slice(0, -4)) !== s.slice(-4)) continue;
    let b = '', i = 0; for (const c of s.slice(0, -4)) b += AZ.indexOf(c).toString(2).padStart(5, '0'); const r = n => parseInt(b.slice(i, i += n), 2); if (r(5) !== 1) return { err: 'This code is from a newer version. Close the game, open it again, then paste the code.' };
    const D = walk(r, heal({})); if (!D.bikes.length) D.bikes = ['karag']; if (!D.bikes.includes(D.bike)) D.bike = D.bikes[D.bikes.length - 1]; if (!D.horns.includes(D.horn)) D.horn = 0; if (D.top && !D.tops.includes(D.top)) D.top = ''; return { data: D }
  }
  return { err: seen ? 'Part of the code is missing or changed. Copy the whole code again, from HALA to the last letter.' : 'That is not a progress code. It starts with HALA.' }
}
const kStars = s => Object.values(s.stars).reduce((a, x) => a + x.filter(Boolean).length, 0), fresh = s => !s.toda && !kStars(s) && !s.money;
const holds = s => { const n = kStars(s), b = s.bikes.length; return `${n} star${n === 1 ? '' : 's'}, ${MONEY(s.money)} and ${b} motorcycle${b === 1 ? '' : 's'}` };
const kSame = (a, b) => codeOf(heal(a)) === codeOf(heal(b));
function useData(D) { try { if (!fresh(SAVE)) localStorage.setItem(KOLD, JSON.stringify(SAVE)) } catch (e) { } const { m, s, talk, cameo, tp } = SAVE; SAVE = heal({ ...D, m, s, talk, cameo, tp }); save(); gB = null }
const oldSave = () => { try { const o = JSON.parse(localStorage.getItem(KOLD) || 'null'); return o && heal(o) } catch (e) { return null } };
const copyText = (t, ok, no) => { try { navigator.clipboard.writeText(t).then(ok, no) } catch (e) { no() } };

/* ---------- where are we running ---------- */
const UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), ANDROID = /Android/.test(UA);
const INAPP = /FB_IAB|FBAN|FBAV|Messenger|Orca-Android/i.test(UA) ? (/Messenger|Orca/i.test(UA) ? 'Messenger' : 'Facebook') : /Instagram/.test(UA) ? 'Instagram' : '';
const WEB = /github\.io$/.test(location.hostname) || !!window.__web, APPED = matchMedia('(display-mode: standalone)').matches || !!navigator.standalone; let askIn = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); askIn = e; if (typeof screen === 'string' && screen === 'opts') drawOpts() }); window.addEventListener('appinstalled', () => { askIn = null });
const HOMEP = location.origin + location.pathname, withCode = () => fresh(SAVE) ? HOMEP : HOMEP + '?p=' + codeOf(SAVE).replace(/-/g, '');

/* ---------- small card over any screen ---------- */
function kCard(html, on) { const k = $('#kp'); k.innerHTML = `<div class="kc" role="dialog" aria-modal="true">${html}</div>`; k.hidden = false; k.onclick = e => { const b = e.target.closest('[data-k]'); if (b) on(b.dataset.k, b) }; const f = k.querySelector('textarea,.go'); if (f && !ANDROID && !IOS) f.focus() }
const kShut = () => { $('#kp').hidden = true; $('#kp').innerHTML = '' };
function leaveApp() {
  const to = IOS ? 'Safari' : 'Chrome', has = !fresh(SAVE); try { history.replaceState(null, '', withCode()) } catch (e) { }
  const link = IOS ? withCode().replace(/^https/, 'x-safari-https') : `intent://${withCode().replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`;
  kCard(`<h2>Play in ${to}</h2><p>You are inside ${INAPP} now. Your game is saved only here. In ${to} it stays, and you can put it on your Home Screen.${has ? ' Your stars and pesos go with you.' : ''}</p><a class="go" href="${link}">Open in ${to}</a><p class="how2"><b>Nothing opened?</b> Tap the three dots in ${INAPP}, then <b>Open in external browser</b>.</p><button class="pl" data-k="x">Keep playing here</button>`, () => { try { history.replaceState(null, '', HOMEP) } catch (e) { } kShut() })
}
function pasteCard(done, text) {
  kCard(`<h2>Paste your code</h2><p>Paste the whole code. It starts with HALA.</p><textarea id="kin" rows="4" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Progress code"></textarea><p id="kmsg" role="status"></p><div id="kyes" hidden></div><button class="go" data-k="ok">Check code</button><button class="pl" data-k="x">Cancel</button>`, (k, b) => {
    if (k === 'x') return kShut(); if (k === 'ok') { const r = codeIn($('#kin').value); if (r.err) { $('#kmsg').textContent = r.err; Snd.play('ui'); return } kShut(); offer(r.data, done) }
  }); if (text) $('#kin').value = text
}
function offer(D, done) {
  if (kSame(D, SAVE)) return kCard('<h2>Already here</h2><p>This phone has the same progress as the code.</p><button class="go" data-k="x">OK</button>', kShut);
  const use = () => { useData(D); Snd.play('win'); kCard(`<h2>Progress is here</h2><p>You now have ${holds(SAVE)}.</p><button class="go" data-k="x">OK</button>`, () => { kShut(); done() }) }; if (fresh(SAVE)) return use();
  kCard(`<h2>Use this progress?</h2><dl><dt>The code has</dt><dd>${holds(D)}</dd><dt>Here now</dt><dd>${holds(SAVE)}</dd></dl><p>The code replaces what is here. You can undo this in Settings.</p><button class="go" data-k="u">Use the code</button><button class="pl" data-k="x">Keep what is here</button>`, k => k === 'u' ? use() : kShut())
}
/* ---------- Settings ---------- */
const keepHtml = () => { const o = oldSave(), n = o && !kSame(o, SAVE); return `<h3>Your progress</h3><p>The game saves by itself, only in this ${INAPP ? INAPP + ' window' : APPED ? 'app' : 'browser'}. To play on another phone or browser, copy your code here and paste it there.</p><div class="row"><button class="go" id="kcp">Copy my code</button><button class="pl" id="kps">Paste a code</button></div><p id="kst" class="cr" role="status">You have ${holds(SAVE)}.</p><textarea id="kout" readonly hidden rows="4" aria-label="Your progress code"></textarea>${n ? `<div class="row"><button class="pl" id="kun">Bring back my old progress</button></div><p class="cr">It has ${holds(o)}.</p>` : ''}${homeHtml()}` };
const homeHtml = () => { if (!WEB || APPED || (!ANDROID && !IOS && !askIn)) return ''; const h = '<h3>On your Home Screen</h3>'; if (INAPP) return `${h}<p>${INAPP} cannot do this. Open the game in ${IOS ? 'Safari' : 'Chrome'} first.</p><div class="row"><button class="pl" id="kgo">Open in ${IOS ? 'Safari' : 'Chrome'}</button></div>`;
  if (askIn) return `${h}<p>Put the tricycle icon with your other apps. Your progress stays.</p><div class="row"><button class="pl" id="kad">Add the icon</button></div>`;
  return h + (IOS ? '<ol class="stp"><li>Copy your code above.</li><li>Tap Share. On newer iPhones it is under the three dots.</li><li>Tap <b>Add to Home Screen</b>, then Add.</li><li>If the icon starts a new game, tap <b>I have a progress code</b> and paste.</li></ol>' : '<ol class="stp"><li>Tap the three dots in Chrome.</li><li>Tap <b>Add to Home screen</b>.</li><li>Play from the icon. Your progress stays.</li></ol>') };
function keepBind() {
  const again = () => { drawOpts(); bar(); go(SAVE.toda ? 'opts' : 'toda') };
  $('#kcp').onclick = () => { const t = codeOf(SAVE), x = $('#kout'); Snd.play('ui'); copyText(t, () => { x.hidden = true; $('#kst').textContent = 'Copied. Paste it in a chat or note to yourself, then on the other phone.' }, () => { x.hidden = false; x.value = t; x.focus(); x.select(); $('#kst').textContent = 'Press and hold the code below, then copy it.' }) };
  $('#kps').onclick = () => { Snd.play('ui'); pasteCard(again) }; const u = $('#kun'), a = $('#kad'), g = $('#kgo'); if (u) u.onclick = () => { const o = oldSave(); offer(o, again) }; if (g) g.onclick = leaveApp;
  if (a) a.onclick = async () => { const p = askIn; if (!p) return; askIn = null; p.prompt(); try { await p.userChoice } catch (e) { } drawOpts() }
}
/* ---------- welcome screen: the way out of Messenger, or a code for a new phone; a link that carries progress ---------- */
function keepTitle() {
  const b = $('#kt'), set = () => { b.hidden = !(WEB && INAPP) && !fresh(SAVE); b.textContent = WEB && INAPP ? `Inside ${INAPP}? Play in ${IOS ? 'Safari' : 'Chrome'}` : 'I have a progress code'; b.onclick = WEB && INAPP ? leaveApp : () => pasteCard(set) }; set();
  let p = ''; try { p = new URLSearchParams(location.search).get('p') || ''; if (p) history.replaceState(null, '', HOMEP) } catch (e) { } if (p && !INAPP) { const r = codeIn(p); if (r.data) { if (!kSame(r.data, SAVE)) offer(r.data, set) } else pasteCard(set, p) }
}
