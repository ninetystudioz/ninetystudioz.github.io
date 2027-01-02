/* the customer's copy: the finished model as plain shapes, colours and door movements, with none of the sizes, codes or workshop data behind it */
(function (g) {
'use strict';
const X = g.THREE, N = 8, VW = () => fetch('view.js').then(r => r.text()), hash = b => { let h = 2166136261, k = 5381; for (let i = 0; i < b.length; i++) { h = Math.imul(h ^ b[i], 16777619); k = Math.imul(k, 33) ^ b[i]; } return (h >>> 0).toString(36) + (k >>> 0).toString(36) + b.length; };
const wait = ms => new Promise(y => setTimeout(y, ms));
class Pack { // all the numbers of the model, one after another
  constructor() { this.B = []; this.n = 0; this.G = []; this.gk = {}; this.M = []; this.mk = {}; this.T = []; this.tk = {}; }
  put(a) { const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), at = this.n; this.B.push(b.slice()); this.n += b.length; const p = (4 - this.n % 4) % 4; if (p) { this.B.push(new Uint8Array(p)); this.n += p; } return at; }
  geo(q, tex) {
    const p = q.attributes.position, n = q.attributes.normal, t = tex && q.attributes.uv, c = p.count, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < c; i++) for (let k = 0; k < 3; k++) { const v = p.array[i * 3 + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } const s = lo.map((v, k) => (hi[k] - v) / 65535 || 1e-9), P = new Uint16Array(c * 3), Q = new Int8Array(c * 3); for (let i = 0; i < c; i++) for (let k = 0; k < 3; k++) { P[i * 3 + k] = Math.round((p.array[i * 3 + k] - lo[k]) / s[k]); if (n) Q[i * 3 + k] = Math.round(n.array[i * 3 + k] * 127); }
    const I = q.index ? c > 65535 ? new Uint32Array(q.index.array) : new Uint16Array(q.index.array) : null, U = t ? new Float32Array(t.array) : null, k = [P, Q, I, U].map(a => a ? hash(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)) : '').join() + lo.concat(s).map(v => v.toFixed(6)).join(); if (this.gk[k] != null) return this.gk[k];
    this.G.push([c, lo.map(v => +v.toFixed(6)), s.map(v => +v.toPrecision(7)), this.put(P), this.put(Q), U ? this.put(U) : -1, I ? this.put(I) : -1, I ? I.length : 0]); return this.gk[k] = this.G.length - 1;
  }
  tex(t) { const i = t.image; if (!i || !i.width) return -1; if (this.tk[t.uuid] != null) return this.tk[t.uuid]; const k = Math.min(1, 1024 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); this.T.push([c.toDataURL('image/jpeg', .84), t.wrapS === X.MirroredRepeatWrapping ? 1 : 0]); return this.tk[t.uuid] = this.T.length - 1; }
  mat(m) { if (this.mk[m.uuid] != null) return this.mk[m.uuid]; const r = v => +v.toFixed(4), q = { c: m.color.toArray().map(r), r: r(m.roughness == null ? .6 : m.roughness), m: r(m.metalness || 0), e: r(m.envMapIntensity == null ? .7 : m.envMapIntensity) }; if (m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0) q.em = [...m.emissive.toArray().map(r), r(m.emissiveIntensity)]; if (m.transparent) q.o = r(m.opacity); if (m.transparent && !m.depthWrite) q.dw = 0; if (m.side) q.s = m.side; if (m.map) { q.t = this.tex(m.map); if (m.bumpMap) q.b = 1; } if (!m.isMeshStandardMaterial) q.k = 1; this.M.push(q); return this.mk[m.uuid] = this.M.length - 1; }
  data() { const a = new Uint8Array(this.n); let at = 0; this.B.forEach(b => { a.set(b, at); at += b.length; }); return a; }
}
const b64 = a => { let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); };
/* one version of the design, from the scene as it is built */
async function one(s, d, P, name) {
  const K = g.K, cap = {}, lt = s.lt, t0 = lt.touch, st = lt.strips; s.iso = null; s.hid = new Set(); s.fo = {}; s.open = 'all'; s.o = 0; lt.touch = function (b, f) { if (b) { cap.b = [b.min.toArray(), b.max.toArray()]; cap.f = f; } return t0.apply(this, arguments); }; try { s.build(d, null); } finally { lt.touch = t0; } for (let i = 0; i < 100 && s.pend; i++) await wait(100);
  const L = {}; const nl = lt.nl, nt = s.vp.night; lt.strips = q => { L.v = q; }; try { [[26, 0], [26, 1], [10, 0], [10, 1]].forEach(([n, k]) => { lt.nl = n; s.vp.night = k; s.strips(); L[n + '|' + k] = L.v.map(q => ({ a: q.a.toArray().map(v => +v.toFixed(3)), b: q.b.toArray().map(v => +v.toFixed(3)), v: +q.v.toFixed(3), reach: q.reach, lo: q.lo, hi: q.hi })); }); } finally { lt.strips = st; lt.nl = nl; s.vp.night = nt; }
  if (s.flm) { s.flm.visible = true; if (s.flm.parent && s.flm.parent !== s.root) s.flm.parent.visible = true; }
  const O = [], root = s.root, wl = s.wl || []; root.traverse(o => { const ln = o.isLineSegments; if (!ln && !o.isMesh || o.userData.no || ln && !o.userData.ink) return; const m = o.userData.m0 || o.material; if (Array.isArray(m) || m.transparent && m.opacity < .02) return; let u = null, w = -1, vis = true; for (let q = o; q && q !== root; q = q.parent) { if (u == null && q.userData.u) u = q.userData.u; const i = wl.findIndex(z => z.g === q); if (i >= 0) w = i; else if (!q.visible) vis = false; } if (vis) O.push({ o, m, u, w, k: [] }); });
  const p = new X.Vector3(), q = new X.Quaternion(), sc = new X.Vector3(), B = new X.Matrix4(); for (let i = 0; i <= N; i++) { s.pose(i / N); root.updateMatrixWorld(true); O.forEach(e => { e.o.matrixWorld.decompose(p, q, sc); if (!i) { B.compose(p, q, sc); e.sh = B.elements.some((v, j) => Math.abs(v - e.o.matrixWorld.elements[j]) > 2e-3); e.m0 = e.o.matrixWorld.clone(); e.s = sc.toArray(); } if (e.sh) { B.copy(e.m0).invert().premultiply(e.o.matrixWorld).decompose(p, q, sc); } const l = e.k[e.k.length - 1]; if (l && l[3] * q.x + l[4] * q.y + l[5] * q.z + l[6] * q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); e.k.push([p.x, p.y, p.z, q.x, q.y, q.z, q.w]); }); } s.pose(0);
  const U = {}, ul = [], pr = s.pair || {}, V = []; O.forEach(e => { let G = e.o.geometry; if (e.sh) { G = G.clone(); G.applyMatrix4(e.m0); e.s = [1, 1, 1]; } const mv = e.k.some(k => k.some((v, i) => Math.abs(v - e.k[0][i]) > 2e-4)), T = new Float32Array(mv ? e.k.flat() : e.k[0]); let u = -1; if (e.u) { const id = [e.u, pr[e.u] || e.u].sort()[0]; if (U[id] == null) { U[id] = ul.length; ul.push(0); } u = U[id]; if (mv) ul[u] = 1; } V.push([P.geo(G, !!e.m.map), e.o.isLineSegments ? -1 : P.mat(e.m), P.put(T), mv ? 1 : 0, u, e.w, (e.o.castShadow ? 1 : 0) | (e.o.receiveShadow ? 2 : 0), ...(e.s.every(v => Math.abs(v - 1) < 1e-6) ? [] : e.s.map(v => +v.toFixed(5)))]); if (e.sh) G.dispose(); });
  const ty = K.topY(d) * .001, r = d.room, side = d.side === 'L' ? 1 : -1, FR = d.fp && s.face(d), deep = d.fp ? r.d : Math.max(d.runs.B ? d.runs.B.len : 0, d.runs.C ? d.runs.C.len : 0, d.runs.S ? K.DT * 2 + d.aisle + 300 : 0, d.runs.D ? r.d : 0, 700, g.Decor ? g.Decor.deep(d) : 0), v = FR || (d.shape === 'I' ? [side * .42, .3, 1] : d.shape === 'L' ? [side * .8, .42, 1] : d.shape === 'P' ? [side * .9, .75, .55] : [side * .12, .62, 1]);
  return { n: name, O: V, u: ul, wl: wl.map(w => [w.p.x, w.p.z, w.n.x, w.n.z].map(z => +z.toFixed(4))), box: cap.b, fl: cap.f, st: L, night: (d.led || Object.values(d.lit || {}).some(Boolean) || d.dc && d.dc.lamp) ? 1 : 0, cam: { v, W: r.w * .001, ty: ty + .06, z: deep * .001, D: r.d * .001, fp: d.fp ? 1 : 0 } };
}
async function bake(s, d, L, step) { // L = [{n, d}], the scene is put back as it was
  const P = new Pack(), keep = { d: s.d, open: s.open, o: s.o, iso: s.iso, hid: s.hid, fo: s.fo, vp: Object.assign({}, s.vp), moved: s.moved, p: s.cam.position.clone(), t: s.c.target.clone(), key: s.key }, V = []; Object.assign(s.vp, { mode: 'edge', night: 0, shade: 1, dims: 0 }); s.still0 = 1;
  try { for (const q of L) { step && step(V.length); V.push(await one(s, q.d, P, q.n)); await wait(20); } } finally { Object.assign(s.vp, keep.vp); s.iso = keep.iso; s.hid = keep.hid; s.fo = keep.fo; s.open = keep.open; s.o = keep.o; s.still0 = 0; s.build(keep.d, s.on.sel()); s.key = keep.key; s.moved = keep.moved; s.cam.position.copy(keep.p); s.c.target.copy(keep.t); s.c.update(); s.look0(); s.draw(1); }
  return { head: { v: 1, name: d.name || '', V, G: P.G, M: P.M, N }, T: P.T, bin: P.data() };
}
const txt = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.text(); }), pic = async u => { const b = await (await fetch(u)).blob(); return new Promise(y => { const f = new FileReader(); f.onload = () => y(f.result); f.readAsDataURL(b); }); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), js = o => JSON.stringify(o).replace(/</g, '\\u003c');
async function page(b) { // everything in one file that opens on its own
  const [view, light, logo, env, nin] = await Promise.all([txt('view.js'), txt('light.js'), txt('elmen.svg'), pic('env.png'), pic('ninety.png')]), end = '</' + 'script>', nm = b.head.name || 'المطبخ', dr = b.dress; return `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<title>${esc(nm)} · elmen</title>
<meta name="claude:search" content="A finished kitchen or dressing room by elmen, shown in 3D in Arabic. The visitor turns the model with a finger, zooms, taps a door or drawer to open it, switches day and night, and compares the versions of the design.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600&display=swap">
<style>
*{box-sizing:border-box}html,body{height:100%}body{margin:0;overflow:hidden;background:#cfd3d6;color:#141414;font:15px/1.5 'IBM Plex Sans Arabic',Tahoma,sans-serif;-webkit-tap-highlight-color:transparent;color-scheme:light}
#v{position:fixed;inset:0;touch-action:none}#v canvas{display:block}header{position:fixed;inset:0 0 auto;display:flex;align-items:center;gap:12px;padding:16px 18px;pointer-events:none}header svg{height:20px;width:auto;flex:none}header b{font-weight:600;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}header img{height:14px;width:auto;flex:none}
#bar{position:fixed;inset:auto 0 0;display:flex;flex-wrap:wrap;justify-content:center;gap:8px;padding:12px 12px calc(16px + env(safe-area-inset-bottom,0px))}#bar button{font:inherit;font-weight:600;min-height:46px;padding:0 18px;border:0;border-radius:23px;background:#fff;color:#141414;cursor:pointer;box-shadow:0 1px 6px #0002}#bar button[aria-pressed=true]{background:#141414;color:#fff}#bar .s{display:flex;background:#fff;border-radius:23px;box-shadow:0 1px 6px #0002}#bar .s button{box-shadow:none;padding:0 16px}
#h{position:fixed;inset:auto 0 calc(84px + env(safe-area-inset-bottom,0px));text-align:center;pointer-events:none;color:#33373a;transition:opacity .6s}#w{position:fixed;inset:0;display:grid;place-items:center;background:#cfd3d6;font-weight:600;z-index:3}body.n{background:#16181c;color:#f3f2ef}body.n #h{color:#c9cdd1}body.n #bar button,body.n #bar .s{background:#2b2e34;color:#f3f2ef}body.n #bar button[aria-pressed=true]{background:#f3f2ef;color:#141414}body.n header svg,body.n header img{filter:invert(1)}[hidden]{display:none!important}:focus-visible{outline:3px solid #c8481a;outline-offset:2px}@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style></head><body>
<div id="v" role="img" aria-label="${esc(nm)}"></div><header>${logo.replace(/<\?xml[^>]*>/, '')}<b>${esc(nm)}</b><img src="${nin}" alt="Ninety"></header><p id="h">لف بصباعك، وقرّب بصباعين، ودوس على أي ضلفة تفتح.</p><div id="bar"></div><div id="w">بيفتح التصميم…</div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js">${end}
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js">${end}
<script>window.ENV=${js(env)};${end}
<script>${light.replace(/<\/script/g, '<\\/script')}${end}
<script type="application/json" id="d">${js(b.head)}${end}
<script type="application/json" id="t">${js(b.T)}${end}
<script type="text/plain" id="b">${b64(b.bin)}${end}
<script>${view.replace(/<\/script/g, '<\\/script')}${end}
</body></html>`;
}
g.Give = { bake, page };
})(window);
