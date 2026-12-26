/* HALA PASADA — WebGL2 sprite-road engine. World: X east, Y north, Z up. Track heading h: forward = (-sin h, cos h), right = (cos h, sin h). */
'use strict';
const SEG = 6, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ease = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
function RNG(s) { let a = s >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 p; layout(location=1) in vec2 uv; layout(location=2) in vec4 c;
uniform mat4 VP; uniform vec3 cam; uniform float bias; uniform float screen;
out vec2 vuv; out vec4 vc; out vec3 vp;
void main(){ vuv=uv; vc=c; vp=p;
  if(screen>.5){ gl_Position=vec4(p.xy,0.,1.); return; }
  gl_Position=VP*vec4(p,1.);
  if(bias>0.){ vec3 d=normalize(cam-p); vec4 q=VP*vec4(p+d*bias,1.); if(q.w>.05) gl_Position.z=q.z*gl_Position.w/q.w; } }`;
const FS = `#version 300 es
precision highp float;
in vec2 vuv; in vec4 vc; in vec3 vp; out vec4 o;
uniform sampler2D tex, aux; uniform int mode; uniform vec3 amb, fog, t1, t2, t3, cam, hp, hd; uniform float fogd, night, screen;
void main(){
  vec4 b=texture(tex,vuv);
  if(mode==4||mode==5){ o=b*vec4(vc.rgb*vc.a,vc.a); return; }
  if(mode==1){ vec3 m=texture(aux,vuv).rgb; vec3 n=b.rgb*1.16;
    b.rgb=mix(b.rgb,n*t1,m.r); b.rgb=mix(b.rgb,n*t2,m.g); b.rgb=mix(b.rgb,n*t3,m.b); }
  if(b.a<.02) discard;
  vec3 lit=amb; float dist=length(vp-cam);
  if(night>0.){ vec2 d=vp.xy-hp.xy; float l=length(d); float f=dot(d/max(l,.01),hd.xy); float k=smoothstep(.80,.985,f)*exp(-l*.022)*smoothstep(0.,4.,l); lit+=vec3(1.05,.95,.72)*k*night*(vp.z<.25?1.15:.85); lit+=vec3(.50,.47,.40)*night*smoothstep(3.4,1.2,l); }
  vec3 col=b.rgb*vc.rgb*lit;
  if(mode==2){ float e=texture(aux,vuv).r; col+=b.rgb*e*night*1.0+vec3(1.,.70,.34)*e*night*.40; }
  float g=1.-exp(-pow(dist*fogd,1.6)); col=mix(col,fog*b.a,g*.96);
  o=vec4(col,b.a)*vc.a; }`;

class GL {
  constructor(cv) {
    this.cv = cv; const g = this.g = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!g) throw new Error('webgl2');
    const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x };
    const p = this.p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); g.useProgram(p);
    this.u = {}; for (const n of ['VP', 'cam', 'bias', 'screen', 'tex', 'aux', 'mode', 'amb', 'fog', 't1', 't2', 't3', 'hp', 'hd', 'fogd', 'night']) this.u[n] = g.getUniformLocation(p, n);
    g.uniform1i(this.u.tex, 0); g.uniform1i(this.u.aux, 1);
    this.aniso = g.getExtension('EXT_texture_filter_anisotropic');
    this.dyn = this.vao(); this.buf = new ArrayBuffer(24 * 6 * 3000); this.f = new Float32Array(this.buf); this.b8 = new Uint8Array(this.buf); this.n = 0; this.batches = [];
    this.white = this.tex(null, 1, 1, new Uint8Array([255, 255, 255, 255]));
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  }
  vao() { const g = this.g, v = g.createVertexArray(), b = g.createBuffer(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, b); for (const [i, n, t, nm, o] of [[0, 3, g.FLOAT, false, 0], [1, 2, g.FLOAT, false, 12], [2, 4, g.UNSIGNED_BYTE, true, 20]]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, t, nm, 24, o) } return { v, b } }
  tex(img, w, h, data, opt = {}) {
    const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, opt.raw ? false : true);
    if (img) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, data);
    const wr = opt.repeat ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, wr); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, wr);
    if (opt.mip !== false && img) { g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); if (this.aniso && opt.repeat) g.texParameterf(g.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 6) } else g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); t.w = img ? img.width : w; t.h = img ? img.height : h; return t;
  }
  resize(w, h) { if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h } this.g.viewport(0, 0, w, h) }
  camera(eye, look, fovy, roll = 0) {
    const a = this.cv.width / this.cv.height, f = 1 / Math.tan(fovy / 2), n = .35, F = 900; let fx = look[0] - eye[0], fy = look[1] - eye[1], fz = look[2] - eye[2], l = Math.hypot(fx, fy, fz); fx /= l; fy /= l; fz /= l;
    let rx = fy, ry = -fx, rz = 0; l = Math.hypot(rx, ry); rx /= l; ry /= l; let ux = ry * fz - rz * fy, uy = rz * fx - rx * fz, uz = rx * fy - ry * fx;
    if (roll) { const c = Math.cos(roll), s = Math.sin(roll), r = [rx, ry, rz], u = [ux, uy, uz]; rx = r[0] * c + u[0] * s; ry = r[1] * c + u[1] * s; rz = r[2] * c + u[2] * s; ux = u[0] * c - r[0] * s; uy = u[1] * c - r[1] * s; uz = u[2] * c - r[2] * s }
    const A = (F + n) / (n - F), B = 2 * F * n / (n - F), d = (x, y, z) => -(x * eye[0] + y * eye[1] + z * eye[2]), X = f / a;
    const tr = d(rx, ry, rz), tu = d(ux, uy, uz), tf = -d(fx, fy, fz);
    this.VP = new Float32Array([rx * X, ux * f, -fx * A, fx, ry * X, uy * f, -fy * A, fy, rz * X, uz * f, -fz * A, fz, tr * X, tu * f, tf * A + B, -tf]);
    this.eye = eye; this.fwd = [fx, fy, fz]; const hl = Math.hypot(fx, fy); this.fx = fx / hl; this.fy = fy / hl; this.rx = this.fy; this.ry = -this.fx; this.fovy = fovy; this.asp = a;
    const g = this.g; g.uniformMatrix4fv(this.u.VP, false, this.VP); g.uniform3fv(this.u.cam, eye);
  }
  project(x, y, z) { const m = this.VP, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5, .5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5, w] }
  env(e) { const g = this.g, u = this.u; g.uniform3fv(u.amb, e.amb); g.uniform3fv(u.fog, e.fog); g.uniform1f(u.fogd, e.fogd); g.uniform1f(u.night, e.night || 0) }
  light(hp, hd) { this.g.uniform3fv(this.u.hp, hp); this.g.uniform3fv(this.u.hd, hd) }
  // dynamic quads -------------------------------------------------
  begin() { this.n = 0; this.batches.length = 0; this.cur = null }
  key(tex, aux, mode, t, bias, screen) { const c = this.cur; if (c && c.tex === tex && c.aux === aux && c.mode === mode && c.t === t && c.bias === bias && c.screen === screen) return; this.cur = { tex, aux, mode, t, bias, screen, s: this.n, n: 0 }; this.batches.push(this.cur) }
  v(x, y, z, u, w, r, g, b, a) { const i = this.n * 6, f = this.f; f[i] = x; f[i + 1] = y; f[i + 2] = z; f[i + 3] = u; f[i + 4] = w; const k = this.n * 24 + 20, q = this.b8; q[k] = r; q[k + 1] = g; q[k + 2] = b; q[k + 3] = a; this.n++; this.cur.n++ }
  quad(P, U, c) { if (this.n + 6 > 18000) return; const v = i => this.v(P[i][0], P[i][1], P[i][2], U[i][0], U[i][1], c[0], c[1], c[2], c[3]); v(0); v(1); v(2); v(0); v(2); v(3) }
  // upright billboard anchored at ground point
  spr(s, x, y, z, k = 1, flip = false, t = null, c = [255, 255, 255, 255], bias = .8, mode) {
    if (!s) return; const W = s.w / s.ppm * k, H = s.h / s.ppm * k; let L = -s.ax / s.ppm * k, R = L + W, u0 = s.u0, u1 = s.u1; if (flip) { const q = L; L = -R; R = -q; u0 = s.u1; u1 = s.u0 }
    const T = s.ay / s.ppm * k, B = T - H, rx = this.rx, ry = this.ry; this.key(s.tex, t ? s.aux : (s.lit && s.aux) || null, mode ?? (t && s.aux ? 1 : s.lit ? 2 : 0), t, bias, 0);
    this.quad([[x + rx * L, y + ry * L, z + B], [x + rx * R, y + ry * R, z + B], [x + rx * R, y + ry * R, z + T], [x + rx * L, y + ry * L, z + T]], [[u0, s.v1], [u1, s.v1], [u1, s.v0], [u0, s.v0]], c);
  }
  glow(x, y, z, r, c, a = 0, bias = .9) { const rx = this.rx * r, ry = this.ry * r; this.key(this.glowT, null, a ? 5 : 4, null, bias, 0); this.quad([[x - rx, y - ry, z - r], [x + rx, y + ry, z - r], [x + rx, y + ry, z + r], [x - rx, y - ry, z + r]], [[0, 1], [1, 1], [1, 0], [0, 0]], a ? [c[0], c[1], c[2], a] : [c[0], c[1], c[2], 255]) }
  flat(x, y, z, w, l, h, tex, c, bias = .5, mode = 0, U = [[0, 1], [1, 1], [1, 0], [0, 0]]) { const cs = Math.cos(h), sn = Math.sin(h), rx = cs * w, ry = sn * w, fx = -sn * l, fy = cs * l; this.key(tex, null, mode, null, bias, 0); this.quad([[x - rx - fx, y - ry - fy, z], [x + rx - fx, y + ry - fy, z], [x + rx + fx, y + ry + fy, z], [x - rx + fx, y - ry + fy, z]], U, c) }
  scr(x0, y0, x1, y1, x2, y2, x3, y3, tex, U, c, mode = 4) { this.key(tex, null, mode, null, 0, 1); this.quad([[x0, y0, 0], [x1, y1, 0], [x2, y2, 0], [x3, y3, 0]], U, c) }
  bind(tex, aux, mode, t, bias, screen) {
    const g = this.g, u = this.u; g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, aux || this.white); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tex || this.white); g.uniform1i(u.mode, mode); g.uniform1f(u.bias, bias); g.uniform1f(u.screen, screen);
    if (t) { g.uniform3fv(u.t1, t[0]); g.uniform3fv(u.t2, t[1]); g.uniform3fv(u.t3, t[2]) }
  }
  flush(depth = true) {
    const g = this.g; if (!this.n) return; g.bindVertexArray(this.dyn.v); g.bindBuffer(g.ARRAY_BUFFER, this.dyn.b); g.bufferData(g.ARRAY_BUFFER, this.b8.subarray(0, this.n * 24), g.DYNAMIC_DRAW);
    if (depth) g.enable(g.DEPTH_TEST); else g.disable(g.DEPTH_TEST); g.depthMask(false);
    for (const b of this.batches) { this.bind(b.tex, b.aux, b.mode, b.t, b.bias, b.screen); g.blendFunc(g.ONE, b.mode === 4 ? g.ONE : g.ONE_MINUS_SRC_ALPHA); g.drawArrays(g.TRIANGLES, b.s, b.n) }
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(true); this.n = 0; this.batches.length = 0; this.cur = null;
  }
  // static mesh ----------------------------------------------------
  mesh(arr) { const g = this.g, o = this.vao(), n = arr.length / 9, B = new ArrayBuffer(n * 24), f = new Float32Array(B), b = new Uint8Array(B); for (let i = 0; i < n; i++) { for (let k = 0; k < 5; k++) f[i * 6 + k] = arr[i * 9 + k]; for (let k = 0; k < 4; k++) b[i * 24 + 20 + k] = arr[i * 9 + 5 + k] } g.bufferData(g.ARRAY_BUFFER, B, g.STATIC_DRAW); o.n = n; return o }
  drawMesh(m, tex, aux, mode, bias = 0) { const g = this.g; this.bind(tex, aux, mode, null, bias, 0); g.bindVertexArray(m.v); g.drawArrays(g.TRIANGLES, 0, m.n) }
  free(m) { this.g.deleteBuffer(m.b); this.g.deleteVertexArray(m.v) }
}

/* ---------- track ---------- */
/* K town center, S houses and shops, R rice fields, G river and vegetable farms, M mangroves */
const ZONE = { K: { hw: 7, tex: 'roadK' }, S: { hw: 6.2, tex: 'roadK' }, R: { hw: 5, tex: 'roadN' }, G: { hw: 5, tex: 'roadN' }, M: { hw: 5, tex: 'roadN' } };
class Track {
  /* secs: [zone, metres, bendDegrees, rise] */
  constructor(G, A, secs, opt = {}) {
    this.G = G; this.A = A; this.opt = opt; const rnd = this.rnd = RNG(opt.seed || 7); const X = this.X = [0], Y = this.Y = [0], Z = this.Z = [0], H = this.H = [0], Q = this.zone = [], W = this.W = [], K = this.K = [];
    let x = 0, y = 0, z = 0, h = 0; const pre = [secs[0][0], 60, 0, 0], post = [secs[secs.length - 1][0], 420, 0, 0]; const all = [pre, ...secs, post]; this.start = 60; let s = 0;
    for (const [zn, len, bend = 0, rise = 0] of all) {
      const n = Math.max(2, Math.round(len / SEG)), z0 = z;
      for (let i = 0; i < n; i++) { const e = Math.sin(Math.PI * (i + .5) / n) * Math.PI / 2, dh = -bend * Math.PI / 180 / n * e; h += dh; x += -Math.sin(h) * SEG; y += Math.cos(h) * SEG; z = z0 + rise * ease((i + 1) / n); X.push(x); Y.push(y); Z.push(z); H.push(h); Q.push(zn); W.push(ZONE[zn].hw); K.push(-dh / SEG) } s += n * SEG;
    }
    this.n = Q.length; this.len = this.n * SEG; this.end = this.len - 420; for (let p = 0; p < 4; p++) for (let i = 1; i < this.n - 1; i++) W[i] = (W[i - 1] + W[i] * 2 + W[i + 1]) / 4;
    this.props = []; this.solid = []; this.pots = []; this.palay = []; this.build(); this.props.sort((a, b) => a.s - b.s);
  }
  i(s) { return clamp(Math.floor(s / SEG), 0, this.n - 1) }
  hw(s) { const i = this.i(s), t = clamp(s / SEG - i, 0, 1); return lerp(this.W[i], this.W[Math.min(i + 1, this.n - 1)], t) }
  zn(s) { return this.zone[this.i(s)] }
  curv(s) { return this.K[this.i(s)] }
  head(s) { const i = this.i(s), t = clamp(s / SEG - i, 0, 1); return lerp(this.H[i], this.H[i + 1], t) }
  at(s, x = 0, o = [0, 0, 0]) { const i = this.i(s), t = clamp(s / SEG - i, -9, 9), h = this.H[Math.min(i + 1, this.n)], q = lerp(this.H[i], h, clamp(t, 0, 1)); o[0] = lerp(this.X[i], this.X[i + 1], t) + Math.cos(q) * x; o[1] = lerp(this.Y[i], this.Y[i + 1], t) + Math.sin(q) * x; o[2] = lerp(this.Z[i], this.Z[i + 1], t); return o }
  build() {
    const M = {}, put = (k, P, U, c) => { const a = M[k] || (M[k] = []); for (const i of [0, 1, 2, 0, 2, 3]) a.push(...P[i], ...U[i], ...(c.length === 4 && c[0].length ? c[i] : c)) }, C = [255, 255, 255, 255], r = this.rnd, A = this.A;
    const E = (i, x, z = 0) => { const h = this.H[Math.min(i, this.n)]; return [this.X[i] + Math.cos(h) * x, this.Y[i] + Math.sin(h) * x, this.Z[i] + z] };
    const strip = (k, i, x0, x1, z0, z1, uw, vl, c = C) => { const v = i * SEG / vl; put(k, [E(i, x0, z0), E(i, x1, z1), E(i + 1, x1, z1), E(i + 1, x0, z0)], [[x0 / uw, -v], [x1 / uw, -v], [x1 / uw, -v - SEG / vl], [x0 / uw, -v - SEG / vl]], c) };
    const strip2 = (k, i, a0, b0, a1, b1, z0, z1, uw, vl, c = C) => { const v = i * SEG / vl; put(k, [E(i, a0, z0), E(i, b0, z1), E(i + 1, b1, z1), E(i + 1, a1, z0)], [[a0 / uw, -v], [b0 / uw, -v], [b1 / uw, -v - SEG / vl], [a1 / uw, -v - SEG / vl]], c) };
    const n = this.n, Z = this.zone, W = i => this.W[Math.min(i, n - 1)];
    for (let i = 0; i < n; i++) {
      const z = Z[i], a = W(i), b = W(i + 1), v = i * SEG / 12, nx = Z[Math.min(n - 1, i + 1)], pv = Z[Math.max(0, i - 1)];
      put(ZONE[z].tex, [E(i, -a), E(i, a), E(i + 1, b), E(i + 1, -b)], [[0, -v], [1, -v], [1, -v - .5], [0, -v - .5]], C);
      for (const sg of [-1, 1]) {
        const o0 = sg * a, o1 = sg * b, S = (k, w0, w1, z0, z1, uw, vl, c) => sg > 0 ? strip2(k, i, o0 + w0, o0 + w1, o1 + w0, o1 + w1, z0, z1, uw, vl, c) : strip2(k, i, o0 - w1, o0 - w0, o1 - w1, o1 - w0, z1, z0, uw, vl, c);
        if (z === 'K') { S('wall', 0, .02, 0, .16, 1, 1, [150, 144, 130, 255]); S('wall', .02, .2, .16, .16, 1, 1, [205, 198, 182, 255]); S('walk', .2, 2.9, .16, .16, 2.4, 2.4); S('dirt', 2.9, 60, .12, .1, 9, 9) }
        const farm = () => { S('dirt', 0, 1.6, 0, .02, 4, 4); S('grass', 1.6, 9, .02, 0, 7, 7); S(((i / 9 | 0) + (sg > 0 ? 1 : 0)) % 4 ? 'rice' : 'grass', 9, 48, 0, .05, 11, 11, [255, 250, 178, 255]); S('grass', 48, 190, .05, .3, 22, 22, [225, 235, 205, 255]) };
        const rail = w => { const x = o0 + sg * w, x1 = o1 + sg * w, c = [214, 170, 98, 255]; for (const h of [.5, .92]) put('wall', [E(i, x, h), E(i + 1, x1, h), E(i + 1, x1, h + .09), E(i, x, h + .09)], [[0, 0], [1, 0], [1, 1], [0, 1]], sg > 0 ? c : [180, 138, 76, 255]); const e = E(i, x - .06, -.1), f = E(i, x + .06, -.1), g = E(i, x + .06, 1.12), q = E(i, x - .06, 1.12); put('wall', [e, f, g, q], [[0, 0], [1, 0], [1, 1], [0, 1]], [196, 150, 84, 255]) };
        if (z === 'S') { S('dirt', 0, 2.8, 0, .04, 4, 4); S('grass', 2.8, 34, .04, .02, 7, 7); S('grass', 34, 190, .02, .2, 22, 22, [228, 236, 208, 255]) }
        if (z === 'R' || (z === 'G' && sg > 0 && i % 26 > 21)) farm();
        else if (z === 'G' && sg > 0) { S('dirt', 0, 1.6, 0, .02, 4, 4); S('grass', 1.6, 5, .02, 0, 7, 7); S('dirt', 5, 42, 0, .05, 6, 6, [205, 176, 140, 255]); S('grass', 42, 190, .05, .3, 22, 22, [225, 235, 205, 255]) }
        else if (z === 'G') { S('dirt', 0, 1.6, 0, .02, 4, 4); S('grass', 1.6, 8, .02, 0, 7, 7); S('sand', 8, 13, 0, -1.7, 7, 7, [214, 205, 176, 255]); S('river', 13, 120, -1.6, -1.6, 30, 30); S('grass', 120, 200, -1.5, .4, 22, 22, [205, 220, 190, 255]); rail(3.2) }
        if (z === 'M') { S('dirt', 0, 1.5, 0, .02, 4, 4); S('sand', 1.5, 3.4, .02, -1.3, 7, 7, [190, 172, 134, 255]); S('river', 3.2, 60, -1.2, -1.2, 26, 26, [214, 222, 196, 255]); S('river', 60, 200, -1.2, -1.1, 40, 40, [170, 196, 158, 255]); rail(1.6) }
      }
      const low = q => q === 'M' || q === 'G'; for (const [q, f, d] of [[pv, 0, -9], [nx, 1, 9]]) for (const sg of [-1, 1]) if (low(z) && q !== z && !(z === 'G' && sg > 0)) { const w0 = (z === 'M' ? 1.5 : 8) + a, h = this.H[i + f], e0 = E(i + f, sg * w0, 0), e1 = E(i + f, sg * 200, 0), k = (e, zz) => [e[0] - Math.sin(h) * -d, e[1] + Math.cos(h) * -d, zz]; put('sand', [e0, e1, k(e1, this.Z[i] - 1.9), k(e0, this.Z[i] - 1.9)], [[0, 0], [28, 0], [28, 2], [0, 2]], [196, 190, 156, 255]) }
    }
    const clear = (s, sg, len = 0) => (this.opt.gaps || []).find(([g, a, b]) => g === sg && s + len > a && s < b);
    // Kalibo street canyon
    const F = A.facades, runs = []; let st = -1; for (let i = 0; i <= n; i++) { if (Z[i] === 'K' && st < 0) st = i; if ((Z[i] !== 'K' || i === n) && st >= 0) { runs.push([st, i]); st = -1 } }
    const facade = (s, sg, k) => {
      const f = F[k], w = f.w, off = this.hw(s) + 2.9, off2 = this.hw(s + w) + 2.9, P0 = this.at(s, sg * off), P1 = this.at(s + w, sg * off2), z = Math.min(P0[2], P1[2]) + .12, t = .9 + r() * .1, c = [255 * t, 255 * t, 255 * t, 255];
      const A0 = [P0[0], P0[1], z], A1 = [P1[0], P1[1], z], T0 = [P0[0], P0[1], z + f.h], T1 = [P1[0], P1[1], z + f.h];
      put('f' + k, sg < 0 ? [A0, A1, T1, T0] : [A1, A0, T0, T1], sg < 0 ? [[0, 1], [1, 1], [1, 0], [0, 0]].map(([u, v]) => [u, v]) : [[0, 1], [1, 1], [1, 0], [0, 0]], c);
      const wc = hex(f.wall).map(v => v * 175), sh = [...wc, 255], O0 = this.at(s, sg * (off + 9)), O1 = this.at(s + w, sg * (off2 + 9)); put('wall', [[...A0], [O0[0], O0[1], z], [O0[0], O0[1], z + f.h], T0], [[0, 0], [1, 0], [1, 1], [0, 1]], [sh, sh.map((v, i) => i < 3 ? v * .8 : v), sh, sh]); put('wall', [[...A1], [O1[0], O1[1], z], [O1[0], O1[1], z + f.h], T1], [[0, 0], [1, 0], [1, 1], [0, 1]], sh);
      put('wall', [T0, T1, [O1[0], O1[1], z + f.h], [O0[0], O0[1], z + f.h]], [[0, 0], [1, 0], [1, 1], [0, 1]], [...hex(f.wall).map(v => v * 120), 255]);
      return w;
    };
    let landed = 0;
    for (const [a, b] of runs) for (const sg of [-1, 1]) {
      let s = a * SEG + (a ? 10 : 0); const e = b * SEG - 4 - (b < n ? 12 : 0); let last = -1, since = 0;
      while (s < e) {
        const gp = clear(s, sg, 9); if (gp) { s = gp[2]; continue }
        if (since > 4 + r() * 5) { // gap: side street, trees, landmarks
          since = 0; const q = r(), L = sg < 0; if (L && this.opt.cath && landed < 1 && s > this.start + 160 && s < e - 60) { landed++; this.props.push({ s: s + 34, x: -(this.hw(s) + 24), k: 's_cathedral_L', lit: 1 }); this.props.push({ s: s + 6, x: -(this.hw(s) + 5), k: 's_bush' }); this.props.push({ s: s + 12, x: -(this.hw(s) + 5), k: 's_bush2' }); s += 46; this.plaza = s; continue }
          if (!L && landed && landed < 3 && s < e - 50 && !clear(s, sg, 40)) { landed = 3; this.props.push({ s: s + 16, x: this.hw(s) + 11, k: 's_gazebo' }, { s: s + 2, x: this.hw(s) + 9, k: 's_mango' }, { s: s + 30, x: this.hw(s) + 10, k: 's_mango2' }); s += 36; continue }
          if (q < .3) { this.props.push({ s: s + 9, x: sg * (this.hw(s) + 9), k: 's_mango' }); s += 14; continue }
          if (q < .5) { this.props.push({ s: s + 6, x: sg * (this.hw(s) + 7), k: ['s_bb', L ? 1 + 2 * (r() * 3 | 0) : 2 + 2 * (r() * 3 | 0), L ? '_L' : '_R'].join(''), lit: 1 }, { s: s + 9, x: sg * (this.hw(s) + 13), k: 's_coco2' }); s += 13; continue }
          if (q < .62 && !L) { this.props.push({ s: s + 12, x: this.hw(s) + 11, k: 's_gas_R', lit: 1 }); s += 24; continue }
          this.props.push({ s: s + 4, x: sg * (this.hw(s) + 6), k: 's_banana' }, { s: s + 7, x: sg * (this.hw(s) + 11), k: 's_coco1' }); s += 9; continue;
        }
        let k = r() * F.length | 0; if (k === last) k = (k + 3) % F.length; last = k; since++; s += facade(s, sg, k) + .05;
      }
    }
    // posts, wires, flags
    let lastP = {}; const wire = (p, q, c = [40, 42, 48, 255], th = .035) => { const N = 6; for (let k = 0; k < N; k++) { const f = t => [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t) - 1.1 * 4 * t * (1 - t)], a = f(k / N), b = f((k + 1) / N); put('wall', [a, b, [b[0], b[1], b[2] + th], [a[0], a[1], a[2] + th]], [[0, 0], [1, 0], [1, 1], [0, 1]], c) } };
    for (let i = 6; i < n; i += 7) for (const sg of [1, -1]) { const z = Z[i]; if ((z !== 'K' && z !== 'S' && sg < 0) || z === 'M') { lastP[sg] = null; continue } const x = sg * (W(i) + (z === 'K' ? .9 : z === 'S' ? 2.2 : 2.6)); this.props.push({ s: i * SEG, x, k: 's_epost', flip: sg < 0 ? 1 : 0, lit: 1, g: [[sg < 0 ? 1.6 : -1.6, 6.2, 1.1, '#ffd890']] }); const p = this.at(i * SEG, x); if (lastP[sg]) for (const [dx, zz] of [[-1.1, 8.5], [1.1, 8.5], [.4, 7.6]]) { const a = lastP[sg], h0 = this.head(a.s), h1 = this.head(i * SEG); wire([a.p[0] + Math.cos(h0) * dx, a.p[1] + Math.sin(h0) * dx, a.p[2] + zz], [p[0] + Math.cos(h1) * dx, p[1] + Math.sin(h1) * dx, p[2] + zz]) } lastP[sg] = { p, s: i * SEG } }
    const FC = ['#e2452e', '#ffc81f', '#1f62c9', '#1c9a4b', '#ffffff', '#f26a1b', '#8a4fc0'].map(h => [...hex(h).map(v => v * 255), 255]);
    this.fest = []; const flags = this.opt.flags || .35; for (let i = 14; i < n - 20; i += 4) if ((Z[i] === 'K' && r() < flags) || (Z[i] === 'S' && r() < flags * .35)) { const s = i * SEG, hw = W(i) + 2.5, a = this.at(s, -hw), b = this.at(s, hw); wire([a[0], a[1], a[2] + 6.6], [b[0], b[1], b[2] + 6.6], [60, 60, 60, 255], .025); const N = 24; for (let k = 0; k < N; k++) { const t = (k + .5) / N, c = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), a[2] + 6.6 - 1.1 * 4 * t * (1 - t)], dx = (b[0] - a[0]) / N * .42, dy = (b[1] - a[1]) / N * .42, col = FC[(k + i) % 7]; const m = M.wall || (M.wall = []); m.push(c[0] - dx, c[1] - dy, c[2], 0, 0, ...col, c[0] + dx, c[1] + dy, c[2], 0, 0, ...col, c[0], c[1], c[2] - .55, 0, 0, ...col); } this.fest.push(s) }
    // parols
    if (this.opt.parol) for (let i = 9; i < n - 10; i += 5) if (Z[i] === 'K' || Z[i] === 'S') for (const sg of [-1, 1]) this.props.push({ s: i * SEG, x: sg * (W(i) + 1.6), k: i % 2 ? 's_parol' : 's_parol2', z: 2.7, lit: 1, g: [[0, 2.0, 1.7, i % 2 ? '#ff7a3a' : '#6affa0']] });
    for (let i = 8; i < n; i++) if ((Z[i] === 'K' && r() < .30) || (Z[i] === 'S' && r() < .14)) { const sg = r() < .5 ? -1 : 1, w = ['nanay', 'student', 'studentb', 'tatay', 'dalaga'][r() * 5 | 0]; this.props.push({ s: i * SEG + r() * 5, x: sg * (W(i) + 1.3 + r() * 1.1), k: r() < .45 ? `v_${w}_1` : `w_${w}_${r() * 4 | 0}`, flip: r() < .5 ? 1 : 0, z: .16 }) } else if (Z[i] === 'K' && r() < .02) this.props.push({ s: i * SEG, x: (r() < .5 ? -1 : 1) * (W(i) - .7), k: `e_${r() * 2 | 0}` });
    // fields, farms, houses and mangroves
    const P = (s, x, k, o) => this.props.push({ s, x, k, ...o }), any = a => a[r() * a.length | 0], tree = (s, sg, x0, x1, sc = 1) => P(s + r() * 5, sg * (x0 + r() * (x1 - x0)), any(['s_coco1', 's_coco2', 's_coco3', 's_mango', 's_mango2', 's_bamboo', 's_banana']), { flip: r() < .5 ? 1 : 0, sc: sc * (.85 + r() * .4) });
    const house = (s, sg, w) => { const q = any(['bung1', 'nipa', 'bung2', 'sari', 'nipa', 'bung3']); P(s, sg * (w + (q === 'sari' ? 5.4 : 9.5)), 's_' + q + (sg < 0 ? '_L' : '_R'), { lit: 1 }) };
    for (let i = 3; i < n; i++) {
      const z = Z[i], s = i * SEG, w = W(i); if (z === 'K') continue;
      for (const sg of [-1, 1]) {
        const cl = clear(s, sg, SEG);
        if (z === 'M') {
          for (let k = 0; k < (i % 2 ? 1 : 2); k++) P(s + r() * 5, sg * (w + 3.4 + r() * 3.5 + k * 5.5), 's_bakhaw' + (1 + (r() * 3 | 0)), { z: -1.25, flip: r() < .5 ? 1 : 0, sc: .8 + r() * .35 }); if (i % 2) P(s + r() * 5, sg * (w + 15 + r() * 14), 's_bakhaw' + (1 + (r() * 3 | 0)), { z: -1.2, sc: 1.1 + r() * .4 }); if (i % 2 === 0) P(s + r() * 5, sg * (w + 32 + r() * 34), 's_bakhaw' + (1 + (r() * 3 | 0)), { z: -1.2, sc: 1.6 + r() * .7 }); continue
        }
        if (z === 'G' && sg < 0) { if (r() < .12) P(s, -(w + 14 + r() * 40), 's_bangka', { z: -1.6, low: 1 }); if (r() < .22) tree(s, sg, w + 4, w + 7, .9); if (r() < .5) tree(s, sg, 118, 150, 1.6); continue }
        if (cl) continue;
        if (z === 'G') { if (i % 26 <= 21) { P(s + 1, w + 7.4 + r(), 's_gulay', { low: 1 }); if (i % 2) P(s + 3, w + 15 + r() * 2, 's_gulay', { low: 1, flip: 1 }); if (i % 3 === 0) P(s + 2, w + 24 + r() * 4, 's_gulay', { low: 1 }) } if (r() < .3) tree(s, sg, 46, 80, 1.3); if (i % 26 === 24) house(s, sg, w); continue }
        if (z === 'S') {
          const m = i % 4; if (m === (sg > 0 ? 0 : 2)) { const q = r(); if (q < .36 && Z[i + 1] === 'S' && Z[i + 2] === 'S') { let e = facade(s, sg, r() * F.length | 0); if (q < .2 && !clear(s + e, sg, 9)) facade(s + e + .05, sg, r() * F.length | 0) } else if (q < .78) house(s + 6, sg, w - 1); else if (q < .84 && sg > 0) P(s + 12, w + 11, 's_gas_R', { lit: 1 }); else if (q < .9) { P(s + 5, sg * (w + 7), ['s_bb', sg < 0 ? 1 + 2 * (r() * 3 | 0) : 2 + 2 * (r() * 3 | 0), sg < 0 ? '_L' : '_R'].join(''), { lit: 1 }); tree(s, sg, w + 9, w + 14) } else { tree(s, sg, w + 5, w + 10); tree(s + 6, sg, w + 5, w + 10) } }
          if (r() < .28) tree(s, sg, w + 17, w + 40, 1.2); if (r() < .1) P(s, sg * (w + 3.8), any(['s_bush', 's_bush2'])); continue
        }
        const q = r(); if (q < .30) P(s + r() * 5, sg * (w + 4.2 + r() * 5), any(['s_coco1', 's_coco2', 's_coco3']), { flip: r() < .5 ? 1 : 0, sc: .85 + r() * .4 }); else if (q < .38) P(s, sg * (w + 4 + r() * 3), 's_banana', { flip: r() < .5 ? 1 : 0 }); else if (q < .45) P(s, sg * (w + 8 + r() * 6), any(['s_mango', 's_mango2']), { flip: r() < .5 ? 1 : 0 }); else if (q < .50) P(s, sg * (w + 7), 's_bamboo'); else if (q < .58) P(s, sg * (w + 3.4), any(['s_bush', 's_bush2']));
        if (r() < .5) P(s + 3, sg * (w + 10 + r() * 24), 's_rice', { sc: 1.2 }); if (r() < .35) P(s + 1, sg * (34 + r() * 60), any(['s_coco1', 's_mango', 's_mango2', 's_coco2', 's_bamboo']), { sc: 1.1 + r() * .5 });
      }
      if (z === 'R' && i % 6 === 2) { const sg = r() < .5 ? -1 : 1; if (!clear(s - 6, sg, 16)) house(s, sg, w) }
    }
    for (const l of this.opt.marks || []) this.props.push(l);
    // hazards
    for (let i = 24; i < n - 80; i++) { const z = Z[i], w = W(i); if (r() < (this.opt.potholes ?? .06)) this.pots.push({ s: i * SEG + r() * 5, x: (r() * 1.7 - .8) * w * .8, r: .5 + r() * .45 }); if (z === 'R' && !this.palay.some(q => i * SEG - q.s < 60) && r() < (this.opt.palay ?? .02)) this.palay.push({ s: i * SEG, l: 30, x: w * .52, w: w * .40 }) }
    for (const p of this.palay) for (let k = 0; k < 5; k++) { const s = p.s + k * 6, a = this.at(s, p.x - p.w), b = this.at(s, p.x + p.w), c = this.at(s + 6, p.x + p.w), d = this.at(s + 6, p.x - p.w); for (const q of [a, b, c, d]) q[2] += .035; put('palay', [[...a], [...b], [...c], [...d]], [[0, 0], [1.4, 0], [1.4, 2], [0, 2]], C) }
    this.meshes = Object.entries(M).map(([k, a]) => ({ k, m: this.G.mesh(a) }));
  }
  draw() { const G = this.G, A = this.A; for (const { k, m } of this.meshes) { const f = k[0] === 'f' && A.facades[+k.slice(1)]; if (f) G.drawMesh(m, f.tex, f.aux, 2); else if (k === 'balus' || k === 'palay') continue; else G.drawMesh(m, k === 'wall' ? null : A.tex[k], null, 0) } for (const { k, m } of this.meshes) if (k === 'balus' || k === 'palay') G.drawMesh(m, A.tex[k], null, 0, k === 'palay' ? .3 : 0) }
  dispose() { for (const { m } of this.meshes) this.G.free(m) }
}
