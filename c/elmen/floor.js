/* the floor: any board picture, a plain colour, terrazzo or the designer's own picture, laid as tiles or planks at true size.
   Everything about it is in its id: fx-<base>-<how>-<w>-<h>-<angle>-<joint>, millimetres */
(function (g) {
'use strict';
const CODES = { stone: ['F255', 'F304', 'OP001', 'F342', 'F291', '40478', 'OP002', 'F303', 'F186', 'F275', '22099', 'F297'], wood: ['H1176', 'H3309', 'H3170', 'H1180', 'H3332', 'H1330', 'H3325', 'H3702', 'H1714', 'H3154', 'H3058'] };
const SOLID = [['xf1f0ed', 'أبيض'], ['xd9d0c2', 'بيج'], ['xb8b6b1', 'رمادي فاتح'], ['x8a8986', 'رمادي'], ['x4a4a4a', 'فحمي'], ['x1f2021', 'أسود'], ['x7d8a78', 'ميرمية'], ['xa9674c', 'طوبي']], TER = { ter1: ['تيرازو فاتح', '#e6e1d8', ['#8d8a86', '#c0a58a', '#5b5a59', '#d6cdbf', '#b8837a']], ter2: ['تيرازو غامق', '#3a3b3d', ['#d8d5cf', '#8f8a83', '#b59c80', '#6e6f71', '#a4726a']], ter3: ['تيرازو أخضر', '#c9cfc3', ['#5e7565', '#f2efe8', '#8a9c8d', '#b59c80', '#3e4b43']] };
/* how it is laid: name, the drawing on its button, its sizes in mm (the first is the usual one) */
const HOW = {
  grid: ['شبكة', 'M3 3h18v18H3zM12 3v18M3 12h18', [[600, 600], [800, 800], [1200, 600], [1200, 1200], [300, 600], [200, 200], [100, 100]]],
  half: ['نص على نص', 'M3 3h18v18H3zM3 9h18M3 15h18M12 3v6M7.500 9v6M16.500 9v6M12 15v6', [[1200, 600], [600, 300], [200, 100], [300, 75]]],
  chek: ['شطرنج', 'M3 3h18v18H3zM3 3h9v9H3zM12 12h9v9h-9z', [[600, 600], [400, 400], [300, 300], [200, 200]]],
  hexa: ['سداسي', 'M12 3l5 3v6l-5 3-5-3V6zM12 15v6M17 12l4 2.500M7 12l-4 2.500', [[200, 0], [300, 0], [100, 0]]],
  plnk: ['ألواح', 'M3 3h18v18H3zM3 7.500h18M3 12h18M3 16.500h18M9 3v4.500M15 7.500V12M7 12v4.500M16 16.500V21', [[1200, 200], [1200, 150], [1800, 225], [900, 90]]],
  herr: ['هيرنجبون', 'M12 21V12M12 12L4 4M12 12l8-8M12 17L3 8M12 17l9-9M12 21l-9-9M12 21l9-9', [[600, 100], [750, 125], [900, 150], [450, 75]]],
  chev: ['شيفرون', 'M3 9l9-6 9 6M3 15l9-6 9 6M3 21l9-6 9 6M12 3v18', [[600, 100], [900, 120], [450, 90]]],
  slab: ['قطعة واحدة', 'M3 5h18v14H3z', [[0, 0]]] };
const FOR = { wood: ['plnk', 'herr', 'chev', 'grid', 'slab'], other: ['grid', 'half', 'chek', 'hexa', 'herr', 'slab'] };
const GAP = [['l', 'فاتحة'], ['d', 'غامقة'], ['s', 'نفس اللون']];
/* ready floors, beside the ones already in the catalogue */
const SET = [['كلكتا كبير', 'F304', 'grid', 1200, 1200, 0, 'l'], ['كرارا مع أسود', 'F255', 'chek', 400, 400, 45, 'l'], ['ترافرتينو', 'F342', 'half', 1200, 600, 0, 's'], ['خرسانة من غير فواصل', 'F186', 'slab', 0, 0, 0, 's'], ['تيرازو', 'ter1', 'grid', 600, 600, 0, 's'], ['هيرنجبون بلوط', 'H3170', 'herr', 750, 125, 0, 'd'], ['شيفرون جوز', 'H3702', 'chev', 900, 120, 0, 'd'], ['ألواح بلوط عريضة', 'H1180', 'plnk', 1800, 225, 0, 'd'], ['سداسي أبيض', 'xf1f0ed', 'hexa', 200, 0, 0, 'd']];
let by = () => null, code = c => null, tick = () => {}, cloud = null; const DEC = {}, PICS = {};
try { Object.assign(PICS, JSON.parse(localStorage.getItem('elmen-pics') || '{}')); } catch (e) {}
const parse = id => { const p = String(id || '').split('-'); return p[0] === 'fx' && HOW[p[2]] ? { b: p[1], p: p[2], w: +p[3] || 0, h: +p[4] || 0, a: +p[5] || 0, g: p[6] || 'l' } : null; };
const make = o => ['fx', o.b, o.p, o.w, o.h, o.a, o.g].join('-');
const base = b => /^x[0-9a-f]{6}$/.test(b) ? { n: (SOLID.find(q => q[0] === b) || [0, 'لون سادة'])[1], c: '#' + b.slice(1), k: 'solid' } : TER[b] ? { n: TER[b][0], c: TER[b][1], k: 'ter' } : /^up/.test(b) ? PICS[b] ? { n: PICS[b].n || 'صورتك', c: PICS[b].c || '#bbb', k: 'pic', mm: PICS[b].mm } : { n: 'صورة مش على الجهاز ده', c: '#b9b5ad', k: 'solid' } : by(b) || { n: '', c: '#b9b5ad', k: 'solid' };
const wood = b => base(b).k === 'wood';
const from = m => { const o = parse(m); if (o) return o; const q = by(m) || {}, w = /باركيه/.test(q.n || ''); const wd = { fl5: 'H3309', fl6: 'H3332', fl7: 'H3702', fl8: 'H3170' }[m]; return w ? { b: (code(wd || 'H3170') || {}).id, p: 'plnk', w: 1200, h: 200, a: 0, g: 'd' } : { b: 'x' + (q.c || '#cfccc6').slice(1), p: 'grid', w: 600, h: 600, a: 0, g: 'l' }; };
const size = o => o.p === 'slab' ? (o.w ? `${o.w / 10} سم` : '') : o.p === 'hexa' ? `${o.w / 10} سم` : `${o.w / 10} × ${o.h / 10} سم`;
function dec(id) { // the floor as one more board of the catalogue
  if (DEC[id]) return DEC[id]; const o = parse(id); if (!o) return null; const b = base(o.b), c = cell(o); const q = DEC[id] = { id, k: 'floor', fx: o, n: b.n, code: `${HOW[o.p][0]}${size(o) ? ' · ' + size(o) : ''}`, s: '', c: b.c, t: 1, q: 1, S: c.W / 1000, ar: c.H / c.W, ang: o.a * Math.PI / 180 }; tex(q).then(() => thumb(q)).then(u => { q.th = u; tick(); }, () => {}); return q; }
/* the piece that repeats: whole tiles both ways, about 2.4 m */
function cell(o) { const { p, w, h } = o; if (p === 'slab') { const b = base(o.b), s = b.k === 'pic' ? o.w || b.mm : b.k === 'ter' ? 900 : (b.S || 1.2) * 1000; return { W: s, H: s * (b.k === 'pic' ? PICS[o.b].r || 1 : b.ar || 1) }; } if (p === 'grid') { const n = Math.max(2, Math.round(2400 / w)), m = Math.max(2, Math.round(2400 / h)); return { W: n * w, H: m * h, n, m }; } if (p === 'chek') { const n = 2 * Math.max(1, Math.round(1200 / w)); return { W: n * w, H: n * w, n, m: n }; } if (p === 'half') { const n = Math.max(2, Math.round(2400 / w)), m = 2 * Math.max(1, Math.round(1200 / h)); return { W: n * w, H: m * h, n, m }; } if (p === 'hexa') { const s = w / Math.sqrt(3), n = Math.max(1, Math.round(1200 / (3 * s))) , m = Math.max(2, Math.round(1800 / w)); return { W: 3 * s * n, H: w * m, s, n, m }; }
  if (p === 'plnk') { const n = Math.max(2, Math.round(2400 / w)), m = Math.max(6, 3 * Math.round(1600 / h / 3)); return { W: n * w, H: m * h, n, m }; } if (p === 'herr') return { W: 2 * w, H: 2 * w }; const c = Math.SQRT1_2 * w, t = h * Math.SQRT2, m = Math.max(4, Math.round(1200 / t)); return { W: 2 * c, H: m * t, c, t, m }; }
const img = u => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = n; i.src = u; });
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const rnd = s => { let t = s * 9301 + 49297; return () => { t = (t * 9301 + 49297) % 233280; return t / 233280; }; };
/* the material by itself, repeating without a seam: a canvas and its size in mm */
async function stuff(b, o) {
  const q = base(b), mm = o && o.w || base(b).mm || 600; if (q.k === 'solid') { const c = cv(256, 256), x = c.getContext('2d'), r = rnd(7); x.fillStyle = q.c; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { x.fillStyle = r() > .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.03)'; x.fillRect(r() * 256, r() * 256, 2, 2); } return { c, W: 400, H: 400 }; }
  if (q.k === 'ter') { const N = 900, c = cv(N, N), x = c.getContext('2d'), r = rnd(b.charCodeAt(3)), C = TER[b][2]; x.fillStyle = q.c; x.fillRect(0, 0, N, N); const chip = (px, py, s, col, an, k) => { x.fillStyle = col; [-N, 0, N].forEach(a => [-N, 0, N].forEach(e => { if (px + a < -s || px + a > N + s || py + e < -s || py + e > N + s) return; x.beginPath(); for (let i = 0; i < k.length; i++) { const t = an + i / k.length * 6.283, v = s * k[i]; x[i ? 'lineTo' : 'moveTo'](px + a + Math.cos(t) * v, py + e + Math.sin(t) * v); } x.closePath(); x.fill(); })); }; for (let i = 0; i < 900; i++) { const big = i < 120, s = big ? 9 + r() * 14 : 2 + r() * 6; chip(r() * N, r() * N, s, C[Math.floor(r() * C.length)], r() * 6, Array.from({ length: 5 + Math.floor(r() * 3) }, () => .6 + r() * .4)); } return { c, W: 900, H: 900 }; }
  if (q.k === 'pic') { const i = await img(PICS[b].u), c = cv(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return { c, W: mm, H: mm * i.height / i.width }; }
  const i = await img(await g.Draw.tex(q)), W = (q.S || .95) * 1000, H = W * (q.ar || 1); if (q.q) { const c = cv(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return { c, W, H }; } const c = cv(i.width * 2, i.height * 2), x = c.getContext('2d'); [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, e]) => { x.setTransform(a, 0, 0, e, a < 0 ? c.width : 0, e < 0 ? c.height : 0); x.drawImage(i, 0, 0); }); return { c, W: W * 2, H: H * 2 };
}
const lum = c => { const n = parseInt(c.slice(1), 16); return (.3 * (n >> 16) + .59 * (n >> 8 & 255) + .11 * (n & 255)) / 255; }, mul = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
const TEX = new Map(); let small = 0;
function tex(q) { if (!TEX.has(q.id)) { if (TEX.size > 14) TEX.delete(TEX.keys().next().value); const p = draw(q.fx).then(c => c.toDataURL('image/jpeg', .87)); p.catch(() => TEX.delete(q.id)); TEX.set(q.id, p); } return TEX.get(q.id); }
async function thumb(q) { const i = await img(await tex(q)), c = cv(150, 150), k = Math.min(1, 1500 / (q.S * 1000)), s = i.width * k; c.getContext('2d').drawImage(i, 0, 0, s, Math.min(i.height, s), 0, 0, 150, 150); return c.toDataURL('image/jpeg', .8); }
async function draw(o) {
  const C = cell(o), b = base(o.b), wd = b.k === 'wood', M = await stuff(o.b, o); let M2 = null; if (o.p === 'chek') { const k = lum(b.c) > .45 ? 'x26282a' : 'xeceae5'; M2 = await stuff(b.k === 'stone' ? (code(lum(b.c) > .45 ? 'OP002' : 'F255') || {}).id || k : k); }
  const mx = small || (matchMedia('(pointer:coarse)').matches ? 1100 : 1800), k = Math.min(mx / Math.max(C.W, C.H), 1.4), c = cv(C.W * k, C.H * k), x = c.getContext('2d'), kx = c.width / C.W, ky = c.height / C.H, r = rnd(11), jn = wd ? .7 : Math.max(2.2, Math.min(3, C.W / 800)), line = { l: wd ? mul(b.c, .8) : '#d9d6cf', d: wd ? mul(b.c, .42) : '#55534f', s: mul(b.c, wd ? .62 : .86) }[o.g] || '#d9d6cf';
  x.setTransform(kx, 0, 0, ky, 0, 0); x.fillStyle = line; x.fillRect(0, 0, C.W, C.H); const P = m => m && { p: x.createPattern(m.c, 'repeat'), s: m.W / m.c.width, t: m.H / m.c.height, m }, A = P(M), A2 = P(M2);
  /* one tile: its outline, the turn of the material inside it, a fresh piece of the picture each time */
  const put = (Q, turn, z, seed) => { const u = seed == null ? r() : seed, f = r(), sh = (r() - .5) * (wd ? .17 : .045), rot = turn + (!wd && o.p !== 'slab' && b.k !== 'pic' && u > .5 ? Math.PI : 0); const X = Q.map(q => q[0]), Y = Q.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y); [-1, 0, 1].forEach(i => [-1, 0, 1].forEach(j => { const a = i * C.W, e = j * C.H; if (x1 + a <= 0 || x0 + a >= C.W || y1 + e <= 0 || y0 + e >= C.H) return; x.beginPath(); Q.forEach((q, n) => x[n ? 'lineTo' : 'moveTo'](q[0] + a, q[1] + e)); x.closePath(); z.p.setTransform(new DOMMatrix().translateSelf(x0 + a + (b.k === 'pic' ? 0 : u * z.m.W), y0 + e + (b.k === 'pic' ? 0 : f * z.m.H)).rotateSelf(rot * 180 / Math.PI).scaleSelf(z.s, z.t)); x.fillStyle = z.p; x.fill(); x.fillStyle = sh > 0 ? `rgba(255,255,255,${sh.toFixed(3)})` : `rgba(0,0,0,${(-sh).toFixed(3)})`; x.fill(); })); };
  const box = (a, e, w, h) => [[a + jn / 2, e + jn / 2], [a + w - jn / 2, e + jn / 2], [a + w - jn / 2, e + h - jn / 2], [a + jn / 2, e + h - jn / 2]], Q9 = Math.PI / 2; const { w, h } = o;
  if (o.p === 'slab') { A.p.setTransform(new DOMMatrix().scaleSelf(A.s, A.t)); x.fillStyle = A.p; x.fillRect(0, 0, C.W, C.H); }
  if (o.p === 'grid') for (let i = 0; i < C.n; i++) for (let j = 0; j < C.m; j++) put(box(i * w, j * h, w, h), wd ? ((i + j) % 2 ? 0 : Q9) : 0, A);
  if (o.p === 'chek') for (let i = 0; i < C.n; i++) for (let j = 0; j < C.m; j++) put(box(i * w, j * w, w, w), 0, (i + j) % 2 ? A2 : A);
  if (o.p === 'half') for (let j = 0; j < C.m; j++) for (let i = 0; i < C.n; i++) put(box(i * w + (j % 2) * w / 2, j * h, w, h), wd ? Q9 : 0, A);
  if (o.p === 'plnk') { const off = [0, .42, .78, .2, .6, .9, .33, .7, .08, .5, .84, .27]; for (let j = 0; j < C.m; j++) for (let i = 0; i < C.n; i++) put(box(i * w + off[j % 12] * w, j * h, w, h), wd ? Q9 : 0, A); }
  if (o.p === 'hexa') { const s = C.s, H = w, f = 1 - jn / w; for (let i = 0; i < C.n * 2; i++) for (let j = 0; j < C.m; j++) { const cx = i * 1.5 * s + s, cy = j * H + (i % 2) * H / 2 + H / 2; put([0, 1, 2, 3, 4, 5].map(q => [cx + Math.cos(q * Math.PI / 3) * s * f, cy + Math.sin(q * Math.PI / 3) * s * f]), 0, A); } }
  if (o.p === 'herr') { const n = Math.round(2 * w / h); for (let i = 0; i < n; i++) { put(box(i * h, i * h, w, h), Q9, A); put(box(i * h + w, i * h + h - w, h, w), 0, A); } }
  if (o.p === 'chev') { const { c: cw, t, m } = C; for (let j = 0; j < m; j++) { const y = j * t, e = jn * .7; put([[e, y + cw], [cw - e, y + e], [cw - e, y + t - e], [e, y + cw + t - 2 * e]], Math.PI / 4, A); put([[cw + e, y + e], [2 * cw - e, y + cw], [2 * cw - e, y + cw + t - 2 * e], [cw + e, y + t - e]], -Math.PI / 4, A); } }
  return c;
}
/* the designer's own picture, kept on this device and, when it is there, on the account */
async function add(file, mm) {
  const u = URL.createObjectURL(file), i = await img(u), k = Math.min(1, 900 / Math.max(i.width, i.height)), c = cv(i.width * k, i.height * k), x = c.getContext('2d'); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); const t = cv(1, 1), y = t.getContext('2d'); y.drawImage(c, 0, 0, 1, 1); const p = y.getImageData(0, 0, 1, 1).data, id = 'up' + Date.now().toString(36);
  PICS[id] = { u: c.toDataURL('image/jpeg', .8), n: (file.name || '').replace(/\.[^.]+$/, '').slice(0, 40), mm, r: c.height / c.width, c: '#' + [p[0], p[1], p[2]].map(v => v.toString(16).padStart(2, '0')).join('') }; keep(); if (cloud) cloud(id, PICS[id]); return id;
}
const keep = () => { const K = Object.keys(PICS); for (let n = K.length; n > 0; n--) try { const o = {}; K.slice(-n).forEach(k => { o[k] = PICS[k]; }); localStorage.setItem('elmen-pics', JSON.stringify(o)); return; } catch (e) {} };
const got = (id, v) => { if (PICS[id] || !v || !/^data:image\//.test(v.u || '')) return; PICS[id] = v; keep(); Object.keys(DEC).forEach(k => { if (k.includes(id)) { delete DEC[k]; TEX.delete(k); } }); };
g.Floor = { HOW, FOR, GAP, SET, SOLID, TER, CODES, PICS, parse, make, base, wood, from, dec, size, tex, add, got, init: o => { by = o.by; code = o.code; tick = o.tick; cloud = o.cloud; }, sizes: p => HOW[p][2] };
})(window);
