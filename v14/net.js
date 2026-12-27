/* HALA PASADA — picture loading that survives a weak signal. BYTES and SHEET are written by art/lite.py. */
'use strict';
const BYTES = {"brgy":257280,"brgy_m":21564,"car1":181430,"car1_m":12058,"car2":298262,"car2_m":14606,"dirt":21568,"f0":15880,"f0_m":1428,"f1":10990,"f1_m":1358,"f2":20370,"f2_m":1570,"f3":13890,"f3_m":1862,"f4":16846,"f4_m":1696,"f5":14366,"f5_m":1642,"f6":17784,"f6_m":1740,"f7":15770,"f7_m":1384,"f8":12760,"f8_m":1936,"f9":25904,"f9_m":2622,"grass":74910,"h_bar":49196,"h_bar_m":14358,"h_karag":49640,"h_karag_m":14610,"h_rusi":49852,"h_rusi_m":14510,"h_tmx":49654,"h_tmx_m":14508,"h_yam":49940,"h_yam_m":14510,"items":48942,"items_m":282,"life":194700,"m/brgy":141988,"m/car1":89362,"m/car2":144984,"m/life":139712,"m/npc":104188,"m/p_bar":349132,"m/p_karag":344942,"m/p_rusi":347398,"m/p_tmx":349268,"m/p_yam":350090,"m/town":137602,"m/tri":88072,"m/veg":84568,"npc":155808,"p_bar":629152,"p_bar_m":100836,"p_karag":617076,"p_karag_m":100818,"p_rusi":628040,"p_rusi_m":100764,"p_tmx":628740,"p_tmx_m":100854,"p_yam":632482,"p_yam_m":100886,"palay":30696,"pano":51488,"rice":111454,"river":14062,"roadK":50636,"roadN":47040,"sand":20558,"town":276720,"town_m":19496,"tri":136976,"tri_m":19664,"veg":166058,"veg_m":3916,"walk":19760,"glow":10285};
const SHEET = {"p_karag":[2048,2016],"p_rusi":[2048,2016],"p_yam":[2048,2016],"p_tmx":[2048,2016],"p_bar":[2048,2016],"tri":[2048,544],"car1":[2048,1056],"car2":[2048,1184],"life":[2048,696],"veg":[2048,784],"town":[2048,1864],"npc":[2048,672],"brgy":[2048,1880]};
/* phones and slow connections get smaller copies of the big sheets, from img/m */
const LITE = (() => { try { const c = navigator.connection || {}, s = window.screen; return (matchMedia('(pointer:coarse)').matches && Math.min(s.width, s.height) < 900) || !!c.saveData || /2g|3g/.test(c.effectiveType || '') } catch (e) { return false } })();
const NET = { q: [], n: 0, got: {}, need: [], retry: 0, t0: performance.now(), last: performance.now(), sum: 0, tag: false, done: 0 };
const nap = ms => new Promise(r => setTimeout(r, ms)), key = s => s.replace(/^img\//, '').replace(/\.\w+$/, '');
const path = s => { const k = key(s); return LITE && SHEET[k] ? `img/m/${k}.webp` : s };
NET.pct = () => { let a = 0, b = 0; for (const s of NET.need) { const z = BYTES[key(s)] || 9000; b += z; a += Math.min(z, NET.got[s] || 0) } return b ? a / b : 0 };
NET.weak = () => !NET.done && performance.now() - NET.last > 6000;
NET.rate = () => NET.sum / Math.max(.3, (performance.now() - NET.t0) / 1000);
NET.say = () => NET.done ? 'Starting the engine' : (NET.weak() ? 'Weak signal. Still trying ' : 'Getting the road ready ') + Math.min(99, Math.floor(NET.pct() * 100)) + '%';
const hear = (s, n, add) => { NET.got[s] = n; NET.sum += add; NET.last = performance.now() };
const show1 = u => new Promise((ok, no) => { const i = new Image; i.onload = () => ok(i); i.onerror = () => no(new Error('picture')); i.src = u });
/* way 1: read the file piece by piece. Give up only when nothing arrives for a while, keep what came, and ask only for the rest. */
const PART = {};
async function viaFetch(s, t) {
  const P = PART[s] || (PART[s] = { ps: [], n: 0, type: '' }), c = new AbortController; let tm; const arm = () => { clearTimeout(tm); tm = setTimeout(() => c.abort(), Math.min(30000, 7000 + t * 4000)) };
  try {
    arm(); const r = await fetch(t && !P.n ? `${s}?r=${t}` : s, { signal: c.signal, ...(P.n ? { headers: { Range: `bytes=${P.n}-` }, cache: 'no-store' } : {}) });
    if (r.status === 416) { P.ps = []; P.n = 0 } if (!r.ok) throw new Error('status ' + r.status);
    if (P.n && !(r.status === 206 && +((r.headers.get('content-range') || '').match(/bytes (\d+)-/) || [])[1] === P.n)) { P.ps = []; P.n = 0 } P.type = r.headers.get('content-type') || P.type;
    if (r.body && r.body.getReader) { const rd = r.body.getReader(); for (; ;) { const { done, value } = await rd.read(); if (done) break; arm(); P.ps.push(value); P.n += value.length; NET.fok = true; hear(s, P.n, value.length) } } else { const b = await r.blob(); P.ps.push(b); P.n += b.size; hear(s, P.n, b.size) }
    const u = URL.createObjectURL(new Blob(P.ps, { type: P.type || 'image/webp' })); try { const i = await show1(u); delete PART[s]; return i } catch (e) { P.ps = []; P.n = 0; throw e } finally { setTimeout(() => URL.revokeObjectURL(u), 4000) }
  } finally { clearTimeout(tm) }
}
/* way 2: an ordinary picture, with a time limit that fits its size */
async function viaTag(s, t) { const z = BYTES[key(s)] || 9000, i = await Promise.race([show1(t ? `${s}?r=${t}` : s), nap(Math.max(20000, z / 3)).then(() => { throw new Error('slow') })]); hear(s, z, z); return i }
async function grab(s) {
  for (let t = 0; ; t++) {
    const a = performance.now(), f = NET.tag ? t % 2 : NET.fok || !(t % 2);
    try { const i = await (f ? viaFetch(s, t) : viaTag(s, t)); if (!f && t === 1 && NET.quick === s) NET.tag = true; return i } catch (e) { NET.got[s] = PART[s] ? PART[s].n : 0; if (f && !t && performance.now() - a < 60) NET.quick = s; else NET.retry++ }
    await nap(Math.min(5000, 250 * 2 ** t))
  }
}
/* six at a time, fewer on a weak signal; what a screen needs right now goes ahead of the queue. A picture never fails, it keeps trying. */
const LIVE = {};
function img(src, back) { const s = path(src); return LIVE[s] || (LIVE[s] = new Promise(ok => { NET.q[back ? 'push' : 'unshift']({ s, ok }); pump() }).then(i => { delete LIVE[s]; return i })) }
function pump() { while (NET.n < (NET.retry > 8 ? 2 : NET.retry > 3 ? 3 : 6) && NET.q.length) { const j = NET.q.shift(); NET.n++; grab(j.s).then(i => { NET.n--; j.ok(i); pump() }) } }
