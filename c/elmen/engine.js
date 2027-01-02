/* elmen kitchen — the rules: layout, fitting, fronts, checks, cut list. No DOM here. All sizes in mm. */
(function (g) {
'use strict';
const T = 18, PL = 100, CH = 720, TOP = 38, WT = PL + CH + TOP, UB = WT + 592;
const DB = 580, DT = 600, DW = 350, CO = 640, CU = 390, GAP = 3, GO = 32;

// row: low / tall / up. fix = widths it may take; min/max = free range.
const TY = {
  draw:   { row: 'low', n: 'أدراج', min: 300, max: 1200 },
  door1:  { row: 'low', n: 'ضلفة', min: 250, max: 600 },
  door2:  { row: 'low', n: 'ضلفتين', min: 600, max: 1200 },
  sink:   { row: 'low', n: 'حوض', min: 500, max: 1200 },
  hob:    { row: 'low', n: 'بوتاجاز', min: 600, max: 1000 },
  dw:     { row: 'low', n: 'غسالة أطباق', fix: [450, 600] },
  cargo:  { row: 'low', n: 'سحّاب', fix: [150, 200, 250, 300, 350, 400, 450] },
  open:   { row: 'low', n: 'رفوف مفتوحة', min: 200, max: 900 },
  fill:   { row: 'low', n: 'تكملة', min: 5, max: 200 },
  corner: { row: 'low', n: 'ركنة', min: 1000, max: 1300, fixed: 1 },
  lcb:    { row: 'low', n: 'جنب ركنة L', fix: [260], fixed: 1 },
  fridge: { row: 'tall', n: 'تلاجة بيلت إن', fix: [600] },
  ffree:  { row: 'tall', n: 'تلاجة عادية', fix: [750, 850, 950] },
  oven:   { row: 'tall', n: 'برج فرن وميكرويف', fix: [600] },
  pantry: { row: 'tall', n: 'كرار', min: 300, max: 1000 },
  u1:     { row: 'up', n: 'علوي ضلفة', min: 240, max: 600 },
  u2:     { row: 'up', n: 'علوي ضلفتين', min: 600, max: 1200 },
  lift:   { row: 'up', n: 'علوي قلاب', min: 450, max: 1200 },
  glass:  { row: 'up', n: 'علوي زجاج', min: 300, max: 1100 },
  rack:   { row: 'up', n: 'مصفاة أطباق', min: 500, max: 1000 },
  uopen:  { row: 'up', n: 'رف مفتوح', min: 150, max: 1200 },
  hood:   { row: 'up', n: 'شفاط', min: 600, max: 1000, fixed: 1 },
  ucorner:{ row: 'up', n: 'ركنة علوي', min: 700, max: 1000, fixed: 1 },
  gap:    { row: 'up', n: 'فاضي', min: 0, max: 9000 },
  sp:     { row: 'low', n: 'فاضي', min: 0, max: 9000 },
  ward:   { row: 'tall', n: 'وحدة دريسنج', min: 300, max: 1200 },
  slide:  { row: 'tall', n: 'دولاب جرّار', min: 1200, max: 3600 },
  wcorner:{ row: 'tall', n: 'ركنة دريسنج', min: 940, max: 1300, fixed: 1 },
  wfill:  { row: 'tall', n: 'تكملة', min: 5, max: 200 },
  ufill:  { row: 'up', n: 'تكملة علوي', min: 5, max: 200 },
  flip:   { row: 'tall', n: 'جزامة قلابة', min: 500, max: 1000 },
  xlow:   { row: 'low', n: 'وحدة سفلي مقسّمة', min: 150, max: 2400 },
  xup:    { row: 'up', n: 'وحدة علوي مقسّمة', min: 150, max: 2400 },
  xtall:  { row: 'tall', n: 'وحدة مقسّمة', min: 150, max: 2400 }
};
/* dressing: what a column can hold, from the floor of the unit up. h 0 = takes what is left */
const ZK = { hang: 'تعليق', shelf: 'رفوف', draw: 'أدراج', shoe: 'جزم', trs: 'بناطيل', mir: 'مراية', free: 'فاضي', knee: 'مكان الكرسي' };
const ZMIN = { hang: 800, shelf: 120, draw: 120, shoe: 240, trs: 550, mir: 300, free: 120, knee: 500 };
const Z = (k, h, n) => ({ k, h: h || 0, n: n || 0 });
/* the library: one line a block */
const LIB = [
  ['low', 'سفلي', [
    { t: 'draw', w: 600, n: 3, l: '3 أدراج' }, { t: 'draw', w: 900, n: 2, l: 'درجين عميق' }, { t: 'draw', w: 450, n: 4, l: '4 أدراج' }, { t: 'draw', w: 600, n: 1, acc: '27895', l: 'درج سلة زبالة' }, { t: 'door1', w: 450, l: 'ضلفة' }, { t: 'door2', w: 800, l: 'ضلفتين' }, { t: 'sink', w: 800, l: 'حوض' },
    { t: 'hob', w: 600, under: 'oven', l: 'بوتاجاز وفرن' }, { t: 'hob', w: 900, under: 'draw', l: 'بوتاجاز وأدراج' }, { t: 'dw', w: 600, l: 'غسالة أطباق' }, { t: 'cargo', w: 150, l: 'سحّاب 15' }, { t: 'cargo', w: 300, l: 'سحّاب 30' }, { t: 'open', w: 300, l: 'رفوف مفتوحة' }, { t: 'fill', w: 50, l: 'تكملة' }]],
  ['up', 'علوي', [
    { t: 'u2', w: 800, l: 'ضلفتين' }, { t: 'u1', w: 450, l: 'ضلفة' }, { t: 'lift', w: 900, l: 'قلاب' }, { t: 'glass', w: 600, l: 'زجاج' }, { t: 'uopen', w: 600, l: 'رف مفتوح' }, { t: 'rack', w: 800, l: 'مصفاة' }, { t: 'hood', w: 600, l: 'شفاط' }]],
  ['tall', 'طولي', [
    { t: 'fridge', w: 600, l: 'تلاجة بيلت إن' }, { t: 'ffree', w: 850, l: 'تلاجة عادية' }, { t: 'oven', w: 600, l: 'برج فرن' }, { t: 'pantry', w: 600, l: 'كرار' }, { t: 'pantry', w: 900, l: 'كرار ضلفتين' }, { t: 'pantry', w: 150, acc: '57086', l: 'سحّاب مكنسة' }]],
  ['hang', 'تعليق', [
    { t: 'ward', w: 900, z: [Z('hang', 1700), Z('shelf', 0, 0)], l: 'تعليق طويل' }, { t: 'ward', w: 900, z: [Z('hang', 1000), Z('hang', 1000), Z('shelf', 0, 0)], l: 'تعليق دورين' }, { t: 'ward', w: 900, z: [Z('draw', 500, 2), Z('hang', 0), Z('shelf', 320, 0)], l: 'درجين وتعليق' }, { t: 'ward', w: 900, z: [Z('shoe', 500, 2), Z('hang', 0), Z('shelf', 320, 0)], l: 'تعليق وجزم' }, { t: 'ward', w: 900, z: [Z('draw', 400, 2), Z('trs', 700), Z('hang', 0)], l: 'بناطيل وقمصان' }]],
  ['keep', 'رفوف وأدراج', [
    { t: 'ward', w: 600, z: [Z('shelf', 0, 6)], l: 'رفوف' }, { t: 'ward', w: 800, z: [Z('draw', 880, 4), Z('shelf', 0, 3)], l: '4 أدراج ورفوف' }, { t: 'ward', w: 600, z: [Z('draw', 1050, 6), Z('shelf', 0, 2)], l: '6 أدراج ورفوف' }, { t: 'ward', w: 600, z: [Z('shoe', 1350, 6), Z('shelf', 0, 2)], l: 'جزامة' }, { t: 'ward', w: 800, z: [Object.assign(Z('shoe', 1500, 1), { acc: '81196' }), Z('shelf', 0, 1)], l: 'جزامة دوّارة' }, { t: 'flip', w: 800, h: 1180, dp: 220, n: 3, l: 'جزامة قلابة' }, { t: 'flip', w: 800, h: 780, dp: 220, n: 2, fly: 250, l: 'جزامة متعلقة' }, { t: 'ward', w: 900, z: [Z('shelf', 0, 4)], l: 'شنط' }]],
  ['more', 'جرّار وتسريحة', [
    { t: 'slide', w: 1800, lv: 2, cols: [[Z('hang', 1700), Z('shelf', 0, 0)], [Z('draw', 660, 3), Z('shelf', 0, 3)]], l: 'جرّار ضلفتين' }, { t: 'slide', w: 2400, lv: 3, cols: [[Z('hang', 1700), Z('shelf', 0, 0)], [Z('draw', 660, 3), Z('shelf', 0, 3)], [Z('hang', 1000), Z('hang', 1000), Z('shelf', 0, 0)]], l: 'جرّار 3 ضلف' }, { t: 'ward', w: 900, z: [Z('knee', 610), Z('draw', 150, 1), Z('mir', 0)], fr: 'open', l: 'تسريحة' }, { t: 'ward', w: 500, z: [Z('shelf', 0, 5)], fr: 'mir', l: 'ضلفة مراية' }, { t: 'wfill', w: 50, l: 'تكملة' }]]
];
const SWAP = {
  low: ['draw', 'door2', 'door1', 'cargo', 'sink', 'hob', 'dw', 'open'],
  tall: ['fridge', 'ffree', 'oven', 'pantry'],
  up: ['u2', 'u1', 'lift', 'glass', 'rack', 'uopen', 'hood', 'gap'],
  corner: ['corner'], ucorner: ['ucorner']
};
const DROP = { lcb: 60,  fill: 0, cargo: 1, door1: 2, open: 2, draw: 3, door2: 3, pantry: 4, oven: 5, dw: 6 };
const NAMES = { A: 'الحيطة الأساسية', B: 'الحيطة الشمال', C: 'الحيطة اليمين', D: 'الحيطة المقابلة', S: 'الجزيرة' };

let seq = 0, CAT = { items: {}, dec: [], floors: [] };
const uid = () => 'u' + (Date.now() % 1e7).toString(36) + (seq++).toString(36);
const mk = (t, w, o) => Object.assign({ id: uid(), t, w: w || (TY[t].fix ? TY[t].fix[0] : TY[t].min) }, o || {});
const clone = o => JSON.parse(JSON.stringify(o));
const sum = a => a.reduce((s, u) => s + u.w, 0);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const isTall = u => TY[u.t].row === 'tall';
const isGap = u => u.t === 'gap' || u.t === 'sp';
const isCorner = u => u.t === 'corner' || u.t === 'ucorner' || u.t === 'wcorner';
const dress = d => d.kind === 'dress';
const item = id => CAT.items[id];

function lim(u, free) {
  const y = TY[u.t]; let a = y.fix ? y.fix[0] : y.min, b = y.fix ? y.fix[y.fix.length - 1] : y.max; const sl = u.acc && item(u.acc); if (sl && sl.slim) a = Math.min(a, sl.w[0]);
  const c = !free && u.acc && item(u.acc); if (c && c.w && (slotOf(u) || []).includes(c.s)) { a = c.slim ? c.w[0] : Math.max(a, c.w[0]); b = Math.min(b, Math.max(c.w[0], c.w[1])); }
  if (isLc(u)) a = b = LCW; if (u.t === 'sink' && u.need) a = Math.max(a, u.need); if (cust(u)) a = Math.min(b, Math.max(a, needN(u.g, 'v') + 2 * T));
  return [a, Math.max(a, b)];
}
const stiff = u => !!(TY[u.t].fix || TY[u.t].fixed || u.lock || u.blk || (u.acc && item(u.acc) && item(u.acc).w && item(u.acc).w[0] === item(u.acc).w[1]));

/* ---------- a room drawn by hand ----------
   d.fp = { t, W: walls, O: doors and windows, K: columns, i: island, use }. A wall is its inner face a -> b, left to right as you stand in the room and look at it,
   so the room is on the side n = (-ez, ex) and the thickness is behind it. An opening sits at x (its middle) along its wall. */
const WL = 'ABCDEFGHJKLMNPQRTUVWXYZ', TRIM = 50;
const fpw = (d, r) => d.fp.W.find(w => w.id === r);
const wl = w => Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
const we = w => { const l = wl(w) || 1; return [(w.b[0] - w.a[0]) / l, (w.b[1] - w.a[1]) / l]; };
const wth = (d, w) => w.t || d.fp.t || 120;
/* groups that stand free in a drawn room. S is the island the tool makes; S2, S3 … are what the designer put down away from the walls: d.fp.g[r] = { x, z, r, ov }.
   The back line starts at x, z and runs along the angle r; the fronts look to its left hand side, as on a wall. ov = how far the top hangs out behind */
const isS = r => r[0] === 'S', isF = r => isS(r) && r !== 'S', islOf = (d, r) => !d.fp ? null : r === 'S' ? d.fp.i : (d.fp.g || {})[r], ovOf = (d, r) => r === 'S' ? 300 : (islOf(d, r) || {}).ov || 0;
const nm = (d, r) => r === 'S' ? NAMES.S : isS(r) ? (((d.runs[r] || {}).low || []).length > 1 ? 'مجموعة حرة ' : 'وحدة حرة ') + (Object.keys(d.runs).filter(isF).indexOf(r) + 1) : d.fp ? 'الحيطة ' + r : NAMES[r];
const at2 = (p, q) => Math.abs(p[0] - q[0]) < 3 && Math.abs(p[1] - q[1]) < 3;
function frameF(d, r) {
  const w = isS(r) ? null : fpw(d, r), I = islOf(d, r) || { x: 0, z: 0, r: 0 }, x = w ? w.a[0] : I.x, z = w ? w.a[1] : I.z, e = (w ? we(w) : [Math.cos(I.r), Math.sin(I.r)]).map(v => Math.abs(v) < 1e-9 ? 0 : v), n = [-e[1], e[0]];
  return { ox: x, oz: z, rot: Math.atan2(-e[1], e[0]), e, n, map: (u, q) => [x + e[0] * u + n[0] * q, z + e[1] * u + n[1] * q], inv: p => [(p[0] - x) * e[0] + (p[1] - z) * e[1], (p[0] - x) * n[0] + (p[1] - z) * n[1]] };
}
function joint(d, r, s) {               // the wall that meets this end, and the angle inside the room
  const w = fpw(d, r); if (!w) return null; const p = s === 'l' ? w.a : w.b, q = d.fp.W.find(o => o !== w && at2(s === 'l' ? o.b : o.a, p)); if (!q) return null;
  const e = we(s === 'l' ? q : w), f = we(s === 'l' ? w : q); return { r: q.id, s: s === 'l' ? 'r' : 'l', a: 180 - Math.atan2(e[0] * f[1] - e[1] * f[0], e[0] * f[0] + e[1] * f[1]) * 180 / Math.PI };
}
const square = j => !!j && Math.abs(j.a - 90) < 3;
const wallPoly = (d, w) => { const e = we(w), t = wth(d, w), n = [e[1] * t, -e[0] * t]; return [w.a, w.b, [w.b[0] + n[0], w.b[1] + n[1]], [w.a[0] + n[0], w.a[1] + n[1]]]; };
function mitre(d, r) {                  // where the outer face starts and ends, along the wall
  const w = fpw(d, r), t = wth(d, w), F = frameF(d, r), L = wl(w); return ['l', 'r'].map(s => { const j = joint(d, r, s), x0 = s === 'l' ? 0 : L; if (!j) return x0; const P = wallPoly(d, fpw(d, j.r)), A = F.inv(P[3]), B = F.inv(P[2]), dz = B[1] - A[1]; if (Math.abs(dz) < 1) return x0; const u = A[0] + (B[0] - A[0]) * (-t - A[1]) / dz; return Math.abs(u - x0) > 4 * t ? x0 : u; });
}
const colPoly = c => [[c.x - c.w / 2, c.z - c.d / 2], [c.x + c.w / 2, c.z - c.d / 2], [c.x + c.w / 2, c.z + c.d / 2], [c.x - c.w / 2, c.z + c.d / 2]];
const half = (P, f) => { const o = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = f(p), b = f(q); if (a >= 0) o.push(p); if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return o; };
function shadow(P, L, z0, z1) {         // the part of a wall's strip that a shape on the plan stands in
  const Q = half(half(P, p => p[1] - z0 - 2), p => z1 - 2 - p[1]); if (Q.length < 3) return null; const x = Q.map(p => p[0]), a = Math.max(0, Math.floor(Math.min(...x) + .01)), b = Math.min(L, Math.ceil(Math.max(...x) - .01)); return b - a > 2 ? [a, b, Math.min(...Q.map(p => p[1]))] : null;
}
function meet(P, Q, tol) {              // do two convex shapes overlap by more than tol
  for (const [A, B] of [[P, Q], [Q, P]]) for (let i = 0; i < A.length; i++) { const p = A[i], q = A[(i + 1) % A.length], nx = q[1] - p[1], nz = p[0] - q[0], l = Math.hypot(nx, nz); if (l < 1) continue; const f = R => R.map(v => (v[0] * nx + v[1] * nz) / l), a = f(A), b = f(B); if (Math.max(...a) <= Math.min(...b) + tol || Math.max(...b) <= Math.min(...a) + tol) return false; } return true;
}
const foot = (d, r, p, D, z0) => { const F = frame(d, r); return [[p.x, z0 || 0], [p.x + p.w, z0 || 0], [p.x + p.w, D], [p.x, D]].map(q => F.map(q[0], q[1])); };
const wins = (d, r) => d.fp ? d.fp.O.filter(o => o.w === r && o.k === 'win').map(o => ({ id: o.id, x: o.x, w: o.ww, h: o.h, sill: o.sill, wall: r })) : setWin(d) && d.win.wall === r ? [d.win] : [];
const doors = (d, r) => d.fp ? d.fp.O.filter(o => o.w === r && o.k !== 'win') : [];
/* what a wall cannot carry: doors, columns, other walls, and the units standing in its corners */
function blocks(d, r, row) {
  if (isF(r) || !d.fp) return []; const R = d.runs[r], L = R.len, up = row === 'up', D = up ? DW : DT, F = frameF(d, r), B = [], ty = topY(d), add = (a, b, k, id) => { a = Math.max(0, Math.floor(a)); b = Math.min(L, Math.ceil(b)); if (b - a > 2) B.push({ a, b, k, id }); };
  if (r !== 'S') d.fp.O.forEach(o => { if (o.w !== r) return; const m = o.k === 'win' ? up ? 40 : 0 : o.k === 'door' ? TRIM : 0; if (up ? o.sill + o.h > UB + 10 && o.sill < ty - 10 : o.sill < 300 || dress(d)) add(o.x - o.ww / 2 - m, o.x + o.ww / 2 + m, o.k, o.id); });
  const hit = (P, k, id) => { const s = shadow(P.map(F.inv), L, 0, D); if (s) add(s[0], s[1], k, id); };
  const frees = q => { place(d, q, 'low').forEach(p => { if (!isGap(p.u) && (!up || isTall(p.u))) hit(foot(d, q, p, frontOf(d, p.u), -bkOf(d, q)), 'free', p.u.id); }); }; if (r === 'S') { freeRuns(d).forEach(frees); return B; }
  d.fp.W.forEach(q => { if (q.id !== r) hit(wallPoly(d, q), 'wall', q.id); }); d.fp.K.forEach(c => hit(colPoly(c), 'col', c.id));
  const mine = place(d, r, row).filter(p => isCorner(p.u)).map(p => foot(d, r, p, D));
  Object.keys(d.runs).forEach(q => { if (q === r) return; if (isS(q)) { frees(q); return; } const see = (p, D2) => { if (isGap(p.u)) return; const P = foot(d, q, p, D2); if (mine.some(m => meet(m, P, 5))) return; hit(isCorner(p.u) ? foot(d, q, p, D2 + CO - DT) : P, isCorner(p.u) ? 'corner' : 'unit', p.u.id); }; place(d, q, 'low').forEach(p => { if (!up || isTall(p.u)) see(p, DT); }); if (up) place(d, q, 'up').forEach(p => see(p, DW)); });
  return B;
}
const cutOut = (S, a, b) => S.flatMap(([p, q]) => b <= p + .5 || a >= q - .5 ? [[p, q]] : [[p, a], [b, q]].filter(s => s[1] - s[0] > 5));
function segF(d, r, row) { let S = [[0, d.runs[r].len]]; blocks(d, r, row).forEach(b => { S = cutOut(S, b.a, b.b); }); if (row === 'up') place(d, r, 'low').forEach(p => { if (isTall(p.u)) S = cutOut(S, p.x - padT(p.u, 'l'), p.x + p.w + padT(p.u, 'r')); }); return S; }
const holes = (d, r, row) => { let S = segsOf(d, r, row || 'low'); pos(d, r, row || 'low').forEach(p => { S = cutOut(S, p.x, p.x + p.w); }); return S; };
/* the run stops at a corner that another wall's unit fills: where it starts, and whether that is a corner unit */
function tuck(d, r, s, row) {
  const R = d.runs[r]; if (isS(r)) return null; if (!d.fp) return r === (s === 'l' ? 'C' : 'B') && has(d, 'A') ? { x: s === 'l' ? (row === 'up' ? CU : CO) : R.len - (row === 'up' ? CU : CO), corner: d.runs.A.low.some(isCorner), r: 'A' } : null;
  const j = joint(d, r, s); if (!square(j)) return null; const b = blocks(d, r, row || 'low').find(q => (q.k === 'corner' || q.k === 'unit') && (s === 'l' ? q.a < 3 : q.b > R.len - 3)); return b ? { x: s === 'l' ? b.b : b.a, corner: b.k === 'corner', r: j.r } : null;
}
const tidy = d => { normFree(d); if (d.fp) for (const row of ['low', 'up']) for (const r of Object.keys(d.runs)) if (row === 'low' || !isS(r)) { const I = pos(d, r, row), S = row === 'up' && I.length ? segF(d, r, 'up') : null; if (S && I.some(p => !S.some(q => p.x > q[0] - 4 && p.x + p.w < q[1] + 4))) seat(d, r, 'up', I, 1); else setPos(d, r, row, I); } return d; };   // a tall unit or a door that came later moves the uppers
const rk = p => isCorner(p.u) && p.u.cs ? p.u.cs === 'l' ? -1 : 1 : 0;
function seat(d, r, row, I, drop) {     // stand these units on the wall, each as near as it can to where it was; returns what found no room (null if that is not allowed)
  const S = segsOf(d, r, row), G = S.map(() => []), lost = [], len = J => J.reduce((s, p) => s + p.w, 0); I = I.slice().sort((p, q) => p.x - q.x); if (!S.length && I.length && !drop) return null; for (const p of I.filter(p => isCorner(p.u) && p.u.cs)) { const L = d.runs[r].len; if (S.some(q => p.u.cs === 'l' ? q[0] <= 33 && q[1] - q[0] >= p.w : q[1] >= L - 33 && q[1] - q[0] >= p.w)) continue; if (!drop) return null; lost.push(p.u); I.splice(I.indexOf(p), 1); }
  if (S.length) I.forEach(p => { const c = p.u.cs === 'r' && isCorner(p.u) ? d.runs[r].len : p.u.cs === 'l' && isCorner(p.u) ? 0 : p.x + p.w / 2; let m = [1e9, 0]; S.forEach((q, i) => { const e = c < q[0] ? q[0] - c : c > q[1] ? c - q[1] : 0; if (e < m[0]) m = [e, i]; }); G[m[1]].push(p); }); else lost.push(...I.map(p => p.u));
  const room = k => S[k][1] - S[k][0] - len(G[k]);
  for (let k = 0; k < S.length; k++) { let n = 900; while (room(k) < -.5 && n--) { const J = G[k], over = -room(k), c = J.filter(p => !stiff(p.u) && p.w > lim(p.u)[0] + .5).sort((p, q) => q.w - p.w)[0]; if (c) { c.w -= Math.min(10, over, c.w - lim(c.u)[0]); c.ch = 1; continue; }
    let b = 99, i = -1; J.forEach((p, t) => { const v = isCorner(p.u) ? 50 : p.u.t === 'hood' ? 20 : DROP[p.u.t] == null ? 8 : DROP[p.u.t]; if (v < b) { b = v; i = t; } }); const p = J.splice(i, 1)[0], o = S.map((_, z) => z).filter(z => z !== k && room(z) >= p.w).sort((x, y) => Math.abs(S[x][0] - p.x) - Math.abs(S[y][0] - p.x))[0]; if (o != null && !isCorner(p.u)) { p.x = S[o][0] > p.x ? S[o][0] : S[o][1] - p.w; G[o].push(p); G[o].sort((x, y) => x.x - y.x); } else { if (!drop) return null; lost.push(p.u); } } }
  G.forEach((J, k) => { J.sort((p, q) => rk(p) - rk(q) || p.x - q.x); settle(J, S[k][0], S[k][1]); }); setPos(d, r, row, G.flat()); G.flat().forEach(p => { if (p.ch) reacc(d, p.u, r); }); return lost;
}
/* a change to the drawing: the units keep their places in the room and move only when they must */
function reroom(d, fn) {
  const W0 = clone(d.fp.W), P = {}; Object.keys(d.runs).forEach(r => { P[r] = { low: pos(d, r, 'low'), up: isS(r) ? [] : pos(d, r, 'up'), a: d.runs[r].upAuto, len: d.runs[r].len }; }); fn(d.fp, d); const F = d.fp, lost = [];
  F.W = F.W.filter(w => wl(w) >= 100); const X = F.W.flatMap(w => [w.a, w.b]).concat(F.K.flatMap(colPoly)), mv = X.length ? [-Math.min(...X.map(p => p[0])), -Math.min(...X.map(p => p[1]))].map(Math.round) : [0, 0]; if (mv[0] || mv[1]) { F.W.forEach(w => { w.a = [w.a[0] + mv[0], w.a[1] + mv[1]]; w.b = [w.b[0] + mv[0], w.b[1] + mv[1]]; }); F.K.forEach(c => { c.x += mv[0]; c.z += mv[1]; }); if (F.i) { F.i.x += mv[0]; F.i.z += mv[1]; } Object.values(F.g || {}).forEach(q => { q.x += mv[0]; q.z += mv[1]; }); }
  if (X.length) { d.room.w = Math.max(600, Math.round(Math.max(...X.map(p => p[0])) + mv[0])); d.room.d = Math.max(600, Math.round(Math.max(...X.map(p => p[1])) + mv[1])); }
  const DX = {}; F.W.forEach(w => { const o = W0.find(q => q.id === w.id); if (!o) return; if (w.nw) { delete w.nw; DX[w.id] = 0; return; } const a = [o.a[0] + mv[0], o.a[1] + mv[1]], b = [o.b[0] + mv[0], o.b[1] + mv[1]], e = we(w); DX[w.id] = at2(a, w.a) ? 0 : at2(b, w.b) ? wl(w) - wl(o) : (a[0] - w.a[0]) * e[0] + (a[1] - w.a[1]) * e[1]; });
  F.O = F.O.filter(o => { const w = fpw(d, o.w), L = w ? wl(w) : 0; if (!w || L < 420) return false; const q = W0.find(z => z.id === o.w); if (q && !o.nw) o.x += DX[o.w] || 0; delete o.nw; o.ww = Math.min(o.ww, Math.round(L - 20)); o.x = Math.round(clamp(o.x, o.ww / 2, L - o.ww / 2)); return true; });
  const S = d.runs.S, N = {}; F.W.forEach(w => { N[w.id] = { len: Math.round(wl(w)), low: [], up: [], upAuto: P[w.id] ? P[w.id].a : 0 }; }); if (S) N.S = S; Object.keys(d.runs).filter(isF).forEach(r => { N[r] = d.runs[r]; }); Object.keys(P).forEach(r => { if (!N[r]) P[r].low.concat(P[r].up).forEach(p => lost.push(p.u)); }); d.runs = N; tidy(d);
  const ord = Object.keys(N).filter(r => P[r] && !isS(r)).sort((a, b) => P[b].low.some(p => isCorner(p.u)) - P[a].low.some(p => isCorner(p.u)) || sum(P[b].low.map(p => p.u)) - sum(P[a].low.map(p => p.u)));
  for (const row of ['low', 'up']) for (const r of ord) { if (row === 'up' && dress(d)) continue; let I = P[r][row].map(p => ({ u: p.u, w: p.w, x: p.x + (DX[r] || 0) })); I = I.filter(p => { if (!isCorner(p.u)) return true; const s = p.u.cs || (p.x < N[r].len / 2 ? 'l' : 'r'); p.u.cs = s; p.x = s === 'l' ? 0 : N[r].len - p.w; if (square(joint(d, r, s))) return true; if (row === 'low') lost.push(p.u); return false; }); if (row === 'up' && P[r].a !== 0) { genUp(d, r); continue; } lost.push(...(seat(d, r, row, I, 1) || [])); }
  tidy(d); hinges(d); return { lost: lost.filter(u => !['gap', 'sp', 'fill', 'wfill', 'ufill'].includes(u.t)), mv };
}
/* the ready-made room as walls that can be edited */
function toRoom(d) {
  if (d.fp) return d; const { w: W, d: D } = d.room, P = {}, run = Object.keys(d.runs); each(d, (u, r) => { if (isCorner(u)) u.cs = hideSide(d, r, u); }); run.forEach(r => { P[r] = [pos(d, r, 'low'), r === 'S' ? [] : pos(d, r, 'up'), r === 'B' ? D - d.runs.B.len : 0]; });
  const S = has(d, 'S') && frame(d, 'S'), w = setWin(d); d.fp = { t: 120, W: [{ id: 'B', a: [0, D], b: [0, 0] }, { id: 'A', a: [0, 0], b: [W, 0] }, { id: 'C', a: [W, 0], b: [W, D] }, { id: 'D', a: [W, D], b: [0, D] }], O: [], K: [] }; if (S) d.fp.i = { x: S.ox, z: S.oz, r: Math.PI };
  if (w) d.fp.O.push({ id: uid(), k: 'win', w: w.wall, x: w.x + (w.wall === 'B' ? P.B[2] : 0), ww: w.w, h: w.h, sill: w.sill, st: 2 }); d.win = Object.assign({}, d.win, { on: 0 }); d.shape = 'F'; d.auto = 0; const old = d.runs; d.runs = {}; d.fp.W.forEach(q => { d.runs[q.id] = { len: Math.round(wl(q)), low: [], up: [], upAuto: old[q.id] ? old[q.id].upAuto : 0 }; }); if (old.S) d.runs.S = old.S; tidy(d);
  for (const k of [0, 1]) for (const r of ['A', 'B', 'C', 'D']) if (P[r] && !(k && dress(d))) seat(d, r, k ? 'up' : 'low', P[r][k].map(p => ({ u: p.u, w: p.w, x: p.x + P[r][2] })), 1); return tidy(d);
}
function newRoom(d, L) {                // corners, clockwise on the screen, as [x, z] in mm
  const S = d.runs.S; d.fp = { t: (d.fp && d.fp.t) || 120, W: [], O: [], K: [] }; d.isl = 0; d.shape = 'F'; d.win = Object.assign({}, d.win, { on: 0 }); d.auto = 0; d.runs = {}; if (L && L.length) reroom(d, F => { L.forEach((p, i) => { F.W.push({ id: WL[i], a: p.slice(), b: L[(i + 1) % L.length].slice() }); }); }); return d;
}
const freeId = d => [...WL].find(c => !d.fp.W.some(w => w.id === c)) || '';
function loop(d) {                      // the largest closed outline, as wall ids in order
  let best = null, A = 0; const seen = {}; d.fp.W.forEach(w => { if (seen[w.id]) return; const L = [w.id]; let j = joint(d, w.id, 'r'), n = 30; while (j && j.r !== w.id && n-- && !L.includes(j.r)) { L.push(j.r); j = joint(d, j.r, 'r'); } if (!j || j.r !== w.id) return; L.forEach(i => { seen[i] = 1; }); const a = Math.abs(area2(L.map(i => fpw(d, i).a))); if (a > A) { A = a; best = L; } }); return best;
}
const area2 = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;   // + = clockwise on the screen
const floorOf = d => { const L = loop(d); if (L) return L.map(i => fpw(d, i).a); const P = d.fp.W.flatMap(w => { const F = frameF(d, w.id), l = wl(w); return [w.a, w.b, F.map(l, 2600), F.map(0, 2600)]; }); if (!P.length) return [[0, 0], [3000, 0], [3000, 3000], [0, 3000]]; const x = P.map(p => p[0]), z = P.map(p => p[1]), a = [Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z)]; return [[a[0], a[1]], [a[2], a[1]], [a[2], a[3]], [a[0], a[3]]]; };
/* a chain just drawn: turn it so the room is on its inner side */
function lay(d, pts, closed) {
  const P = pts.map(p => p.slice()), ex = d.fp.W, a0 = P[0], b0 = P[P.length - 1]; let back = false; if (closed) back = area2(P) < 0; else if (ex.some(w => at2(w.b, a0) || at2(w.a, b0))) back = false; else if (ex.some(w => at2(w.a, a0) || at2(w.b, b0))) back = true; else { let t = 0; for (let i = 1; i < P.length - 1; i++) { const e = [P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]], f = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]]; t += Math.sign(e[0] * f[1] - e[1] * f[0]); } if (t) back = t < 0; else { const c = ex.length ? floorOf(d).reduce((s, p, _, A) => [s[0] + p[0] / A.length, s[1] + p[1] / A.length], [0, 0]) : [(a0[0] + b0[0]) / 2, 1e6], e = [b0[0] - a0[0], b0[1] - a0[1]]; back = -e[1] * (c[0] - a0[0]) + e[0] * (c[1] - a0[1]) < 0; } }
  if (back) P.reverse(); const n = closed ? P.length : P.length - 1, ids = []; const q = reroom(d, F => { for (let i = 0; i < n; i++) { const id = freeId(d); if (!id) break; F.W.push({ id, a: P[i].slice(), b: P[(i + 1) % P.length].slice() }); ids.push(id); } const o = F.W.slice(); F.W = []; while (o.length) { let w = o.find(z => !o.some(y => y !== z && at2(y.b, z.a))) || o[0]; while (w) { F.W.push(w); o.splice(o.indexOf(w), 1); const e = w; w = o.find(z => at2(z.a, e.b)); } } }); return Object.assign(q, { ids });
}
function flip(d, r) { const w = fpw(d, r), L = d.runs[r].len; ['low', 'up'].forEach(k => { const I = pos(d, r, k); I.forEach(p => { p.x = L - p.x - p.w; if (p.u.cs) p.u.cs = p.u.cs === 'l' ? 'r' : 'l'; if (p.u.hg) p.u.hg = p.u.hg === 'l' ? 'r' : 'l'; }); d.runs[r][k] = []; let x = 0; I.sort((p, q) => p.x - q.x).forEach(p => { if (p.x - x > .5) d.runs[r][k].push(mk(k === 'up' ? 'gap' : 'sp', p.x - x)); d.runs[r][k].push(p.u); x = p.x + p.w; }); if (L - x > .5) d.runs[r][k].push(mk(k === 'up' ? 'gap' : 'sp', L - x)); }); return reroom(d, F => { const P = wallPoly(d, w); w.a = P[2].map(Math.round); w.b = P[3].map(Math.round); w.nw = 1; F.O.forEach(o => { if (o.w === r) { o.x = L - o.x; o.nw = 1; o.hg = o.hg === 'l' ? 'r' : 'l'; } }); }); }
/* one length typed in: the far end moves, and the walls after it follow until one parallel to this wall takes the difference */
function setLen(d, r, L) {
  const w = fpw(d, r), e = we(w), k = L - wl(w), dx = [e[0] * k, e[1] * k]; return reroom(d, () => { const M = []; let j = joint(d, r, 'r'), n = 30; const mv = [[w, 'b']]; while (j && j.r !== r && n--) { const q = fpw(d, j.r), f = we(q); mv.push([q, 'a']); if (Math.abs(e[0] * f[0] + e[1] * f[1]) > .985) break; mv.push([q, 'b']); M.push(q); j = joint(d, j.r, 'r'); } const all = j && j.r === r ? mv.slice(0, 2) : mv; all.forEach(([q, s]) => { q[s] = [q[s][0] + dx[0], q[s][1] + dx[1]].map(v => Math.round(v * 10) / 10); }); });
}
/* ---------- a corner unit where two walls meet square ---------- */
const clear = d => Object.keys(d.runs).every(r => { const S = segF(d, r, 'low'); return isS(r) || pos(d, r, 'low').every(p => S.some(q => p.x > q[0] - 5 && p.x + p.w < q[1] + 5)); });
function pin(d, r, s, w) {
  const j = joint(d, r, s), t = dress(d) ? 'wcorner' : 'corner', L = d.runs[r].len, I = pos(d, r, 'low'), O = pos(d, j.r, 'low'), had = I.find(p => isCorner(p.u) && (p.u.cs || 'l') === s); if (had) return had.u.id; if (O.some(p => isCorner(p.u) && p.u.cs === j.s)) return ''; setPos(d, j.r, 'low', []); const z = s === 'l' ? [0, w] : [L - w, L], S = segF(d, r, 'low').find(q => q[0] <= z[0] + 1 && q[1] >= z[1] - 1); if (!S) return '';
  const u = mk(t, w, dress(d) ? { z: [Z('hang', 1000), Z('hang', 1000), Z('shelf', 0, 0)] } : {}); u.cs = s; if (seat(d, r, 'low', I.concat([{ u, w, x: z[0] }]), 0) === null) return ''; if (seat(d, j.r, 'low', O, 0) === null || !clear(d)) return ''; tidy(d); return u.id;
}
function cornerIn(d, r, s) {
  const j = joint(d, r, s); if (!square(j)) return { err: 'angle' }; const b4 = JSON.stringify(d.runs), A = [[r, s], [j.r, j.s]].sort((p, q) => d.runs[q[0]].len - d.runs[p[0]].len); for (const w of dress(d) ? [1140, 1000, 940] : [1100, 1100, 1000]) for (const [q, e] of A) { d.runs = JSON.parse(b4); const id = pin(d, q, e, w); if (id) { suggest(d); for (const z of [q, q === r ? j.r : r]) followUp(d, z); tidy(d); return { id, r: q }; } } d.runs = JSON.parse(b4); return { err: 'full' };
}
/* ---------- uppers for a drawn wall ---------- */
function genUpF(d, r) {
  const R = d.runs[r]; if (isS(r)) { R.up = []; return; } setPos(d, r, 'up', []); R.upAuto = 1; if (dress(d)) return; const S = upSegs(d, r), L = R.len, low = place(d, r, 'low'), P = [], none = d.ups === 'none', hob = low.find(p => p.u.t === 'hob'), inn = (x, w) => S.some(s => x >= s[0] - 1 && x + w <= s[1] + 1), sink = low.find(p => p.u.t === 'sink');
  if (hob && inn(hob.x, hob.w)) P.push({ u: mk('hood', hob.w), x: hob.x, w: hob.w });
  if (!none) low.forEach(p => { if (p.u.t !== 'corner') return; const w = CU + 410, x = p.u.cs === 'r' ? L - w : 0; if (inn(x, w) && !P.some(q => q.x < x + w && q.x + q.w > x)) { const u = mk('ucorner', w); u.cs = p.u.cs; P.push({ u, x, w }); } });
  let k = 0; const O = P.slice(); if (!none) S.forEach(([a, b]) => { const I = P.filter(p => p.x >= a - 1 && p.x + p.w <= b + 1).sort((p, q) => p.x - q.x); let x = a; const fill = to => { const len = to - x; if (len < 250) { x = to; return; } const n = d.ups === 'open' ? Math.ceil(len / 1000) : Math.max(1, Math.round(len / 800), Math.ceil(len / 1000)); for (let i = 0; i < n; i++) { const w = i === n - 1 ? to - x : Math.floor(len / n), c = x + w / 2, on = sink && c > sink.x - 60 && c < sink.x + sink.w + 60; let t = d.ups === 'open' ? 'uopen' : w >= 600 ? 'u2' : 'u1'; if (d.ups !== 'open' && on && w >= 600 && w <= 900) t = 'rack'; else if (d.ups === 'mix' && w >= 300 && w <= 1100 && k % 2) t = 'glass'; O.push({ u: mk(t, w, t === 'u1' ? { hg: 'l' } : {}), x, w }); x += w; k++; } }; I.forEach(p => { fill(p.x); x = p.x + p.w; }); fill(b); });
  setPos(d, r, 'up', O); R.upAuto = 1;
}
/* ---------- filling and arranging ---------- */
const dodge = (d, r, a, b, w) => { const N = wins(d, r).filter(q => q.sill + q.h > PL + CH).map(q => [q.x - q.w / 2, q.x + q.w / 2]); return [b - w, a, ...N.flatMap(q => [q[1], q[0] - w])].find(x => x >= a - .5 && x + w <= b + .5 && !N.some(q => x < q[1] - 5 && x + w > q[0] + 5)); };   // a tall unit keeps off a window
function fillLow(d, r, v) {             // what is still open on this wall, in ordinary units
  v = v || 0; const isl = isS(r); let n0 = 0; for (const [a, b] of holes(d, r)) {
    const I = pos(d, r, 'low'), lf = I.find(p => Math.abs(p.x + p.w - a) < 3), rt = I.find(p => Math.abs(p.x - b) < 3), B = blocks(d, r, 'low'), cl = lf ? isCorner(lf.u) : B.some(q => q.k === 'corner' && Math.abs(q.b - a) < 3), cr = rt ? isCorner(rt.u) : B.some(q => q.k === 'corner' && Math.abs(q.a - b) < 3), N = []; let x = a, y = b; if (!lf && !rt && !cl && !cr && b - a < 450 && !isl) continue;
    if (dress(d)) { const M = [['تعليق دورين', '4 أدراج ورفوف', 'تعليق طويل', 'رفوف', 'درجين وتعليق', 'جزامة'], ['تعليق طويل', 'تعليق دورين', 'درجين وتعليق', 'تعليق دورين', 'تعليق وجزم', 'رفوف'], ['4 أدراج ورفوف', 'رفوف', 'تعليق دورين', '6 أدراج ورفوف', 'جزامة', 'شنط']][v], L = b - a; if (L < 300) { if (L <= 200) N.push([mk('wfill', L), L]); } else { const n = Math.max(1, Math.ceil(L / 1000)), w = Math.floor(L / n); for (let i = 0; i < n; i++) { const l = M[(fillLow.k = (fillLow.k || 0) + 1) % M.length], q = clone(LIB.flatMap(z => z[2]).find(z => z.l === l)), wi = i === n - 1 ? L - w * (n - 1) : w; delete q.l; N.push([Object.assign(mk('ward', wi), q, { w: wi }), wi]); } } }
    else { if (y - x >= 850 && cl) { N.push([mk('cargo', 300), 300]); x += 300; } const E = []; if (y - x >= 850 && cr) { E.push([mk('cargo', 300), 300]); y -= 300; } let L = y - x; if (L >= 5 && L <= 200) N.push(L === 150 || L === 200 ? [mk('cargo', L), L] : [mk('fill', L), L]); else if (L > 200) { const hob = [lf, rt].some(p => p && p.u.t === 'hob'), n = Math.max(1, Math.ceil(L / (v === 1 ? 1000 : 900))), w = n > 1 ? Math.round(L / n / 50) * 50 : L; for (let i = 0; i < n; i++) { const wi = i === n - 1 ? L - w * (n - 1) : w, dr = hob || v === 1 || (n0 + i) % 2 === 0, far = v === 2 && i === n - 1 && !rt && !cr && wi <= 900 && !isl, t = wi < 250 ? 'open' : far ? 'open' : wi < 300 ? 'door1' : dr ? 'draw' : wi >= 600 ? 'door2' : 'door1'; N.push([mk(t, wi, t === 'draw' ? { n: v === 2 ? 2 : 3 } : {}), wi]); } n0 += n; } N.push(...E); }
    let p = a; const A = N.map(([u, w]) => { const q = { u, w, x: p }; u.w = w; p += w; return q; }); if (A.length && Math.abs(p - b) < 1.5) setPos(d, r, 'low', I.concat(A)); } hinges(d);
}
function pickWalls(d) { // the walls a kitchen would take by itself
  const E = clone(d); Object.keys(E.runs).forEach(r => { E.runs[r].low = []; E.runs[r].up = []; }); tidy(E); const len = r => segF(E, r, 'low').reduce((s, q) => s + (q[1] - q[0] >= 600 ? q[1] - q[0] : 0), 0), A = E.fp.W.map(w => [w.id, len(w.id)]).sort((p, q) => q[1] - p[1]); if (!A.length) return []; const m = (A.find(q => q[1] >= 2400 && wins(E, q[0]).length) || A[0])[0], nb = ['l', 'r'].map(s => joint(E, m, s)).filter(square).map(j => [j.r, len(j.r)]).filter(q => q[1] >= 1500).sort((p, q) => q[1] - p[1]), T = [m]; if (nb[0]) T.push(nb[0][0]); if (nb[1] && len(m) + nb[0][1] < 5200) T.push(nb[1][0]); return E.fp.W.map(w => w.id).filter(r => T.includes(r));
}
function arrange(d, v) {
  d.variant = v; d.auto = 0; const all = d.fp.W.map(w => w.id); let use = (d.fp.use || []).filter(r => all.includes(r)); if (!use.length) use = pickWalls(d); if (!use.length) return d; freeRuns(d).forEach(r => { d.runs[r].low = []; }); normFree(d); const S0 = d.runs.S, bare = () => { all.forEach(r => { d.runs[r].low = []; d.runs[r].up = []; d.runs[r].upAuto = 1; }); tidy(d); }; bare(); fillLow.k = 0;
  const free = r => segF(d, r, 'low').reduce((s, q) => s + q[1] - q[0], 0), len = {}; use.forEach(r => { len[r] = free(r); }); const pairs = use.flatMap(r => { const j = joint(d, r, 'r'); return square(j) && use.includes(j.r) && j.r !== r ? [[r, j.r]] : []; }), corners = M => pairs.forEach(([a, b]) => { const o = M === a ? 0 : M === b ? 1 : len[a] >= len[b] ? 0 : 1, w = dress(d) ? 1140 : 1100, b4 = JSON.stringify(d.runs); for (const k of [o, 1 - o]) { if (pin(d, k ? b : a, k ? 'l' : 'r', w)) return; d.runs = JSON.parse(b4); } });
  if (S0 && !S0.low.some(u => !isGap(u))) fillLow(d, 'S', v); if (dress(d)) { corners(''); use.forEach(r => fillLow(d, r, v)); hinges(d); all.forEach(r => { d.runs[r].upAuto = 0; }); return tidy(d); }
  const tot = use.reduce((s, r) => s + len[r], 0), tower = v !== 2 && tot >= 5000, pan = v === 0 && tot >= 6400, fw = d.fridge === 'ffree' ? 850 : 600, sk = item(d.sink), sw = sk ? Math.max(800, Math.ceil((sk.w + 90) / 50) * 50) : 800, over = (r, x, w, m) => wins(d, r).some(q => x < q.x + q.w / 2 - m && x + w > q.x - q.w / 2 + m), mains = use.filter(r => wins(d, r).length && len[r] >= 1400).sort((a, b) => len[b] - len[a]).concat(use.slice().sort((a, b) => len[b] - len[a])).filter((r, i, A) => A.indexOf(r) === i).slice(0, 2);
  let best = null; const add = (r, u, x) => { const w = u.w; setPos(d, r, 'low', pos(d, r, 'low').concat([{ u, w, x: Math.round(x) }])); };
  for (const M of mains) { bare(); corners(M); const start = JSON.stringify(d.runs), ends = use.flatMap(r => holes(d, r).filter(h => h[1] - h[0] >= fw).flatMap(h => [['l', h[0]], ['r', h[1]]].filter(([e, x]) => !pos(d, r, 'low').some(p => isCorner(p.u) && Math.abs((e === 'l' ? p.x + p.w : p.x) - x) < 3) && !blocks(d, r, 'low').some(q => q.k === 'corner' && Math.abs((e === 'l' ? q.b : q.a) - x) < 3)).map(([e, x]) => ({ r, e, x, h })))); if (!ends.length) ends.push(null);
    for (const f of ends) for (const H of use) { d.runs = JSON.parse(start); let bad = 0; if (f) { let x = f.x; [[d.fridge || 'fridge', fw], tower && ['oven', 600], pan && ['pantry', 450]].filter(Boolean).forEach(([t, w], i) => { const x0 = f.e === 'l' ? x : x - w, left = f.h[1] - f.h[0] - Math.abs(x - f.x) - w; if (over(f.r, x0, w, 5) || left < (i ? (f.r === M ? 1900 : 900) : 0) || x0 < f.h[0] - 1 || x0 + w > f.h[1] + 1) { if (!i) bad = 1; return; } add(f.r, mk(t, w), x0); x = f.e === 'l' ? x0 + w : x0; }); }
      const tw = !!firstOf(d, 'oven'), same = H === M, hs = holes(d, M).filter(h => h[1] - h[0] >= sw), W = wins(d, M).filter(q => q.sill >= WT - 60)[0]; let h = W && hs.find(q => W.x > q[0] && W.x < q[1]); if (!h) h = hs.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0]; if (!h) { bad += 3; } else { const L = h[1] - h[0], c = W && W.x > h[0] && W.x < h[1] ? W.x : same && L > 2400 ? (f && f.r === M && f.e === 'r' ? h[1] - L * .27 : h[0] + L * .27) : (h[0] + h[1]) / 2; let x = clamp(Math.round((c - sw / 2) / 10) * 10, h[0], h[1] - sw); const u = mk('sink', sw); if (sk) u.need = sk.w + 90; add(M, u, x); const a = x - h[0], b = h[1] - x - sw, dwL = [['l', a], ['r', b]].filter(q => q[1] >= 600 && (q[1] - 600 < 5 || q[1] - 600 >= 150 || 1)).sort((p, q) => (same ? p[1] - q[1] : q[1] - p[1]))[0]; if (dwL) add(M, mk('dw', 600), dwL[0] === 'l' ? x - 600 : x + sw); }
      const hh = holes(d, H).filter(q => q[1] - q[0] >= 900).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0])); let done = 0; for (const q of hh) { const P = pos(d, H, 'low'), wet = x => P.some(p => ['sink', 'dw'].includes(p.u.t) && (Math.abs(p.x + p.w - x) < 3 || Math.abs(p.x - x) < 3)), hw = v === 2 && q[1] - q[0] >= 1700 ? 900 : 600, lo = q[0] + (wet(q[0]) ? 450 : 300), hi = q[1] - (wet(q[1]) ? 450 : 300) - hw; if (hi < lo) continue; const c = [(lo + hi) / 2, lo, hi].map(x => Math.round(x / 10) * 10).map(x => clamp(x, lo, hi)).find(x => !over(H, x, hw, 60)); if (c == null) continue; add(H, mk('hob', hw, { under: tw ? 'draw' : 'oven' }), c); done = 1; break; } if (!done) bad += 2;
      use.forEach(r => fillLow(d, r, v)); use.forEach(r => genUpF(d, r)); tidy(d); const N = checks(d), sk1 = firstOf(d, 'sink'), light = use.some(r => wins(d, r).some(q => q.sill >= WT - 60)), sc = bad * 300 + (firstOf(d, 'dw') ? 0 : 25) + (light && !(sk1 && wins(d, sk1.r).some(q => Math.abs(q.x - sk1.x - sk1.u.w / 2) < q.w / 2)) ? 40 : 0) + (use.length > 1 && H === M ? 6 : 0) + N.reduce((s, n) => s + { bad: 100, warn: 14, tip: 2 }[n.lvl], 0) + (d.tri ? Math.max(0, d.tri[0] + d.tri[1] + d.tri[2] - 5500) / 400 : 8); if (!best || sc < best.sc) best = { sc, runs: JSON.stringify(d.runs) }; } }
  d.runs = JSON.parse(best.runs); hinges(d); suggest(d, v); all.forEach(r => { if (!d.runs[r].low.some(u => !isGap(u))) d.runs[r].upAuto = 0; }); return tidy(d);
}
const within = (p, P) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > p[1]) !== (P[j][1] > p[1]) && p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
function island(d, on) { // an island facing the wall that carries most
  if (!on) { d.isl = 0; delete d.runs.S; delete d.fp.i; return; } const W = d.fp.W.map(w => [w, sum(d.runs[w.id].low.filter(u => !isGap(u))) + wl(w) / 1e3]).sort((a, b) => b[1] - a[1])[0]; if (!W) return false; const w = W[0], F = frameF(d, w.id), L = wl(w), P = floorOf(d), dp = Math.max(...P.map(p => F.inv(p)[1])), n = clamp(Math.min(d.lenS || 1800, L - 1600), 900, 3600), OB = d.fp.W.map(q => wallPoly(d, q)).concat(d.fp.K.map(colPoly)), FT = d.fp.W.map(q => q.id).concat(Object.keys(d.runs).filter(isF)).flatMap(q => pos(d, q, 'low').map(p => foot(d, q, p, DT))); let at = null; for (const cl of [850, 700]) { for (let l = n; l >= 900 && !at; l -= 300) for (const k of [d.aisle || 1100, 1000, 900]) { for (const t of [.5, .4, .6, .3, .7, .2, .8]) { const u0 = L * t - l / 2, z1 = DT + k, z2 = z1 + DT + 300, R = [[u0 - cl, z1 - 40], [u0 + l + cl, z1 - 40], [u0 + l + cl, z2 + cl], [u0 - cl, z2 + cl]].map(q => F.map(q[0], q[1])), B = [[u0, z1], [u0 + l, z1], [u0 + l, z2], [u0, z2]].map(q => F.map(q[0], q[1])); if (B.every(q => within(q, P)) && !OB.some(q => meet(q, R, 5)) && !FT.some(q => meet(q, R, 60))) { at = { l, u: u0 + l, z: z1 + DT }; break; } } if (at) break; } if (at) break; } if (!at) return false; const o = F.map(at.u, at.z); d.isl = 1; d.fp.i = { x: Math.round(o[0]), z: Math.round(o[1]), r: Math.atan2(-F.e[1], -F.e[0]) }; d.runs.S = { len: Math.round(at.l), low: [], up: [], upAuto: 0 }; setPos(d, 'S', 'low', []); fillLow(d, 'S', 0); return true;
}
/* ---------- units standing free in the room: put down anywhere, moved, turned, and pulled to what is near ---------- */
let LOOSE = null; const SLACK = 4000, FB = 20, freeRuns = d => Object.keys(d.runs).filter(isF), nxS = d => { let n = 2; while (d.runs['S' + n]) n++; return 'S' + n; };
const bkOf = (d, r) => r === 'S' ? 300 : isF(r) ? FB : 0, frontOf = (d, u) => u.dp && !u.lc ? isTall(u) ? u.dp + 20 : Math.max(DT, u.dp + 20) : DT, frontR = (d, r) => Math.max(DT * .5, ...pos(d, r, 'low').map(p => frontOf(d, p.u))), wallOnly = u => TY[u.t].row === 'up' || !!(u.fly && canFly(u)), sameR = (a, b) => Math.abs(Math.sin((a - b) / 2)) < .0006;
const angOf = (d, r) => { const F = frame(d, r), o = F.map(0, 0), e = F.map(1, 0), z = v => Math.abs(v) < 1e-9 ? 0 : v; return Math.atan2(z(e[1] - o[1]), z(e[0] - o[0])); };
/* everything that stands on the floor: P what it takes, P0 without the board on its back */
function boxes(d, skip) {
  const O = []; d.fp.W.forEach(w => O.push({ k: 'wall', r: w.id, P: wallPoly(d, w), n: frameF(d, w.id).n })); d.fp.K.forEach(c => O.push({ k: 'col', id: c.id, P: colPoly(c) }));
  Object.keys(d.runs).forEach(r => { if (r === skip) return; const n = frameF(d, r).n; pos(d, r, 'low').forEach(p => { const D = isS(r) ? frontOf(d, p.u) : Math.max(isCorner(p.u) ? CO : DT, frontOf(d, p.u)), P0 = foot(d, r, p, D); O.push({ k: isS(r) ? 'free' : 'unit', r, id: p.u.id, P: isS(r) ? foot(d, r, p, D, -bkOf(d, r)) : P0, P0, n, tall: isTall(p.u) }); }); if (!isS(r)) pos(d, r, 'up').forEach(p => O.push({ k: 'up', r, id: p.u.id, P: foot(d, r, p, DW), n })); });
  return O;
}
const facing = (n, o) => o.k === 'free' && o.r !== 'S' && o.n[0] * n[0] + o.n[1] * n[1] < -.999;
/* a box held over the floor. B = { w, b behind its back line, f in front of it, tall }, c = its middle, from the back line to the front */
function lay4(B, c, rot) { const e = [Math.cos(rot), Math.sin(rot)], n = [-e[1], e[0]], at = (a, b) => [c[0] + e[0] * a + n[0] * b, c[1] + e[1] * a + n[1] * b], q = b => [at(-B.w / 2, -B.f / 2 - b), at(B.w / 2, -B.f / 2 - b), at(B.w / 2, B.f / 2), at(-B.w / 2, B.f / 2)]; return { P: q(B.b), P0: q(0), e, n, at }; }
const hitBox = (G, B, O, t) => O.find(o => (o.k !== 'up' || B.tall) && (facing(G.n, o) ? meet(G.P0, o.P0, t || 1.5) : meet(G.P, o.P, t || 1.5)));
function snapBox(d, B, c, rot, o) {
  const O = boxes(d, o.skip), clean = v => Math.abs(v) < 1e-9 ? 0 : v, e = [Math.cos(rot), Math.sin(rot)].map(clean), n = [-e[1], e[0]], dot = (p, q) => p[0] * q[0] + p[1] * q[1], span = (P, v) => { const t = P.map(p => dot(p, v)); return [Math.min(...t), Math.max(...t)]; }, fl = loop(d) ? floorOf(d) : null;
  const par = O.filter(q => (q.k !== 'up') && [0, 1].some(i => { const p = q.P[i], z = q.P[i + 1], l = Math.hypot(z[0] - p[0], z[1] - p[1]) || 1; return Math.abs(dot([(z[0] - p[0]) / l, (z[1] - p[1]) / l], n)) < .002; })).map(q => ({ q, a: span(q.P, e), b: span(q.P, n), b0: q.P0 && facing(n, q) ? span(q.P0, n) : null }));
  let A = dot(c, e), Z = dot(c, n); const h = B.w / 2, bk = () => Z - B.f / 2, over = (p, q) => Math.min(p[1], q[1]) - Math.max(p[0], q[0]), tol = o.tol || 70, gA = [], gB = [], back = p => [p[0] * e[0] + p[1] * n[0], p[0] * e[1] + p[1] * n[1]];
  const pick = L => L.map(q => Object.assign(q, { s: Math.abs(q.d) * q.w + (q.w <= 1 && Math.abs(q.d) <= tol ? 0 : 1e4) })).filter(q => Math.abs(q.d) <= tol * (q.w <= 1 ? 1.7 : 1)).sort((p, q) => p.s - q.s)[0];   // standing against something comes before lining up with something far
  const tryA = () => { const L = [], a0 = A - h, a1 = A + h, bb = [bk() - B.b, bk() + B.f]; par.forEach(({ q, a, b }) => { const v = over(bb, b), near = -v; const fe = q.n ? dot(q.n, e) : 0; if (v > 30) { if (fe > -.99) L.push({ d: a[0] - a1, w: 1, k: 'touch', at: a[0], b }); if (fe < .99) L.push({ d: a[1] - a0, w: 1, k: 'touch', at: a[1], b }); if (v > 100 && q.k !== 'wall') [1000, 1200].forEach(g => L.push({ d: a[0] - g - a1, w: 1.9, k: 'gap', v: g, at: a[0], b }, { d: a[1] + g - a0, w: 1.9, k: 'gap', v: g, at: a[1], b, m: 1 })); } if (q.k !== 'wall' && near < 2600) { L.push({ d: a[0] - a0, w: 1.4, k: 'line', at: a[0], b }, { d: a[1] - a1, w: 1.4, k: 'line', at: a[1], b }); if (q.k !== 'col') L.push({ d: (a[0] + a[1]) / 2 - A, w: 1.8, k: 'line', at: (a[0] + a[1]) / 2, b }); } }); if (fl) { const s = span(fl, e); L.push({ d: (s[0] + s[1]) / 2 - A, w: 2, k: 'mid', at: (s[0] + s[1]) / 2, b: span(fl, n) }); } return pick(L); };
  const tryB = () => { const L = [], b0 = bk() - B.b, b1 = bk() + B.f, aa = [A - h, A + h]; par.forEach(({ q, a, b, b0: z0 }) => { const v = over(aa, a), near = -v; if (v > 30) { if (z0) L.push({ d: z0[1] - bk(), w: .9, k: 'touch', at: z0[1], a }); else if (!q.n || q.k === 'wall' || dot(q.n, n) < .99) L.push({ d: b[1] - b0, w: 1, k: 'touch', at: b[1], a }); if (v > 100) [1000, 1200].forEach(g => L.push({ d: b[0] - g - b1, w: 1.5, k: 'gap', v: g, at: b[0], a }, { d: b[1] + g - b0, w: 1.7, k: 'gap', v: g, at: b[1], a, m: 1 })); }
      if (q.k !== 'wall' && near < 2600) { const w = near < 45 ? .9 : 1.5, f = q.n && dot(q.n, n) > .999, bb = q.P0 ? span(q.P0, n) : b; L.push({ d: bb[1] - b1, w, k: 'line', at: bb[1], a }, { d: f ? bb[0] - bk() : bb[0] - b0, w, k: 'line', at: bb[0], a }); } }); if (fl) { const s = span(fl, n); L.push({ d: (s[0] + s[1]) / 2 - Z, w: 2, k: 'mid', at: (s[0] + s[1]) / 2, a: span(fl, e) }); } return pick(L); };
  const A0 = A, Z0 = Z; let qa = null, qb = null; if (o.snap) { qb = tryB(); if (qb) Z = Z0 + qb.d; qa = tryA(); if (qa) A = A0 + qa.d; Z = Z0; const q2 = tryB(); qb = q2; if (qb) Z = Z0 + qb.d; }
  const gd = o.grid || 0, sn = gd && fl ? [span(fl, e)[0], span(fl, n)[0]] : [0, 0], rd = (v, s) => Math.round((v - s) / gd) * gd + s; if (gd) { if (!qa) A = rd(A - h, sn[0]) + h; if (!qb) Z = rd(Z - B.f / 2 - B.b, sn[1]) + B.f / 2 + B.b; }
  const free = (a, z) => { const G = lay4(B, back([a, z]), rot); return !hitBox(G, B, O) && (!fl || within(back([a, z]), fl)); };
  if (!free(A, Z)) { const T4 = [[A, Z0, 1, 0], [A0, Z, 0, 1], [A0, Z0, 0, 0]].find(t => free(t[0], t[1])); if (T4) { A = T4[0]; Z = T4[1]; if (!T4[2]) qa = null; if (!T4[3]) qb = null; } else { qa = qb = null; let ok = false, k = 0; const P = [[A0, Z0, 0]], seen = {}, max = o.push || 420; while (P.length && k++ < 90) { P.sort((p, q) => p[2] - q[2]); const [a, z] = P.shift(), key = Math.round(a) + ',' + Math.round(z); if (seen[key]) continue; seen[key] = 1; if (free(a, z)) { A = a; Z = z; ok = true; break; } const G = lay4(B, back([a, z]), rot), x = hitBox(G, B, O); if (!x) continue; const PP = facing(n, x) ? x.P0 : x.P, bx = facing(n, x) ? 0 : B.b, ea = span(PP, e), en = span(PP, n), rect = par.some(v => v.q === x), D = rect ? [[ea[0] - a - h, 0], [ea[1] - a + h, 0], [0, en[0] - z - B.f / 2], [0, en[1] - z + B.f / 2 + bx]] : [1, -1].flatMap(s => [e, n, x.n || e].map(v => { for (let t = 10; t <= max; t += 10) { const q = [a + dot(v, e) * t * s, z + dot(v, n) * t * s]; if (!meet(lay4(B, back(q), rot).P, PP, 2)) return [q[0] - a, q[1] - z]; } return null; })).filter(Boolean); D.forEach(v => { const q = [a + v[0], z + v[1]], l = Math.hypot(q[0] - A0, q[1] - Z0); if (l <= max) P.push([q[0], q[1], l]); }); }
      if (!ok) return { ok: false, P: lay4(B, c, rot).P0 }; } }
  const G = []; if (qa) { const bb = [bk() - B.b, bk() + B.f]; if (qa.k === 'gap') { const m = (Math.max(bb[0], qa.b[0]) + Math.min(bb[1], qa.b[1])) / 2, x = qa.m ? A - h : A + h; G.push({ k: 'gap', v: qa.v, p: back([x, m]), q: back([qa.at, m]) }); } else G.push({ k: qa.k, p: back([qa.at, Math.min(bb[0], qa.b[0])]), q: back([qa.at, Math.max(bb[1], qa.b[1])]) }); }
  if (qb) { const aa = [A - h, A + h]; if (qb.k === 'gap') { const m = (Math.max(aa[0], qb.a[0]) + Math.min(aa[1], qb.a[1])) / 2, y = qb.m ? bk() - B.b : bk() + B.f; G.push({ k: 'gap', v: qb.v, p: back([m, y]), q: back([m, qb.at]) }); } else G.push({ k: qb.k, p: back([Math.min(aa[0], qb.a[0]), qb.at]), q: back([Math.max(aa[1], qb.a[1]), qb.at]) }); }
  return { ok: true, c: back([A, Z]), G };
}
const canFree = u => !wallOnly(u) && !isGap(u) && !isCorner(u) && u.t !== 'lcb' && !/^[uw]?fill$/.test(u.t);
const seat0 = (q, B, c, rot) => { const e = [Math.cos(rot), Math.sin(rot)], n = [-e[1], e[0]]; q.x = Math.round((c[0] - e[0] * B.w / 2 - n[0] * B.f / 2) * 10) / 10; q.z = Math.round((c[1] - e[1] * B.w / 2 - n[1] * B.f / 2) * 10) / 10; q.r = rot; return q; };
const boxR = (d, r) => ({ w: d.runs[r].len, b: bkOf(d, r), f: frontR(d, r), tall: d.runs[r].low.some(u => !isGap(u) && isTall(u)) }), midR = (d, r) => frameF(d, r).map(d.runs[r].len / 2, frontR(d, r) / 2);
const midU = (d, id) => { const f = find(d, id); return f && frame(d, f.r).map(f.x + f.u.w / 2, (f.row === 'up' ? DW : frontOf(d, f.u)) / 2); };
/* what a free group touches */
const clash = (d, r) => { const F = frameF(d, r), O = boxes(d, r); for (const p of pos(d, r, 'low')) { const D = frontOf(d, p.u), h = hitBox({ n: F.n, P: foot(d, r, p, D, -bkOf(d, r)), P0: foot(d, r, p, D) }, { tall: isTall(p.u) }, O, 3); if (h) return h; } return loop(d) && !within(midR(d, r), floorOf(d)) ? { k: 'out' } : null; };
/* one group per stretch: no holes, no empty groups, and two that meet end to end become one */
function normFree(d) {
  if (LOOSE || !d.fp) return d; const g = d.fp.g = d.fp.g || {}; Object.keys(g).forEach(r => { if (!d.runs[r]) delete g[r]; });
  freeRuns(d).forEach(r => { const I = pos(d, r, 'low'); if (!I.length || !g[r]) { delete d.runs[r]; delete g[r]; return; } const G = []; I.forEach(p => { const q = G[G.length - 1]; if (q && p.x - q.x1 < .6) { q.L.push(p); q.x1 = p.x + p.w; } else G.push({ x0: p.x, x1: p.x + p.w, L: [p] }); }); if (G.length === 1 && G[0].x0 < .6 && d.runs[r].low.length === I.length) { d.runs[r].len = sum(d.runs[r].low); return; }
    const F = frameF(d, r), at = G.map(q => F.map(q.x0, 0)), q0 = g[r]; G.forEach((q, i) => { const k = i ? nxS(d) : r; d.runs[k] = { len: Math.round(q.x1 - q.x0), low: q.L.map(p => p.u), up: [], upAuto: 0 }; g[k] = Object.assign({}, q0, { x: Math.round(at[i][0] * 10) / 10, z: Math.round(at[i][1] * 10) / 10 }); }); });
  let again = 1; while (again) { again = 0; const L = freeRuns(d); for (const a of L) for (const b of L) { if (again || a === b || !sameR(g[a].r, g[b].r)) continue; const q = frameF(d, a).inv([g[b].x, g[b].z]); if (Math.abs(q[1]) > 3 || Math.abs(q[0] - d.runs[a].len) > 3) continue; d.runs[a].low = d.runs[a].low.concat(d.runs[b].low); d.runs[a].len += d.runs[b].len; if (g[b].t) g[a].t = 1; delete d.runs[b]; delete g[b]; again = 1; } } return d;
}
/* a change inside a free group: the group grows or shrinks, its neighbours keep their size */
function loose(d, r, f, fail) {
  const b4 = JSON.stringify([d.runs, d.fp.g, d.auto]), undo = () => { [d.runs, d.fp.g, d.auto] = JSON.parse(b4); }, R = d.runs[r], ids = R.low.map(u => u.id), L0 = R.len; LOOSE = r; R.low = [mk('sp', SLACK), ...R.low, mk('sp', SLACK)]; R.len += 2 * SLACK; let v; try { v = f(); } finally { LOOSE = null; } if (!v || v.err || v.id === undefined && typeof v === 'object') { undo(); return v; }
  const I = pos(d, r, 'low'), g = d.fp.g[r], F = frameF(d, r), L1 = Math.round(I.reduce((s, p) => s + p.w, 0)), dx = ids.includes(I[0].u.id) ? Math.max(-SLACK, I[0].x - SLACK) : L0 - L1, set = x => { const q = F.map(x, 0); g.x = Math.round(q[0] * 10) / 10; g.z = Math.round(q[1] * 10) / 10; }; d.runs[r].low = I.map(p => p.u); d.runs[r].len = L1; set(dx); if (!clash(d, r)) return v; for (const x of [dx - (L1 - L0), dx - (L1 - L0) / 2]) if (L1 > L0) { set(x); if (!clash(d, r)) return v; } undo(); return fail;
}
/* beside a free group a unit takes its direction; behind it, it turns its back to it */
const nearG = (d, p, w, D, skip) => { let b = null; Object.keys(d.runs).filter(isS).forEach(r => { if (r === skip || !d.runs[r].low.some(u => !isGap(u))) return; const [u, z] = frameF(d, r).inv(p), L = d.runs[r].len, G = frontR(d, r), gu = Math.max(-u, u - L) - w / 2, gb = -z - D / 2, gf = z - G - D / 2; if (gf > gu && gf > gb) return; const side = r === 'S' || gu >= gb, g = side ? gu : gb; if (g > 280 || side && (gb > -60 || gf > -60) || !side && gu > -60) return; if (!b || g < b.g) b = { g, r, a: angOf(d, r) + (side ? 0 : Math.PI) }; }); return b && Object.assign(b, { a: Math.atan2(Math.sin(b.a), Math.cos(b.a)) }); };
const nearW = (d, p, last) => { let b = null; d.fp.W.forEach(w => { const F = frameF(d, w.id), [x, z] = F.inv(p), L = wl(w), o = Math.max(0, -x, x - L), a = angOf(d, w.id), s = Math.hypot(o, z) + (z < -200 ? 900 : 0) - (last != null && sameR(a, last) ? 260 : 0); if (!b || s < b.s) b = { s, r: w.id, x, z, a, L }; }); return b; };
/* one unit, held by its middle at p. what = { id } or { spec }; o.rot + o.lock when the designer turned it. -> { ok, id, r, G } */
function dropAt(d, what, p, o) {
  o = Object.assign({ snap: 1, tol: 70 }, o); if (!d.fp) toRoom(d); const id = what.id, f = id && find(d, id), s = f ? f.u : what.spec; if (!s || isCorner(s) || isGap(s) || s.t === 'lcb') return { err: 'corner' };
  const b4 = JSON.stringify([d.runs, d.fp.g, d.auto]), undo = () => { [d.runs, d.fp.g, d.auto] = JSON.parse(b4); }, F0 = f && frame(d, f.r), D = frontOf(d, s), only = !canFree(s), own = f ? angOf(d, f.r) : null, lock = !!(o.lock || f && isF(f.r) && d.fp.g[f.r].t && o.rot == null), rot = o.rot != null ? o.rot : own != null ? own : null;
  const W = d.fp.W.map(w => { const F = frameF(d, w.id), [x, z] = F.inv(p), L = d.runs[w.id].len, u = Math.max(0, -x, x - L); return { r: w.id, x: clamp(x, 0, L), z, u, a: angOf(d, w.id), s: Math.hypot(u, Math.max(0, z)) + (z < 0 ? -z * .5 : 0) }; }), H = only ? DW / 2 : D / 2, on = r => { const x = W.find(q => q.r === r).x; if (f) { if (carry(d, id, r, x)) return id; } else { const q = put(d, r, s, { at: x }); if (q.id && q.w > s.w * .6 - 1) return q.id; } undo(); return ''; };
  if (only) { for (const q of W.sort((a, b) => a.s - b.s)) { const k = on(q.r); if (k) { tidy(d); return { ok: 1, id: k, r: q.r, wall: q.r, G: [] }; } } return { err: 'full' }; }
  if (o.wall !== 0) for (const q of W.filter(q => q.z > -500 && q.z < H + (o.snap ? 250 : 40) && q.u < 160 && (!lock || rot == null || sameR(q.a, rot))).sort((a, b) => Math.abs(a.z - H) + a.u * 2 - Math.abs(b.z - H) - b.u * 2)) { const k = on(q.r); if (k) { tidy(d); return { ok: 1, id: k, r: q.r, wall: q.r, G: [] }; } if (q.z < H + 60) return { err: 'full', r: q.r, P: lay4({ w: s.w, b: 0, f: D }, p, q.a).P0 }; }
  const ng = o.snap && !lock && o.rot == null ? nearG(d, p, s.w, D, f && isF(f.r) && d.runs[f.r].low.length < 2 ? f.r : '') : null, nw = nearW(d, p, o.last), a = ng ? ng.a : rot != null ? rot : nw ? nw.a : 0; let u, k = id; if (f) { if (!remove(d, id)) { undo(); return { err: 'corner' }; } tidy(d); u = s; } const r = nxS(d); d.fp.g = d.fp.g || {}; d.fp.g[r] = { x: p[0], z: p[1], r: a, t: lock ? 1 : 0 }; d.runs[r] = { len: f ? u.w : 0, low: f ? [u] : [], up: [], upAuto: 0 };
  if (!f) { LOOSE = r; d.runs[r].low = [mk('sp', 2 * SLACK)]; d.runs[r].len = 2 * SLACK; let q; try { q = put(d, r, s, { at: SLACK }); } finally { LOOSE = null; } if (!q.id) { undo(); return { err: 'full' }; } k = q.id; u = pos(d, r, 'low')[0].u; d.runs[r].low = [u]; d.runs[r].len = u.w; }
  const B = boxR(d, r), S = snapBox(d, B, p, a, { snap: o.snap, tol: o.tol, push: o.push, grid: o.grid, skip: r }); if (!S.ok) { undo(); return { err: 'hit', P: S.P }; } seat0(d.fp.g[r], B, S.c, a); d.auto = 0; hinges(d); tidy(d); return { ok: 1, id: k, r: (find(d, k) || {}).r, wall: '', G: S.G, rot: a };
}
/* a whole group, the island too */
function moveGroup(d, r, p, o) {
  o = Object.assign({ snap: 1, tol: 70 }, o); const b4 = JSON.stringify([d.runs, d.fp.g, d.fp.i, d.auto]), undo = () => { [d.runs, d.fp.g, d.fp.i, d.auto] = JSON.parse(b4); if (!d.fp.i) delete d.fp.i; }, B = boxR(d, r), q = islOf(d, r); if (!q) return { err: 'corner' }; const a = o.rot != null ? o.rot : q.r;
  if (isF(r) && o.wall !== 0) for (const w of d.fp.W) { const F = frameF(d, w.id), [x, z] = F.inv(p), L = d.runs[w.id].len; if ((q.t || o.lock) && !sameR(angOf(d, w.id), a) || z < -500 || z > B.f / 2 + (o.snap ? 250 : 40) || x < -160 || x > L + 160) continue; const I = pos(d, r, 'low'), x0 = clamp(x - B.w / 2, 0, Math.max(0, L - B.w)), J = pos(d, w.id, 'low').concat(I.map(t => ({ u: t.u, w: t.w, x: x0 + t.x }))), Wd = J.map(t => t.w), keep = pos(d, w.id, 'up'); delete d.runs[r]; delete d.fp.g[r]; if (seat(d, w.id, 'low', J, 0) && J.every((t, i) => Math.abs(t.w - Wd[i]) < .6)) { d.auto = 0; followUp(d, w.id, keep); hinges(d); tidy(d); return { ok: 1, r: w.id, wall: w.id, G: [] }; } undo(); if (z < B.f / 2 + 60) return { err: 'full', P: lay4(B, p, a).P0 }; }
  const S = snapBox(d, B, p, a, { snap: o.snap, tol: o.tol, push: o.push, grid: o.grid, skip: r }); if (!S.ok) return { err: 'hit', P: S.P }; seat0(islOf(d, r), B, S.c, a); if (o.lock && isF(r)) d.fp.g[r].t = 1; const id = (d.runs[r].low.find(u => !isGap(u)) || {}).id; d.auto = 0; tidy(d); return { ok: 1, r: id ? (find(d, id) || {}).r : r, G: S.G, wall: '' };
}
/* a quarter turn, or any angle: a unit on a wall comes off it; a group turns as one */
function turnFree(d, id, deg) {
  if (!d.fp) toRoom(d); const f = find(d, id); if (!f || f.row === 'up' || isGap(f.u) || isCorner(f.u) || f.u.t === 'lcb' || wallOnly(f.u)) return false; const a = angOf(d, f.r) + deg * Math.PI / 180, t = Math.round(a / Math.PI * 1800) / 1800 * Math.PI; if (isS(f.r)) return moveGroup(d, f.r, midR(d, f.r), { rot: t, lock: 1, snap: 0, wall: 0, push: 900 }).ok ? id : false;
  const F = frame(d, f.r), q = F.map(f.x + f.u.w / 2, frontOf(d, f.u) / 2 + 60); return dropAt(d, { id }, q, { rot: t, lock: 1, snap: 0, wall: 0, push: 1500 }).ok ? id : false;
}
/* off the wall, straight out into the room */
function pullOut(d, id, by) { if (!d.fp) toRoom(d); const f = find(d, id); if (!f || isS(f.r)) return false; const F = frame(d, f.r), D = frontOf(d, f.u); return dropAt(d, { id }, F.map(f.x + f.u.w / 2, D * 1.5 + (by || 1000)), { snap: 1, tol: 120, wall: 0, push: 1500 }).ok ? id : false; }
/* how far it is from what stands round it */
function gaps4(d, r) {
  if (!d.fp || !d.runs[r] || !isS(r)) return []; const B = boxR(d, r), F = frameF(d, r), O = boxes(d, r).filter(o => o.k !== 'up').map(o => ({ o, P: (facing(F.n, o) ? o.P0 : o.P).map(F.inv) })), w = B.w, out = [], go = (s, ax, e, k, lo, hi) => { let m = null; O.forEach(({ o, P }) => { const j = 1 - ax, Q = half(half(P, p => p[j] - lo - 4), p => hi - 4 - p[j]).map(p => [k * (p[ax] - e), p[j]]); if (Q.length < 3) return; const v = Math.min(...Q.map(q => q[0])); if (v < -40) return; if (!m || v < m.v) { const N = Q.filter(q => q[0] < v + 3).map(q => q[1]); m = { v: Math.max(0, v), t: (Math.min(...N) + Math.max(...N)) / 2, by: o }; } }); if (!m || m.v > 9000) return; const c = ax ? [[m.t, e], [m.t, e + k * m.v]] : [[e, m.t], [e + k * m.v, m.t]]; out.push({ s, v: Math.round(m.v), p: F.map(...c[0]), q: F.map(...c[1]), by: m.by.k, r: m.by.r }); };
  go('l', 0, 0, -1, 0, B.f); go('r', 0, w, 1, 0, B.f); go('b', 1, -B.b, -1, 0, w); go('f', 1, B.f, 1, 0, w); return out;
}
function setGap(d, r, s, v) { const g = gaps4(d, r).find(q => q.s === s), q = islOf(d, r); if (!g || !q || !(v >= 0)) return false; const F = frameF(d, r), t = g.v - v, m = { l: [-1, 0], r: [1, 0], b: [0, -1], f: [0, 1] }[s], x = q.x, z = q.z; q.x = Math.round((x + (F.e[0] * m[0] + F.n[0] * m[1]) * t) * 10) / 10; q.z = Math.round((z + (F.e[1] * m[0] + F.n[1] * m[1]) * t) * 10) / 10; if (clash(d, r)) { q.x = x; q.z = z; return false; } tidy(d); return true; }
function nudge(d, r, dx, dz) { const q = islOf(d, r); if (!q) return false; const x = q.x, z = q.z; q.x += dx; q.z += dz; if (clash(d, r)) { q.x = x; q.z = z; return false; } tidy(d); return true; }
/* the stretches of a free group's back that are seen, and the boards that close them */
function backs(d, r) {
  if (!isF(r)) return []; const F = frameF(d, r), O = boxes(d, r).filter(o => o.k !== 'up'), L = []; pos(d, r, 'low').forEach(p => { const Q = [[p.x + 6, -30], [p.x + p.w - 6, -30], [p.x + p.w - 6, 2], [p.x + 6, 2]].map(q => F.map(q[0], q[1])), hid = O.some(o => { const P = facing(F.n, o) ? o.P0 : o.P; if (!meet(Q, P, 1)) return false; const S = half(half(P.map(F.inv), q => q[1] + 30), q => 2 - q[1]).map(q => q[0]); return S.length && Math.min(...S) < p.x + 12 && Math.max(...S) > p.x + p.w - 12 && (o.tall || !isTall(p.u) || o.k === 'wall'); }), t = isTall(p.u), h = t ? topU(d, p.u) - PL : CH, q = L[L.length - 1]; if (hid) return; if (q && q.x + q.w > p.x - .6 && q.h === h && q.t === t && q.w + p.w <= (t ? 1160 : 2400)) { q.w += p.w; q.U.push(p.u.id); } else L.push({ x: p.x, w: p.w, h, t, U: [p.u.id] }); }); return L;
}
const lipOf = (d, r, x0, x1) => { const L = []; backs(d, r).filter(b => !b.t).forEach(b => { const q = L[L.length - 1], a = b.x < x0 + 26 ? x0 : b.x, z = b.x + b.w > x1 - 26 ? x1 : b.x + b.w; if (z <= x0 || a >= x1) return; if (q && a - q[1] < 26) q[1] = Math.min(x1, z); else L.push([Math.max(x0, a), Math.min(x1, z)]); }); return L; };
function skins(d, r, sd) {
  const B = backs(d, r); if (!B.length) return []; sd = sd || sides(d); const I = pos(d, r, 'low'), e0 = sd[I[0].u.id] || {}, e1 = sd[I[I.length - 1].u.id] || {}; return B.flatMap(b => { const n = b.t ? Math.ceil(b.w / 1160) : 1; return Array.from({ length: n }, (_, i) => Object.assign({}, b, { x: b.x + b.w * i / n, w: b.w / n })); }).map(b => { const a = b.x < .6 && e0.xl ? T : 0, z = b.x + b.w > d.runs[r].len - .6 && e1.xr ? T : 0; return { k: 'back', x: b.x - a, w: b.w + a + z, h: b.h, y: PL, d: T, m: b.t ? d.m.tall : d.m.base, t: b.t }; });
}
/* something stands against this end of a free unit */
const endHit = (d, r, x, k) => { const F = frameF(d, r), a = k === 'l' ? x - 30 : x + 2, Q = [[a, 80], [a + 28, 80], [a + 28, DT - 80], [a, DT - 80]].map(q => F.map(q[0], q[1])); return boxes(d, r).some(o => o.k !== 'up' && meet(Q, o.P, 1)); };
function freeNotes(d, add) {
  Object.keys(d.runs).filter(isS).forEach(r => { const I = pos(d, r, 'low'); if (!I.length) return; const n = I[0].u.no || nm(d, r), x = clash(d, r); if (x) add('bad', x.k === 'out' ? `${n} بره الأوضة.` : `${n} داخلة في ${x.k === 'wall' ? 'الحيطة' : x.k === 'col' ? 'العمود' : 'الوحدة اللي جنبها'}.`, I[0].u.id); if (!isF(r)) return;
    const t = I.find(p => isTall(p.u)), wet = I.find(p => ['sink', 'dw'].includes(p.u.t)), hot = I.find(p => ['hob', 'oven', 'fridge', 'ffree', 'mw'].includes(p.u.t)); if (t && !gaps4(d, r).some(g => g.s !== 'f' && g.v < 30)) add('warn', `${t.u.no || 'الوحدة'} طولية وواقفة في النص. ثبّتها في الأرض بزوايا وفي السقف، عشان ماتقعش.`, t.u.id); if (wet) add('tip', `${wet.u.no || 'الوحدة'} في نص الأوضة: المياه والصرف لازم يطلعوا من الأرض تحتها.`, wet.u.id); else if (hot && hot.u.t === 'hob') add('tip', `${hot.u.no || 'الوحدة'} في نص الأوضة: الكهربا أو الغاز من الأرض، والشفاط من السقف.`, hot.u.id);
    if (I.length === 1 && !t && I[0].w < 500) add('tip', `${n} لوحدها وعرضها ${Math.round(I[0].w / 10)} سم. ثبّتها في الأرض قبل الرخامة.`, I[0].u.id); });
}
/* ---------- what the drawn room tells about the layout ---------- */
const swing = (d, o) => { const F = frameF(d, o.w), n = o.st === 2 ? 2 : 1, R = o.ww / n, out = o.out ? -1 : 1, one = s => { const x = s === 'l' ? o.x - o.ww / 2 : o.x + o.ww / 2, k = s === 'l' ? 1 : -1, P = [[x, 0]]; for (let i = 0; i <= 6; i++) { const t = i / 6 * Math.PI / 2; P.push([x + k * R * Math.cos(t), out * R * Math.sin(t)]); } return P.map(p => F.map(p[0], p[1])); }; return n === 2 ? [one('l'), one('r')] : [one(o.hg || 'l')]; };
function fronted(d) { // the clear space in front of every floor unit
  const O = []; Object.keys(d.runs).forEach(r => place(d, r, 'low').forEach(p => { if (!isGap(p.u)) O.push([r, foot(d, r, p, DT, -bkOf(d, r)), p.u]); })); const K = d.fp.W.map(w => [w.id, wallPoly(d, w), null]).concat(d.fp.K.map(c => ['', colPoly(c), null])), out = [];
  Object.keys(d.runs).forEach(r => { const F = frame(d, r), L = d.runs[r].len; place(d, r, 'low').forEach(p => { const u = p.u; if (isGap(u) || isCorner(u) || ['fill', 'wfill', 'ufill'].includes(u.t)) return; let m = null; O.concat(K).forEach(([q, P, v]) => { if (q === r) return; if (!isS(r) && ['l', 'r'].some(z => { const j = joint(d, r, z); return j && j.r === q && j.a > 95; })) return; const Q = P.map(F.inv).map(t => [t[0] - p.x - 25, t[1]]), s = shadow(Q, u.w - 50, DT - 4, DT + 1300); if (s && s[1] - s[0] > 40) { const z = Math.max(0, s[2] - DT); if (z < 60 && s[1] - s[0] < Math.min(150, u.w * .3)) return; if (!m || z < m.z) m = { z, w: s[1] - s[0], by: v, r: q }; } }); if (m) out.push(Object.assign(m, { u, run: r, x: p.x, L })); }); }); return out;
}
function roomNotes(d, add) {
  const cm = v => Math.round(v / 10), F = d.fp; if (!F.W.length) return; const some = Object.values(d.runs).some(R => R.low.some(u => !isGap(u)));
  const Q = fronted(d), low = {}; Q.forEach(q => { if (q.z < 60) { const j = q.x + q.u.w / 2 > q.L / 2 ? 'r' : 'l', jn = !isS(q.run) && joint(d, q.run, j); add('bad', jn ? `${q.u.no || 'الوحدة'} مقفول عليها في الركن: اللي على ${nm(d, q.r || q.run)} واقف قدامها.` : `${q.u.no || 'الوحدة'} مش هتفتح: ${q.by && q.by.no ? q.by.no + ' واقفة' : 'فيه حيطة'} قدامها على طول.`, q.u.id, square(jn) && (jn.r === q.r) ? { a: 'corner', r: q.run, s: j } : null, 'ركّب وحدة ركنة'); return; } const k = [q.run, q.r].sort().join(); if (!low[k] || q.z < low[k].z) low[k] = q; });
  Object.values(low).forEach(q => { if (q.z >= 1060) return; const t = q.by || isS(q.r) ? 'الممر' : 'المسافة'; add(q.z < 900 ? 'bad' : 'warn', `${t} قدام ${q.u.no || nm(d, q.run)} ${cm(q.z)} سم. المريح ${dress(d) ? '90 أو أكتر' : '107 لواحد و120 لاتنين'}.`, q.u.id); });
  F.O.forEach(o => { if (o.k !== 'door' || o.st === 3) return; const P = swing(d, o); let h = null; Object.keys(d.runs).forEach(r => place(d, r, 'low').forEach(p => { if (h || isGap(p.u)) return; const f = foot(d, r, p, DT + 20, -bkOf(d, r)); if (P.some(s => meet(s, f, 12))) h = p.u; })); if (h) add('bad', `باب ${nm(d, o.w)} بيخبط في ${h.no || 'وحدة'} وهو بيفتح.`, h.id, { a: 'swing', id: o.id }, 'اعكس فتحة الباب'); });
  freeNotes(d, add); Object.keys(d.runs).forEach(r => { if (isS(r)) return; wins(d, r).forEach(w => place(d, r, 'low').forEach(p => { if (isGap(p.u)) return; const c = Math.min(p.x + p.w, w.x + w.w / 2) - Math.max(p.x, w.x - w.w / 2); if (c < 60) return; if (isTall(p.u)) add('bad', `${p.u.no || 'الوحدة'} طولية وواقفة قدام الشباك.`, p.u.id, { a: 'offwin', id: p.u.id }, 'زحّها من قدام الشباك'); else if (w.sill < WT + 20 && !roomNotes[w.id]) { roomNotes[w.id] = 1; add('warn', `جلسة شباك ${nm(d, r)} ${cm(w.sill)} سم، أوطى من الرخامة (${cm(WT)}).`, p.u.id); } })); wins(d, r).forEach(w => { delete roomNotes[w.id]; }); });
  if (some && loop(d) && !F.O.some(o => o.k !== 'win')) add('tip', 'الأوضة مقفولة من غير باب. حط الباب في مكانه عشان فتحته تتحسب.');
}
function roomFix(d, f) {
  if (f.a === 'corner') { const q = cornerIn(d, f.r, f.s); return q.id || false; }
  if (f.a === 'swing') { const o = d.fp.O.find(q => q.id === f.id), hit = () => { const N = []; roomNotes(d, (l, t, id, x) => N.push(x)); return N.some(x => x && x.a === 'swing' && x.id === o.id); }, h = o.hg || 'l'; for (const [a, b] of [[h === 'l' ? 'r' : 'l', o.out], [h, 1], [h === 'l' ? 'r' : 'l', 1]]) { o.hg = a; o.out = b ? 1 : 0; if (!hit()) return true; } return false; }
  if (f.a === 'offwin') { const q = find(d, f.id), x = holes(d, q.r).concat([[q.x, q.x + q.u.w]]); const I = pos(d, q.r, 'low').filter(p => p.u.id !== f.id); const b4 = JSON.stringify(d.runs); setPos(d, q.r, 'low', I); for (const [a, b] of holes(d, q.r).sort((m, n) => (n[1] - n[0]) - (m[1] - m[0]))) { const z = dodge(d, q.r, a, b, q.u.w); if (z != null) { setPos(d, q.r, 'low', I.concat([{ u: q.u, w: q.u.w, x: z }])); followUp(d, q.r); return true; } } d.runs = JSON.parse(b4); return false; }
}
function carry(d, id, r2, x) {          // a unit dragged to a place on any wall, still the same unit
  const f = find(d, id); if (!f || isGap(f.u) || isCorner(f.u)) return false; if (f.r === r2) return moveTo(d, id, x - f.u.w / 2); const b4 = JSON.stringify(d.runs), s = clone(f.u); if (!remove(d, id)) return false; tidy(d); const q = put(d, r2, s, { at: x }); if (!q.id || q.w < s.w - 1) { d.runs = JSON.parse(b4); return false; } const u = find(d, q.id).u; u.id = id; if (s.acc && !u.acc) u.acc = s.acc; reacc(d, u, r2); tidy(d); return true;
}
function spread(d, r, row) {            // share what is left between the units that can grow
  const keep = pos(d, r, 'up'), I = pos(d, r, row), S = segsOf(d, r, row); let any = 0; S.forEach(s => { const J = inSeg(I, s); let g = space(J, s), n = 4000; while (g > .5 && n--) { const c = J.filter(p => !stiff(p.u) && p.w < lim(p.u)[1]).sort((p, q) => p.w - q.w)[0]; if (!c) break; const t = Math.min(10, g, lim(c.u)[1] - c.w); c.w += t; g -= t; any = 1; } J.forEach(p => { p.x = s[0]; }); settle(J, s[0], s[1]); }); if (!any) return false; setPos(d, r, row, I); hand(d, r, row); if (row === 'low') followUp(d, r, keep); I.forEach(p => reacc(d, p.u, r)); return true;
}

/* ---------- where each run sits ---------- */
const wallH = d => d.wallH === 'max' ? clamp(d.room.h - UB - 40, 600, 1220) : d.wallH;
const topY = d => dress(d) ? (d.robe === 'max' ? clamp(d.room.h - 60, 2000, 2760) : d.robe || 2400) : UB + wallH(d);
// one unit's own size, when the designer changed it
const baseY = (d, u) => TY[u.t].row === 'up' ? (u.t === 'hood' ? WT + 710 : UB) : u.fly && canFly(u) ? u.fly : PL;
const canFly = u => u.t === 'xtall' || u.t === 'flip';   // stands on the wall, with nothing under it
const topU = (d, u) => { const y = TY[u.t].row, t = topY(d); return y === 'low' ? PL + CH : u.h && u.t !== 'hood' ? clamp(baseY(d, u) + u.h, baseY(d, u) + 250, d.room.h - 20) : t; };
const ownDp = u => u.lc ? 0 : u.dp || 0, deep = (d, u) => ownDp(u) || (TY[u.t].row === 'up' ? DW - 20 : u.t === 'slide' ? 620 : DB - 20);
const nlOf = D => [550, 500, 450, 400, 350, 300, 270].find(n => n <= Math.min(500, D - 24)) || 270;
const has = (d, r) => !!d.runs[r];
const usesCorner = (d, r) => r === 'A' ? { l: has(d, 'B'), r: has(d, 'C') } : { l: r === 'C', r: r === 'B' };
function islX(d) {
  const len = d.runs.S.len, a = has(d, 'B') ? DT + d.aisle : 0, b = d.room.w - (has(d, 'C') ? DT + d.aisle : 0);
  return Math.round((a + b - len) / 2);
}
function frame(d, r) {
  if (d.fp) return frameF(d, r);
  const { w, d: dp } = d.room, R = d.runs[r];
  if (r === 'A') return { ox: 0, oz: 0, rot: 0, map: (u, z) => [u, z] };
  if (r === 'B') return { ox: 0, oz: R.len, rot: Math.PI / 2, map: (u, z) => [z, R.len - u] };
  if (r === 'C') return { ox: w, oz: 0, rot: -Math.PI / 2, map: (u, z) => [w - z, u] };
  if (r === 'D') return { ox: w, oz: dp, rot: Math.PI, map: (u, z) => [w - u, dp - z] };
  const x1 = islX(d) + R.len, zb = DT + d.aisle + DT;
  return { ox: x1, oz: zb, rot: Math.PI, map: (u, z) => [x1 - u, zb - z] };
}
function lowRange(d, r) { const R = d.runs[r]; if (d.fp) return [0, R.len]; return r === 'B' ? [0, R.len - CO] : r === 'C' ? [CO, R.len] : [0, R.len]; }
function upRange(d, r) {
  if (d.fp) return [0, d.runs[r].len];
  const R = d.runs[r]; let [a, b] = r === 'B' ? [0, R.len - CU] : r === 'C' ? [CU, R.len] : [0, R.len];
  const [lo, hi] = lowRange(d, r); let x = lo, y = hi, i = 0, j = R.low.length - 1; for (; i <= j && isTall(R.low[i]); i++) x += R.low[i].w; for (; j >= i && isTall(R.low[j]); j--) y -= R.low[j].w; if (x > lo) a = x + padT(R.low[i - 1], 'r'); if (y < hi) b = y - padT(R.low[j + 1], 'l');
  return [a, Math.max(a, b)];
}
function place(d, r, row) {              // -> [{u,x,w}] in run coordinates
  let x = (row === 'up' ? upRange(d, r) : lowRange(d, r))[0];
  return (d.runs[r][row === 'up' ? 'up' : 'low'] || []).map(u => { const o = { u, x, w: u.w }; x += u.w; return o; });
}
function each(d, f) { for (const r of Object.keys(d.runs)) for (const row of ['low', 'up']) place(d, r, row).forEach((p, i) => f(p.u, r, row, p.x, i)); }
function find(d, id) { let o = null; each(d, (u, r, row, x, i) => { if (u.id === id) o = { u, r, row, x, i, list: d.runs[r][row] }; }); return o; }
const firstOf = (d, ...ts) => { let o = null; each(d, (u, r, row, x) => { if (!o && ts.includes(u.t)) o = { u, r, row, x }; }); return o; };

/* an open slit under 15 cm between two units is a place for a filler, not the end of a row: nobody sees the sides inside it, so they take no decor panel (owner, 1 Jan 2027) */
const SLIT = 150, slit = (L, i, s) => { const a = L[i + s], b = L[i + 2 * s]; return !!a && isGap(a.u) && a.w < SLIT && !!b && !isGap(b.u) && !(isTall(L[i].u) && !isTall(b.u)); };
function sides(d) {                      // which ends are seen: they are cut from the front's own board
  const o = {}, solid = u => !['gap', 'sp', 'hood', 'ffree'].includes(u.t);
  for (const r of Object.keys(d.runs)) {
    const R = d.runs[r], low = place(d, r, 'low'), up = place(d, r, 'up'), full = R.len >= d.room.d - 20, wl = r === 'A' || r === 'D' || r === 'C' || (r === 'B' && full), wr = r === 'A' || r === 'D' || r === 'B' || (r === 'C' && full);
    if (r === 'S') continue; if (d.fp) { const J = ['l', 'r'].map(z => { const j = joint(d, r, z); return !!j && j.a < 181; }), by = row => { const B = blocks(d, r, row).filter(b => ['unit', 'corner', 'wall', 'col', 'free'].includes(b.k)); if (isF(r)) return [x => x < 45 && endHit(d, r, x, 'l'), x => x > R.len - 45 && endHit(d, r, x, 'r')]; return [x => x < 45 && J[0] || B.some(b => Math.abs(b.b - x) < 45), x => x > R.len - 45 && J[1] || B.some(b => Math.abs(b.a - x) < 45)]; }, [ll, lr] = by('low'), [ul, ur] = by('up');
      low.forEach((p, i) => { const t = isTall(p.u), a = low[i - 1], b = low[i + 1], e = p.x + p.w; if (!solid(p.u) || /^[uw]?fill$/.test(p.u.t)) return; const l = !ll(p.x) && !slit(low, i, -1) && (!a || a.u.t === 'sp' || t && !isTall(a.u)), q = !lr(e) && !slit(low, i, 1) && (!b || b.u.t === 'sp' || t && !isTall(b.u)); if (l || q) o[p.u.id] = { l: +l, r: +q }; });
      up.forEach((p, i) => { if (!solid(p.u)) return; const a = up[i - 1], b = up[i + 1], e = p.x + p.w, tl = low.some(q => isTall(q.u) && Math.abs(q.x + q.w - p.x) < 20), tr = low.some(q => isTall(q.u) && Math.abs(q.x - e) < 20), l = !ul(p.x) && !tl && !slit(up, i, -1) && (!a || !solid(a.u)), q = !ur(e) && !tr && !slit(up, i, 1) && (!b || !solid(b.u)); if (l || q) o[p.u.id] = { l: +l, r: +q }; }); continue; }
    low.forEach((p, i) => { const t = isTall(p.u), a = low[i - 1], b = low[i + 1]; if (!solid(p.u) || /^[uw]?fill$/.test(p.u.t)) return; const l = a ? !slit(low, i, -1) && (a.u.t === 'sp' || t && !isTall(a.u)) : !wl, q = b ? !slit(low, i, 1) && (b.u.t === 'sp' || t && !isTall(b.u)) : !wr; if (l || q) o[p.u.id] = { l: +l, r: +q }; });
    const [a0, b0] = upRange(d, r), lt = low[0] && isTall(low[0].u), rt = low.length && isTall(low[low.length - 1].u);
    up.forEach((p, i) => { if (!solid(p.u)) return; const a = up[i - 1], b = up[i + 1], l = a ? !slit(up, i, -1) && !solid(a.u) : !(p.x - a0 < 20 && (wl || lt)), q = b ? !slit(up, i, 1) && !solid(b.u) : !(b0 - p.x - p.w < 20 && (wr || rt)); if (l || q) o[p.u.id] = { l: +l, r: +q }; });
  }
  each(d, u => { if (u.sd && solid(u) && !['fill', 'wfill', 'ufill'].includes(u.t)) { const q = Object.assign({ l: 0, r: 0 }, o[u.id], u.sd); if (q.l || q.r) o[u.id] = { l: +q.l, r: +q.r }; else delete o[u.id]; } });
  /* x = a decor panel stands outside this side; f = the side itself goes down to the floor; t = the plinth turns round it */
  const X = {}, put1 = (id, q) => { o[id] = Object.assign({ l: 0, r: 0 }, o[id], q); }, op = { l: 'r', r: 'l' };
  for (const r of Object.keys(d.runs)) { if (r === 'S') continue; for (const row of ['low', 'up']) { const I = place(d, r, row), oth = place(d, r, row === 'up' ? 'low' : 'up').filter(q => !isGap(q.u) && (row === 'up' ? isTall(q.u) : 1)), nb = (i, k) => I[i + (k === 'l' ? -1 : 1)];
    const seen = (p, i, k) => { if (!d.bare && slit(I, i, k === 'l' ? -1 : 1)) return false; const n = nb(i, k), q = o[p.u.id]; return d.bare ? !n : !!(q && q[k]) && (!n || isGap(n.u)); }, meets = (p, i, k) => { const n = nb(i, k), m = !d.bare && (!n || isGap(n.u) && !nb(i + (k === 'l' ? -1 : 1), k)) && tuck(d, r, k, row); return !!(m && m.corner) && Math.abs((k === 'l' ? p.x : p.x + p.w) - m.x) < T + 3; }, room = (p, i, k) => { if (meets(p, i, k)) return false; const n = nb(i, k); return !n || isGap(n.u) && n.w > T - .6; }, able = u => !isGap(u) && !['fill', 'wfill', 'ufill', 'hood'].includes(u.t), touch = (p, k) => (row === 'up' || isTall(p.u)) && oth.some(q => k === 'l' ? q.x < p.x - .5 && q.x + q.w > p.x - T + .6 : q.x + q.w > p.x + p.w + .5 && q.x < p.x + p.w + T - .6);   // what stands at the same height in the other row
    [1, 0].forEach(own => I.forEach((p, i) => { if (!able(p.u)) return; ['l', 'r'].forEach(k => { const w = p.u.dk ? p.u.dk[k] : null, q = nb(i, k); if (own ? w !== 1 : w != null || d.pe || p.u.t === 'ffree' || !seen(p, i, k)) return; if (isCorner(p.u) && hideSide(d, r, p.u) === k || !room(p, i, k) || touch(p, k)) return; const f = nb(i + (k === 'l' ? -1 : 1), k), g = q && f && !isGap(f.u) && X[f.u.id] && X[f.u.id][op[k]]; if (g && q.w < 2 * T - .6) return; (X[p.u.id] = X[p.u.id] || {})[k] = 1; }); }));
    I.forEach((p, i) => { if (!able(p.u)) return; ['l', 'r'].forEach(k => { if (X[p.u.id] && X[p.u.id][k]) { put1(p.u.id, { [k]: 1, ['x' + k]: 1 }); return; } const g = nb(i, k), f = nb(i + (k === 'l' ? -1 : 1), k); if (g && isGap(g.u) && g.w < T + 22 && f && X[f.u.id] && X[f.u.id][op[k]] && !(isTall(p.u) && !isTall(f.u))) { if (o[p.u.id]) put1(p.u.id, { [k]: 0 }); return; }   // the neighbour's panel already covers it
      if (row === 'low' && plinthOn(p.u) && seen(p, i, k) && !meets(p, i, k)) put1(p.u.id, { [k]: 1, [(d.pe === 'turn' && p.u.t !== 'dw' ? 't' : 'f') + k]: 1, ['b' + k]: d.pe !== 'side' || p.u.dk && p.u.dk[k] === 0 || touch(p, k) ? 1 : 0 }); }); }); } }   // b = no outer panel here, whatever stands in front
  each(d, u => { const q = o[u.id]; if (q && u.fly && canFly(u)) ['l', 'r'].forEach(k => { delete q['f' + k]; delete q['t' + k]; }); if (q && (u.t === 'lcb' || isLc(u))) { const c = u.t === 'lcb' ? u.cs : null; if (c) ['', 'f', 't', 'x', 'b', 'c'].forEach(m => { delete q[m + c]; }); } });
  return o;
}

/* ---------- fitting: a run always fills its wall exactly ---------- */
function fit(us, L, keep) {
  us = us.filter(u => !(u.t === 'fill' && u.auto));
  const minOf = () => us.reduce((s, u) => s + (stiff(u) ? u.w : lim(u)[0]), 0);
  let guard = 40;
  while (minOf() > L && guard--) {
    let k = -1, best = 99;
    us.forEach((u, i) => { const p = DROP[u.t]; if (p != null && u.id !== keep && !u.lock && p < best) { best = p; k = i; } });
    if (k < 0) break; us.splice(k, 1);
  }
  let d = L - sum(us), n = 3000;
  while (Math.abs(d) >= 5 && n--) {
    const st = Math.min(10, Math.abs(d)) * Math.sign(d); let c = null, sc = 1e9;
    us.forEach(u => {
      if (stiff(u) || u.id === keep) return; const [a, b0] = lim(u), b = u.t === 'door2' || u.t === 'u2' ? Math.min(b0, 1000) : b0; if (u.w + st < a || u.w + st > b) return;   // a shelf over a metre sags
      const s = d > 0 ? u.w * (u.t === 'sink' || u.t === 'hob' ? 1.7 : 1) : -u.w; if (s < sc) { sc = s; c = u; }
    });
    if (!c) break; c.w += st; d -= st;
  }
  if (d >= 250 && us.length) {
    const up = TY[us[0].t].row === 'up', w = Math.min(d, 600);
    const at = us.findIndex(u => u.t === 'corner' || u.t === 'ucorner'); const nu = up ? mk(w >= 600 ? 'u2' : 'u1', w) : mk(w >= 300 ? 'draw' : 'door1', w, { n: 3 });
    if (at === 0) { const z = us[us.length - 1]; us.length > 1 && isCorner(z) ? us.splice(us.length - 1, 0, nu) : us.push(nu); } else if (at > 0) us.splice(at, 0, nu); else { let e = us.length; while (e > 0 && isTall(us[e - 1])) e--; us.splice(e, 0, nu); }
    return fit(us, L, keep);
  }
  if (d >= 1 && us.length) {
    const c = us.find(u => !stiff(u) && u.id !== keep && u.w + d <= lim(u)[1]) || d < 20 && us.find(u => !stiff(u) && u.w + d <= lim(u)[1]);
    if (c) c.w += d; else if (d < 5) return us; else if (TY[us[0].t].row !== 'up') { let e = us.length; if (us[e - 1].t === 'corner' || isTall(us[e - 1])) e = us.findIndex((u, i) => i > 0 && (us[i].t === 'corner' || isTall(us[i]))); us.splice(Math.max(1, e), 0, d >= 200 ? mk('open', d) : mk('fill', d, { auto: 1 })); }
    else us.push(mk('gap', d));
  }
  return us;
}
const lowLen = (d, r) => { const [a, b] = lowRange(d, r); return b - a; };
function setWin(d) { return d.win && d.win.on && d.runs[d.win.wall] ? d.win : null; }

// slide the sink under the window by trading width between the units around it
function alignLow(list, id, x0, target) {
  let x = x0, i = 0; for (; i < list.length && list[i].id !== id; i++) x += list[i].w;
  if (i >= list.length) return; let dl = Math.round((target - (x + list[i].w / 2)) / 10) * 10;
  const L = list.slice(0, i).filter(u => !stiff(u)), R = list.slice(i + 1).filter(u => !stiff(u)); let n = 400;
  while (Math.abs(dl) >= 10 && n--) {
    const s = Math.sign(dl) * 10, a = L.find(u => u.w + s >= lim(u)[0] && u.w + s <= lim(u)[1]), b = R.find(u => u.w - s >= lim(u)[0] && u.w - s <= lim(u)[1]);
    if (!a || !b) break; a.w += s; b.w -= s; dl -= s;
  }
}

/* ---------- uppers follow what is below them ---------- */
function genUp(d, r) {
  if (d.fp) return genUpF(d, r); const R = d.runs[r]; if (isS(r)) { R.up = []; return; } if (dress(d)) { const [a, b] = upRange(d, r); R.up = b > a ? [mk('gap', b - a, { blk: 1 })] : []; return; }
  const [a, b] = upRange(d, r), c = usesCorner(d, r), P = [], old = R.up || [];
  const keepAcc = t => (old.find(u => u.t === t) || {});
  const style = r === 'D' && d.ups !== 'none' ? 'none' : d.ups;
  if (r === 'A' && c.l && a === 0 && style !== 'none') P.push({ x: 0, u: mk('ucorner', CU + 410, { acc: keepAcc('ucorner').acc }) });
  if (r === 'A' && c.r && b === R.len && style !== 'none') P.push({ x: b - CU - 410, u: mk('ucorner', CU + 410) });
  const low = place(d, r, 'low');
  const hob = low.find(p => p.u.t === 'hob'); if (hob) P.push({ x: clamp(hob.x, a, b - hob.w), u: mk('hood', hob.w, { m: keepAcc('hood').m }) });
  const w = setWin(d);
  if (w && w.wall === r && w.sill + w.h > UB) { const x1 = clamp(w.x - w.w / 2 - 40, a, b), x2 = clamp(w.x + w.w / 2 + 40, a, b); if (x2 - x1 > 50 && !P.some(p => p.x < x2 && p.x + p.u.w > x1)) P.push({ x: x1, u: mk('gap', x2 - x1, { win: 1 }) }); }
  low.forEach(p => { if (isTall(p.u) && p.x >= a && p.x < b) { for (let i = P.length - 1; i >= 0; i--) if (P[i].x < p.x + p.w && P[i].x + P[i].u.w > p.x) P.splice(i, 1); P.push({ x: p.x, u: mk('gap', p.w, { blk: 1 }) }); } });
  P.sort((p, q) => p.x - q.x);
  const sink = low.find(p => p.u.t === 'sink'), out = []; let x = a, k = 0;
  const fillTo = (to) => {
    const len = to - x; if (len < 1) return;
    if (style === 'none' || len < 150) { out.push(mk('gap', len)); x = to; return; }
    const n = style === 'open' ? Math.ceil(len / 1000) : Math.max(1, Math.round(len / 800), Math.ceil(len / 1000)), ws = Math.floor(len / n);
    for (let i = 0; i < n; i++) {
      const wi = i === n - 1 ? to - x : ws, mid = x + wi / 2, onSink = sink && mid > sink.x - 60 && mid < sink.x + sink.w + 60;
      let t = wi >= 600 ? 'u2' : wi >= 240 ? 'u1' : 'uopen';
      if (style === 'open') t = 'uopen';
      else if (onSink && wi >= 600 && wi <= 900) t = 'rack';
      else if (style === 'mix' && wi >= 300 && wi <= 1100 && k % 2 === 1) t = 'glass';
      out.push(mk(t, wi, t === 'u1' ? { hg: 'l' } : {})); x += wi; k++;
    }
  };
  for (const p of P) { if (p.x < x) continue; fillTo(p.x); out.push(p.u); x += p.u.w; }
  fillTo(b); R.up = out; R.upAuto = 1;
}
function followUp(d, r, keep) {         // after a change below: keep the designer's own uppers if they were edited
  const R = d.runs[r]; if (!R || isS(r)) return;
  if (R.upAuto !== 0) return genUp(d, r);
  /* a tall unit cuts the wall: only an upper that stands in its way changes — cut shorter, else moved to open space, else it goes */
  const P = (keep || pos(d, r, 'up')).slice().sort((p, q) => p.x - q.x), S = upSegs(d, r), inS = p => S.some(q => p.x > q[0] - 1 && p.x + p.w < q[1] + 1), out = P.filter(inS);
  const rest = P.filter(p => !inS(p) && !(() => { const C = S.map(q => [Math.max(q[0], p.x), Math.min(q[1], p.x + p.w)]).sort((m, n) => n[1] - n[0] - m[1] + m[0])[0], w = C ? Math.floor(C[1] - C[0]) : 0; if (stiff(p.u) || w < lim(p.u)[0]) return 0; p.x = C[0]; p.w = w; out.push(p); return 1; })());
  rest.forEach(p => { const g = isCorner(p.u) ? null : S.flatMap(s => gapsOf(inSeg(out, s), s)).filter(q => q[1] - q[0] >= p.w - .5).map(q => clamp(p.x, q[0], q[1] - p.w)).sort((m, n) => Math.abs(m - p.x) - Math.abs(n - p.x))[0]; if (g != null) { p.x = g; out.push(p); } });
  setPos(d, r, 'up', out);
}

/* ---------- free placing: a unit keeps the place and size it was given; what is left on the wall stays an open gap ---------- */
const range = (d, r, row) => row === 'up' ? upRange(d, r) : lowRange(d, r);
function upSegs(d, r) {                 // wall lengths the uppers may use: a tall unit in the middle cuts them
  const [a, b] = upRange(d, r), S = []; let x = a; if (dress(d)) return S; if (d.fp) return segF(d, r, 'up');
  place(d, r, 'low').forEach(p => { if (isTall(p.u) && p.x >= a - .5 && p.x < b) { const l = p.x - padT(p.u, 'l'); if (l - x > .5) S.push([x, l]); x = p.x + p.w + padT(p.u, 'r'); } }); if (b - x > .5) S.push([x, b]); return S;
}
const pos = (d, r, row) => place(d, r, row).filter(p => !isGap(p.u));
function setPos(d, r, row, I) {         // positions -> a list that fills the wall, with gaps between
  const [a, b] = range(d, r, row), t = row === 'up' ? 'gap' : 'sp', L = [], S = row === 'up' ? upSegs(d, r) : d.fp ? segF(d, r, 'low') : [[a, b]]; let x = a;
  const gap = (p, q) => { for (const [s, e] of S) { if (e <= p + .5) continue; if (s >= q - .5) break; if (s > p + .5) { L.push(mk(t, Math.round(s - p), { blk: 1 })); p = s; } const z = Math.min(e, q); if (z - p >= .5) { L.push(mk(t, Math.round(z - p))); p = z; } } if (q - p >= .5) L.push(mk(t, Math.round(q - p), { blk: 1 })); };
  I.sort((p, q) => p.x - q.x).forEach(p => { p.x = Math.round(p.x); if (p.x - x >= .5) gap(x, p.x); p.u.w = p.w; L.push(p.u); x = p.x + p.w; }); if (b - x >= .5) gap(x, b);
  d.runs[r][row === 'up' ? 'up' : 'low'] = L;
}
function settle(I, a, b) {              // push neighbours along instead of overlapping; corners never move
  if (I.length && isCorner(I[0].u) && I[0].u.cs !== 'r') { I[0].x = a; a += I[0].w; I = I.slice(1); }
  if (I.length && isCorner(I[I.length - 1].u) && I[I.length - 1].u.cs !== 'l') { const p = I[I.length - 1]; p.x = b - p.w; b = p.x; I = I.slice(0, -1); }
  let c = a; I.forEach(p => { p.x = Math.max(p.x, c); c = p.x + p.w; }); c = b; for (let i = I.length - 1; i >= 0; i--) { I[i].x = Math.min(I[i].x, c - I[i].w); c = I[i].x; }
  return !I.length || I[0].x >= a - .5;
}
const segsOf = (d, r, row) => row === 'up' ? upSegs(d, r) : d.fp ? segF(d, r, 'low') : [lowRange(d, r)];
const segAt = (S, x) => S.find(q => x >= q[0] - .5 && x <= q[1] + .5) || S.slice().sort((p, q) => Math.min(Math.abs(p[0] - x), Math.abs(p[1] - x)) - Math.min(Math.abs(q[0] - x), Math.abs(q[1] - x)))[0];
const inSeg = (I, s) => I.filter(p => p.x + p.w / 2 > s[0] && p.x + p.w / 2 < s[1]);
const space = (I, s) => s[1] - s[0] - I.reduce((a, p) => a + p.w, 0);
const freeOf = (d, r, row) => segsOf(d, r, row).reduce((a, s) => a + Math.max(0, space(inSeg(pos(d, r, row), s), s)), 0);
function hand(d, r, row) { if (row === 'up') d.runs[r].upAuto = 0; else d.auto = 0; }
/* every unit stands alone (owner, 1 Jan 2027: «مش عايز اي وحده تبقي مربوطه باللي جنبها»): on a wall a change of one unit never resizes or pushes
   another; what it leaves stays open, and it grows only into open space. Units that touch in the middle of the room are still one group: there they
   stand together, the others move along, and none changes its size. The uppers stay too, once something under them was changed by hand. */
const alone = r => LOOSE !== r, still = (d, r) => { const R = d.runs[r]; if (R && alone(r) && !isS(r) && (R.up || []).some(u => !isGap(u))) R.upAuto = 0; };
function gapsOf(J, s) { const G = []; let x = s[0]; J.slice().sort((p, q) => p.x - q.x).forEach(q => { if (q.x - x > .5) G.push([x, q.x]); x = Math.max(x, q.x + q.w); }); if (s[1] - x > .5) G.push([x, s[1]]); return G; }   // the open lengths between units
const free2 = (J, s, p) => { const G = gapsOf(J, s), a = G.find(g => Math.abs(g[1] - p.x) < .6), b = G.find(g => Math.abs(g[0] - p.x - p.w) < .6); return [a ? a[1] - a[0] : 0, b ? b[1] - b[0] : 0]; };   // open space that touches it, left and right
const padT = (u, k) => u.dk && u.dk[k] === 1 && isTall(u) ? T : 0;   // a tall unit's added panel also stands among the uppers
const rightC = (J, s) => { const p = J[J.length - 1]; return !!p && isCorner(p.u) && (p.u.cs ? p.u.cs === 'r' : p.x > s[0] + 1); }, leftC = (J, s) => { const p = J[0]; return !!p && isCorner(p.u) && (p.u.cs ? p.u.cs === 'l' : p.x < s[0] + 1); };
function put(d, r, spec, o) {           // o.after = beside this unit; o.at = where it was dropped; else the first gap that takes it
  o = o || {}; const up = TY[spec.t].row === 'up', row = up ? 'up' : 'low'; if (!d.runs[r] || up && (isS(r) || dress(d)) || r === 'S' && isTall(spec)) return { err: 'row' }; if (isF(r) && LOOSE !== r) return loose(d, r, () => put(d, r, spec, o && o.at != null ? Object.assign({}, o, { at: o.at + SLACK }) : o && o.after ? o : { after: (d.runs[r].low.filter(u => !isGap(u)).pop() || {}).id }), { err: 'full', free: 0 });
  const keep = pos(d, r, 'up'), I = pos(d, r, row), S = segsOf(d, r, row), u = clone(spec); ['l', 'no', 'id', 'cs', 'dg', 'lcw', 'lc', 'cp'].forEach(k => delete u[k]); u.id = uid(); if (!S.length) return { err: 'full', free: 0 };
  if (u.t === 'sink' && item(d.sink)) { u.need = item(d.sink).w + 90; u.w = Math.max(u.w, Math.ceil(u.need / 50) * 50); } if (u.t === 'hob' && u.under === 'oven' && firstOf(d, 'oven')) u.under = 'draw';
  if (alone(r) && !o.squeeze) return putAlone(d, r, row, u, o, { keep, I, S, want: spec.w });
  const af = o.after && I.find(p => p.u.id === o.after), [mn, mx] = lim(u, 1), Y = TY[u.t]; let s = af ? segAt(S, af.x + af.w / 2) : o.at != null ? segAt(S, o.at) : null;
  const best = S.slice().sort((p, q) => space(inSeg(I, q), q) - space(inSeg(I, p), p))[0]; if (!s || space(inSeg(I, s), s) < mn) s = best; const J = inSeg(I, s); let fr = Math.floor(space(J, s) + .01);
  if (o.squeeze && fr < u.w) { const k0 = af ? J.indexOf(af) : J.length; let need = (Y.fix ? u.w : Math.max(mn, Math.min(u.w, Math.max(mn, 300)))) - fr; J.map((q, k) => [Math.abs(k - k0), q]).sort((p, q) => p[0] - q[0]).forEach(([, q]) => { if (need <= 0 || stiff(q.u)) return; const t = Math.min(need, q.w - lim(q.u)[0]); if (t > 0) { q.w -= t; need -= t; fr += t; } }); }
  let w = clamp(u.w, mn, mx); if (fr < w) w = Y.fix ? [...Y.fix].reverse().find(q => q <= fr) || 0 : fr >= mn ? fr : 0; if (!w) return { err: 'full', free: fr }; u.w = w;
  const p = { u, w, x: 0 }; let i;
  if (af && J.includes(af)) { i = J.indexOf(af) + 1; p.x = af.x + af.w; if (isCorner(af.u) && i === J.length) i--; }
  else if (o.at != null) { p.x = clamp(o.at - w / 2, s[0], s[1] - w); i = J.findIndex(q => q.x + q.w / 2 > o.at); if (i < 0) i = J.length; }
  else { const G = []; let x = s[0]; J.forEach((q, k) => { if (q.x - x >= w - .5) G.push([k, x]); x = q.x + q.w; }); if (s[1] - x >= w - .5) G.push([J.length, x]); let g = G[G.length - 1]; if (d.fp && G.length && (isTall(u) || u.t === 'sink')) { const E = G.map(q => [q, q[0] < J.length ? J[q[0]].x : s[1]]), W = u.t === 'sink' && wins(d, r).filter(q => q.sill >= WT - 60)[0], h = E.map(([q, e]) => [q, W ? W.x > q[1] && W.x < e ? clamp(W.x - w / 2, q[1], e - w) : null : isTall(u) ? dodge(d, r, q[1], e, w) : null]).filter(z => z[1] != null).pop(); if (h) g = [h[0][0], Math.round(h[1])]; } if (g) { i = g[0]; p.x = g[1]; } else { i = J.length; p.x = x; } if (i > 0 && isCorner((J[J.length - 1] || {}).u || {}) && i === J.length && J.length > 1) i--; }
  if (rightC(J, s) && i === J.length) i--; if (leftC(J, s) && i === 0) i = 1;
  J.splice(i, 0, p); settle(J, s[0], s[1]); setPos(d, r, row, I.filter(q => !J.includes(q)).concat(J)); hand(d, r, row);
  if (u.t === 'cargo') { const G = fits(d, u, r), g = G.find(z => z.id === u.acc) || G[0]; if (g) u.acc = g.id; } hinges(d); if (!up) followUp(d, r, keep); return { id: u.id, w, want: spec.w };
}
const reach = (d, r, u, G) => { if (!isTall(u) || dress(d) || isS(r)) return G; const S = d.fp ? segF(d, r, 'up') : [upRange(d, r)]; if (!S.length) return G; const a = Math.min(...S.map(q => q[0])), b = Math.max(...S.map(q => q[1])); return G.map(g => [Math.max(g[0], a), Math.min(g[1], b)]).filter(g => g[1] - g[0] > .5); };   // a tall unit keeps clear of the upper corner that comes round from the next wall
function putAlone(d, r, row, u, o, { keep, I, S, want }) { // the open space nearest to where it was asked for; nobody else moves
  const [mn, mx] = lim(u, 1), Y = TY[u.t], af = o.after && I.find(p => p.u.id === o.after), G = reach(d, r, u, S.flatMap(s => gapsOf(inSeg(I, s), s))), most = Math.floor(Math.max(0, ...G.map(g => g[1] - g[0])) + .01); let w = clamp(u.w, mn, mx);
  if (most < w) { w = Y.fix ? [...Y.fix].reverse().find(q => q <= most) || 0 : most >= mn ? most : 0; if (!w) return { err: 'full', free: most }; } const F = G.filter(g => g[1] - g[0] >= w - .5); let g, x;
  if (af) { const e = af.x + af.w, D = F.map(q => [q, q[0] >= e - .6 ? q[0] - e : 40 + af.x - q[1]]).sort((a, b) => a[1] - b[1])[0]; g = D[0]; x = g[0] >= e - .6 ? g[0] : g[1] - w; }
  else if (o.at != null) { const at = o.at - w / 2, D = F.map(q => [q, clamp(at, q[0], Math.max(q[0], q[1] - w))]).sort((a, b) => Math.abs(a[1] - at) - Math.abs(b[1] - at))[0]; g = D[0]; x = D[1]; if (x - g[0] < 45) x = g[0]; else if (g[1] - x - w < 45) x = g[1] - w; }
  else { g = F[F.length - 1]; x = g[0]; if (d.fp && (isTall(u) || u.t === 'sink')) { const W = u.t === 'sink' && wins(d, r).filter(q => q.sill >= WT - 60)[0], h = F.map(q => [q, W ? W.x > q[0] && W.x < q[1] ? clamp(W.x - w / 2, q[0], q[1] - w) : null : isTall(u) ? dodge(d, r, q[0], q[1], w) : null]).filter(z => z[1] != null).pop(); if (h) { g = h[0]; x = Math.round(h[1]); } } }
  u.w = w; still(d, r); setPos(d, r, row, I.concat([{ u, w, x }])); hand(d, r, row); if (u.t === 'cargo') { const G = fits(d, u, r), q = G.find(z => z.id === u.acc) || G[0]; if (q) u.acc = q.id; } hinges(d); if (row === 'low') followUp(d, r, keep); return { id: u.id, w, want };
}
function moveAlone(d, f, x) { // along its wall: into open space, and past a neighbour only by changing places with it
  const { r, row } = f, keep = pos(d, r, 'up'), I = pos(d, r, row), S = segsOf(d, r, row), p = I.find(q => q.u.id === f.u.id), x0 = p.x, O = I.filter(q => q !== p), F = reach(d, r, f.u, S.flatMap(s => gapsOf(inSeg(O, s), s))).filter(g => g[1] - g[0] >= p.w - .5).map(g => { const e = Math.max(g[0], g[1] - p.w); let v = clamp(x, g[0], e); const a = v - g[0], b = e - v; if (Math.min(a, b) < 45) v = b < a ? e : g[0]; return [Math.abs(v - x), v]; }).sort((a, b) => a[0] - b[0]);
  const c0 = x0 + p.w / 2, k = Math.sign(x - x0), s = segAt(S, c0), P = inSeg(O, s).filter(q => { const m = q.x + q.w / 2; return k > 0 ? m > c0 && m < x + p.w : m < c0 && m > x; });   // its front edge is past the middle of the neighbour
  const e = P.length && (k > 0 ? Math.max(...P.map(q => q.x + q.w)) - p.w : Math.min(...P.map(q => q.x)));
  if (P.length && !P.some(q => isCorner(q.u)) && !(F[0] && F[0][0] < Math.abs(e - x))) { P.forEach(q => { q.x -= k * p.w; }); p.x = e; }
  else if (F[0]) p.x = F[0][1]; else return false;
  still(d, r); setPos(d, r, row, I); hand(d, r, row); if (row === 'low') followUp(d, r, keep); return true;
}
function moveTo(d, id, x) {             // drag a unit along its wall
  const f = find(d, id); if (!f || isCorner(f.u) || isGap(f.u)) return false; if (alone(f.r)) return moveAlone(d, f, x); const keep = pos(d, f.r, 'up'), I = pos(d, f.r, f.row), S = segsOf(d, f.r, f.row), p = I.find(q => q.u.id === id), c = x + p.w / 2, s = segAt(S, c), J = inSeg(I, s).filter(q => q !== p);
  if (space(J, s) < p.w - .5) return false; p.x = clamp(x, s[0], s[1] - p.w); let i = J.findIndex(q => q.x + q.w / 2 > c); if (i < 0) i = J.length; if (rightC(J, s) && i === J.length) i--; if (leftC(J, s) && i === 0) i = 1;
  const n = J[i - 1], m = J[i]; if (n && Math.abs(p.x - n.x - n.w) < 45) p.x = n.x + n.w; else if (m && Math.abs(m.x - p.x - p.w) < 45) p.x = m.x - p.w; else if (Math.abs(p.x - s[0]) < 45) p.x = s[0]; else if (Math.abs(s[1] - p.x - p.w) < 45) p.x = s[1] - p.w;
  J.splice(i, 0, p); settle(J, s[0], s[1]); setPos(d, f.r, f.row, I.filter(q => !J.includes(q)).concat(J)); hand(d, f.r, f.row); if (f.row === 'low') followUp(d, f.r, keep); return true;
}
function decoFit(d) {
  for (const r of Object.keys(d.runs)) { if (r === 'S') continue; for (const row of ['low', 'up']) {
    let I = pos(d, r, row); const want = I.some(p => p.u.dk && (p.u.dk.l === 1 || p.u.dk.r === 1)); if (!want) { if (row === 'low' || !place(d, r, 'low').some(p => padT(p.u, 'l') || padT(p.u, 'r')) || !I.length) continue; const S = segsOf(d, r, 'up'); if (I.every(p => S.some(q => p.x > q[0] - 1 && p.x + p.w < q[1] + 1)) && Math.abs(sum(d.runs[r].up) - (upRange(d, r)[1] - upRange(d, r)[0])) < 1) continue; followUp(d, r); continue; }
    if (row === 'up' && !I.every(p => segsOf(d, r, 'up').some(q => p.x > q[0] - 1 && p.x + p.w < q[1] + 1))) { d.runs[r].upAuto = 0; followUp(d, r); I = pos(d, r, 'up'); }
    const keep = pos(d, r, 'up'), S = segsOf(d, r, row); let ch = 0; const out = [];
    for (const s of S) { const J = inSeg(I, s).sort((p, q) => p.x - q.x), c = J.map(p => ({ l: 0, r: 0 })); if (!J.length) continue;
      J.forEach((p, i) => { const k = p.u.dk || {}, hs = isCorner(p.u) ? hideSide(d, r, p.u) : ''; if (['fill', 'wfill', 'ufill', 'hood'].includes(p.u.t)) return; if (k.r === 1 && hs !== 'r') c[i].r = T; if (k.l === 1 && hs !== 'l' && !(i && c[i - 1].r)) c[i].l = T; });
      const lack = J.map((p, i) => { const a = i ? J[i - 1].x + J[i - 1].w : s[0], b = i < J.length - 1 ? J[i + 1].x : s[1], fa = i ? a : null, fb = i < J.length - 1 ? b : null; return c[i].l && (fa == null ? p.x - s[0] : p.x - fa) < T - .6 && !(fa == null && openWall(d, r, row, 'l', s)) || c[i].r && (fb == null ? s[1] - p.x - p.w : fb - p.x - p.w) < T - .6 && !(fb == null && openWall(d, r, row, 'r', s)); }); const bad = lack.some(Boolean);
      if (!bad) { out.push(...J); continue; }
      if (c[0].l && openWall(d, r, row, 'l', s)) c[0].l = 0; const z = J.length - 1; if (c[z].r && openWall(d, r, row, 'r', s)) c[z].r = 0; let over = J.reduce((a, p, i) => a + p.w + c[i].l + c[i].r, 0) - (s[1] - s[0]), n = 400; const far = i => Math.min(...J.map((p, k) => lack[k] ? Math.abs(k - i) : 99));   // the unit that gets the panel gives its thickness, and only when its size is fixed the nearest one does
     
      while (over > .05 && n--) { const t = J.map((p, i) => [p, i]).filter(([p]) => !stiff(p.u) && p.w - lim(p.u)[0] > .5).sort(([p, i], [q, j]) => far(i) - far(j) || q.w - p.w)[0]; if (!t) return false; const v = Math.min(over, 6, t[0].w - lim(t[0].u)[0]); t[0].w -= v; t[0].ch = 1; over -= v; }
      J.forEach((p, i) => { p.x -= c[i].l; p.w += c[i].l + c[i].r; }); settle(J, s[0], s[1]); J.forEach((p, i) => { p.x += c[i].l; p.w = Math.round(p.w - c[i].l - c[i].r); }); ch = 1; out.push(...J); }
    if (!ch) continue; setPos(d, r, row, out); hand(d, r, row); if (row === 'low') followUp(d, r, keep); out.forEach(p => { if (p.ch) reacc(d, p.u, r); }); } }
  return true;
}
/* what a gap has left after the decor panels standing in it */
function spare(d, r, u) { const L = d.runs[r].low, i = L.indexOf(u), S = sidesM(d), q = j => S[(L[j] || {}).id] || {}; return u.w - (q(i - 1).xr ? T : 0) - (q(i + 1).xl ? T : 0); }
/* the end of a run that opens on the room: a panel there stands past the wall's length */
function openWall(d, r, row, k, s) { const L = d.runs[r].len; if (k === 'l' ? s[0] > .5 : s[1] < L - .5) return false; if (d.fp) { const j = joint(d, r, k); return !(j && j.a < 181); } const full = L >= d.room.d - 20; return k === 'l' ? r === 'B' && !full : r === 'C' && !full; }
function toWall(d, id, r2) { const f = find(d, id); if (!f || isCorner(f.u) || f.u.t === 'lcb' || f.r === r2) return false; const s = clone(f.u), t = put(d, r2, s, {}); if (!t.id) return false; remove(d, id); return t.id; }
function dup(d, id) { const f = find(d, id); if (!f || isCorner(f.u) || f.u.t === 'lcb' || isGap(f.u)) return { err: 'row' }; return put(d, f.r, f.u, { after: id }); }
function close(d, r, row) {             // bring the units together
  const keep = pos(d, r, 'up'), I = pos(d, r, row), S = segsOf(d, r, row), out = []; S.forEach(s => { const J = inSeg(I, s); J.forEach(p => { p.x = s[0]; }); settle(J, s[0], s[1]); out.push(...J); }); setPos(d, r, row, out); hand(d, r, row); if (row === 'low') followUp(d, r, keep); return true;
}
function norm(L) { for (let i = L.length - 1; i >= 0; i--) { if (isGap(L[i]) && L[i].w < .5) { L.splice(i, 1); continue; } if (i + 1 < L.length && isGap(L[i]) && isGap(L[i + 1]) && !L[i].blk === !L[i + 1].blk) { L[i].w += L[i + 1].w; L.splice(i + 1, 1); } } return L; }
function fillGap(d, id) {               // widen what is beside the gap; a small rest becomes a filler
  const f = find(d, id); if (!f || !isGap(f.u) || f.u.blk) return false; const keep = pos(d, f.r, 'up'), { list, i, u } = f, N = [list[i - 1], list[i + 1]].filter(n => n && !stiff(n) && !isGap(n)); let left = u.w;
  N.sort((p, q) => p.w - q.w).forEach((n, k) => { const [, m] = lim(n), t = Math.min(m - n.w, N.length - k > 1 ? Math.ceil(left / 2) : left); if (t > 0) { n.w += t; left -= t; } }); if (left > .5 && N.length > 1) { const n = N[0], t = Math.min(lim(n)[1] - n.w, left); if (t > 0) { n.w += t; left -= t; } }
  if (left >= 5 && left <= 200 && f.row === 'low') { Object.assign(u, { t: dress(d) ? 'wfill' : 'fill', w: left }); } else u.w = left; norm(list); hand(d, f.r, f.row); if (f.row === 'low') followUp(d, f.r, keep); return true;
}
function ideas(d, w, row) {             // library blocks that take this exact width
  const o = [], has1 = t => firstOf(d, t); (dress(d) ? ['hang', 'keep', 'more'] : row === 'up' ? ['up'] : ['low', 'tall']).forEach(k => LIB.find(q => q[0] === k)[2].forEach(b => { const y = TY[b.t]; if (['sink', 'hob', 'dw', 'fridge', 'ffree', 'hood'].includes(b.t) && has1(b.t) || ['fridge', 'ffree'].includes(b.t) && (has1('fridge') || has1('ffree'))) return; const m = y.fix ? [...y.fix].reverse().find(q => q <= w) : w >= y.min ? Math.min(w, y.max) : 0; if (m && !(b.t === 'cargo' && m !== b.w) && !(o.some(q => q.t === b.t && q.w === m && q.n === b.n && !b.z))) o.push(Object.assign({}, clone(b), { w: m })); }));
  const e = b => Math.abs(b.w - w) + (['fill', 'wfill', 'ufill'].includes(b.t) && w > 200 ? 900 : 0); return o.sort((p, q) => e(p) - e(q)).slice(0, 8);
}
function empty(d) {                     // a bare wall; an L or U keeps its corner unit
  if (d.fp) { Object.keys(d.runs).forEach(r => { if (r !== 'S') Object.assign(d.runs[r], { low: [], up: [], upAuto: 0 }); }); d.auto = 0; return tidy(d); }
  const W = d.room.w, len = { A: W, D: W, B: d.lenB, C: d.lenC, S: d.lenS }, X = { I: ['A'], L: [d.side === 'L' ? 'B' : 'C', 'A'], U: ['A', 'B', 'C'], P: ['A', 'D'] }[d.shape].slice(); if (d.isl) X.push('S'); d.runs = {};
  ['A', 'B', 'C', 'D', 'S'].forEach(r => { if (X.includes(r)) d.runs[r] = { len: clamp(len[r] || W, 1200, r === 'B' || r === 'C' ? d.room.d : W), low: [], up: [], upAuto: 0 }; });
  const co = () => ({ u: dress(d) ? mk('wcorner', 1140, { z: [Z('hang', 1000), Z('hang', 1000), Z('shelf', 0, 0)] }) : mk('corner', 1100), x: 0 }); for (const r of Object.keys(d.runs)) { const I = []; if (r === 'A') { if (has(d, 'B')) { const p = co(); p.w = p.u.w; I.push(p); } if (has(d, 'C')) { const p = co(); p.w = p.u.w; p.x = W - p.w; I.push(p); } } setPos(d, r, 'low', I); }
  for (const r of Object.keys(d.runs)) if (r !== 'S') setPos(d, r, 'up', []); d.auto = 0; suggest(d); return d;
}
/* a dressing room laid out three ways */
function genDress(d, v) {
  d.variant = v; empty(d); const B = l => { for (const g of LIB) { const q = g[2].find(b => b.l === l); if (q) return clone(q); } }, M = [['تعليق دورين', '4 أدراج ورفوف', 'تعليق طويل', 'رفوف', 'درجين وتعليق', 'جزامة'], ['تعليق طويل', 'تعليق دورين', 'درجين وتعليق', 'تعليق دورين', 'تعليق وجزم', 'رفوف'], ['4 أدراج ورفوف', 'رفوف', 'تعليق دورين', '6 أدراج ورفوف', 'جزامة', 'شنط']][v]; let k = 0;
  for (const r of Object.keys(d.runs)) { if (r === 'S') { const n = Math.max(1, Math.round(d.runs.S.len / 900)); for (let i = 0; i < n; i++) put(d, r, { t: 'draw', w: Math.floor(d.runs.S.len / n), n: 3 }, {}); const g = d.runs.S.low.find(isGap); if (g) fillGap(d, g.id); continue; }
    const L = freeOf(d, r, 'low'), n = Math.max(1, Math.round(L / 850)), w = Math.floor(L / n); for (let i = 0; i < n; i++) put(d, r, Object.assign(B(M[k++ % M.length]), { w: i === n - 1 ? L - w * (n - 1) : w }), {}); }
  hinges(d); d.auto = 1; return d;
}

/* ---------- three ways to lay out the same room ----------
   a ready layout is never handed over with a hob that has no place beside it, or one under the window, while another order of the same units avoids it; on a wall too short for all of them the dishwasher is what gives way */
const faults = d => checks(d).reduce((a, n) => a + (n.lvl === 'bad' ? 10 : n.lvl === 'warn' ? /^المشي/.test(n.t) ? 1 : /تحت الشباك/.test(n.t) ? 8 : 4 + (q => q ? Math.max(0, 30 - q[1]) / 10 : 0)(n.t.match(/^جنب البوتاجاز (\d+) سم بس من/)) : 0), 0);
function generate(d, v) { return roomy(gen1(d, v)); }
function gen1(d, v) {
  gen0(d, v); if (d.fp || dress(d)) return d; number(d); let best = faults(d); if (best < 4) return d; const keep = () => JSON.stringify([d.runs, d.side]), back = s => { const o = JSON.parse(s); d.runs = o[0]; d.side = o[1]; }; let top = keep(); const side = d.side, first = d.shape === 'I' ? [side, side === 'L' ? 'R' : 'L'] : [side];
  for (const sd of first) { if (sd !== side) { d.side = sd; gen0(d, v); d.side = side; } const base = keep(), hr = Object.keys(d.runs).find(r => d.runs[r].low.some(u => u.t === 'hob')); const n0 = faults(d); if (n0 < best) { best = n0; top = keep(); } if (!hr) break;
    for (const tight of [0, 1]) for (let i = 0; i < d.runs[hr].low.length && best >= 4; i++) { back(base); const R = d.runs[hr]; if (tight) { const k = R.low.findIndex(u => u.t === 'dw'); const hb = R.low.find(u => u.t === 'hob'); if (k < 0 && !(hb && hb.w > 600)) break; if (k >= 0) R.low.splice(k, 1); if (hb) hb.w = 600; if (i >= R.low.length) break; } const h = R.low.findIndex(u => u.t === 'hob'); if (i === h && !tight || isCorner(R.low[i])) continue; const u = R.low.splice(h, 1)[0]; R.low.splice(i, 0, u); if (R.low.some((q, k) => isCorner(q) && k && k < R.low.length - 1)) continue; R.low = fit(R.low, lowLen(d, hr)); const w = setWin(d), sk = R.low.find(q => q.t === 'sink'); if (w && sk && w.wall === hr) alignLow(R.low, sk.id, lowRange(d, hr)[0], w.x); hinges(d); R.up = []; R.upAuto = 1; genUp(d, hr); if (!whole(d)) continue; number(d); const q = faults(d); if (q < best) { best = q; top = keep(); } } }
  if (best >= 4 && d.shape === 'I') { const S = item(d.sink), sw = Math.max(800, S ? Math.ceil((S.w + 90) / 50) * 50 : 0), T = [[1, 400], [0, 400], [0, 300]].flatMap(([w, a]) => [0, 1].map(m => { const f = d.fridge === 'ffree' ? 850 : 600, L = [mk(d.fridge || 'fridge', f), mk('draw', a, { n: 3 }), mk('hob', 600, { under: 'oven' }), mk('draw', 450, { n: 3 }), mk('sink', sw, S ? { need: S.w + 90 } : {})]; if (w) L.push(mk('dw', 600)); return m ? L.reverse() : L; })).concat([0, 1].map(m => { const L = [mk(d.fridge || 'fridge', d.fridge === 'ffree' ? 850 : 600), mk('sink', sw, S ? { need: S.w + 90 } : {}), mk('draw', 450, { n: 3 }), mk('hob', 600, { under: 'oven' }), mk('cargo', 150)]; return m ? L.reverse() : L; }));   // the shortest wall that still works: 30 beside the hob, 45 between it and the sink
    for (const L of T) { if (best < 4) break; back(top); const R = d.runs.A, W = lowLen(d, 'A'); if (sum(L) > W) continue; R.low = fit(L, W); hinges(d); R.up = []; R.upAuto = 1; genUp(d, 'A'); if (!whole(d)) continue; number(d); const q = faults(d); if (q < best) { best = q; top = keep(); } } }
  back(top); return d;
}
function gen0(d, v) {
  if (d.fp) return arrange(d, v);
  if (dress(d)) return genDress(d, v); d.auto = 1;
  const { w: W, d: Dp } = d.room, s = d.shape, X = {}; d.variant = v;
  const D3 = (w, n) => mk('draw', w || 600, { n: n || 3 }), tower = v !== 2 && W >= (s === 'I' ? 4300 : 3900) || (v === 0 && s === 'U');
  const hob = () => mk('hob', v === 2 ? 900 : 600, { under: tower ? 'draw' : 'oven' }), sink = () => mk('sink', 800);
  const dw = () => mk('dw', 600), cor = () => mk('corner', W < (s === 'U' ? 2960 : 2700) ? 1000 : 1100), fr = () => mk(d.fridge || 'fridge', d.fridge === 'ffree' ? 850 : 600);
  const pan = () => mk('pantry', 450), car = w => mk('cargo', w || 150);
  if (s === 'I') X.A = v === 1 ? [fr(), tower && mk('oven', 600), sink(), dw(), D3(900), hob(), D3(400)]
    : v === 0 ? [fr(), W >= 4700 && pan(), tower && mk('oven', 600), D3(500), sink(), dw(), D3(600), hob(), car(), D3(400)]
    : [fr(), D3(700, 2), sink(), dw(), D3(800, 2), hob(), mk('open', 300)];
  if (s === 'L') {
    X.A = v === 1 ? [fr(), tower && mk('oven', 600), D3(500), sink(), dw(), cor()] : v === 0 ? [fr(), W >= 4400 && pan(), tower && mk('oven', 600), D3(500), sink(), dw(), cor()] : [fr(), D3(600, 2), sink(), dw(), cor()];
    X.C = v === 1 ? [car(300), D3(800), hob(), D3(400)] : v === 0 ? [car(300), D3(600), hob(), D3(400, 4)] : [car(300), D3(800, 2), hob(), mk('open', 300)];   // a 30 pull-out beside the corner keeps the drawers' handles away from the corner door's
  }
  if (s === 'U') {
    X.A = v === 1 ? [cor(), sink(), dw(), cor()] : [cor(), D3(400), sink(), dw(), cor()];
    X.B = [fr(), tower && mk('oven', 600), v === 0 && pan(), D3(600, v === 2 ? 2 : 3), car(300)];
    X.C = v === 0 ? [car(300), D3(600), hob(), D3(400, 4)] : [car(300), D3(800, v === 2 ? 2 : 3), hob(), D3(400)];
  }
  if (s === 'P') {
    X.A = [fr(), v === 0 && pan(), tower && mk('oven', 600), D3(500), sink(), dw(), D3(600)];
    X.D = v === 1 ? [D3(600), D3(900), hob(), D3(600)] : [mk('door2', 800), D3(600), hob(), car(300), D3(600)];
  }
  if (d.isl) X.S = v === 2 ? [D3(900, 2), D3(900, 2)] : [D3(600), mk('door2', 800), D3(600)];
  let runs = X;
  if (d.side === 'L') {
    runs = {}; const M = { A: 'A', B: 'C', C: 'B', D: 'D', S: 'S' };
    for (const r of Object.keys(X)) runs[M[r]] = X[r].filter(Boolean).reverse();
  }
  const len = { A: W, D: W, B: d.lenB, C: d.lenC, S: d.lenS }; d.runs = {};
  for (const r of ['A', 'B', 'C', 'D', 'S']) if (runs[r]) d.runs[r] = { len: clamp(len[r] || W, 1200, r === 'B' || r === 'C' ? Dp : W), low: runs[r].filter(Boolean), up: [], upAuto: 1 };
  const S = CAT.items[d.sink];
  each(d, u => { if (u.t === 'sink' && S) { u.need = S.w + 90; u.w = Math.max(u.w, Math.ceil(u.need / 50) * 50); } });
  for (const r of Object.keys(d.runs)) {
    d.runs[r].low = fit(d.runs[r].low, lowLen(d, r));
    const w = setWin(d), sk = d.runs[r].low.find(u => u.t === 'sink'); if (w && sk && w.wall === r) alignLow(d.runs[r].low, sk.id, lowRange(d, r)[0], w.x);
  }
  hinges(d); suggest(d, v); for (const r of Object.keys(d.runs)) genUp(d, r);
  return d;
}
function hinges(d) {
  for (const r of Object.keys(d.runs)) { const n = d.runs[r].low.length; d.runs[r].low.forEach((u, i) => { if ((u.t === 'door1' || u.t === 'pantry' || u.t === 'fridge') && !u.hg) u.hg = i < n / 2 ? 'l' : 'r'; }); }
}
const isLc = u => u.t === 'corner' && !!u.lc, LCW = 900, FZ = 582, slotOf = u => isLc(u) ? ['lcor'] : u.t === 'lcb' ? [] : SLOT[u.t];
/* where the other leg of a corner unit goes: the wall it meets, and the end of that wall */
function legAt(d, f) { const s = hideSide(d, f.r, f.u); if (!d.fp) { const r = s === 'l' ? 'B' : 'C'; if (f.r !== 'A' || !has(d, r)) return null; const [a, b] = lowRange(d, r); return s === 'l' ? { r, s: 'r', x: b, S: [a, b] } : { r, s: 'l', x: a, S: [a, b] }; } const j = joint(d, f.r, s); if (!square(j) || !d.runs[j.r]) return null; const t = tuck(d, j.r, j.s); if (!t || !t.corner) return null; const S = segsOf(d, j.r, 'low').find(q => Math.abs((j.s === 'l' ? q[0] : q[1]) - t.x) < 4); return S ? { r: j.r, s: j.s, x: j.s === 'l' ? S[0] : S[1], S } : null; }
const legOf = (d, id) => { let o = null; each(d, (u, r, row, x) => { if (u.t === 'lcb' && u.of === id) o = { u, r, x }; }); return o; };
function setLc(d, id, on) {
  const f = find(d, id); if (!f || f.u.t !== 'corner') return false; const u = f.u; if (!!u.lc === !!on) return true; const s = hideSide(d, f.r, u), ok = s === 'l' ? 'r' : 'l';
  if (!on) { /* back to a blind corner: everything as it stood before, as long as nobody touched it since */
    const B = u.lcw || {}, up = pos(d, f.r, 'up'), p = legOf(d, id); if (p) { const upL = pos(d, p.r, 'up'), J = pos(d, p.r, 'low').filter(q => q.u !== p.u), W = B.L || []; if (W.length === J.length && W.every(q => J.some(v => v.u.id === q[0] && Math.abs(v.w - q[3]) < 1 && Math.abs(v.x - q[4]) < 1))) J.forEach(v => { const q = W.find(z => z[0] === v.u.id); v.w = q[1]; v.x = q[2]; }); setPos(d, p.r, 'low', J); followUp(d, p.r, upL); J.forEach(v => { if (v.u.acc) reacc(d, v.u, p.r); }); }
    delete u.lc; delete u.lcw; if ((item(u.acc) || {}).s === 'lcor') delete u.acc; const I = pos(d, f.r, 'low'), q = I.find(v => v.u === u), a = B.add && I.find(v => v.u.id === B.add && Math.abs(v.w - (B.w - LCW)) < 1 && Math.abs(s === 'l' ? v.x - q.x - q.w : v.x + v.w - q.x) < 2);
    if (a) { q.w = B.w; if (s === 'r') q.x = a.x; if (a.u.dk && a.u.dk[ok] != null) { u.dk = Object.assign({}, u.dk, { [ok]: a.u.dk[ok] }); if (a.u.dg) u.dg = a.u.dg; } setPos(d, f.r, 'low', I.filter(v => v !== a)); followUp(d, f.r, up); } else resize(d, id, B.w || 1100);
    if (B.acc && item(B.acc) && !fitWhy(item(B.acc), inner(d, u)).length) u.acc = B.acc; return true; }
  const L = legAt(d, f); if (!L) return false; const need = LCW - CO, all = pos(d, L.r, 'low'), J = inSeg(all, L.S).sort((p, q) => L.s === 'r' ? q.x - p.x : p.x - q.x), rest = all.filter(p => !J.includes(p)), was = all.map(p => [p.u.id, p.w, p.x]); let e = L.s === 'r' ? L.x - need : L.x + need; const far = L.s === 'r' ? L.S[0] : L.S[1], tot = J.reduce((a, p) => a + p.w, 0); let over = tot + need - (L.S[1] - L.S[0]);
  if (over > .5) { for (const p of J) { if (stiff(p.u)) continue; const t = Math.min(over, Math.max(0, p.w - lim(p.u)[0])); p.w -= t; over -= t; if (over < .5) break; } if (over > .5) return false; }
  if (L.s === 'r') for (const p of J) { if (p.x + p.w > e) p.x = e - p.w; e = p.x; } else for (const p of J) { if (p.x < e) p.x = e; e = p.x + p.w; }
  if (L.s === 'r') { let a = far; J.slice().reverse().forEach(p => { if (p.x < a) p.x = a; a = p.x + p.w; }); } else { let b = far; J.slice().reverse().forEach(p => { if (p.x + p.w > b) p.x = b - p.w; b = p.x; }); }
  const w0 = u.w, dl = w0 - LCW; if (dl < -.5) return false; const keep = pos(d, L.r, 'up'), M = J.concat(rest).map(p => [p.u.id, p.w, p.x]); J.push({ u: { t: 'lcb', id: uid(), w: need, of: id, cs: L.s, lock: 1 }, x: L.s === 'r' ? L.x - need : L.x, w: need }); setPos(d, L.r, 'low', J.concat(rest)); followUp(d, L.r, keep); J.forEach(p => { if (p.u.acc) reacc(d, p.u, L.r); });
  /* what the blind corner leaves on its own wall becomes a unit of its own, or stays open; the neighbour keeps its size */
  const I = pos(d, f.r, 'low'), p = I.find(q => q.u === u), up = pos(d, f.r, 'up'); u.lcw = { w: w0, acc: u.acc || '', L: was.map(q => q.concat((M.find(m => m[0] === q[0]) || [0, 0, 0]).slice(1))) }; delete u.acc; u.lc = 1; p.w = LCW; if (s === 'r') p.x += dl;
  if (TY.cargo.fix.includes(Math.round(dl))) { const c = { t: 'cargo', id: uid(), w: dl }; I.push({ u: c, x: s === 'l' ? p.x + LCW : p.x - dl, w: dl }); u.lcw.add = c.id; if (u.dk && u.dk[ok] != null) { c.dk = { [ok]: u.dk[ok] }; if (u.dg) { c.dg = u.dg; delete u.dg; } u.dk = Object.assign({}, u.dk); delete u.dk[ok]; } }
  setPos(d, f.r, 'low', I); followUp(d, f.r, up); return true;
}
/* ---------- the decor side as a switch: a panel between two units is one panel, whichever of the two he is standing on ---------- */
const SLIM = T + 22, OPS = { l: 'r', r: 'l' };
function decoBy(d, f, k) { const s = k === 'l' ? -1 : 1, i = f.i + s, g = f.list[i], n = g && isGap(g) && g.w <= SLIM ? f.list[i + s] : null; return { g: n || g && isGap(g) && g.w <= SLIM && !g.blk && !f.list[i + s] ? g : null, n: n && !isGap(n) ? n : null }; }
function decoAt(d, id, k) { const f = find(d, id); if (!f) return null; const S = sidesM(d); if ((S[id] || {})['x' + k]) return { id, k }; const { n } = decoBy(d, f, k); return n && (S[n.id] || {})['x' + OPS[k]] ? { id: n.id, k: OPS[k] } : null; }
function decoSet(d, id, k, on) {       // false = no room for it; else [[id, mm]] of the units that gave or took back its thickness
  const f = find(d, id); if (!f) return false; const at = decoAt(d, id, k);
  if (on) { if (at) return []; const u = f.u, W = pos(d, f.r, f.row).map(p => [p.u, p.w, p.x, p.u.acc || '']); u.dk = Object.assign({}, u.dk, { [k]: 1 }); const { n } = decoBy(d, f, k); if (n && n.dk && n.dk[OPS[k]] === 0) { n.dk = Object.assign({}, n.dk); delete n.dk[OPS[k]]; } if (decoFit(d) === false) return false;
    const N = pos(d, f.r, f.row), G = W.map(([v, w, x, a]) => { const p = N.find(q => q.u.id === v.id); return p && (Math.abs(p.w - w) > .4 || Math.abs(p.x - x) > .4 || (p.u.acc || '') !== a) ? [v.id, w, x, p.w, p.x, a] : null; }).filter(Boolean); if (G.length) u.dg = Object.assign({}, u.dg, { [k]: G }); return G.filter(q => q[1] - q[3] > .4).map(q => [q[0], Math.round(q[1] - q[3])]); }
  const h = at ? find(d, at.id) : f, kk = at ? at.k : k, u = h.u, { g, n } = decoBy(d, h, kk), G = (u.dg || {})[kk]; u.dk = Object.assign({}, u.dk, { [kk]: 0 }); if (u.dg) { u.dg = Object.assign({}, u.dg); delete u.dg[kk]; if (!Object.keys(u.dg).length) delete u.dg; } if (n) n.dk = Object.assign({}, n.dk, { [OPS[kk]]: 0 });
  /* the slit it stood in closes again. Nobody touched the wall since: all as it was before the panel. Else whoever is nearest and can grow takes the thickness */
  const keep = pos(d, h.r, 'up'), I = pos(d, h.r, h.row).sort((p, q) => p.x - q.x), back = [], end = () => { setPos(d, h.r, h.row, I); hand(d, h.r, h.row); if (h.row === 'low') followUp(d, h.r, keep); return back; };
  if (G && G.every(q => { const p = I.find(v => v.u.id === q[0]); return p && Math.abs(p.w - q[3]) < .6 && Math.abs(p.x - q[4]) < .6; })) { G.forEach(q => { const p = I.find(v => v.u.id === q[0]); if (q[1] - p.w > .4) back.push([q[0], Math.round(q[1] - p.w)]); p.w = q[1]; p.x = q[2]; if (q[5]) p.u.acc = q[5]; }); return end(); }
  if (!g) return []; const a = n ? I.findIndex(p => p.u === (kk === 'r' ? u : n)) : kk === 'r' ? I.length - 1 : -1, b = a + 1; let w = g.w;
  const grow = (i, mm) => { if (i < 0 || mm < .5) return 0; const p = I[i], lo = i <= a, M = lo ? I.slice(i + 1, a + 1) : I.slice(b, i); if (M.some(q => isCorner(q.u) || q.u.t === 'lcb' || q.u.blk) || lo && i < a && M.some((q, j) => Math.abs(q.x - (j ? M[j - 1].x + M[j - 1].w : p.x + p.w)) > 1) || !lo && M.some((q, j) => Math.abs(q.x + q.w - (j < M.length - 1 ? M[j + 1].x : p.x)) > 1)) return 0; if (isCorner(p.u) || stiff(p.u)) return 0; const t = Math.min(mm, w, lim(p.u)[1] - p.w); if (t < .5) return 0; p.w += t; if (!lo) p.x -= t; M.forEach(q => { q.x += lo ? t : -t; }); w -= t; back.push([p.u.id, Math.round(t)]); return t; };
  I.map((p, i) => i).sort((p, q) => Math.min(Math.abs(p - a), Math.abs(p - b)) - Math.min(Math.abs(q - a), Math.abs(q - b))).forEach(i => grow(i, w));
  if (back.length) { end(); back.forEach(q => { const v = find(d, q[0]); if (v && v.u.acc) reacc(d, v.u, v.r); }); } return back;
}
/* after every change: a corner that lost its leg is a plain corner again, a leg that lost its corner is an empty place; false when the two have come apart */
function lcOk(d) { let ok = true; const C = [], B = []; each(d, (u, r, row, x) => { if (isLc(u)) C.push({ u, r, row, x }); if (u.t === 'lcb') B.push({ u, r, x }); }); B.forEach(b => { if (!C.some(c => c.u.id === b.u.of)) { const J = pos(d, b.r, 'low').filter(q => q.u !== b.u); setPos(d, b.r, 'low', J); } }); C.forEach(c => { const b = B.find(q => q.u.of === c.u.id); if (!b) { delete c.u.lc; return; } const L = legAt(d, c); if (!L || L.r !== b.r || Math.abs((L.s === 'r' ? b.x + b.u.w : b.x) - L.x) > 3 || Math.abs(c.u.w - LCW) > 1) ok = false; else b.u.cs = L.s; }); return ok; }
function hideSide(d, r, u) { if (u.cs) return u.cs; const l = d.runs[r].low.includes(u) ? d.runs[r].low : d.runs[r].up; return l.indexOf(u) === 0 ? 'l' : 'r'; }

/* ---------- accessories that truly fit ---------- */
/* ---------- what each product needs, from the makers' own sheets ----------
   iw = clear inside width (0 = no limit), d = clear depth, h = clear height, door = door width, kg = load. ask = the maker's figure is not on hand, so the screen says to check the supplier's sheet.
   Kesseböhmer LeMans II (peka.com shop + Hettich shop 9207583); PEKA Magic Corner data sheet 2023.06; K-Line MA 406946 + Hettich shop 9352784/6/7; TANDEM solo MA 4043660000; TANDEM MA 401784; Dispensa (Hettich 9117200/13); iMove fitting sheet;
   Hailo AS 3636001; ChefsTable (Ostermann, Naber); CONERO (kesseboehmer.com, cabinetparts); AVENTOS HK top (Blum catalogue 2022 p.46, programme page) */
const KB = 'Kesseböhmer', FIT = {}, fitOf = id => (item(id) || {}).f || FIT[id]; const setFit = (ids, o) => ids.split(' ').forEach(i => { FIT[i] = o; });
setFit('81196', { d: 500, h: [1500, 0], ask: 1, src: '', note: 'بتلف حوالين نفسها، فعرضها محكوم بعمق الدولاب: جوه عمق 56 آخرها حوالي 40 سم. اسأل المورد عن قطر اللفة قبل الطلب.' });
setFit('53232 53231', { iw: [960, 0], d: 500, h: [600, 750], door: 600, kg: '25 كجم للصينية', size: 'الصينية 95 × 45 سم', src: KB + ' LeMans II 600' }); setFit('27452 53230', { iw: [800, 0], d: 500, h: [600, 750], door: 450, kg: '25 كجم للصينية', size: 'الصينية 79 × 39 سم', src: KB + ' LeMans II 450' });
setFit('27503 27502', { iw: [860, 1071], d: 500, h: [540, 0], door: 450, kg: '32 كجم: 7 لكل رف قدام و9 لكل رف ورا', size: '4 صواني', src: 'PEKA Magic Corner Standard', note: 'فيه موديلين: 900 لعرض من جوه 86 لـ 97 سم، و1000 لعرض 96 لـ 107. اطلب اللي على مقاس الوحدة.' }); setFit('57071 57070', { iw: [860, 0], d: 500, door: 450, ask: 1, src: 'Inoxa Dynamic Corner' });
setFit('27467 34956', { iw: [112, 0], d: 485, h: [552, 0], kg: '12 كجم', size: 'رفين', src: KB + ' K-Line 150', note: 'بيتركب على الجنب اليمين بس.' }); setFit('27465 27463', { iw: [262, 268], d: 477, h: [523, 0], kg: '20 كجم', size: 'رفين، الصينية 22.4 سم', src: KB + ' K-Line 300' }); setFit('27466 27464', { iw: [362, 368], d: 477, h: [523, 0], kg: '20 كجم', size: 'رفين، الصينية 32.4 سم', src: KB + ' K-Line 400' });
setFit('29916 28025 74661 74660', { d: 480, ask: 1, src: 'Inoxa' }); setFit('27895 55762 82916 57082', { d: 480, ask: 1, src: '' }); setFit('27524', { iw: [364, 0], d: 427, h: [396, 0], kg: '20 لتر', size: '24.5 × 42.7 × ارتفاع 39.6 سم', src: 'Hailo AS Solo 20' });
setFit('74398', { iw: [364, 564], d: 535, kg: '16 كجم للجهاز، 19 مع الرف', src: KB + ' ChefsTable' }); setFit('57043 28017 28018', { d: 480, ask: 1, src: 'Inoxa' }); setFit('27910', { iw: [262, 268], d: 485, h: [560, 0], ask: 1, src: 'Sous-Chef One', note: 'بيتركب والوش مثبت عليه، زي السحّاب. راجع ورقة التركيب.' });
setFit('53241', { iw: [562, 0], d: 500, h: [1700, 0], kg: '80 كجم', size: '6 سلات', src: KB + ' TANDEM solo' }); setFit('80568 80567', { iw: [412, 0], d: 500, h: [1700, 0], size: '6 سلات', src: KB + ' TANDEM solo', note: 'الارتفاع على موديل 170. اتأكد من المورد أي طول عنده.' }); setFit('27453', { iw: [562, 0], d: 500, h: [1700, 0], kg: '10 كجم للرف و4 كجم لرف الضلفة', size: '12 رف', src: KB + ' TANDEM' });
setFit('27451 27450', { iw: [262, 0], d: 500, h: [1600, 2300], kg: '100 كجم', size: '5 رفوف', src: KB + ' DISPENSA 300', note: 'فيه مقاسين للفريم: 160 لـ 200 و190 لـ 230 سم من جوه.' }); setFit('40619', { iw: [362, 0], d: 500, h: [1600, 2300], kg: '100 كجم', size: '5 رفوف', src: KB + ' DISPENSA 400', note: 'فيه مقاسين للفريم: 160 لـ 200 و190 لـ 230 سم من جوه.' }); setFit('74656', { iw: [362, 0], d: 500, h: [1600, 0], ask: 1, src: KB + ' CONVOY Lavido' });
setFit('74395', { iw: [862, 868], d: 270, h: [470, 0], kg: '8 كجم', size: 'صينية واحدة، 38 سم ارتفاع الحركة', src: KB + ' iMove 900' }); setFit('53284', { iw: [562, 568], d: 270, h: [470, 0], kg: '8 كجم', size: 'صينية واحدة، 38 سم ارتفاع الحركة', src: KB + ' iMove 600' }); setFit('56139 80332 28068 28000', { d: 260, ask: 1, src: '' }); setFit('81201', { iw: [864, 0], d: 300, h: [664, 0], kg: '15 كجم', size: '86.4 × 18.2 × ارتفاع 66.4 سم', ask: 1, src: 'Higold Star Move', note: 'الرف بينزل من تحت الوحدة، فالعلبة بتتعمل بمدادتين بدل الأرضية.' });
setFit('30435', { iw: [985, 1168], d: 343, h: [750, 0], kg: '12 كجم', src: KB + ' CONERO' }); setFit('81188 33363 rm_1324', { d: 343, h: [750, 0], ask: 1, src: '' }); setFit('30451 30453 30454 30430 30448 30450', { d: 475, h: [110, 0], src: KB + ' CONERO' }); setFit('30427', { iw: [457, 0], d: 475, src: KB + ' CONERO' }); setFit('81184', { d: 460, ask: 1, src: '' }); setFit('30437', { iw: [762, 0], ask: 1, src: KB + ' CONERO' });
setFit('27904 55764 55765 55766 85674 86244 86243 81198 81199 30457 53272', { ask: 1, src: '' }); Object.assign(FIT, Object.fromEntries([['81198', 13], ['81199', 11.5], ['86243', 9.5], ['86244', 6.5]].map(([i, h]) => [i, Object.assign({}, FIT[i], { note: `بيتحط في أول درج ارتفاعه الصافي ${h} سم أو أكتر.` })])));
/* ---------- real sizes ----------
   Nothing is stretched to its place. i.rz = a tray: [width, narrowest after cutting, depth, shallowest after cutting]; f.st = sold in these clear widths only; i.f1 = one size whatever is round it */
const boxIn = (d, u, lw, inn) => { const f = { k: 'drawer', h: 200, inn: inn ? 1 : 0, lw: lw || 0 }, B = boxOf(d, u, f); return { w: B.LW - B.in - 2, d: B.NL - (B.leg ? 48 : B.metal ? 60 : 44) - 2, nl: B.NL }; };
const trayIn = (i, o) => i && i.rz && o && o.w ? { w: Math.min(i.rz[0], o.w), d: Math.min(i.rz[2], o.d), cut: i.rz[0] > o.w + .5 || i.rz[2] > o.d + .5, gap: Math.max(0, Math.round(o.w - i.rz[0])) } : null;
const effW = (i, w) => { const f = (i && i.f) || {}; if (f.st) { const q = f.st.filter(v => v <= w + 3).pop(); return Math.min(w, q || w); } return i && i.f1 && f.iw && f.iw[0] && !f.iw[1] ? Math.min(w, f.iw[0]) : w; };   // the width a product is drawn at inside a clear width w
/* under a sink: the bowl, and below it the strainer and the space-saving trap that runs to the back wall. y from the unit's floor board, x from its left end, z from the wall */
const BOWL = 200, TRAP = 120;
function sinkGeo(d, u) {
  const S = item(d.sink); if (!S || u.t !== 'sink') return null; const x0 = u.w / 2 - S.w / 2, steel = /استانلس/.test(S.n), two = /حوضين/.test(S.n) || S.id === '51989', f = S.id === '55680' || S.id === '51989' ? .5 : .56, iw = S.w - 48, z = Math.min(74, DT - S.d - 14) + 62 + (S.d - 86) * (steel || S.id === '29658' ? .3 : .5), c = (two ? [iw * f * .5, iw * f + iw * (1 - f) * .5] : [iw / 2]).map(v => Math.round(x0 + 24 + v)), yB = WT - BOWL - PL - T;
  return { bowl: [Math.round(x0 + 20), Math.round(x0 + S.w - 20)], yb: yB, yt: yB - TRAP, x: c, z: Math.round(z), out: Math.min(u.w - 78, c[c.length - 1] + 150), yo: 400 - PL - T };
}
const needH = i => { const f = i.f || {}, v = i.v || {}, m = /([\d.]+) × (?:ارتفاع )?([\d.]+) × (?:ارتفاع )?([\d.]+) سم/.exec(f.size || ''); if (m && i.s === 'sink') return Math.round(m[3] * 10); return f.h ? f.h[0] - (i.m === 'pbin' || i.m === 'bins' || !i.m ? 12 : 30) : v.h || 0; };
/* where a bin stands under a sink so that it clears the trap: its left edge inside the unit, or why there is no such place */
function underSink(d, u, i) {
  const g = sinkGeo(d, u); if (!g || !i || i.s !== 'sink') return { x: null, why: '' }; const H = needH(i), iw = u.w - 2 * T, c = v => Math.round(v) / 10, hs = u.w <= 600 ? 1 : 2, f = i.f || {}, D = (i.v && i.v.d) || (i.m === 'dbin' ? 300 : 470), back = D > deep(d, u) - 20 - 85; if (!H || H <= g.yt + 4 && !(back && H > g.yo)) return { x: null, why: '', h: H };
  if (H > g.yb) return { why: `ارتفاعها ${c(H)} سم، وتحت الحوض فاضي ${c(g.yb)} سم بس`, k: 'bowl', h: H };
  const low = H <= g.yt + 4, no = [low ? [g.out - 45 - T, g.out + 45 - T] : [Math.min(...g.x) - 62 - T, back ? g.out + 45 - T : Math.max(...g.x) + 62 - T]], W = f.bw || (i.v && i.v.R ? i.v.R * 2 + 46 : i.v && i.v.w) || (f.iw ? f.iw[0] - 10 : 260), hung = i.m === 'dbin' || i.id === '27524', m = hung ? 2 : 30, L = [], ok = x => no.every(q => x + W <= q[0] + .5 || x >= q[1] - .5);
  (hung ? [0, iw - W] : [m, iw - W - m, hs === 1 ? iw - W - 6 : m]).forEach(x => { if (x >= 0 && x + W <= iw + .5 && ok(x)) L.push(x); });
  return L.length ? { x: L[0], why: '', side: 1, h: H } : { why: low ? 'هتخبط في ماسورة الصرف اللي نازلة على الحيطة، وعمقها واصل لها' : `هتخبط في صرف الحوض: السيفون نازل لحد ${c(g.yt)} سم من أرضية الوحدة، وارتفاعها ${c(H)}`, k: 'trap', h: H };
}
/* why a product does not go into this opening: [] = it fits */
function fitWhy(i, o) {
  const f = i.f || FIT[i.id], W = [], c = v => Math.round(v) / 10; if (!f) return W;
  if (i.rz && o.tr) { const [w, wm, dp, dm] = i.rz, b = o.tr; if (b.w < wm - .5) W.push(wm < w ? `الدرج من جوه عرضه ${c(b.w)} سم، وأقل مقاس ليها بعد القص ${c(wm)}` : `عرضها ${c(w)} سم ومابتتقصش، والدرج من جوه ${c(b.w)}`); if (b.d < dm - .5) W.push(dm < dp ? `الدرج من جوه عمقه ${c(b.d)} سم، وأقل عمق ليها بعد القص ${c(dm)}` : `عمقها ${c(dp)} سم، والدرج من جوه ${c(b.d)}`); return W; }
  if (f.st && o.iw != null && !f.st.some(v => Math.abs(v - o.iw) < 3.6)) { W.push(`بتيجي لوحدة ${f.st.map(v => c(v + 36)).join(' أو ')} سم بس، ودي ${c(o.iw + 36)}`); return W; }
  const hw = i.dr && o.hs === 2 ? o.u / 2 - 35 : null; if (hw != null && f.iw && hw < f.iw[0] - .5) W.push(`محتاج ضلفة ${c(f.iw[0] + 35)} سم والموجودة ${c(o.u / 2)}`); if (f.bw && o.hs && o.iw < f.bw + 34 * o.hs) W.push(`محتاج عرض من جوه ${c(f.bw + 34 * o.hs)} سم عشان يعدّي من جنب المفصلة`); if (f.iw && o.iw != null) { if (o.iw < f.iw[0] - .5) W.push(`محتاج عرض من جوه ${c(f.iw[0])} سم والموجود ${c(o.iw)}`); if (f.iw[1] && o.iw > f.iw[1] + .5) W.push(`آخره عرض من جوه ${c(f.iw[1])} سم والموجود ${c(o.iw)}`); }
  const dr = (traysOut(i) || o.hin && !/^2750[0-3]$/.test(i.id)) && o.doorC != null ? o.doorC : o.door; if (f.door && dr != null && dr < f.door - .5) W.push(`محتاج ضلفة ${c(f.door)} سم والموجودة ${c(dr)}`); if (f.d && o.d != null && o.d < f.d) W.push(`محتاج عمق من جوه ${c(f.d)} سم والموجود ${c(o.d)}`);
  if (i.s === 'pantry' && o.h != null) { const q = fixQ(i, o.h + 2 * T); if (q) o = Object.assign({}, o, { h: q - T }); }
  if (f.h && o.h != null) { if (o.h < f.h[0]) W.push(`محتاج ارتفاع من جوه ${c(f.h[0])} سم والموجود ${c(o.h)}`); if (f.h[1] && o.h > f.h[1]) W.push(`آخره ارتفاع من جوه ${c(f.h[1])} سم والموجود ${c(o.h)}`); } return W;
}
const inner = (d, u) => ({ tr: u.t === 'draw' ? boxIn(d, u) : null, iw: u.w - 2 * T, d: deep(d, u) - (u.bk === 18 ? T : 20), h: topU(d, u) - baseY(d, u) - 2 * T, door: u.t === 'corner' ? u.w - CO : null, hin: u.t === 'corner' && u.hc === 'in', doorC: u.t === 'corner' ? u.w - CO + 60 - (f => f ? cornerFill(d, f.r, f.u) : 60)(u.id && find(d, u.id)) : null, hs: u.t === 'door1' || u.t === 'sink' && u.w <= 600 ? 1 : u.t === 'door2' || u.t === 'sink' ? 2 : 0, u: u.w });
const zfitWhy = (d, u, z, i) => { const w = (zones(d, u).flatMap(c => c.Z.map(q => [c, q])).find(q => q[1].z === z) || [{ w: u.w - 2 * T }, { h: 0 }]); const cl = ['door', 'mir', 'glass'].includes(skin(d, u)), W = fitWhy(i, { iw: w[0].w, tr: i.rz ? boxIn(d, u, u.t === 'slide' ? w[0].w - 2 * T : w[0].w, u.t === 'slide') : null, d: deep(d, u) - 20 - (u.t === 'slide' ? 100 : 0), h: w[1].h }); if (i.m === 'side3' && cl && w[0].w < 392) W.push(`محتاج عرض من جوه 39.2 سم عشان يعدّي من جنب المفصلة، والموجود ${Math.round(w[0].w) / 10}`); if (i.s === 'hang' && PL + w[1].y + w[1].h < 1700) W.push('الشماعة اللي بتنزل للتعليق العالي بس، والماسورة دي واطية'); if (i.tall && z.n) W.push('محتاج القسم من غير رفوف'); if (i.s === 'wshelf' && !i.tall && z.n && i.f && i.f.h && w[1].h && (w[1].h + T) / (z.n + 1) - T < i.f.h[0]) W.push('المسافة بين الرفوف أقل من ارتفاعه، قلّل رف'); if (i.s === 'shoe' && i.id !== '81196' && (w[1].h < 240 || (w[1].n || 1) > 1 && (w[1].h - 235) / (w[1].n - 1) < 128)) W.push('المسافة بين رفوف الجزم ضيقة عليه، قلّل رف'); return W; };
const ZSLOT = { hang: 'hang', trs: 'trs', shoe: 'shoe', draw: 'wdraw', shelf: 'wshelf' };
function zfits(d, u, z) { const c = zones(d, u).find(q => q.Z.some(e => e.z === z)), w = u.t === 'slide' ? c.w + 36 : u.w; return Object.values(CAT.items).filter(i => i.t === 'acc' && i.s === ZSLOT[z.k] && w >= i.w[0] && w <= i.w[1] && !(z.k === 'shoe' && /81196/.test(i.id) && z.h && z.h < 1500) && !zfitWhy(d, u, z, i).length); }

const SLOT = { corner: ['corner'], cargo: ['cargo'], sink: ['sink'], draw: ['draw'], hob: [], door1: ['door', 'sink'], door2: ['door', 'sink'], pantry: ['pantry'], u1: ['wall'], u2: ['wall'], glass: [], lift: [], rack: ['rack'] };
/* how far a tray is from the drawer's own size: what has to be cut off it, or what stays empty beside it */
const loose1 = (d, u, i) => { if (!i.rz) return 20; const b = boxIn(d, u); return i.rz[0] > b.w ? (i.rz[0] - b.w) * .4 : b.w - i.rz[0]; };
/* i.h = the side it opens towards, as the makers name it (LeMans right swing, PEKA swings out right): a corner whose closed part is on the left takes the right one */
function fits(d, u, r) {
  const s = slotOf(u) || []; if (!s.length) return [];
  const hs = u.t === 'corner' ? hideSide(d, r, u) : '';
  return Object.values(CAT.items).filter(i => i.t === 'acc' && s.includes(i.s) && (!hs || !i.h || i.h !== hs) && u.w >= i.w[0] && u.w <= i.w[1] && !fitWhy(i, inner(d, u)).length && (i.s !== 'draw' || insAt(d, u, fronts(d, r, u), i) >= 0) && !underSink(d, u, i).why).sort(s.includes('draw') ? (a, b) => loose1(d, u, a) - loose1(d, u, b) || a.a - b.a : (a, b) => a.a - b.a);
}
function wFor(d, u, i) {                 // the nearest width at which a unit takes this product
  if (!i.w) return u.w; const F = TY[u.t].fix, a = Math.max(i.w[0], F ? 0 : i.slim ? 0 : TY[u.t].min || 0), b = Math.min(i.w[1], TY[u.t].max || 9999), ok = w => { const v = Object.assign({}, u, { w }); return !fitWhy(i, inner(d, v)).length && !underSink(d, v, i).why; }; if (F) return F.filter(w => w >= i.w[0] && w <= i.w[1] && ok(w)).sort((p, q) => Math.abs(p - u.w) - Math.abs(q - u.w))[0] || null;
  if (b < a) return null; const w0 = u.w >= a && u.w <= b ? u.w : Math.min(b, Math.max(a, goW(i, u.w))), m = u.w > b ? Math.floor(b / 50) * 50 : w0; if (m >= a && ok(m)) return m; if (ok(w0)) return w0; for (const st of [50, 10]) for (let k = 0; k * st <= 300; k++) for (const w of [(Math.ceil(w0 / st) + k) * st, (Math.floor(w0 / st) - k) * st]) if (w >= a && w <= b && ok(w)) return w; return null;
}
function znear(d, u, z) {                // a dressing zone's products that need another width of the unit
  if (u.t !== 'ward' || (u.cols || []).length > 1) return []; const Y = TY.ward;
  return Object.values(CAT.items).filter(i => { if (i.t !== 'acc' || i.s !== ZSLOT[z.k] || u.w >= i.w[0] && u.w <= i.w[1]) return false; const w = goW(i, u.w); return w >= Y.min && w <= Y.max && Math.abs(w - u.w) <= 160 && !zfitWhy(d, Object.assign({}, u, { w }), z, i).length; }).sort((p, q) => Math.abs(goW(p, u.w) - u.w) - Math.abs(goW(q, u.w) - u.w));
}
function near(d, u, r) {               // would fit after a small change of width
  const s = slotOf(u) || []; if (!s.length) return []; const hs = u.t === 'corner' ? hideSide(d, r, u) : '';
  return Object.values(CAT.items).filter(i => i.t === 'acc' && s.includes(i.s) && (!hs || !i.h || i.h !== hs)).map(i => [i, wFor(d, u, i)]).filter(q => q[1] && Math.abs(q[1] - u.w) > .5 && Math.abs(q[1] - u.w) <= 250).sort((p, q) => Math.abs(p[1] - u.w) - Math.abs(q[1] - u.w)).map(q => q[0]).slice(0, 60);
}
/* what stands in the way, in words, and the one change that lets it in */
const noGo = (d, f, i) => { const { u, r } = f; if (u.t === 'corner' && i.h && i.h === hideSide(d, r, u)) return [`دي النسخة اللي بتفتح ${i.h === 'r' ? 'يمين' : 'شمال'}، والركنة هنا محتاجة اللي بتفتح ${i.h === 'r' ? 'شمال' : 'يمين'}`]; const W = fitWhy(i, inner(d, u)), us = underSink(d, u, i).why; if (us) W.push(us); if (!W.length && i.w && (u.w < i.w[0] - .5 || u.w > i.w[1] + .5)) W.push(`معمول لوحدة ${i.w[0] === i.w[1] ? i.w[0] / 10 : `${i.w[0] / 10} لـ ${i.w[1] / 10}`} سم، ودي ${Math.round(u.w) / 10}`); if (!W.length && i.s === 'draw' && insAt(d, u, fronts(d, r, u), i) < 0) { const L = drawersFor(d, u, fronts(d, r, u), i); W.push(L.length ? `محتاج درج ارتفاعه الصافي ${Math.round(inHigh(i)) / 10} سم، ومفيش درج هنا بالارتفاع ده` : 'الوحدة دي مفيهاش أدراج'); } return W; };
function cure(d, id, i) {               // { k: 'alt' | 'w' | 'dp' | 'h' | 'n' | 'bk', v, t } or null; each one is tried before it is offered
  const f = find(d, id); if (!f) return null; const u = f.u, r = f.r, good = (p, w) => { const v = Object.assign({}, u, p); if (w) v.w = w; return !noGo(d, Object.assign({}, f, { u: v }), i).length; }, c = v => Math.round(v) / 10;
  if (u.t === 'corner' && i.h && i.h === hideSide(d, r, u)) { const a = Object.values(CAT.items).find(q => q.t === 'acc' && q.s === 'corner' && q.g === i.g && q.cl === i.cl && q.z === i.z && q.h && q.h !== i.h) || Object.values(CAT.items).find(q => q.t === 'acc' && q.s === 'corner' && q.g && q.g === i.g && q.h !== i.h); if (a && !noGo(d, f, a).length) return { k: 'alt', v: a.id, t: 'حط الجهة التانية' }; if (a) { const q = cure(d, id, a); if (q && q.k === 'w') return { k: 'alt', v: a.id, t: `الجهة التانية، والوحدة ${c(q.v)} سم` }; } return null; }
  const w = wFor(d, u, i); if (w && Math.abs(w - u.w) > .5 && good({}, w)) return { k: 'w', v: w, t: `خلي الوحدة ${c(w)} سم` };
  if (i.s === 'draw' && u.t === 'draw') for (let n = (u.n || 3) - 1; n > 0; n--) if (good({ n, dh: null })) return { k: 'n', v: n, t: n === 1 ? 'خليها درج واحد' : n === 2 ? 'خليها درجين' : `خليها ${n} أدراج` };
  if (!['sink', 'hob', 'dw', 'oven', 'fridge'].includes(u.t)) for (let q = deep(d, u) + 10; q <= (u.t === 'slide' ? 700 : DB - 20); q += 10) if (good({ dp: q })) return { k: 'dp', v: q, t: `زوّد العمق لـ ${c(q)} سم` };
  if (TY[u.t].row === 'up' || TY[u.t].row === 'tall') { const h0 = topU(d, u) - baseY(d, u); for (let q = 50; q <= 900; q += 50) for (const h of [Math.ceil(h0 / 50) * 50 + q - 50, Math.floor(h0 / 50) * 50 - q + 50]) if (h >= 300 && h <= d.room.h - baseY(d, u) - 20 && Math.abs(h - h0) > 1 && good({ h })) return { k: 'h', v: h, t: `خلي ارتفاعها ${c(h)} سم` }; }
  const a = i.g && fits(d, u, r).find(q => q.g === i.g && q.cl === i.cl) || i.g && fits(d, u, r).find(q => q.g === i.g); return a ? { k: 'alt', v: a.id, t: `حط ${a.z ? 'مقاس ' + a.z : a.n}` } : null;
}
function blocked(d, id) {              // every product of this kind of unit that does not go in, with the reason
  const f = find(d, id); if (!f || cust(f.u)) return []; const s = slotOf(f.u) || [], F = new Set(fits(d, f.u, f.r).map(i => i.id)); return Object.values(CAT.items).filter(i => i.t === 'acc' && s.includes(i.s) && !F.has(i.id) && i.id !== f.u.acc).map(i => ({ i, why: noGo(d, f, i) })).filter(q => q.why.length);
}
function zblocked(d, u, z) { const F = new Set(zfits(d, u, z).map(i => i.id)), s = ZSLOT[z.k]; return Object.values(CAT.items).filter(i => i.t === 'acc' && i.s === s && !F.has(i.id) && i.id !== z.acc).map(i => { const W = zfitWhy(d, u, z, i); if (!W.length && i.w && (u.w < i.w[0] || u.w > i.w[1])) W.push(`معمول لدولاب ${i.w[0] === i.w[1] ? i.w[0] / 10 : `${i.w[0] / 10} لـ ${i.w[1] / 10}`} سم، وده ${Math.round(u.w) / 10}`); return { i, why: W }; }).filter(q => q.why.length); }
function suggest(d, v) {
  each(d, (u, r) => {
    if (u.acc) return; const f = fits(d, u, r); if (!f.length) return;
    if (u.t === 'corner') u.acc = (f.find(i => i.id === '27502' || i.id === '27503') || f.find(i => !traysOut(i)) || f[0]).id; else if (u.t === 'cargo') u.acc = f[0].id;
    else if (u.t === 'sink') u.acc = (f.find(i => i.id === '82916') || f[0]).id;
  });
  let done = 0; each(d, (u, r) => { if (!done && u.t === 'draw' && !u.acc) { const f = fits(d, u, r); if (f.length) { u.acc = f[0].id; u.accSoft = 1; done = 1; } } });
}

/* ---------- edits ---------- */
function afterLow(d, r) {
  if (d.fp) { tidy(d); return; }
  const R = d.runs[r]; if (d.auto !== 0 && !dress(d)) { R.low = fit(R.low.filter(u => !isGap(u)), lowLen(d, r)); hinges(d); return followUp(d, r); }
  const keep = pos(d, r, 'up'), I = pos(d, r, 'low'), [a, b] = lowRange(d, r), was = I.reduce((s, p) => s + p.w, 0); let over = was - (b - a);
  if (over < -.5 && d.auto === 1 && dress(d)) { let g = -over, n = 4000; while (g > .5 && n--) { const c = I.filter(p => !stiff(p.u) && p.w < lim(p.u)[1]).sort((p, q) => p.w - q.w)[0]; if (!c) break; const t = Math.min(10, g, lim(c.u)[1] - c.w); c.w += t; g -= t; } }
  while (over > .5) { const c = I.filter(p => !stiff(p.u) && p.w > lim(p.u)[0]).sort((p, q) => q.w - p.w)[0]; if (c) { const t = Math.min(10, over, c.w - lim(c.u)[0]); c.w -= t; over -= t; continue; } { const q = I.filter(p => p.u.t === 'cargo' && TY.cargo.fix.some(f => f < p.w - .5)).sort((p, z) => z.w - p.w)[0]; if (q) { const f = [...TY.cargo.fix].reverse().find(v => v <= q.w - over + .5) || TY.cargo.fix[0]; over -= q.w - f; q.w = f; q.u.w = f; reacc(d, q.u, r); continue; } } let k = -1, best = 99; I.forEach((p, i) => { const q = DROP[p.u.t] == null ? 7 : DROP[p.u.t]; if (!isCorner(p.u) && q < best) { best = q; k = i; } }); if (k < 0) break; over -= I[k].w; I.splice(k, 1); }
  settle(I, a, b); setPos(d, r, 'low', I); hinges(d); followUp(d, r, keep);
}
function resize(d, id, w) { { const r0 = (find(d, id) || {}).r; if (r0 && isF(r0) && LOOSE !== r0) return loose(d, r0, () => resize(d, id, w), 0); }
  const f = find(d, id); if (!f || isGap(f.u)) return 0; const { u, r, row } = f, [a, b] = lim(u, 1); w = clamp(Math.round(w), a, b);
  if (TY[u.t].fix) w = TY[u.t].fix.reduce((p, q) => Math.abs(q - w) < Math.abs(p - w) ? q : p);
  let dl = w - u.w; if (!dl) return 0; const keep = pos(d, r, 'up'), I = pos(d, r, row), S = segsOf(d, r, row), p = I.find(q => q.u === u), s = segAt(S, p.x + p.w / 2), J = inSeg(I, s), i = J.indexOf(p), fr = space(J, s);
  if (alone(r)) {                      // into open space only: first the right side, then the left; smaller leaves its place open
    const [l, q] = free2(J, s, p), C = isCorner(u) ? openEnd(d, f) : '', R = C === 'l' ? 0 : q, L = C === 'r' ? 0 : l; if (dl > 0) { let g = Math.floor(Math.min(dl, R + L) + .01); if (TY[u.t].fix && g < dl) g = Math.max(0, ...TY[u.t].fix.filter(z => z <= u.w + g).map(z => z - u.w)); if (g < 1) return 0; dl = g; const a1 = Math.min(dl, R); p.x -= dl - a1; } else if (C === 'l' || !C && i && Math.abs(p.x + p.w - s[1]) < .6) p.x -= dl;
    p.w += dl; still(d, r); setPos(d, r, row, I); hand(d, r, row); if (row === 'low') followUp(d, r, keep); reacc(d, u, r); return dl;
  }
  if (dl > 0 && fr < dl) {             // no room left: the neighbours give a little
    let need = dl - Math.max(0, fr); for (const n of [...J.slice(i + 1), ...J.slice(0, i).reverse()]) { if (stiff(n.u)) continue; const t = Math.min(need, Math.max(0, n.w - lim(n.u)[0])); n.w -= t; need -= t; if (need < .5) break; }
    if (need >= .5) { if (TY[u.t].fix) return 0; dl -= need; }
  }
  const e = p.x + p.w; p.w += dl; if (dl < 0) { let x = e; for (const n of J.slice(i + 1)) { if (Math.abs(n.x - x) > .5 || isCorner(n.u)) break; x = n.x + n.w; n.x += dl; } if (isCorner(u)) p.x -= p.x > s[0] + 1 ? dl : 0; }
  settle(J, s[0], s[1]); setPos(d, r, row, I); hand(d, r, row); if (row === 'low') followUp(d, r, keep); J.forEach(n => reacc(d, n.u, r)); return dl;
}
function reacc(d, u, r) {               // width changed: swap to the same accessory in the new size, or let it go
  if (!u.acc) return; const c = item(u.acc); if (!c || !c.w) return; const ok = u.w >= c.w[0] && u.w <= c.w[1] && !(c.rz && fitWhy(c, inner(d, u)).length) && !(c.f && c.f.st && fitWhy(c, inner(d, u)).length) && !underSink(d, u, c).why; if (ok && !(c.rz && c.rz[1] < c.rz[0] && loose1(d, u, c) > 36)) return;
  const g = fits(d, u, r), q = g.find(x => c.g && x.g === c.g && x.cl === c.cl) || g.find(x => c.g && x.g === c.g) || g.find(x => x.n.split(' ')[0] === c.n.split(' ')[0]); if (ok) { if (q && loose1(d, u, q) < loose1(d, u, c)) u.acc = q.id; return; } if (g.length) u.acc = (q || g[0]).id; else delete u.acc;
}
function edge(d, r, row, i, dx) {      // drag the line between unit i and i+1
  const list = d.runs[r][row]; const keep = pos(d, r, 'up'), rigid = u => !!(TY[u.t].fix || TY[u.t].fixed || u.blk); let l = i, k = i + 1; while (l >= 0 && rigid(list[l])) l--; while (k < list.length && rigid(list[k])) k++;
  if (l < 0 || k >= list.length || list.slice(l, k + 1).some(u => u.blk)) return 0; const [a1, b1] = lim(list[l], 1), [a2, b2] = lim(list[k], 1);
  dx = Math.round(clamp(dx, Math.max(a1 - list[l].w, list[k].w - b2), Math.min(b1 - list[l].w, list[k].w - a2))); list[l].w += dx; list[k].w -= dx; [list[l], list[k]].forEach(u => reacc(d, u, r)); norm(list); hand(d, r, row);
  if (row === 'low') followUp(d, r, keep); return dx;
}
/* one side of a unit pulled by dx: the other side stays. On a wall it takes open space only and leaves its place open; in a free group the others move along */
const canSide = u => !isGap(u) && !u.blk && !TY[u.t].fixed && !(TY[u.t].fix && TY[u.t].fix.length < 2);
const openEnd = (d, f) => f.u.cs ? (f.u.cs === 'r' ? 'l' : 'r') : f.x > range(d, f.r, f.row)[0] + 1 ? 'l' : 'r';   // the side of a corner unit that can move
function side(d, id, s, dx) { { const r0 = (find(d, id) || {}).r; if (r0 && isF(r0) && LOOSE !== r0) return loose(d, r0, () => side(d, id, s, dx), 0); }
  const f = find(d, id); if (!f || !canSide(f.u) || isCorner(f.u) && openEnd(d, f) !== s) return 0; const { u, r, row } = f, y = TY[u.t], [a, b] = lim(u, 1), k = s === 'r' ? 1 : -1, keep = pos(d, r, 'up'), I = pos(d, r, row), S = segsOf(d, r, row), p = I.find(q => q.u === u), g = segAt(S, p.x + p.w / 2), J = inSeg(I, g), i = J.indexOf(p), N = k > 0 ? J.slice(i + 1) : J.slice(0, i).reverse(), F = k > 0 ? p.x + p.w : p.x, near = n => k > 0 ? n.x - F : F - n.x - n.w;
  const one = w => y.fix ? y.fix.reduce((m, q) => Math.abs(q - w) < Math.abs(m - w) ? q : m) : clamp(Math.round(w), a, b); let t = one(u.w + dx * k) - u.w; if (!t) return 0;
  if (t > 0) {
    let c = 0, e = 0; if (alone(r)) c = N.length ? Math.max(0, near(N[0])) : Math.max(0, k > 0 ? g[1] - F : F - g[0]); else { for (const n of N) { c += Math.max(0, near(n) - e); e = near(n) + n.w; } c += Math.max(0, (k > 0 ? g[1] - F : F - g[0]) - e); } c = Math.floor(c + .01);
    if (t > c) { t = c; if (y.fix) t = Math.max(0, ...y.fix.filter(q => q <= u.w + c)) - u.w; if (t <= 0) return 0; }
    if (!alone(r)) { let L = t; for (const n of N) { const m = near(n); if (m >= L - .01) break; const o = L - m; n.x += k * o; L = o + m + n.w; } }
  }
  p.w += t; if (k < 0) p.x -= t; still(d, r); setPos(d, r, row, I); hand(d, r, row); if (row === 'low') followUp(d, r, keep); reacc(d, u, r); return t * k;
}
function catches(d, id, s) {            // places on the wall this side likes to stop at
  const f = find(d, id), { r, row } = f, o = row === 'up' ? 'low' : 'up', I = pos(d, r, row), i = I.findIndex(q => q.u === f.u), n = I[s === 'r' ? i + 1 : i - 1], [a, b] = range(d, r, row), A = pos(d, r, o).flatMap(q => [q.x, q.x + q.w]); if (n && !(Math.abs((s === 'r' ? n.x : n.x + n.w) - f.x - (s === 'r' ? f.u.w : 0)) < 3)) A.push(s === 'r' ? n.x : n.x + n.w); if (!n) A.push(s === 'r' ? b : a); return A;
}
function lines(d, r, row, sel) {        // every line on a wall that can be pulled: where, whose side, and whether that unit is in hand
  const L = [], I = place(d, r, row); I.forEach((p, i) => { if (isGap(p.u)) return; const n = I[i + 1], m = I[i - 1], ok = (q, s) => canSide(q.u) && (!isCorner(q.u) || openEnd(d, { u: q.u, r, row, x: q.x }) === s), add = (q, s) => L.push({ x: s === 'r' ? q.x + q.w : q.x, id: q.u.id, s, on: q.u.id === sel, h: [q] }); if ((!m || isGap(m.u)) && ok(p, 'l')) add(p, 'l'); if (!n || isGap(n.u)) { if (ok(p, 'r')) add(p, 'r'); return; } const A = ok(p, 'r'), B = ok(n, 'l'); if (B && n.u.id === sel) add(n, 'l'); else if (A) add(p, 'r'); else if (B) add(n, 'l'); else return; L[L.length - 1].h = [p, n]; }); return L;
}
function change(d, id, t, spec) {       // swap a unit for another kind, in the same place
  const f = find(d, id); if (!f) return false; const { u, r, row } = f, y = TY[t], b4 = JSON.stringify([d.runs, d.auto]); if (u.t === t && !spec) return; if ((y.row === 'up') !== (row === 'up') || r === 'S' && y.row === 'tall') return false;
  if (isGap(u)) { const p = put(d, r, Object.assign({ t, w: y.fix ? y.fix[0] : clamp(u.w, y.min, y.max) }, spec), { at: f.x + u.w / 2 }); return p.id ? p.id : false; }
  const keep = pos(d, r, 'up'); still(d, r); Object.keys(u).forEach(k => { if (!['id', 'w', 'm', 'mb', 'sd'].includes(k)) delete u[k]; }); u.t = t; if (spec) Object.keys(spec).forEach(k => { if (!['w', 'l', 'id', 't'].includes(k)) u[k] = clone(spec[k]); });
  const S = item(d.sink); if (t === 'sink' && S) u.need = S.w + 90; if (t === 'draw' && !u.n) u.n = 3; if (t === 'hob' && !u.under) u.under = firstOf(d, 'oven') ? 'draw' : 'oven'; if (['door1', 'u1', 'pantry'].includes(t)) u.hg = 'l'; if (t === 'ward' && !u.z) u.z = [Z('shelf', 0, 6)];
  const [a, b] = lim(u, 1); const q0 = pos(d, r, row).find(q => q.u === u), s0 = segAt(segsOf(d, r, row), q0.x + q0.w / 2), fr0 = alone(r) && !isF(r) ? free2(inSeg(pos(d, r, row), s0), s0, q0).reduce((m, z) => m + z, 0) : freeOf(d, r, row); let w = y.fix ? [...y.fix].reverse().find(q => q <= u.w + fr0 + .5) || y.fix[0] : clamp(u.w, a, b); if (w !== u.w) { const big = w > u.w; resize(d, id, w); if (find(d, id).u.w !== w && (y.fix || find(d, id).u.w < a)) { [d.runs, d.auto] = JSON.parse(b4); return false; } }
  hinges(d); hand(d, r, row); if (row === 'low') followUp(d, r, keep); if (t === 'cargo') { const g = fits(d, u, r)[0]; if (g) u.acc = g.id; } return true;
}
function move(d, id, dir) {
  const f = find(d, id); if (!f || isCorner(f.u) || isGap(f.u)) return false; const { r, row } = f, keep = pos(d, r, 'up'), I = pos(d, r, row), S = segsOf(d, r, row), p = I.find(q => q.u.id === id), s = segAt(S, p.x + p.w / 2), J = inSeg(I, s), i = J.indexOf(p), n = J[i + dir], edge0 = dir > 0 ? (n ? n.x : s[1]) - p.x - p.w : p.x - (n ? n.x + n.w : s[0]);
  if (edge0 > .5) p.x += dir * edge0; else if (!n || isCorner(n.u)) return false; else if (dir > 0) { n.x = p.x; p.x = n.x + n.w; } else { p.x = n.x; n.x = p.x + p.w; }
  still(d, r); setPos(d, r, row, I); hand(d, r, row); if (row === 'low') followUp(d, r, keep); return true;
}
function remove(d, id) {                // its place stays open, so another unit can go there
  const f = find(d, id); if (!f || isCorner(f.u) && !d.fp || f.u.t === 'lcb' || isGap(f.u)) return false; const keep = pos(d, f.r, 'up'); still(d, f.r); setPos(d, f.r, f.row, pos(d, f.r, f.row).filter(p => p.u.id !== id)); hand(d, f.r, f.row); if (f.row === 'low') followUp(d, f.r, keep); return true;
}
function split(d, id) {
  const f = find(d, id); if (!f) return false; const { u, list, i } = f; if (stiff(u) && !u.acc || u.w < 600) return false; const keep = pos(d, f.r, 'up');
  if (cust(u) || !['draw', 'door2', 'u2', 'uopen', 'glass', 'lift', 'rack', 'pantry', 'ward'].includes(u.t)) return false; const a = Math.floor(u.w / 20) * 10, b = u.w - a;
  let t1 = u.t === 'door2' ? 'door1' : u.t === 'u2' || u.t === 'rack' ? 'u1' : u.t; if (a < (TY[t1].min || 0)) { if (f.row !== 'up') return false; t1 = 'u1'; } delete u.acc; delete u.accSoft; const one = w => w > 600 && t1 === 'door1' ? 'door2' : w > 600 && t1 === 'u1' ? 'u2' : t1;
  u.t = one(a); u.w = a; const n = mk(one(b), b, clone(u)); n.id = uid(); n.t = one(b); n.w = b; u.hg = 'l'; n.hg = 'r'; if (u.dk) { n.dk = { r: u.dk.r }; u.dk = { l: u.dk.l }; } list.splice(i + 1, 0, n); hand(d, f.r, f.row);
  if (f.row === 'low') followUp(d, f.r, keep); return n.id;
}
function add(d, r, t) { const q = put(d, r, { t, w: TY[t].fix ? (t === 'dw' ? 600 : TY[t].fix[0]) : t === 'ward' ? 900 : 600, n: t === 'draw' ? 3 : undefined, under: t === 'hob' ? 'draw' : undefined }, {}); return q.id || null; }
const whole = d => Object.keys(d.runs).every(r => { const [a, b] = lowRange(d, r), [m, n] = upRange(d, r), R = d.runs[r]; return (!R.low.length || Math.abs(sum(R.low) - (b - a)) < 2) && (isS(r) || !(R.up || []).length || sum(R.up) - (n - m) < 2); });
const goW = (c, w) => w < c.w[0] || c.w[1] - c.w[0] < 60 ? c.w[0] : c.w[1];   // the width a unit goes to for a product
function setAcc(d, id, acc) {
  const f = find(d, id); if (!f) return; const { u } = f; if (!acc) { const s = (item(u.acc) || {}).slim; delete u.acc; delete u.accSoft; delete u.ad; if (s && u.w < lim(u, 1)[0]) resize(d, id, lim(u, 1)[0]); return; }
  const c = item(acc); if (!c || !c.w) return false; delete u.acc; { const w = wFor(d, u, c); if (w && Math.abs(w - u.w) > .5) { if (c.slim) u.acc = acc; resize(d, id, w); delete u.acc; } }
  if (u.w >= c.w[0] && u.w <= c.w[1]) { u.acc = acc; delete u.accSoft; return true; } return false;
}

/* ---------- a unit edited by drawing ----------
   u.g is a tree. A split is { s: 'v' | 'h', c: [...] }: uprights or fixed shelves between its children, left to right or bottom to top. A leaf is { k, n }: what is in that cell.
   Any node may carry f, the front that covers it: 'l' 'r' '2' 'up' (gl glass, mir mirror). z = a clear size held in mm; r = the node's share of what is left. */
const CUST = ['xlow', 'xup', 'xtall'], cust = u => CUST.includes(u.t) && !!u.g, CK = { free: 'فاضية', shelf: 'رفوف', draw: 'أدراج', hang: 'تعليق', shoe: 'جزم', trs: 'بناطيل' };
const innB = f => f.inn ? f.ib || 120 : 0;   // how far behind the unit's front edge an inner drawer stands
function share(C, tot, s) {              // held sizes first, the rest by share, and no cell under what it needs
  let m = C.map(c => minN(c, s)); const M = m.reduce((a, b) => a + b, 0); if (M >= tot) return m.map(v => v * tot / M); const fix = C.map((c, i) => c.z ? Math.max(c.z, m[i]) : 0), fx = C.map((c, i) => i).filter(i => !C[i].z), out = fix.slice(), F = fix.reduce((a, b) => a + b, 0), need = fx.reduce((a, i) => a + m[i], 0);
  if (!fx.length || F + need > tot) { const over = F + need - tot, sp = C.map((c, i) => c.z ? fix[i] - m[i] : 0), S = sp.reduce((a, b) => a + b, 0); if (over > 0) C.forEach((c, i) => { if (c.z) out[i] -= over * sp[i] / S; else out[i] = m[i]; }); else C.forEach((c, i) => { out[i] = fix[i] * tot / F; }); return out; }
  let left = tot - F, L = fx.slice(); for (;;) { const R = L.reduce((a, i) => a + (C[i].r || 1), 0), low = L.filter(i => left * (C[i].r || 1) / R < m[i] - .01); if (!low.length) { L.forEach(i => { out[i] = left * (C[i].r || 1) / R; }); return out; } low.forEach(i => { out[i] = m[i]; left -= m[i]; }); L = L.filter(i => !low.includes(i)); }
}
const nodeAt = (u, p) => p.split('.').slice(1).reduce((n, i) => n && n.c && n.c[+i], u.g), upOf = p => p.includes('.') ? p.slice(0, p.lastIndexOf('.')) : '', idxOf = p => +p.slice(p.lastIndexOf('.') + 1);
function plot(d, u) {                   // the drawing in mm, from the unit's lower left corner
  const W = u.w, H = topU(d, u) - baseY(d, u), cells = [], boards = [], groups = [], nodes = {};
  const go = (n, p, x, y, w, h, fr) => { const e = { p, n, x, y, w, h, fr, X0: x < T + 1 ? 0 : x - T / 2, X1: x + w > W - T - 1 ? W : x + w + T / 2, Y0: y < T + 1 ? 0 : y - T / 2, Y1: y + h > H - T - 1 ? H : y + h + T / 2 }; nodes[p] = e; if (n.f && !fr) { e.own = 1; groups.push(e); } if (!n.s) { cells.push(e); return; }
    const v = n.s === 'v', S = share(n.c, (v ? w : h) - (n.c.length - 1) * T, n.s); e.S = S; let a = v ? x : y; n.c.forEach((c, i) => { v ? go(c, p + '.' + i, a, y, S[i], h, fr || (n.f ? p : '')) : go(c, p + '.' + i, x, a, w, S[i], fr || (n.f ? p : '')); a += S[i]; if (i < n.c.length - 1) { boards.push({ p, i, s: n.s, x: v ? a : x, y: v ? y : a, w: v ? T : w, h: v ? h : T }); a += T; } }); };
  go(u.g, 'g', T, T, W - 2 * T, H - 2 * T, ''); return { W, H, cells, boards, groups, nodes };
}
const LW0 = { draw: 230, hang: 350, trs: 350, shoe: 250 };
const minN = (n, s) => !n.s ? s === 'v' ? Math.max(LW0[n.k] || 150, n.f === '2' ? 300 : 0) : Math.max(n.f ? 250 : 0, n.k === 'draw' ? 135 * (n.n || 3) : n.k === 'hang' || n.k === 'trs' ? 300 : 80) : n.f && s === 'h' ? Math.max(250, minN(Object.assign({}, n, { f: 0 }), s)) : n.s === s ? n.c.reduce((a, c) => a + minN(c, s), 0) + (n.c.length - 1) * T : Math.max(...n.c.map(c => minN(c, s)));
const needN = (n, s) => Math.max(n.z || 0, n.s === s ? n.c.reduce((a, c) => a + needN(c, s), 0) + (n.c.length - 1) * T : n.s ? Math.max(...n.c.map(c => needN(Object.assign({}, c, { z: 0 }), s))) : minN(n, s));   // with the held sizes kept
const drN = e => Math.max(1, Math.min(e.n.n || 3, Math.floor(e.h / 134))), shN = (n, h) => Math.max(0, Math.min(n || 0, Math.floor(h / 70)));
const fitsU = (d, u) => minN(u.g, 'v') <= u.w - 2 * T + .5 && minN(u.g, 'h') <= topU(d, u) - baseY(d, u) - 2 * T + .5;   // is there room for everything drawn
function custFronts(d, u, f, stackDr, gola) {
  const B = baseY(d, u), L = plot(d, u), H = L.H, hi = TY[u.t].row === 'up';
  L.groups.forEach(e => { const y0 = B + e.Y0, w = e.X1 - e.X0, h = e.Y1 - e.Y0 - gola, k = e.n.gl ? 'glass' : 'door', o = { cx: e.x, lw: e.w, zi: e.p, mir: e.n.mir && !e.n.gl ? 1 : 0, big: h > 900 ? 1 : 0, up: hi || y0 > 1250 ? 1 : 0 }; if (e.n.f === 'up' && e.Y1 > H - 1 && h <= 603) f('flapup', e.X0, y0, w, h, Object.assign(o, { hg: 't', lk: BLIFT[d.lift] ? 'bl_hk' : d.lift, up: 1 })); else if (e.n.f === '2' || e.n.f === 'up') { f(k, e.X0, y0, w / 2, h, Object.assign({ hg: 'l' }, o)); f(k, e.X0 + w / 2, y0, w / 2, h, Object.assign({ hg: 'r' }, o)); } else f(k, e.X0, y0, w, h, Object.assign({ hg: e.n.f }, o)); });
  L.cells.forEach(e => { if (e.n.k !== 'draw') return; const n = drN(e); if (e.fr || e.own) stackDr(n, B + e.y, B + e.y + e.h, e.x + 2 + T, e.w - 4 - 2 * T, { eq: 1, x: { lw: e.w - 2 * T, cx: e.x + T, inn: 1, ib: 40, zi: e.p, ci: e.x } }); else stackDr(n, B + e.Y0, B + e.Y1, e.X0, e.X1 - e.X0, { eq: 1, gl: 1, dh: e.n.dh, x: { cx: e.x, lw: e.w, zi: e.p } }); });
}
/* ---- what the hand does on the drawing ---- */
const fixR = (n, S) => { n.c.forEach((c, i) => { if (!c.z) c.r = Math.round(S[i] * 10) / 10; }); };
function cutCell(d, u, p, s, at) {      // a line across a cell: at = the clear size left of it, or under it
  const L = plot(d, u), e = L.nodes[p], n = e && e.n; if (!n || n.s) return false; const tot = (s === 'v' ? e.w : e.h) - T, mn = s === 'v' ? 150 : 80; if (tot < 2 * mn) return false; at = clamp(Math.round(at), mn, tot - mn); const k = n.k, half = k === 'shelf' && s === 'h' ? [Math.max(0, Math.round((n.n || 0) * at / tot - .5)), Math.max(0, Math.round((n.n || 0) * (tot - at) / tot - .5))] : null, lo = s === 'h' && k === 'hang', A = { k: lo ? 'shelf' : k, n: half ? half[0] : lo ? 1 : n.n }, B = { k: s === 'h' && k === 'draw' ? 'free' : k, n: half ? half[1] : n.n }; if (n.dh && s === 'v') { A.dh = n.dh.slice(); B.dh = n.dh.slice(); }
  const q = upOf(p), P = q && nodeAt(u, q); if (P && P.s === s && !n.f) { fixR(P, L.nodes[q].S); A.r = at; B.r = tot - at; P.c.splice(idxOf(p), 1, A, B); return q + '.' + idxOf(p); }
  ['k', 'n', 'dh'].forEach(x => delete n[x]); A.r = at; B.r = tot - at; n.s = s; n.c = [A, B]; return p + '.0';
}
function divide(d, u, p, s, m) { const n = nodeAt(u, p); if (!n || n.s) return false; const e = plot(d, u).nodes[p]; if (((s === 'v' ? e.w : e.h) - (m - 1) * T) / m < (s === 'v' ? 150 : 80)) return false; const leaf = { k: n.k, n: s === 'h' && n.k === 'shelf' ? Math.max(0, Math.round(((n.n || 0) + 1) / m) - 1) : n.n }; ['k', 'n', 'dh'].forEach(x => delete n[x]); n.s = s; n.c = Array.from({ length: m }, () => Object.assign({ r: 1 }, leaf)); return p + '.0'; }
function lift1(u, p) { const n = nodeAt(u, p); if (!n || !n.s || n.c.length > 1) return; const c = n.c[0], keep = { f: n.f || c.f, gl: n.f ? n.gl : c.gl, mir: n.f ? n.mir : c.mir, z: n.z, r: n.r }; Object.keys(n).forEach(k => delete n[k]); Object.assign(n, c, keep); Object.keys(n).forEach(k => { if (n[k] == null) delete n[k]; }); }
function dropBoard(d, u, p, i) {        // the two cells beside the board become one, and the fuller one stays
  const L = plot(d, u), n = nodeAt(u, p); if (!n || !n.c[i + 1]) return false; const S = L.nodes[p].S, a = n.c[i], b = n.c[i + 1], full = q => q.s ? 3 : q.k && q.k !== 'free' ? 2 : q.f ? 1 : 0, keep = full(b) > full(a) || full(b) === full(a) && S[i + 1] > S[i] ? b : a; fixR(n, S); keep.r = Math.round((S[i] + S[i + 1] + T) * 10) / 10; delete keep.z; n.c.splice(i, 2, keep); lift1(u, p); return true;
}
function slideBoard(d, u, p, i, to) {   // to = the clear size of the cell before it
  const L = plot(d, u), n = nodeAt(u, p), S = L.nodes[p].S, tot = S[i] + S[i + 1], s = n.s, a = minN(n.c[i], s), b = minN(n.c[i + 1], s); to = clamp(Math.round(to), a, Math.max(a, tot - b)); fixR(n, S); [[i, to], [i + 1, tot - to]].forEach(([k, v]) => { if (n.c[k].z) n.c[k].z = v; else n.c[k].r = v; }); return to;
}
function holdSize(d, u, p, s, v) {      // a size typed in: held, and the cells beside it share the rest
  let q = p; while (q && !(upOf(q) && nodeAt(u, upOf(q)).s === s)) q = upOf(q); if (!q) return false; const P = nodeAt(u, upOf(q)), n = nodeAt(u, q), L = plot(d, u).nodes[upOf(q)], tot = L.S.reduce((a, b) => a + b, 0), i = idxOf(q), rest = P.c.filter(c => c !== n).reduce((a, c) => a + minN(c, s), 0); fixR(P, L.S); n.z = clamp(Math.round(v), minN(n, s), Math.max(minN(n, s), tot - rest)); if (P.c.every(c => c.z)) { const o = P.c[i + 1] || P.c[i - 1]; o.r = o.z; delete o.z; } let need = n.z + P.c.filter(c => c !== n && c.z).reduce((a, c) => a + c.z, 0) + P.c.filter(c => !c.z).reduce((a, c) => a + minN(c, s), 0) - tot; P.c.forEach(c => { if (need > 0 && c !== n && c.z) { const t = Math.min(need, c.z - minN(c, s)); if (t > 0) { c.z -= t; need -= t; } } }); return true;
}
function evenOut(u, p) { const P = nodeAt(u, p); if (!P || !P.s) return false; P.c.forEach(c => { delete c.z; c.r = 1; }); return true; }
function setFront(d, u, p, f, x) {      // on a cell under a shared door, that door is first shared out to its cells
  const L = plot(d, u), e = L.nodes[p]; if (!e) return false; if (e.fr) { const g0 = nodeAt(u, e.fr), o = { f: g0.f, gl: g0.gl, mir: g0.mir }, seg = p.split('.').slice(e.fr.split('.').length); delete g0.f; delete g0.gl; delete g0.mir; let n = g0; seg.forEach(i => { n.c.forEach((c, k) => { if (k !== +i) { c.f = o.f; if (o.gl) c.gl = 1; if (o.mir) c.mir = 1; } }); n = n.c[+i]; }); }
  const n = nodeAt(u, p), wipe = q => { delete q.f; delete q.gl; delete q.mir; (q.c || []).forEach(wipe); }; wipe(n); if (f) { n.f = f; if (x && x.gl) n.gl = 1; if (x && x.mir) n.mir = 1; } return true;
}
function setIn(u, p, k, n) { const q = nodeAt(u, p); if (!q || q.s) return false; q.k = k; q.n = n != null ? n : k === 'draw' ? 3 : k === 'shelf' ? 2 : k === 'shoe' ? 3 : 0; delete q.dh; return true; }
function mirrorU(u) { const go = n => { if (n.f === 'l') n.f = 'r'; else if (n.f === 'r') n.f = 'l'; if (n.s === 'v') n.c.reverse(); (n.c || []).forEach(go); }; go(u.g); return true; }
function cleanTree(n, dp) { // a tree from outside (a saved unit, the chat) made safe
  dp = dp || 0; if (!n || typeof n !== 'object' || dp > 6) return { k: 'free', n: 0 }; const o = {}; if (['l', 'r', '2', 'up'].includes(String(n.f))) o.f = String(n.f); if (o.f && n.gl) o.gl = 1; if (o.f && n.mir && !n.gl) o.mir = 1; if (+n.z > 0) o.z = Math.round(+n.z); if (+n.r > 0) o.r = +n.r; if ((n.s === 'v' || n.s === 'h') && Array.isArray(n.c) && n.c.length > 1) { o.s = n.s; o.c = n.c.slice(0, 12).map(c => cleanTree(c, dp + 1)); return o; } o.k = CK[n.k] ? n.k : 'free'; o.n = clamp(Math.round(+n.n || (o.k === 'draw' ? 3 : 0)), o.k === 'draw' ? 1 : 0, 12); if (o.k === 'draw' && Array.isArray(n.dh) && n.dh.length === o.n) o.dh = n.dh.map(v => Math.max(1, +v || 1)); return o;
}
/* any ordinary unit turned into the same unit as a drawing; null = it is built round an appliance or a mechanism */
function toCust(d, r, u) {
  if (cust(u)) return { t: u.t, g: u.g }; const H = topU(d, u) - baseY(d, u), sh = SHELF(d, u, H), hg = u.hg === 'r' ? 'r' : 'l', w = u.w, one = w > 600 ? '2' : hg; if (u.acc && u.t === 'pantry') return null;
  switch (u.t) {
    case 'draw': { const n = u.n || 3; return { t: 'xlow', g: { k: 'draw', n, dh: u.dh && u.dh.length === n ? u.dh.slice() : n === 3 ? [1, 1.9, 1.9] : undefined } }; }
    case 'door1': return { t: 'xlow', g: { k: 'shelf', n: sh, f: hg } }; case 'door2': return { t: 'xlow', g: { k: 'shelf', n: sh, f: '2' } }; case 'open': return { t: 'xlow', g: { k: 'shelf', n: 2 } };
    case 'u1': return { t: 'xup', g: { k: 'shelf', n: sh, f: hg } }; case 'u2': case 'rack': return { t: 'xup', g: { k: 'shelf', n: sh, f: '2' } }; case 'glass': return { t: 'xup', g: { k: 'shelf', n: sh, f: one, gl: 1 } }; case 'uopen': return { t: 'xup', g: { k: 'shelf', n: Math.max(1, Math.round(H / 330) - 1) } }; case 'lift': return H <= 603 ? { t: 'xup', g: { k: 'shelf', n: Math.min(1, sh), f: 'up' } } : { t: 'xup', g: { s: 'h', c: [{ k: 'shelf', n: 0, f: 'up' }, { k: 'shelf', n: 0, f: 'up' }] } };
    case 'pantry': return { t: 'xtall', g: { s: 'h', c: [{ k: 'shelf', n: 1, f: one, z: CH - T - T / 2 }, { k: 'shelf', n: 3, f: one }] } };
    case 'ward': { const Q = zones(d, u)[0].Z; if (Q.some(z => ['knee', 'mir'].includes(z.k) || z.acc)) return null; const s = skin(d, u), F = s === 'open' ? null : Object.assign({ f: one }, s === 'glass' ? { gl: 1 } : s === 'mir' ? { mir: 1 } : {}), O = []; let cur = null; const leaf = z => Object.assign({ k: CK[z.k] ? z.k : 'free', n: z.n || 0, r: Math.round(z.h) }, z.z.h ? { z: Math.round(z.h) } : {}); Q.forEach(z => { if (z.k === 'draw' || !F) { cur = null; O.push(leaf(z)); } else if (cur) cur.push(leaf(z)); else { cur = [leaf(z)]; O.push(cur); } }); const C = O.map(q => !Array.isArray(q) ? q : q.length === 1 ? Object.assign(q[0], F) : Object.assign({ s: 'h', c: q, r: q.reduce((a, c) => a + c.r + T, -T) }, F)); return { t: 'xtall', g: C.length > 1 ? { s: 'h', c: C } : C[0] }; }
  } return null;
}
/* what the drawing should be told */
/* an ordinary unit in the design becomes a drawn one, or takes the drawing it is given; false = no room for it */
function recut(d, id, g) {
  const f = find(d, id); if (!f || isGap(f.u)) return false; const u = f.u, c = cust(u) ? { t: u.t, g: u.g } : toCust(d, f.r, u) || (g && !isCorner(u) && !['sink', 'hob', 'dw', 'fridge', 'ffree', 'oven', 'hood', 'cargo', 'slide', 'sp', 'fill', 'wfill', 'ufill', 'end'].includes(u.t) ? { t: { low: 'xlow', up: 'xup', tall: 'xtall' }[TY[u.t].row], g } : null); if (!c) return false;
  if (!cust(u)) { const h = topU(d, u) - baseY(d, u), l = label(d, u); ['n', 'dh', 'sh', 'hg', 'z', 'cols', 'under', 'fr', 'lk', 'mr', 'accSoft', 'acc', 'ad'].forEach(k => { delete u[k]; }); if (TY[c.t].row !== 'low' && Math.abs(h + baseY(d, u) - topY(d)) > 6) u.h = h; u.t = c.t; u.nm = l; }
  u.g = cleanTree(g || c.g); return fitsU(d, u);
}
function custNotes(d, u, r, add) {
  const L = plot(d, u), cm = v => Math.round(v / 10), no = u.no || 'الوحدة', B = baseY(d, u), F = fronts(d, r, u), fx = (op, p, x) => Object.assign({ a: 'cust', id: u.id, op, p }, x); let k = 0; const say = (l, t, f, n) => { if (k++ < 6) add(l, t, u.id, f, n); };
  const long = []; L.boards.forEach(b => { if (b.s === 'h' && b.w > 1000 && !long.some(q => Math.abs(q - b.x) < 2)) { long.push(b.x); say('warn', `${no}: رف ثابت طوله ${cm(b.w)} سم هيريّح. المريح لحد 100.`, fx('mid', b.p), 'حط قاطوع في النص'); } });
  L.cells.forEach(e => { const n = e.n, w = e.w, h = e.h; if (n.k === 'shelf' && n.n && w > 1000 && !long.some(q => Math.abs(q - e.x) < 2)) say('warn', `${no}: رف طوله ${cm(w)} سم هيريّح. المريح لحد 100.`, fx('cell', e.p), 'حط قاطوع في النص'); if (n.k === 'shelf' && n.n && (h - n.n * T) / (n.n + 1) < 130) say('tip', `${no}: بين الرف والرف ${cm((h - n.n * T) / (n.n + 1))} سم بس.`, fx('less', e.p), 'شيل رف');
    if (n.k === 'hang' && h < 900) say('warn', `${no}: التعليق ارتفاعه ${cm(h)} سم. القميص محتاج 95.`); if (n.k === 'hang' && w > 1000) say('tip', `${no}: ماسورة ${cm(w)} سم محتاجة حامل في النص.`); if (n.k === 'trs' && h < 550) say('warn', `${no}: البناطيل محتاجة 60 سم ارتفاع، وده ${cm(h)}.`);
    if (n.k === 'draw') { const m = n.n || 3, q = (e.fr || e.own ? h : e.Y1 - e.Y0) / m; if (q < 110) say('warn', `${no}: وش الدرج ${cm(q)} سم، واطي على المجرى.`, m > 1 ? fx('less', e.p) : null, 'قلّل درج'); if ((e.fr || e.own ? w - 2 * T : w) - 42 < 170) say('bad', `${no}: الدرج أضيق من المجرى. محتاج خانة ${e.fr || e.own ? 25 : 22} سم على الأقل.`); if (w > 1000) say('tip', `${no}: درج ${cm(w)} سم تقيل لما يتملي.`, fx('cell', e.p), 'حط قاطوع في النص'); if (B + e.y + h > 1350) say('tip', `${no}: آخر درج على ارتفاع ${cm(B + e.y + h)} سم، مش هتشوف جواه.`); }
    if (n.k === 'shoe' && n.n && h / n.n < 150) say('tip', `${no}: بين رفوف الجزم ${cm(h / n.n)} سم. المريح 18.`, fx('less', e.p), 'شيل رف'); });
  L.groups.forEach(e => { const w = e.X1 - e.X0, h = e.Y1 - e.Y0, f = e.n.f; if ((f === 'l' || f === 'r') && w > 610) say('warn', `${no}: ضلفة عرضها ${cm(w)} سم تقيلة على المفصلات. المريح لحد 60.`, fx('two', e.p), 'خليها ضلفتين'); if (f === '2' && w < 400) say('tip', `${no}: كل ضلفة ${cm(w / 2)} سم بس.`, fx('one', e.p), 'خليها ضلفة'); if (f === 'up' && e.Y1 < L.H - 1) say('bad', `${no}: القلاب بيطلع لفوق، ومكانه آخر خانة فوق بس.`, fx('two', e.p), 'خليها ضلفتين'); else if (f === 'up' && h > 603) say('warn', `${no}: القلاب ارتفاعه ${cm(h)} سم، وآخره 60. اتحسب ضلفتين.`, fx('two', e.p), 'خليها ضلفتين'); else if (f === 'up') { const sp = d.room.h - topU(d, u), y = flapUp(h); if (sp < y) say('bad', `${no}: القلاب محتاج ${cm(y)} سم فوق الوحدة، والفاضل للسقف ${cm(sp)}.`, fx('two', e.p), 'خليها ضلفتين'); } if (h > 2200) say('tip', `${no}: ضلفة طولها ${cm(h)} سم. فوق 220 ركّب لها عدّال من ورا.`); });
  if (L.W > 2060 && L.H > 2060 && u.g.s !== 'v') say('bad', `${no}: الضهر أكبر من اللوح. لازم قاطوع بطول الوحدة كلها.`);
  const D = F.filter(q => (q.k === 'door' || q.k === 'glass') && q.cx != null), X = q => q.hg === 'l' ? q.cx : q.cx + q.lw; for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) { const a = D[i], b = D[j]; if (a.hg !== b.hg && Math.abs(Math.abs(X(a) - X(b)) - T) < 2 && X(a) > T + 2 && X(a) < u.w - T - 2 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 60) { say('warn', `${no}: ضلفتين مفصلاتهم على نفس القاطوع. اعكس واحدة عشان الخروم ماتقابلش بعض.`, fx('turn', b.zi), 'اعكس واحدة'); i = 99; break; } }
}
function custFix(d, f) {
  const q = find(d, f.id); if (!q) return false; const u = q.u, n = nodeAt(u, f.p); if (!n) return false; if (f.op === 'cell') return divide(d, u, f.p, 'v', 2) !== false; if (f.op === 'mid') { const b4 = clone(u.g), e = plot(d, u).nodes[f.p], c = n.c.map(clone), a = { s: 'h', c }, o = { f: n.f, gl: n.gl, mir: n.mir, z: n.z, r: n.r }; if ((e.w - T) / 2 < 150) return false; Object.keys(n).forEach(k => delete n[k]); Object.assign(n, { s: 'v', c: [a, clone(a)] }); Object.keys(o).forEach(k => { if (o[k] != null) n[k] = o[k]; }); return true; }
  if (f.op === 'less') { n.n = Math.max(n.k === 'draw' ? 1 : 0, (n.n || (n.k === 'draw' ? 3 : 0)) - 1); delete n.dh; return true; } if (f.op === 'two') { n.f = '2'; return true; } if (f.op === 'one') { n.f = 'l'; return true; } if (f.op === 'turn') { n.f = n.f === 'l' ? 'r' : 'l'; return true; } return false;
}
/* ready drawings to start from */
const smart = [
  { t: 'xtall', w: 2000, h: 2100, l: 'دولاب 3 أقسام', g: { s: 'v', c: [{ r: 4, s: 'h', c: [{ z: 560, k: 'draw', n: 3 }, { k: 'hang', n: 0 }] }, { r: 6, s: 'h', c: [{ k: 'shelf', n: 2, f: '2' }, { z: 520, k: 'free', n: 0, f: 'up' }] }] } },
  { t: 'xtall', w: 1800, h: 2100, l: 'مكتبة', g: { s: 'v', c: [{ s: 'h', c: [{ z: 560, k: 'shelf', n: 1, f: 'l' }, { k: 'shelf', n: 3 }] }, { s: 'h', c: [{ z: 560, k: 'draw', n: 3 }, { k: 'shelf', n: 3 }] }, { s: 'h', c: [{ z: 560, k: 'shelf', n: 1, f: 'r' }, { k: 'shelf', n: 3 }] }] } },
  { t: 'xtall', w: 2000, h: 450, l: 'وحدة تلفزيون', g: { s: 'v', c: [{ r: 1, k: 'draw', n: 2 }, { r: 1.2, k: 'shelf', n: 1 }, { r: 1, k: 'draw', n: 2 }] } },
  { t: 'xtall', w: 900, h: 1100, l: 'جزامة', g: { s: 'h', c: [{ k: 'shoe', n: 4, f: '2' }, { z: 180, k: 'draw', n: 1 }] } },
  { t: 'xtall', w: 1800, h: 380, fly: 300, l: 'تلفزيون متعلقة', g: { s: 'v', c: [{ r: 1, k: 'draw', n: 1 }, { r: 1, k: 'draw', n: 1 }, { r: 1, k: 'draw', n: 1 }] } }, { t: 'xtall', w: 500, h: 320, fly: 300, l: 'كومودينو متعلق', g: { k: 'draw', n: 2 } }, { t: 'xtall', w: 500, h: 480, l: 'كومودينو', g: { k: 'draw', n: 2 } },
  { t: 'xlow', w: 1200, l: 'أدراج وضلفة', g: { s: 'v', c: [{ r: 1, k: 'draw', n: 3 }, { r: 1, k: 'shelf', n: 1, f: 'r' }] } },
  { t: 'xlow', w: 900, l: 'درج وضلفتين', g: { s: 'h', c: [{ k: 'shelf', n: 1, f: '2' }, { z: 150, k: 'draw', n: 1 }] } },
  { t: 'xup', w: 900, l: 'ضلف ورف مفتوح', g: { s: 'h', c: [{ z: 260, k: 'free', n: 0 }, { k: 'shelf', n: 1, f: '2' }] } }
];
LIB.push(['smart', 'وحدات تتقسّم بالرسم', smart]);

/* ---------- inside a dressing unit: columns of zones ---------- */
const colsOf = u => cust(u) ? [] : u.t === 'slide' ? u.cols : [u.z || [Z('shelf', 0, 5)]];
function zones(d, u) {                  // [{x,w,Z:[{k,n,acc,y,h,f0,f1}]}] ; y,h = clear opening, f0..f1 = what its front covers, all from the unit's lower edge
  if (cust(u)) return plot(d, u).cells.map((e, i) => ({ x: e.x, w: e.w, Z: [{ z: e.n, i: 0, ci: i, k: e.n.k || 'free', n: e.n.n || 0, y: e.y, h: e.h, f0: e.Y0, f1: e.Y1 }] }));
  const H = topU(d, u) - PL, C = colsOf(u), n = C.length, iw = u.w - 2 * T, cw = (iw - (n - 1) * T) / n;
  return C.map((c, ci) => {
    const kn = c[0] && c[0].k === 'knee', y0 = kn ? -PL : T, av = H - T - y0 - (c.length - 1) * T; let fx = c.reduce((s, z) => s + (z.h || 0), 0), fl = c.filter(z => !z.h).length; const need = c.reduce((s, z) => s + (z.h ? 0 : ZMIN[z.k]), 0), k = fx + need > av && fx ? Math.max(.2, (av - need) / fx) : 1; fx *= k; const rest = Math.max(0, av - fx); let y = y0;
    const L = c.map((z, i) => { const h = z.h ? z.h * k + (!fl && i === c.length - 1 ? rest : 0) : rest / fl, o = { z, i, ci, k: z.k, n: z.k === 'draw' ? Math.max(1, Math.min(z.n || 3, Math.floor((h + T) / 134))) : z.k === 'shoe' && !z.acc ? Math.max(1, Math.min(z.n || 1, Math.floor(h * .88 / 165))) : z.n || 0, acc: z.acc, y, h }; y += h + T; return o; }); L.forEach((o, i) => { o.f0 = i ? o.y - T / 2 : kn ? 0 : 0; o.f1 = i < L.length - 1 ? o.y + o.h + T / 2 : H; }); return { x: T + ci * (cw + T), w: cw, Z: L };
  });
}
const skin = (d, u) => cust(u) ? plot(d, u).cells.some(e => !e.fr && !e.own && e.n.k !== 'draw') ? 'open' : 'door' : u.t === 'slide' ? 'slide' : u.t === 'wcorner' ? (u.fr || d.wf || 'open') : u.fr || d.wf || 'open';

/* ---------- fronts: one description used by 3D, elevation, cut list ---------- */
/* the seen end of a run: 'cap' = the unit's own side runs on past the box to the doors' face and the fronts stop inside it;
   'ext' = the front has a fixed width (oven, dishwasher), so a panel stands outside; '' = nothing in front to cover */
const FIXF = ['oven', 'micro', 'flap', 'hood', 'fridge'], EDGE = 20;      // the doors' face stands 20 in front of the box
let SM = {}; const sidesM = d1 => { const d = d1.__b || d1; let k = [d.pe, d.bare, d.shape, d.side, d.room.w, d.room.d].join(); for (const r in d.runs) { const R = d.runs[r]; k += '|' + r + R.len; for (const L of [R.low, R.up || []]) { k += '/'; for (const u of L) k += u.id + u.t + u.w + (u.dp || '') + (u.blk ? 'b' : '') + (u.z && u.z[0].k === 'knee' ? 'k' : '') + (u.sd ? JSON.stringify(u.sd) : '') + (u.dk ? 'd' + u.dk.l + u.dk.r : ''); } } if (d.fp) k += JSON.stringify([d.fp.W, d.fp.O, d.fp.K, d.fp.i]); if (SM.d !== d || SM.k !== k) SM = { d, k, v: sides(d) }; return SM.v; };   // asked for every front: worked out once per layout
function lowEnd(d, r, u) { if (r === 'S' || !u.id || !d.runs[r] || TY[u.t].row === 'up') return null; const L = d.runs[r].low, i = L.findIndex(q => q.id === u.id); if (i < 0) return null; const a = L[i - 1], b = L[i + 1]; if (a && !isGap(a) && b && !isGap(b)) return null; const s = sidesM(d)[u.id]; return s && (s.fl || s.fr) ? s : null; }
function endOf(d, r, u, sd) {
  const q = { l: '', r: '' }; if (!sd) return q; if (sd.xl) q.l = 'ext'; if (sd.xr) q.r = 'ext'; if (u.t === 'slide' || !sd.fl && !sd.fr) return q; const F = fronts0(d, r, u), L = (d.runs[r] || { low: [] }).low, i = L.findIndex(v => v.id === u.id);
  ['l', 'r'].forEach(k => { if (!sd['f' + k]) return; const t = F.filter(f => !f.inn && f.k !== 'open' && (k === 'l' ? f.x < 4 : f.x + f.w > u.w - 4)), n = i < 0 ? null : L[k === 'l' ? i - 1 : i + 1]; if (t.some(f => FIXF.includes(f.k) || f.k === 'panel' && f.w < 45)) q[k] = sd['b' + k] || n && n.w < T + 4 ? '' : 'ext'; else if (t.length) q[k] = 'cap'; });
  // what swings or slides out past a door needs the whole opening: that end gets the outer panel, and the door keeps its ordinary hinge
  if (q.l === 'cap' || q.r === 'cap') { const A = (u.acc ? [item(u.acc)] : u.z || u.cols || u.g ? colsOf(u).flatMap(c => c.map(z => item(z.acc))) : []).filter(i => i && ['hang', 'trs', 'wshelf', 'corner'].includes(i.s)); if (A.length) ['l', 'r'].forEach(k => { if (q[k] !== 'cap') return; const n = i < 0 ? null : L[k === 'l' ? i - 1 : i + 1], both = q.l && q.r, ins = F.some(f => !f.inn && (f.k === 'door' || f.k === 'glass') && f.hg === k && (k === 'l' ? f.x < 4 : f.x + f.w > u.w - 4) && !(!u.g && !u.hg && !both && f.x < 4 && f.x + f.w > u.w - 4)); if (ins || A.some(a => a.s === 'corner')) q[k] = sd['b' + k] || n && n.w < T + 4 ? '' : 'ext'; }); }
  if (isLc(u) || u.t === 'lcb') ['l', 'r'].forEach(k => { if (q[k] === 'cap') q[k] = ''; });   // the two doors of an L corner are made alike: both lie over the edge of their side
  return q;
}
/* the panel comes out to the doors' face; beside a unit with nothing in front it stays level with the box */
const panelD = (d, r, u, k) => u.t === 'ffree' || fronts0(d, r, u).some(f => !f.inn && f.k !== 'open' && (k === 'l' ? f.x < 4 : f.x + f.w > u.w - 4)) ? EDGE : 0;
/* what a door is made of: u.fk = 'gl' glass | 'mir' a mirror on the board | 'wd' board; u.gl = { g: the glass, f: its frame }, d.gl = the same for the whole kitchen */
const GLZ = { clr: { n: 'شفاف', c: '#9fb2b8', o: .34 }, smk: { n: 'فيميه', c: '#2a2d31', o: .66 }, brz: { n: 'برونز', c: '#6e4a2d', o: .6 }, flt: { n: 'مشجّر طولي', c: '#b9c9cd', o: .5 }, fro: { n: 'مصنفر', c: '#e6ecee', o: .84 } };
const GFR = { blk: { n: 'ألومنيوم أسود', c: '#1d1d1e', w: 24 }, slv: { n: 'ألومنيوم فضي', c: '#c4c7ca', w: 24 }, gld: { n: 'ألومنيوم شمبين', c: '#b79f74', w: 24 }, wd: { n: 'خشب', w: 70 } };
const FKS = ['door1', 'door2', 'sink', 'pantry', 'corner', 'ucorner', 'u1', 'u2', 'glass', 'lift', 'rack', 'ward', 'wcorner', 'xlow', 'xup', 'xtall', 'oven', 'hob'], glOf = (d, u) => { const q = Object.assign({ g: 'clr', f: 'blk' }, d.gl, u && u.gl); return { g: GLZ[q.g] ? q.g : 'clr', f: GFR[q.f] ? q.f : 'blk' }; };
const canFk = (d, r, u) => FKS.includes(u.t) && !u.lc && fronts2(d, r, u).some(f => ['door', 'glass', 'flapup'].includes(f.k)), fkOf = (d, r, u) => { const f = fronts(d, r, u).find(q => ['door', 'glass', 'flapup'].includes(q.k)); return !f ? '' : f.k === 'glass' || f.gz ? 'gl' : f.mir ? 'mir' : 'wd'; };
const isGl = f => f.k === 'glass' || !!f.gz, glName = f => `ضلفة زجاج ${GLZ[f.gt || 'clr'].n}، إطار ${GFR[f.gf || 'blk'].n}`;
function fronts(d0, r, u) {
  const d = dU(d0, u), F = fronts2(d, r, u), k = FKS.includes(u.t) && !u.lc ? u.fk : ''; if (!k && d === d0 && !F.some(f => f.k === 'glass')) return F; const q = glOf(d, u);
  F.forEach(f => { if (k && !f.inn && !f.nr) { if (f.k === 'door' || f.k === 'glass') { f.k = k === 'gl' ? 'glass' : 'door'; f.mir = k === 'mir' ? 1 : 0; } else if (f.k === 'flapup') { f.gz = k === 'gl' ? 1 : 0; f.mir = k === 'mir' ? 1 : 0; } } if (isGl(f)) { f.gt = q.g; f.gf = q.f; } if (d !== d0) f.hd = u.hd; }); return F;
}
function fronts2(d, r, u) {
  const F = fronts0(d, r, u), sd = lowEnd(d, r, u), e = sd && endOf(d, r, u, sd); if (!e || e.l !== 'cap' && e.r !== 'cap') return F; const c = T + GAP / 2, dr = f => f.k === 'door' || f.k === 'glass';
  const pair = []; F.forEach(a => { if (!dr(a) || a.hg !== 'l' || a.inn) return; const b = F.find(q => q !== a && dr(q) && q.hg === 'r' && Math.abs(q.y - a.y) < 1 && Math.abs(q.h - a.h) < 1 && Math.abs(a.x + a.w + GAP - q.x) < 1 && a.cx === q.cx); if (b) pair.push([a, b]); });
  F.forEach(f => { if (f.inn || f.k === 'open') return; const l = e.l === 'cap' && f.x < 4, q = e.r === 'cap' && f.x + f.w > u.w - 4; if (!l && !q) return; if (dr(f) && !u.g && !u.hg && l !== q && f.x < 4 && f.x + f.w > u.w - 4) f.hg = l ? 'r' : 'l'; if (l) { f.x += c; f.w -= c; } if (q) f.w -= c; if (dr(f) && (l && f.hg === 'l' || q && f.hg === 'r')) f.ins = 1; });
  pair.forEach(([a, b]) => { const t = (a.w + b.w) / 2; a.w = b.w = t; b.x = a.x + t + GAP; }); return F;
}
/* ---------- a wide board under the wall units (owner, 1 Jan 2027, and his own sketch of the detail) ----------
   d.bat = { th: 18 | 36, led: 'f' | 'b' | 'fb', op: 'push' | 'grip' | '' }. The doors come down over it to its underside, and the board stops 24 mm behind them:
   that slot is the grip. So a handle that holds the door by its edge is not needed there; one that stands on the face stays, unless he takes it off */
const SLOT1 = 24, batOn = d => !!d.bat && !dress(d) && !d.bare, batT = d => batOn(d) ? d.bat.th === 36 ? 36 : T : 0, batOp = d => { const H = item(d.handle); return d.bat.op === 'push' ? 'push' : H && !['gola', 'edge'].includes(H.k) && d.bat.op !== 'grip' ? 'hand' : 'grip'; }, upPush = d => batOn(d) && batOp(d) === 'push';
const batZ = (d, u) => deep(d, u) + 2 - SLOT1, upHinge = d => !batOn(d) ? d.hinge : upPush(d) ? pushHinge(d) : (item(d.hinge) || {}).x === 'push' ? sysOf(d) === 'blum' ? 'rm_1082' : '44726' : d.hinge;
function under(d) {
  const out = { P: [], th: batT(d), len: 0, m2: 0 }; if (!batOn(d)) return out; const sd = sides(d), S = [];
  for (const r of Object.keys(d.runs)) { if (isS(r)) continue; let q = null; const tall = place(d, r, 'low').filter(p => isTall(p.u)); place(d, r, 'up').forEach(p => { if (isGap(p.u) || p.u.t === 'hood') { q = null; return; } const e = sd[p.u.id] || {}, x0 = p.x, x1 = p.x + p.w, z = batZ(d, p.u); if (q && Math.abs(q.z - z) < 1 && x0 - q.x1 < 20) { q.x1 = x1; q.J.push(p.x); q.ids.push(p.u.id); q.pr = e.xr; } else S.push(q = { r, x0, x1, z, J: [], ids: [p.u.id], m: d.m.wall, cl: 0, cr: 0, pl: e.xl, pr: e.xr }); if (isCorner(p.u)) q[hideSide(d, r, p.u) === 'r' ? 'cr' : 'cl'] = 1; });
    S.filter(v => v.r === r).forEach(v => { v.tl = tall.some(p => Math.abs(p.x + p.w + padT(p.u, 'r') - v.x0) < 3); v.tr = tall.some(p => Math.abs(p.x - padT(p.u, 'l') - v.x1) < 3); }); }
  const to = (r, r2, x, z) => { const F = frame(d, r), G = frame(d, r2), p = F.map(x, z), o = G.map(0, 0), e = G.map(1, 0), n = G.map(0, 1), a = p[0] - o[0], b = p[1] - o[1]; return [a * (e[0] - o[0]) + b * (e[1] - o[1]), a * (n[0] - o[0]) + b * (n[1] - o[1])]; };
  /* where two walls meet, the board of the corner unit goes through to the wall and the other one stops at its face */
  S.forEach((q, i) => ['l', 'r'].forEach(k => { const key = k === 'l' ? 'x0' : 'x1', g = k === 'l' ? -1 : 1, len = d.runs[q.r].len; if (q['c' + k]) { q['e' + k] = 'wall'; return; } if (q['t' + k]) { q['e' + k] = 'tall'; return; }
    for (const o of S) { if (o.r === q.r || q.z > DW + 2 - 20 - SLOT1 + 1) continue; const a = to(q.r, o.r, q[key], q.z / 2), b = to(q.r, o.r, q[key] + 100 * g, q.z / 2), vz = (b[1] - a[1]) / 100; if (vz > -.9) continue; const t = (a[1] - o.z) / -vz; if (t < -5 || t > 170 || a[0] < o.x0 - 5 || a[0] > o.x1 + 5) continue; q[key] += g * t; q['e' + k] = 'butt'; return; }
    q['e' + k] = q['p' + k] ? 'side' : (k === 'l' ? q.x0 : len - q.x1) < 4 ? 'wall' : 'out'; }));
  S.forEach(q => { let a = q.x0; const add = (x0, x1, l, r1) => { const n = (l === 'out') + (r1 === 'out'); out.P.push({ r: q.r, x0, x1, z: q.z, l, r1, m: q.m, ids: q.ids.filter((v, i) => { const p = find(d, v); return p && p.x + p.u.w > x0 + 2 && p.x < x1 - 2; }), len: Math.round(x1 - x0), n }); }; while (q.x1 - a > 2381) { const e = q.J.filter(j => j > a + 300 && j <= a + 2380 && j < q.x1 - 200).pop() || a + 2380; add(a, e, a === q.x0 ? q.el : 'join', 'join'); a = e; } add(a, q.x1, a === q.x0 ? q.el : 'join', q.er); });
  out.P.forEach((q, i) => { q.code = 'B-' + String(i + 1).padStart(2, '0'); q.y = UB - out.th; out.len += q.len; out.m2 += q.len * q.z / 1e6; }); return out;
}
function fronts0(d0, r, u) { const d = dU(d0, u), F = fronts1(d, r, u); if (batOn(d) && TY[u.t].row === 'up' && u.t !== 'hood') { const y = UB - batT(d); F.forEach(f => { if (!f.inn && !['open', 'drawer'].includes(f.k) && f.y < UB + 2.5) { f.h += f.y - y; f.y = y; f.bt = 1; } }); } return F; }
function fronts1(d, r, u) {
  const F = [], w = u.w, g = GAP, H = item(d.handle), gola = H && H.k === 'gola' ? GO : 0, y0 = PL, y1 = PL + CH, ty = topU(d, u);
  const f = (k, x, y, fw, fh, o) => F.push(Object.assign({ k, x: x + g / 2, y: y + g / 2, w: fw - g, h: fh - g }, o));
  const flaps = (x, y, fw, h, o) => { const lk = liftKind(d, h, u), n = h > 603 && !bigKind(d, h, u) ? 2 : 1; if (lk === 'bl_hf') { f('flapup', x, y, fw, h / 2, Object.assign({ hg: 't', lk, hf: 2, KH: h }, o)); f('flapup', x, y + h / 2, fw, h / 2, Object.assign({ hg: 't', lk, hf: 1, KH: h, nh: 1 }, o)); } else for (let i = 0; i < n; i++) f('flapup', x, y + i * h / n, fw, h / n, Object.assign({ hg: 't', lk }, o)); };
  const stackDr = (n, a, b, x, fw, o) => { const R = o && o.dh && o.dh.length === n ? o.dh : n === 3 && !(o && o.eq) ? [1, 1.9, 1.9] : Array(n).fill(1), tot = R.reduce((p, q) => p + q, 0), gl = o && o.eq && !o.gl ? 0 : gola, av = b - a - gl * n; let y = b; R.forEach((q, i) => { const h = av * q / tot; y -= gl + h; f('drawer', x, y, fw, h, Object.assign({ di: i }, o && o.x)); }); };
  switch (u.t) {
    case 'draw': stackDr(u.n || 3, y0, y1, 0, w, { dh: u.dh }); break;
    case 'gap': case 'sp': break;
    case 'xlow': case 'xup': case 'xtall': if (u.g) custFronts(d, u, f, stackDr, u.t === 'xlow' ? gola : 0); break;
    case 'wfill': f('panel', 0, y0, w, ty - y0); break;
    case 'ufill': f('panel', 0, UB, w, ty - UB, { up: 1 }); break;
    case 'ward': case 'wcorner': case 'slide': wardFronts(d, r, u, f, stackDr); break;
    case 'door1': f('door', 0, y0, w, CH - gola, { hg: u.hg || 'l' }); break;
    case 'door2': f('door', 0, y0, w / 2, CH - gola, { hg: 'l' }); f('door', w / 2, y0, w / 2, CH - gola, { hg: 'r' }); break;
    case 'sink': if (w > 600) { f('door', 0, y0, w / 2, CH - gola, { hg: 'l' }); f('door', w / 2, y0, w / 2, CH - gola, { hg: 'r' }); } else f('door', 0, y0, w, CH - gola, { hg: 'l' }); break;
    case 'hob': if (u.under === 'oven' && w >= 600) { f('drawer', 0, y0, w, CH - 595, { nh: 1 }); { const e = (w - 596) / 2; if (e < 20) f('oven', 0, y1 - 595, w, 595); else { f('oven', e, y1 - 595, 596, 595); f('panel', 0, y1 - 595, e, 595); f('panel', w - e, y1 - 595, e, 595); } } } else if (u.under === 'door') { f('door', 0, y0, w / 2, CH - gola, { hg: 'l' }); f('door', w / 2, y0, w / 2, CH - gola, { hg: 'r' }); } else stackDr(2, y0, y1, 0, w); break;
    case 'dw': f('flap', 0, y0, w, CH - gola, { hg: 'b' }); break;
    case 'cargo': f('pull', 0, y0, w, CH - gola); break;
    case 'open': f('open', 0, y0, w, CH, { n: 2 }); break;
    case 'fill': f('panel', 0, y0, w, CH); break;
    case 'lcb': f('door', u.cs === 'r' ? 0 : FZ - CO, y0, w + CO - FZ, CH - gola, { hg: u.cs === 'r' ? 'l' : 'r', lc: 1, lb: 1 }); break;
    case 'flip': { const n = clamp(u.n || 3, 1, 4), b = baseY(d, u), h = (ty - b) / n; for (let i = 0; i < n; i++) f('tilt', 0, b + i * h, w, h, { hg: 'b', ti: i }); break; }
    case 'corner': if (u.lc) { const h = hideSide(d, r, u); f('door', h === 'r' ? 0 : FZ, y0, w - FZ, CH - gola, { hg: h === 'r' ? 'l' : 'r', lc: 1 }); break; } { const h = hideSide(d, r, u), sw = swings(u), k = sw ? cornerFill(d, r, u) : 60, v = w - CO + 60 - k; f('door', h === 'r' ? 0 : w - v, y0, v, CH - gola, { hg: (h === 'r') === sw ? 'r' : 'l', mech: carried(u) ? 1 : 0 }); f('panel', h === 'r' ? v : CO - 60, y0, k, CH); break; }
    case 'fridge': f('door', 0, y0, w, CH, { hg: u.hg || 'l', big: 1 }); { const top = ty - y1 - 1240 < 200 ? ty : y1 + 1240; f('door', 0, y1, w, top - y1, { hg: u.hg || 'l', big: 1 }); if (ty - top > 60) f('door', 0, top, w, ty - top, { hg: u.hg || 'l' }); } break;
    case 'ffree': f('fridge', 30, 20, w - 60, 1780, {}); if (ty - 1860 > 150) flaps(0, 1860, w, ty - 1860); break;
    case 'oven': stackDr(2, y0, y1, 0, w); f('oven', 0, y1, w, 595); f('micro', 0, y1 + 595, w, 385); if (ty - (y1 + 980) > 80) f(ty - y1 - 980 < 200 ? 'panel' : 'door', 0, y1 + 980, w, ty - y1 - 980, { hg: 'l' }); break;
    case 'pantry': { const ai = u.acc && item(u.acc), pull = ai && (ai.pl || /^(40619|27451|27450)$/.test(u.acc)); if (pull) { const q0 = panFix(u, ty - PL), q = q0 && ty - PL - q0[0] >= 235 ? q0 : null, yS = q ? PL + q[0] + T / 2 : ty; f('pull', 0, y0, w, yS - y0, { big: 1, tr: (ai.v || {}).tr }); if (q) f('door', 0, yS, w, ty - yS, { hg: u.hg || 'l' }); } else if (u.acc && item(u.acc) && w <= 600) f('door', 0, y0, w, ty - y0, { hg: u.hg || 'l', big: 1 }); else { const c = w > 600 ? 2 : 1; for (let i = 0; i < c; i++) { const h = c === 2 ? (i ? 'r' : 'l') : u.hg || 'l'; f('door', i * w / c, y0, w / c, CH, { hg: h, big: 1 }); f('door', i * w / c, y1, w / c, ty - y1, { hg: h, big: 1 }); } } break; }
    case 'u1': f('door', 0, UB, w, ty - UB, { hg: u.hg || 'l', up: 1 }); break;
    case 'u2': case 'rack': f('door', 0, UB, w / 2, ty - UB, { hg: 'l', up: 1 }); f('door', w / 2, UB, w / 2, ty - UB, { hg: 'r', up: 1 }); break;
    case 'lift': flaps(0, UB, w, ty - UB, { up: 1 }); break;
    case 'glass': if (w > 600) { f('glass', 0, UB, w / 2, ty - UB, { hg: 'l', up: 1 }); f('glass', w / 2, UB, w / 2, ty - UB, { hg: 'r', up: 1 }); } else f('glass', 0, UB, w, ty - UB, { hg: u.hg || 'l', up: 1 }); break;
    case 'uopen': f('open', 0, UB, w, ty - UB, { n: Math.max(1, Math.round((ty - UB) / 330) - 1), up: 1 }); break;
    case 'hood': f('hood', 0, WT + 650, w, 60, {}); if (w > 600) { f('door', 0, WT + 710, w / 2, ty - WT - 710, { hg: 'l', up: 1 }); f('door', w / 2, WT + 710, w / 2, ty - WT - 710, { hg: 'r', up: 1 }); } else if (ty - WT - 710 > 603) f('door', 0, WT + 710, w, ty - WT - 710, { hg: u.hg || 'l', up: 1 }); else flaps(0, WT + 710, w, ty - WT - 710, { up: 1 }); break;
    case 'ucorner': { const h = hideSide(d, r, u), sw = swings(u), k = sw ? cornerFill(d, r, u) : 50, v = w - CU + 50 - k; f('door', h === 'r' ? 0 : w - v, UB, v, ty - UB, { hg: (h === 'r') === sw ? 'r' : 'l', up: 1 }); f('panel', h === 'r' ? v : CU - 50, UB, k, ty - UB, { up: 1 }); break; }
  }
  return F;
}
function wardFronts(d, r, u, f, stackDr) {
  const s = skin(d, u), C = zones(d, u), H = topU(d, u) - PL, w = u.w;
  if (s === 'slide') {                 // drawers sit behind the sliding leaves
    C.forEach(c => c.Z.forEach(z => { if (z.k === 'draw') stackDr(z.n || 3, PL + z.y, PL + z.y + z.h, c.x + 2 + T, c.w - 4 - 2 * T, { eq: 1, x: { lw: c.w - 2 * T, cx: c.x + T, inn: 1, zi: z.i, ci: c.x } }); }));
    const n = u.lv || C.length, iw = w - 2 * T, lw = (iw + (n - 1) * 30) / n; for (let i = 0; i < n; i++) f('slide', T + i * (lw - 30) - GAP / 2, PL + T + 2, lw + GAP, H - 2 * T - 4, { li: i, nh: 1, mir: (u.mr || []).includes(i) }); return;
  }
  const hs = u.t === 'wcorner' ? hideSide(d, r, u) : '', v = hs ? w - CO : w, x0 = hs === 'l' ? CO : 0, Z0 = C[0].Z;
  if (hs) f('panel', hs === 'r' ? v : CO - 60, PL, 60, H);
  let a = null, b = 0; const shut = () => { if (a == null) return; if (s !== 'open') { const k = s === 'glass' ? 'glass' : 'door', o = { big: 1, mir: s === 'mir' }; if (v > 600) { f(k, x0, PL + a, v / 2, b - a, Object.assign({ hg: 'l' }, o)); f(k, x0 + v / 2, PL + a, v / 2, b - a, Object.assign({ hg: 'r' }, o)); } else f(k, x0, PL + a, v, b - a, Object.assign({ hg: hs ? hs === 'r' ? 'l' : 'r' : u.hg || 'l' }, o)); } a = null; };
  Z0.forEach(z => { if (z.k === 'draw') { shut(); stackDr(z.n || 3, PL + z.f0, PL + z.f1, x0, v, { eq: 1, x: { zi: z.i } }); } else if (z.k === 'knee' || z.k === 'mir') shut(); else { if (a == null) a = z.f0; b = z.f1; } }); shut();
}
function handleOf(d, fr) {             // rectangle of the handle on a front, or null
  if (fr.hd != null) d = Object.assign(Object.create(d), { handle: fr.hd }); const H = item(d.handle); if (!H || fr.bt && batOp(d) !== 'hand' || fr.nh || fr.inn || fr.lc || !['door', 'drawer', 'flap', 'pull', 'flapup', 'glass', 'tilt'].includes(fr.k)) return null;
  const k = H.k; if (k === 'gola') return null; let L = H.l || 30; const horiz = fr.k !== 'door' && fr.k !== 'glass' || k === 'edge' || k === 'cup';
  if (k === 'knob') { const s = Math.max(16, L); const x = fr.k === 'door' || fr.k === 'glass' ? (fr.hg === 'l' ? fr.w - 45 : 45) : fr.w / 2, y = fr.up ? 60 : fr.big && fr.h > 1500 ? clamp(1000 - fr.y, 60, fr.h - 60) : fr.k === 'drawer' ? fr.h / 2 : fr.h - 60; return { k, x: x - s / 2, y: y - s / 2, w: s, h: s, c: H.c }; }
  if (horiz) { L = Math.min(L, fr.w - 40); const t = k === 'cup' ? 34 : k === 'edge' ? 10 : 12, up = fr.k === 'flapup' || fr.up; let y = up ? (k === 'edge' ? -4 : 45) : k === 'edge' ? fr.h - 6 : fr.k === 'drawer' && fr.h > 200 ? fr.h - 60 : fr.k === 'drawer' ? fr.h / 2 - t / 2 : fr.h - 60; return { k, x: (fr.w - L) / 2, y, w: L, h: t, c: H.c }; }
  L = Math.min(L, fr.h - 80); const x = fr.hg === 'l' ? fr.w - 50 : 38, y = fr.up ? 40 : fr.big && fr.y > PL + CH - 10 ? 60 : fr.big && fr.h > 1500 ? clamp(1000 - fr.y - L / 2, 60, fr.h - L - 60) : fr.h - L - 40; return { k, x, y, w: 12, h: L, c: H.c };
}

const OUT = { bar: 39, long: 39, knob: 31, cup: 28, edge: 30 };
/* which side the blind corner's door is hinged on. The kidney trays (LeMans, Combi's and their kind) swing out away from the corner, and their makers ask for the hinge on the corner's side: right swing, left hinged door.
   Everything else, and plain shelves, takes the outer side, so the open door never stands in front of the next run. PEKA's Magic Corner Standard carries the door itself: no hinges. */
const traysOut = i => !!i && i.s === 'corner' && (i.m === 'lemans' || /LeMans/.test(i.en || '')), carried = u => u.t === 'corner' && /^2750[0-3]$/.test(u.acc || ''), sideBy = u => u.lc || !/^u?corner$/.test(u.t) ? 'no' : carried(u) ? 'acc' : traysOut(item(u.acc)) ? 'in' : '', swings = u => { const k = sideBy(u); return k === 'in' || k === '' && u.hc === 'in'; };   // u.hc: 'in' = hinged beside the closed part, 'out' (or nothing) = on the unit's far side
/* how wide that filler is when the door is hinged beside it: 6 cm, and as much as it takes for the open door's handle to pass the handles of the next run with 1 cm to spare */
function cornerFill(d, r, u) {
  const up = u.t === 'ucorner', row = up ? 'up' : 'low', CX = up ? CU : CO, k0 = up ? 50 : 60, Zf = up ? DW : DB; if (!d.runs[r]) return k0;
  const H = item(u.hd != null ? u.hd : d.handle), pr = H && OUT[H.k]; if (!pr) return k0; const k1 = Math.ceil((2 * pr + 10.5 + Zf - CX + k0) / 10) * 10; if (k1 <= k0) return k0;
  const o = d.runs[r][row].includes(u) ? pos(d, r, row).find(p => p.u === u) : null; if (!o) return k0; const h = hideSide(d, r, u), M = frame(d, r).map, near = h === 'l' ? o.x : o.x + u.w, s = h === 'l' ? 1 : -1, v = u.w - CX, A = [[near + s * (CX - k0), Zf], [near + s * CX, Zf + v]].map(p => M(p[0], p[1])), bx = P => [Math.min(P[0][0], P[1][0]), Math.max(P[0][0], P[1][0]), Math.min(P[0][1], P[1][1]), Math.max(P[0][1], P[1][1])], a = bx(A);
  let hit = false; Object.keys(d.runs).forEach(r2 => { if (hit || r2 === r || r2 === 'S' && (r === 'S' || up)) return; const m = frame(d, r2).map; pos(d, r2, row).forEach(p => { if (hit || isGap(p.u) || ['fill', 'ufill', 'corner', 'ucorner', 'open', 'uopen', 'hood', 'lcb', 'fridge', 'ffree'].includes(p.u.t)) return; const b = bx([m(p.x + 4, Zf), m(p.x + p.w - 4, Zf + pr)]); if (a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3]) hit = true; }); }); return hit ? k1 : k0;
}
/* the corner door stands beside the next run when it is open: does its handle meet a handle there? */
function handleClash(d, r, u, x) {
  const H = item(u.hd != null ? u.hd : d.handle), pr = H && OUT[H.k]; if (!pr) return null; const f = fronts(d, r, u).find(q => q.k === 'door'), h = f && handleOf(d, f); if (!h) return null;
  const l = f.hg === 'l', px = x + (l ? f.x : f.x + f.w), Z = deep(d, u) + 4, a = l ? h.x : f.w - h.x - h.w, M = frame(d, r).map, P = [M(px, Z + a), M(px + (l ? -pr : pr), Z + a + h.w)], bx = (p, q) => [Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1])], A = bx(P[0], P[1]); let hit = null;
  each(d, (v, r2, row, x2) => { if (hit || r2 === r || (row === 'up') !== (u.t === 'ucorner') || isGap(v)) return; const m = frame(d, r2).map, z = deep(d, v) + 22; fronts(d, r2, v).forEach(g => { const k = handleOf(d, g); if (!k) return; const B = bx(m(x2 + g.x + k.x, z), m(x2 + g.x + k.x + k.w, z + pr)); if (A[0] < B[1] && B[0] < A[1] && A[2] < B[3] && B[2] < A[3] && f.y + h.y < g.y + k.y + k.h && g.y + k.y < f.y + h.y + h.h) hit = v; }); });
  return hit;
}

/* the same for an ordinary door near an inner corner: open, its handle stands in front of the units of the next run */
function gripMeet(d, r, u, x) {
  const dd = dU(d, u), H = item(dd.handle), pr = H && OUT[H.k]; if (!pr || isCorner(u) || isLc(u) || u.t === 'lcb' || isS(r)) return null; const M = frame(d, r).map, Z = deep(d, u) + 4, bx = (p, q) => [Math.min(p[0], q[0]) + 1, Math.max(p[0], q[0]) - 1, Math.min(p[1], q[1]) + 1, Math.max(p[1], q[1]) - 1]; let hit = null;
  fronts(d, r, u).forEach(f => { if (hit || f.k !== 'door' && f.k !== 'glass' || !/^[lr]$/.test(f.hg || '')) return; const h = handleOf(dd, f); if (!h) return; const l = f.hg === 'l', px = x + (l ? f.x : f.x + f.w), a = l ? h.x : f.w - h.x - h.w, A = bx(M(px, Z + a), M(px + (l ? -pr : pr), Z + a + h.w));
    each(d, (v, r2, row, x2) => { if (hit || r2 === r || isS(r2) || isGap(v) || v.id === u.id) return; const m = frame(d, r2).map, z = deep(d, v) + 20, dv = dU(d, v); fronts(d, r2, v).forEach(g => { if (hit || g.lc) return; const k = handleOf(dv, g); if (!k || !(f.y + h.y < g.y + k.y + k.h && g.y + k.y < f.y + h.y + h.h)) return; const B = bx(m(x2 + g.x + k.x, z), m(x2 + g.x + k.x + k.w, z + (OUT[k.k] || 39))); if (A[0] < B[1] && B[0] < A[1] && A[2] < B[3] && B[2] < A[3]) hit = { v, s: f.hg }; }); }); });
  return hit;
}

/* ---------- a door needs room for its handle when it stands open: beside a wall or a tall unit it is hinged on the other side, or a 5 cm filler goes in ---------- */
const PAD = 50, one1 = u => /^(door1|u1|pantry|fridge)$/.test(u.t) || /^(glass|ward)$/.test(u.t) && !cust(u);
function doorHits(d, only) {
  const PR = u => { const H = item(u.hd != null ? u.hd : d.handle); return H && OUT[H.k]; }, out = []; if (d.bare) return out; const R = d.fp ? loop(d) && floorOf(d) : [[0, 0], [d.room.w, 0], [d.room.w, d.room.d], [0, d.room.d]]; if (!R) return out;
  each(d, (u, r, row, x) => { if (only && u.id !== only || isGap(u) || /^[uw]?fill$/.test(u.t) || isS(r)) return; const pr = PR(u); if (!pr) return; const M = frame(d, r).map, z0 = deep(d, u) + 4, T1 = row === 'up' ? place(d, r, 'low').filter(p => isTall(p.u)) : []; fronts(d, r, u).forEach(f => { if (f.k !== 'door' && f.k !== 'glass' || !/^[lr]$/.test(f.hg || '')) return; const h = handleOf(d, f); if (!h) return; const l = f.hg === 'l', px = x + (l ? f.x : f.x + f.w) + (l ? -1 : 1) * (pr + 3), a = l ? h.x : f.w - h.x - h.w; if (out.some(q => q.id === u.id && q.s === f.hg)) return;
    if (![z0 + a, z0 + a + h.w].every(z => within(M(px, z), R))) out.push({ id: u.id, u, r, row, s: f.hg, k: 'wall' }); else { const t = T1.find(p => px > p.x && px < p.x + p.w && z0 + a < deep(d, p.u) + 24); if (t) out.push({ id: u.id, u, r, row, s: f.hg, k: 'tall', by: t.u }); } }); }); return out;
}
function padWall(d, id, s) { // the filler, and who gives up the 5 cm for it
  const f = find(d, id); if (!f) return false; const { u, r, row } = f, up = row === 'up', keep = pos(d, r, 'up'), I = pos(d, r, up ? 'up' : 'low').sort((a, b) => a.x - b.x), J = s === 'l' ? I : I.slice().reverse(), i = J.findIndex(p => p.u === u), k = s === 'l' ? 1 : -1; if (i < 0 || u.t === 'hood') return false; const p0 = J[i], edge = s === 'l' ? p0.x : p0.x + p0.w, bf = J[i - 1]; if (bf && Math.abs((s === 'l' ? bf.x + bf.w : bf.x) - edge) >= PAD) return false;
  if (bf && /^[uw]?fill$/.test(bf.u.t)) return false; let n = -1; for (let j = i, best = -1; j < J.length; j++) { const p = J[j], nx = J[j + 1], end = s === 'l' ? p.x + p.w : p.x, gap = nx ? Math.abs((s === 'l' ? nx.x : nx.x + nx.w) - end) : 0; if (!stiff(p.u) && p.w - PAD >= lim(p.u)[0]) { const v = (/^(draw|door2|open|pantry|ward|u2|xlow|xup|xtall)$/.test(p.u.t) ? 2 : p.u.t === 'sink' ? 0 : 1); if (v > best) { best = v; n = j; } } if (gap >= PAD) { n = j + .5; break; } if (isCorner(p.u) || TY[p.u.t].row === 'up' && J[j + 1] && J[j + 1].u.t === 'hood') break; }
  if (n < 0) return false; const last = Math.floor(n), cut = n === last; for (let j = i; j <= last; j++) { const p = J[j]; if (j === last && cut) { p.w -= PAD; if (k > 0) p.x += PAD; } else p.x += k * PAD; } const S = segsOf(d, r, up ? 'up' : 'low'); if (!J.slice(i, last + 1).every(p => S.some(q => p.x > q[0] - 1 && p.x + p.w < q[1] + 1))) return false; const q = mk(up ? 'ufill' : isTall(u) ? 'wfill' : 'fill', PAD); I.push({ u: q, x: s === 'l' ? edge : edge - PAD, w: PAD }); setPos(d, r, up ? 'up' : 'low', I); if (!up) followUp(d, r, keep); else hand(d, r, 'up'); if (cut) reacc(d, J[last].u, r); return q.id;
}
function easeDoor(d, h) { // one door: turned round when that is enough; a fridge keeps opening towards the worktop, so it gets the filler first
  const f = find(d, h.id); if (!f) return false; const u = f.u, turn = () => { if (!one1(u) || fronts(d, f.r, u).some(q => (q.k === 'door' || q.k === 'glass') && q.hg !== h.s)) return false; const was = u.hg; u.hg = h.s === 'l' ? 'r' : 'l'; if (!doorHits(d, h.id).length) return true; if (was) u.hg = was; else delete u.hg; return false; }, pad = () => (h.k === 'wall' || f.row === 'up') && !!padWall(d, h.id, h.s); const one = () => { const t = { u2: 'u1', door2: 'door1' }[u.t], b4 = [u.t, u.hg, u.acc]; if (!t || u.w > 600 + PAD) return false; u.t = t; u.hg = h.s === 'l' ? 'r' : 'l'; delete u.acc; if (u.w <= 600 ? !doorHits(d, h.id).length : padWall(d, h.id, h.s)) return true; u.t = b4[0]; if (b4[1]) u.hg = b4[1]; else delete u.hg; if (b4[2]) u.acc = b4[2]; return false; };   // two narrow leaves with no 5 cm to give: one leaf, hinged on the far side
  return u.t === 'fridge' ? pad() || turn() : turn() || pad() || one();
}
function easeMeet(d, id) { // two handles that meet at an inner corner: the door hung the other way round, or 5 cm between them
  const at = () => { const f = find(d, id); let x = null; if (f) each(d, (v, r, row, q) => { if (v.id === id) x = q; }); return f && x != null ? gripMeet(d, f.r, f.u, x) : null; }, c = at(); if (!c) return true; const b4 = JSON.stringify(d.runs), f = find(d, id), ok = () => !at() && !doorHits(d, id).length && whole(d);
  if (one1(f.u)) { f.u.hg = c.s === 'l' ? 'r' : 'l'; if (ok()) return true; d.runs = JSON.parse(b4); }
  if (padWall(d, id, c.s) && ok()) return true; d.runs = JSON.parse(b4); return false;
}
function clearCorner(d) { // a single door at the inner corner opens away from it
  Object.keys(d.runs).forEach(r => { if (isS(r) || r === 'D' && !d.fp) return; ['low', 'up'].forEach(row => { const I = place(d, r, row); ['l', 'r'].forEach(z => { const p = z === 'l' ? I[0] : I[I.length - 1]; if (!p || !one1(p.u) || isCorner(p.u)) return; let at; if (d.fp) { const k = tuck(d, r, z, row === 'up' ? 'up' : undefined); at = !!k && k.corner && Math.abs((z === 'l' ? p.x : p.x + p.w) - k.x) < 3; } else at = has(d, 'A') && (r === 'B' && z === 'r' || r === 'C' && z === 'l'); const q = z === 'l' ? 'r' : 'l'; if (!at || p.u.hg === q) return; const was = p.u.hg, n = doorHits(d, p.u.id).length; p.u.hg = q; if (doorHits(d, p.u.id).length > n) { if (was) p.u.hg = was; else delete p.u.hg; } }); }); });
}
function roomy(d) { clearCorner(d); const no = {}; for (let i = 0; i < 24; i++) { const h = doorHits(d).filter(q => !no[q.id + q.s]).sort((a, b) => (a.row === 'up') - (b.row === 'up'))[0]; if (!h) break; const b4 = JSON.stringify(d.runs); if (!easeDoor(d, h) || !whole(d)) { d.runs = JSON.parse(b4); no[h.id + h.s] = 1; } } const M = []; each(d, (u, r, row, x) => { if (gripMeet(d, r, u, x)) M.push(u.id); }); M.forEach(id => easeMeet(d, id)); return d; }
const hitNote = (d, add) => doorHits(d).forEach(h => add('warn', `مقبض ${h.u.no || 'الوحدة'} هيخبط في ${h.k === 'wall' ? 'الحيطة' : `جنب ${h.by.no || 'الدولاب'}`} قبل ما الضلفة تفتح 90.`, h.id, h.u.t === 'hood' ? null : { a: 'ease', h: { id: h.id, s: h.s, k: h.k } }, one1(h.u) && h.u.t !== 'fridge' ? 'اعكس فتحها' : 'حط تكملة 5 سم'));

/* ---------- review ---------- */
const centre = (d, o) => { const m = frame(d, o.r).map(o.x + o.u.w / 2, DT); return m; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function clearBeside(d, o, dir) {      // worktop length beside a unit until a tall unit, the sink or the hob; follows the corner
  const L = d.runs[o.r].low; let i = L.indexOf(o.u) + dir, s = 0;
  for (; i >= 0 && i < L.length; i += dir) { const u = L[i]; if (isTall(u) || ['sink', 'hob'].includes(u.t) || d.fp && u.t === 'sp') return s; s += u.t === 'corner' ? u.w : u.w; }
  return s;
}
function crownNote(d, add) { if (!d.crown) return; const q = crown(d); if (q.bad.length) { const s = Math.min(...q.bad.map(b => d.room.h - b.y)); add('warn', `فوق الوحدات فاضل ${Math.round(s / 10)} سم للسقف، ومش كفاية ل${d.crown === 'fil' ? 'لوح تقفيل' : 'لكورنيش (محتاج 8.5)'}. سيبها من غير، أو قصّر الوحدات.`, null, { a: 'nocr', k: d.crown !== 'fil' && s >= 25 ? 'fil' : '' }, d.crown !== 'fil' && s >= 25 ? 'خليه تقفيل بس' : 'شيله'); } }
function checks(d) {
  if (dress(d)) return checksDress(d);
  const C = [], add = (lvl, t, id, fix, fl) => C.push({ lvl, t, id, fix, fl }); crownNote(d, add); hitNote(d, add);
  const sink = firstOf(d, 'sink'), hob = firstOf(d, 'hob'), fr = firstOf(d, 'fridge', 'ffree'), dw = firstOf(d, 'dw'), hood = firstOf(d, 'hood');
  const cm = v => Math.round(v / 10); let some = 0; each(d, u => { if (!isGap(u) && !isCorner(u)) some++; }); if (!some) { d.tri = null; return C; }
  if (!sink) add('bad', 'مفيش حوض في المطبخ.', null, { a: 'add', t: 'sink' }, 'حط حوض');
  if (!hob) add('bad', 'مفيش بوتاجاز في المطبخ.', null, { a: 'add', t: 'hob' }, 'حط بوتاجاز');
  if (!fr) add('warn', 'مفيش مكان للتلاجة.', null, { a: 'add', t: 'fridge' }, 'حط تلاجة');
  for (const r of Object.keys(d.runs)) { const df = sum(d.runs[r].low) - lowLen(d, r); if (df > 4) add('bad', `${nm(d, r)}: الوحدات أطول من الحيطة ${cm(df)} سم. شيل وحدة أو صغّرها.`, d.runs[r].low[d.runs[r].low.length - 1].id); }
  if (sink && hob && fr) {
    const a = dist(centre(d, sink), centre(d, hob)), b = dist(centre(d, hob), centre(d, fr)), c = dist(centre(d, fr), centre(d, sink)), t = a + b + c; d.tri = [a, b, c].map(Math.round);
    if (t > 7920) add('warn', `المشي بين التلاجة والحوض والبوتاجاز ${(t / 1000).toFixed(1)} متر. المريح لحد 7.9.`); else if (d.shape !== 'I' && Math.min(a, b, c) < 1200) add('tip', `فيه مسافة ${cm(Math.min(a, b, c))} سم بس في مثلث الشغل. المريح 120 أو أكتر.`);
  } else d.tri = null;
  if (sink && hob && sink.r === hob.r) { const L = d.runs[sink.r].low, i = L.indexOf(sink.u), j = L.indexOf(hob.u), g = sum(L.slice(Math.min(i, j) + 1, Math.max(i, j))); if (g < 450) add('bad', `الحوض لازق في البوتاجاز: بينهم ${cm(g)} سم. سيب 45 على الأقل.`, hob.u.id, { a: 'between', x: sink.u.id, y: hob.u.id }, 'حط أدراج بينهم'); }
  if (sink) { const s = Math.max(clearBeside(d, sink, -1), clearBeside(d, sink, 1)); if (s < 900) add('tip', `أطول مساحة تحضير جنب الحوض ${cm(s)} سم. المريح 90.`, sink.u.id); }
  if (hob) {
    const l = clearBeside(d, hob, -1), q = clearBeside(d, hob, 1), a = Math.min(l, q), b = Math.max(l, q), end = d.runs[hob.r].low;
    if (a < 300) add('warn', `جنب البوتاجاز ${cm(a)} سم بس من ناحية. لازم 30 للحلل وإيد الطاسة.`, hob.u.id, a < 290 ? { a: 'move', id: hob.u.id, dir: l < q ? 1 : -1 } : null, 'حرّك البوتاجاز'); else if (b < 380) add('tip', `جنب البوتاجاز محتاج ناحية 38 سم على الأقل.`, hob.u.id);
    if (wins(d, hob.r).some(w => Math.abs(hob.x + hob.u.w / 2 - w.x) < (w.w + hob.u.w) / 2 - 60)) add('warn', 'البوتاجاز تحت الشباك: الهوا بيطفي النار ومفيش مكان للشفاط.', hob.u.id);
    const hd = hood && hood.r === hob.r ? hood : null;
    if (!hd) { if (hob.r !== 'S') add('warn', 'مفيش شفاط فوق البوتاجاز.', hob.u.id, { a: 'up', r: hob.r }, 'حط شفاط'); } else if (Math.abs(hd.x - hob.x) > 30 || hd.u.w < hob.u.w - 5) add('warn', 'الشفاط مش على خط البوتاجاز.', hd.u.id, { a: 'up', r: hob.r }, 'ظبّط العلوي على السفلي');
  }
  if (fr) { const s = Math.max(clearBeside(d, fr, -1), clearBeside(d, fr, 1)), L = d.runs[fr.r].low, i = L.indexOf(fr.u), nx = [L[i - 1], L[i + 1]].filter(Boolean); if (s < 380 && !nx.some(isTall)) add('tip', 'جنب التلاجة محتاج 38 سم رخامة تحط عليها الحاجة وانت بتطلّعها.', fr.u.id); }
  if (dw && sink) { const L = d.runs[dw.r].low; let g = 1e4; if (dw.r === sink.r) { const i = L.indexOf(dw.u), j = L.indexOf(sink.u); g = sum(L.slice(Math.min(i, j) + 1, Math.max(i, j))); } if (g > 900) add('warn', 'غسالة الأطباق بعيدة عن الحوض. المريح جنبه، ولحد 90 سم.', dw.u.id, dw.r === sink.r ? { a: 'nextto', x: dw.u.id, y: sink.u.id } : null, 'حطها جنب الحوض'); }
  const aisle = d.fp ? null : has(d, 'S') ? d.aisle : has(d, 'D') ? d.room.d - 2 * DT : has(d, 'B') && has(d, 'C') ? d.room.w - 2 * DT : null;
  if (aisle != null && aisle < 1060) add(aisle < 900 ? 'bad' : 'warn', `الممر ${cm(aisle)} سم. المريح 107 لواحد و120 لاتنين.`);
  if (!d.fp && d.win.on) ['A', 'B', 'C', 'D'].forEach(r => { if (d.runs[r]) wins(d, r).forEach(w => place(d, r, 'low').forEach(p => { if (!isGap(p.u) && isTall(p.u) && Math.min(p.x + p.w, w.x + w.w / 2) - Math.max(p.x, w.x - w.w / 2) >= 60) add('warn', `${p.u.no || 'الوحدة'} طولية وواقفة قدام الشباك.`, p.u.id); })); });
  if (d.fp) roomNotes(d, add); else if (has(d, 'S')) { const back = d.room.d - (DT + d.aisle + 900); if (back < 800) add(back < 600 ? 'bad' : 'warn', `ورا الجزيرة ${cm(Math.max(0, back))} سم بس. محتاج 80 للمرور.`, null, { a: 'noisl' }, 'شيل الجزيرة'); if (islX(d) < 0) add('bad', 'الجزيرة أعرض من المكان.', null, { a: 'noisl' }, 'شيل الجزيرة'); }
  each(d, (u, r, row, x) => {
    if (u.t === 'draw' && u.w > 1000) add('tip', `درج ${cm(u.w)} سم تقيل لما يتملي. الأريح لحد 100.`, u.id, { a: 'split', id: u.id }, 'اقسمه اتنين');
    if (!d.bare) { const c = gripMeet(d, r, u, x); if (c) { const q = easeMeet(JSON.parse(JSON.stringify(d)), u.id); add('warn', `مقبض ${u.no || 'الوحدة'} هيخبط في مقبض ${c.v.no || 'الوحدة'} لما الضلفة تفتح 90.${q ? '' : ' اختار مقبض مدفون (جولا) أو من غير مقبض.'}`, u.id, q ? { a: 'meet', id: u.id } : null, one1(u) ? 'اعكس فتحها' : 'حط تكملة 5 سم'); } }
    if (/^u?corner$/.test(u.t) && !u.lc) { const c = handleClash(d, r, u, x), mv = c && u.hc === 'in' && !sideBy(u); if (c) add('warn', `مقبض ضلفة الركنة هيخبط في مقبض ${c.no || 'الوحدة'} اللي جنبها لما تفتح 90. اختار مقبض مدفون (جولا) أو من غير مقبض${mv ? '، أو انقل المفصلات للجنب التاني' : u.t === 'corner' ? '، أو حط سحّاب 30 بين الركنة والأدراج' : ''}.`, u.id, mv ? { a: 'hside', id: u.id } : undefined, mv ? 'انقل المفصلات للجنب التاني' : undefined); }
    if (u.t === 'corner' && !u.acc) add('tip', 'الركنة من غير ميكانيزم: نصها هيبقى صعب توصله.', u.id, { a: 'acc', id: u.id }, 'ركّب ميكانيزم');
    if (u.pt) { const B = ptBad(d, u.id); if (B.length) add('bad', `${u.no || 'الوحدة'}: ${B[0]}`, u.id, { a: 'pt', id: u.id }, 'رجّع القطعة زي ما كانت'); }
    if (cust(u)) custNotes(d, u, r, add); accNote(d, u, r, add); if (u.t === 'lift') flapNote(d, u, r, add);
    if (u.t === 'sink') { const S = item(d.sink); if (S && u.w < S.w + 79) add('bad', `الحوض المختار ${cm(S.w)} سم ومحتاج وحدة ${cm(S.w + 80)} على الأقل.`, u.id, { a: 'w', id: u.id, w: S.w + 100 }, 'وسّع الوحدة'); }
    if (u.acc && !item(u.acc)) delete u.acc;
    if (u.t === 'sp' && u.w >= 5 && !u.blk && spare(d, r, u) >= 5 && (!d.fp || d.runs[r].low.some(q => !isGap(q)))) add(u.w < 200 ? 'warn' : 'tip', `فاضل ${Math.round(u.w) / 10} سم على ${nm(d, r)}.`, u.id, { a: 'fill', id: u.id }, 'املاه');
  });
  const w = setWin(d); if (w && w.sill < WT + 20) add('warn', `جلسة الشباك ${cm(w.sill)} سم، أوطى من الرخامة (${cm(WT)}).`);
  if (d.room.h < topY(d) + 20) add('bad', `العلوي أعلى من السقف. السقف ${cm(d.room.h)} والعلوي بينتهي عند ${cm(topY(d))}.`, null, { a: 'wallH', h: 720 }, 'قصّر العلوي');
  const o = { bad: 0, warn: 1, tip: 2 }; return C.sort((a, b) => o[a.lvl] - o[b.lvl]);
}
function accNote(d, u, r, add) {        // the chosen product against the maker's sheet
  const i = u.acc && item(u.acc); if (i && !cust(u) && i.t === 'acc' && !(slotOf(u) || []).includes(i.s)) add('bad', `${i.n} مش بيتركّب في ${label(d, u)}.`, u.id, { a: 'acc', id: u.id }, 'ركّب اللي على مقاسها'); else if (i && u.t === 'corner' && i.h && i.h === hideSide(d, r, u)) add('bad', `${i.n}: النسخة دي بتفتح ${i.h === 'r' ? 'يمين' : 'شمال'}، والركنة محتاجة اللي بتفتح ${i.h === 'r' ? 'شمال' : 'يمين'}.`, u.id, { a: 'hand', id: u.id }, 'ركّب الجهة الصح'); else if (i && i.s === (slotOf(u) || [])[0]) { const w = fitWhy(i, inner(d, u)), us = underSink(d, u, i).why; if (us) w.push(us); if (!w.length && i.w && (u.w < i.w[0] - .5 || u.w > i.w[1] + .5)) w.push(`محتاج وحدة ${i.w[0] === i.w[1] ? i.w[0] / 10 : `${i.w[0] / 10} لـ ${i.w[1] / 10}`} سم`); if (w.length) add('bad', `${i.n}: ${w[0]}.`, u.id, { a: 'acc', id: u.id }, 'ركّب اللي على مقاسها'); }
  if (u.z || u.cols) zones(d, u).forEach(c => c.Z.forEach(z => { const q = z.acc && item(z.acc), w = q ? zfitWhy(d, u, z.z, q) : []; if (w.length) add('bad', `${q.n}: ${w[0]}.`, u.id, { a: 'zacc', id: u.id, c: z.ci, i: z.i }, 'شيل الإكسسوار'); }));
}
/* AVENTOS HK top: the flap swings above the cabinet by Y = front height × 0.29 + front thickness − top panel */
/* Blum AVENTOS top, by the opening's height (KH): what it takes, how deep, how far down inside (LH), how far above the unit.
   HF top: catalogue 2024/25 and TD-142: KH 480–1200, depth 264, LF per mechanism, arm by KH, above the unit FH × .44 + 38 at 116°, × .29 + 35 at 107°, × .12 + 31 at 97°, 28 at 88°, 0 at 81° (FH = the upper leaf).
   HS top (TD-144): KH 350–800, depth 264, LH 307, by weight and height. The height it needs above is not printed as text: HSUP is worked out from its motion and marked for checking.
   HL top: KH 300–580, depth 264, one arm size per height, and the arm sets the rise (272.5 / 340 / 425 / 517) and the LH. */
const BLIFT = { bl_hk: [150, 603], bl_hf: [480, 1200], bl_hs: [350, 800], bl_hl: [300, 580] }, HSUP = 280;
const HF = [['hf_22', 1350, 6750], ['hf_25', 2700, 13500], ['hf_28', 10000, 19300]], HFA = [['hf_a32', 605, 443], ['hf_a35', 875, 512], ['hf_a39', 1200, 632]], HFO = [[116, .44, 38], [107, .29, 35], [97, .12, 31], [88, 0, 28], [81, 0, 0]];
const HS = [['hs_22', 350, 450, 2, 11.5], ['hs_22', 450, 540, 2.5, 12.5], ['hs_25', 480, 660, 2.75, 15.25], ['hs_28', 650, 800, 3.5, 18.5]];
const HL = [['hl_22', 'hl_a32', 300, 340, 1.5, 9, 272.5, 255, 162.2, 155.5, 112], ['hl_22', 'hl_a35', 340, 390, 1.75, 10, 340, 295, 202, 195, 140.5], ['hl_25', 'hl_a38', 390, 540, 2, 12.25, 425, 345, 252, 245, 176], ['hl_25', 'hl_a39', 480, 580, 2.5, 14, 517, 399, 307.2, 297.5, 214.5]];
/* one unit can carry its own type: u.lk, only inside the Blum family */
const liftId = (d, u) => u && BLIFT[u.lk] && BLIFT[d.lift] ? u.lk : d.lift;
const liftKind = (d, h, u) => { const k = liftId(d, u), r = BLIFT[k]; return !r || k === 'bl_hk' ? k : h >= r[0] - .5 && h <= r[1] + .5 ? k : 'bl_hk'; };   // out of its range: that unit goes back to HK top, and the page says so
const bigKind = (d, h, u) => { const k = liftKind(d, h, u); return !!BLIFT[k] && k !== 'bl_hk'; };
const flapUp = h => Math.round(h * .29 + 18 - T);
const liftRoom = (d, h, u) => { const k = h ? liftKind(d, h, u) : d.lift, L = HL.find(q => h <= q[3]); return k === 'bl_hf' ? h < 520 ? 172 : 195 : k === 'bl_hs' ? 307 : k === 'bl_hl' ? (L || HL[3])[7] : (item(d.lift) || {}).b === 'blum' ? 173 : 205; };   // clear height the flap's mechanism takes under the top: Blum catalogue 2022 p.46 (LH min 173); the others by the body's height
const flapNeed = (d, f) => { const L = liftOf(d, f), k = L.k; return k === 'bl_hf' ? 0 : k === 'bl_hs' ? HSUP : k === 'bl_hl' ? Math.ceil(L.up) : flapUp(f.h + GAP); };   // height above the unit; HF closes down its own angle instead
function flapNote(d, u, r, add) {
  d = dU(d, u);
  if ((item(d.lift) || {}).b !== 'blum') return; const f = fronts(d, r, u).filter(q => q.k === 'flapup' && q.hf !== 2).sort((a, b) => b.y - a.y)[0]; if (!f) return; const L = liftOf(d, f), k = L.k, sp = d.room.h - topU(d, u), y = flapNeed(d, f), crn = !!d.crown && crown(d).P.some(q => q.ids.includes(u.id)), dp = k === 'bl_hk' ? 187 : 264, KH = topU(d, u) - UB, c = v => Math.round(v / 10), li = liftId(d, u), R = BLIFT[li];
  if (crn && y > 3) add('bad', `القلاب بيطلع ${c(y)} سم فوق الوحدة، والكورنيش أو تقفيل السقف هيوقفه. خليها ضلف أو اختار HF.`, u.id, u.t === 'lift' ? { a: 'u2', id: u.id } : null, 'خليها ضلف'); else if (sp < y) { const up = k !== 'bl_hk' ? ' اختار HF أو HK top، دول بيحتاجوا أقل فوق.' : ''; add('bad', `القلاب بيطلع ${k === 'bl_hs' ? 'حوالي ' : ''}${c(y)} سم فوق الوحدة وهو بيتفتح، والفاضل للسقف ${c(sp)} سم.${up}`, u.id, { a: 'flap', id: u.id, h: Math.floor((KH - (y - sp)) / 10) * 10 }, 'قصّر الوحدة'); }
  if (deep(d, u) - 20 < dp) add('bad', `القلاب محتاج عمق من جوه ${dp / 10} سم على الأقل.`, u.id);
  if (R && k !== li && u.t === 'lift') add('tip', `ارتفاع الوحدة ${c(KH)} سم برّه مدى ${item(li).n} (${c(R[0])} لـ ${c(R[1])} سم)، فاتحسبت HK top.`, u.id);
  if (k === 'bl_hf' && L.ang < 107) add('tip', `المسافة فوق الوحدة ${c(sp)} سم: وقف فتحة HF على ${L.ang}° من الميكانيزم.`, u.id);
  if (!d.handle && k !== 'bl_hk') add('warn', 'من غير مقبض النوع ده محتاج SERVO-DRIVE كهربا. حط مقبض على الضلفة، أو اختار HK top.', u.id);
}
function checksDress(d) {
  const C = [], add = (lvl, t, id, fix, fl) => C.push({ lvl, t, id, fix, fl }), cm = v => Math.round(v / 10), S = d.st = { hang: 0, long: 0, shelf: 0, draw: 0, shoe: 0 }; d.tri = null;
  hitNote(d, add); each(d, (u, r) => {
    if (u.t === 'sp' && u.blk) return; if (u.t === 'sp' && u.w >= 5 && spare(d, r, u) < 5) return; if (u.t === 'sp' && u.w >= 5) { let some = d.runs[r].low.some(q => !isGap(q) && !isCorner(q)); if (some) add(u.w < 200 ? 'warn' : 'tip', `فاضل ${Math.round(u.w) / 10} سم على ${nm(d, r)}.`, u.id, { a: 'fill', id: u.id }, 'املاه'); return; } if (u.t === 'draw') S.draw += u.n || 3; if (cust(u)) { custNotes(d, u, r, add); plot(d, u).cells.forEach(e => { const n = e.n; if (n.k === 'hang') { S.hang += e.w; if (e.h >= 1400) S.long += e.w; } if (n.k === 'shelf') S.shelf += n.n + 1; if (n.k === 'draw') S.draw += n.n || 3; if (n.k === 'shoe') S.shoe += n.n; }); return; } if (!u.z && !u.cols) return;
    accNote(d, u, r, add);
    zones(d, u).forEach(c => c.Z.forEach(z => {
      if (z.k === 'hang') { S.hang += c.w; if (z.h >= 1400) S.long += c.w; if (z.h < 900) add('warn', `التعليق ارتفاعه ${cm(z.h)} سم. القميص محتاج 95 على الأقل.`, u.id); if (c.w > 1000) add('tip', `ماسورة ${cm(c.w)} سم محتاجة حامل في النص.`, u.id); }
      if (z.k === 'shelf') { S.shelf += z.n + 1; const g = (z.h - z.n * T) / (z.n + 1); if (z.n && g < 220) add('tip', `بين الرف والرف ${cm(g)} سم بس. المريح 28 للهدوم المطوية.`, u.id); if (c.w > 1000) add('warn', `رف طوله ${cm(c.w)} سم على 18 مم هيريّح. المريح لحد 100.`, u.id, c.w > 1000 && u.t === 'ward' ? { a: 'split', id: u.id } : null, 'اقسم الوحدة'); }
      if (z.k === 'draw') { S.draw += z.n || 3; const h = z.h / (z.n || 3); if (h < 110) add('warn', `وش الدرج ${cm(h)} سم، واطي على المجرى. زوّد الارتفاع أو قلل العدد.`, u.id); if (PL + z.y + z.h > 1300) add('tip', `آخر درج على ارتفاع ${cm(PL + z.y + z.h)} سم، مش هتشوف جواه. المريح لحد 125.`, u.id); }
      if (z.k === 'shoe') { S.shoe += z.n; if (z.n && z.h / z.n < 150) add('tip', `بين رفوف الجزم ${cm(z.h / z.n)} سم. المريح 18.`, u.id); } }));
    fronts(d, r, u).forEach(f => { if ((f.k === 'door' || f.k === 'glass') && f.h > 2200) add('tip', `ضلفة طولها ${cm(f.h)} سم. فوق 220 ركّب لها عدّال من ورا أو اقسمها.`, u.id); }); if (u.t === 'slide') add('tip', 'مقاس ضلفة الجرّار مبدئي. ظبّطه على ورقة النظام قبل القص.', u.id);
  });
  const aisle = d.fp ? null : has(d, 'S') ? d.aisle : has(d, 'D') ? d.room.d - 2 * DT : has(d, 'B') && has(d, 'C') ? d.room.w - 2 * DT : null; if (aisle != null && aisle < 900) add(aisle < 750 ? 'bad' : 'warn', `الممر ${cm(aisle)} سم. المريح 90 أو أكتر.`);
  if (d.fp) roomNotes(d, add); else if (has(d, 'S') && d.room.d - (DT + d.aisle + 900) < 600) add('bad', 'ورا الجزيرة مفيش مكان للمرور.', null, { a: 'noisl' }, 'شيل الجزيرة'); if (d.room.h < topY(d) + 20) add('bad', `الدولاب أعلى من السقف. السقف ${cm(d.room.h)} والدولاب ${cm(topY(d))}.`, null, { a: 'robe', h: 2300 }, 'خليه 230');
  const seen = {}, o = { bad: 0, warn: 1, tip: 2 }; return C.filter(c => { const k = c.t + c.id; if (seen[k]) return 0; seen[k] = 1; return 1; }).sort((a, b) => o[a.lvl] - o[b.lvl]);
}
function fixIt(d, f) {
  if (f.a === 'hand') { const q = find(d, f.id), i = item(q.u.acc), L = fits(d, q.u, q.r), g = L.find(z => z.g === i.g && z.cl === i.cl && z.z === i.z) || L.find(z => z.g === i.g) || L[0]; if (!g) return false; q.u.acc = g.id; return; }
  if (f.a === 'pt') { const q = find(d, f.id); if (!q || !q.u.pt) return false; const L = q.u.pt.slice(); for (let i = L.length - 1; i >= 0; i--) { q.u.pt = L.filter((z, j) => j !== i); if (!q.u.pt.length) delete q.u.pt; if (!ptBad(d, f.id).length) return; } delete q.u.pt; return; }
  if (f.a === 'to') return setAcc(d, f.id, f.to) === false ? false : undefined;
  if (f.a === 'ease') return easeDoor(d, f.h) ? undefined : false;
  if (f.a === 'meet') return easeMeet(d, f.id) ? undefined : false;
  if (f.a === 'hside') { find(d, f.id).u.hc = 'out'; return; }
  if (f.a === 'cust') return custFix(d, f);
  if (['corner', 'swing', 'offwin'].includes(f.a)) return roomFix(d, f); if (d.fp && f.a === 'noisl') return island(d, 0);
  if (d.fp && f.a === 'add') { const w = { sink: 800, fridge: 600 }[f.t] || 600, A = d.fp.W.map(q => [q.id, Math.max(0, ...holes(d, q.id).map(h => h[1] - h[0])), sum(d.runs[q.id].low.filter(u => !isGap(u)))]).filter(q => q[1] >= w).sort((p, q) => q[2] - p[2] || q[1] - p[1]); for (const [r] of A) { const q = put(d, r, { t: f.t, w, under: 'draw' }, {}); if (q.id) { if (f.t === 'hob' && d.runs[r].upAuto !== 0) genUp(d, r); return q.id; } } return false; }
  if (f.a === 'fill') return fillGap(d, f.id); if (f.a === 'robe') { d.robe = Math.min(f.h, d.room.h - 40); return; }
  if (f.a === 'add') { const r = f.t === 'hob' && (has(d, 'C') ? 'C' : has(d, 'B') ? 'B' : has(d, 'D') ? 'D' : 'A') || 'A'; const q = put(d, r, { t: f.t, w: { sink: 800, fridge: 600 }[f.t] || 600, under: 'draw' }, {}); if (q.id && f.t === 'hob' && d.runs[r].upAuto !== 0) genUp(d, r); return q.id || false; }
  if (f.a === 'up') { const h = firstOf(d, 'hob'), o = firstOf(d, 'hood'); if (d.runs[f.r].upAuto !== 0) return genUp(d, f.r); if (o) remove(d, o.u.id); const P = pos(d, f.r, 'up').filter(p => p.x >= h.x + h.u.w - 1 || p.x + p.w <= h.x + 1 || p.w > 0 && (p.x < h.x ? (p.w = h.x - p.x) >= lim(p.u)[0] : p.x + p.w > h.x + h.u.w && (() => { const e = p.x + p.w; p.x = h.x + h.u.w; p.w = e - p.x; return p.w >= lim(p.u)[0]; })())); setPos(d, f.r, 'up', P.concat([{ u: mk('hood', h.u.w), x: h.x, w: h.u.w }])); return; } if (f.a === 'move') return move(d, f.id, f.dir); if (f.a === 'split') return split(d, f.id);
  if (f.a === 'u2') { const u = find(d, f.id).u; return change(d, f.id, u.w <= 600 ? 'u1' : 'u2'); } if (f.a === 'nocr') { d.crown = f.k || ''; return; } if (f.a === 'zacc') { const u = find(d, f.id).u; delete colsOf(u)[f.c][f.i].acc; return; } if (f.a === 'flap') { const u = find(d, f.id).u; u.h = Math.max(300, f.h); return; }
  if (f.a === 'acc') { const q = find(d, f.id); delete q.u.acc; let g = fits(d, q.u, q.r)[0]; if (g) { q.u.acc = g.id; return; } for (const n of near(d, q.u, q.r)) if (setAcc(d, f.id, n.id)) return; return; } if (f.a === 'w') return resize(d, f.id, f.w);
  if (f.a === 'noisl') { d.isl = 0; delete d.runs.S; return; } if (f.a === 'wallH') { d.wallH = f.h; return; }
  if (f.a === 'nextto' || f.a === 'between') { const r = find(d, f.x).r, keep = pos(d, r, 'up'), I = pos(d, r, 'low'), [a, b] = lowRange(d, r), i = I.findIndex(p => p.u.id === f.x), j = I.findIndex(p => p.u.id === f.y);
    if (f.a === 'nextto') { const p = I.splice(i, 1)[0], k = I.findIndex(q => q.u.id === f.y); p.x = i > j ? I[k].x + I[k].w : I[k].x - p.w; I.splice(i > j ? k + 1 : k, 0, p); let x = Math.min(...I.map(q => q.x)); const full = b - a - I.reduce((s, q) => s + q.w, 0) < 1; if (full) I.forEach(q => { q.x = a; }); settle(I, a, b); setPos(d, r, 'low', I); hand(d, r, 'low'); return followUp(d, r, keep); }
    const lo = Math.min(i, j), hi = Math.max(i, j); if (hi - lo === 1) { const q = put(d, r, { t: 'draw', w: 450, n: 3 }, { after: I[lo].u.id }); if (q.id) return q.id; const g = I.filter(p => !stiff(p.u)).sort((p, q) => q.w - p.w)[0]; let need = 450; I.slice().sort((p, q) => q.w - p.w).forEach(p => { if (stiff(p.u) || need <= 0) return; const t = Math.min(need, p.w - lim(p.u)[0]); if (t > 0) { p.w -= t; need -= t; } }); if (need > 0) return false; settle(I, a, b); setPos(d, r, 'low', I); return put(d, r, { t: 'draw', w: 450, n: 3 }, { after: I[lo].u.id }).id || false; }
    const m = I.slice(lo + 1, hi).find(p => !stiff(p.u)); if (m) resize(d, m.u.id, m.w + 460 - I.slice(lo + 1, hi).reduce((s, p) => s + p.w, 0)); else move(d, I[hi].u.id, 1); return; }
}

/* ---------- Blum / Hettich rules ----------
   Sources: Blum number of hinges (ea.blum.com, catalogue 2024/25 p.123: 2 for 4–6 kg, 3 for 6–12, 4 for 12–17, 5 for 17–22, fronts up to 600 wide);
   Blum TANDEM 560H (inside drawer width = LW − 42, side max 16, length = NL − 10); Hettich Quadro V6 (inside drawer width = LW − 42, EB 21 for sides up to 16, length NL − 10);
   Blum TANDEMBOX antaro M (base LW − 75 × NL − 24, back LW − 87 × 84); AVENTOS HK top power factor (catalogue 2024/25 p.46, stronger one where ranges overlap);
   Kesseböhmer FREEspace mini up to 11 kg at 400, forte up to 15 kg at 600. */
const KGM = 750 * 18 / 1000, NL = 500, HK = [['bl_2300', 420, 1610], ['rm_1567', 930, 2800], ['bl_2700', 1730, 5200], ['rm_1568', 3200, 9000]];
const doorKg = f => (isGl(f) ? f.gf === 'wd' ? (f.w - 140) * (f.h - 140) / 1e6 * 10 + (f.w * f.h - (f.w - 140) * (f.h - 140)) / 1e6 * KGM : f.w * f.h / 1e6 * 10 + 1.2 : f.w * f.h / 1e6 * (f.mir ? KGM + 10 : KGM)) + .15;
function hingeN(f) { if (f.mech) return { n: 0, kg: doorKg(f), by: 'mech' }; const kg = doorKg(f), a = f.h <= 900 ? 2 : f.h <= 1600 ? 3 : f.h <= 2000 ? 4 : 5, b = kg <= 6 ? 2 : kg <= 12 ? 3 : kg <= 17 ? 4 : kg <= 22 ? 5 : 6; return { n: Math.max(a, b), kg, by: b > a ? 'kg' : 'h' }; }
function hingeAt(f, no) {               // no = heights on this door that a hinge keeps off (boards, and products fixed to the side)
  const n = hingeN(f).n; if (!n) return []; const e = f.h < 360 ? 65 : 100, B = (no || []).map(q => Array.isArray(q) ? [q[0] - 25, q[1] + 25] : [q - 45, q + 45]), free = y => !B.some(b => y > b[0] + .01 && y < b[1] - .01), out = [], hit = [];
  for (let i = 0; i < n; i++) { const y = e + (f.h - 2 * e) * i / (n - 1), ok = v => v >= 58 && v <= f.h - 58 && free(v) && (!out.length || v - out[out.length - 1] >= 70); const c = [y, ...B.flat()].filter(ok).sort((a, b) => Math.abs(a - y) - Math.abs(b - y))[0]; if (c == null) hit.push(i); out.push(Math.round((c == null ? y : c) * 10) / 10); }
  if (hit.length) out.hit = hit; return out;
}
function bigLift(d, f) { // HF, HS and HL top: mechanism, arm, hinges, and what the motion needs
  const k = f.lk, KH = Math.round(f.KH || f.h + GAP), one = doorKg(f), kg = k === 'bl_hf' ? 2 * one : one, gw = kg + .15, lf = Math.round(KH * gw), kb = f.w + GAP, sp = d.room.h - (f.y + f.h + (f.hf === 2 ? KH / 2 : 0));
  if (k === 'bl_hf') { const q = HF.filter(x => lf >= x[1] && lf <= x[2]), x = q[q.length - 1], A = HFA.find(z => KH <= z[1] + .5) || HFA[2], fh = KH / 2, o = HFO.find(z => fh * z[1] + z[2] <= sp + .5) || HFO[4]; return { k, id: x ? x[0] : lf < 1350 ? 'hf_22' : 'hf_28', arm: A[0], kg, KH, lf, gw, ok: !!x && KH >= 480 && kb <= 1800, r: x && [x[1], x[2]], ang: o[0], up: Math.round(fh * o[1] + o[2]), lh: A[2], hn: kb >= 1800 || gw >= 20 ? 4 : kb >= 1200 || gw >= 12 ? 3 : 2, Z: KH < 520 ? 170 : 189 }; }
  if (k === 'bl_hs') { const q = HS.filter(x => KH >= x[1] - .5 && KH <= x[2] + .5), x = q.find(z => gw >= z[3] && gw <= z[4]); return { k, id: (x || q[q.length - 1] || HS[3])[0], arm: 'hs_a35', kg, KH, lf, gw, ok: !!x && kb <= 1800, r: x && [x[3], x[4]], by: 'kg', up: HSUP, ask: 1, lh: 307, Z: 195 }; }
  const q = HL.filter(x => KH >= x[2] - .5 && KH <= x[3] + .5), x = q.find(z => gw >= z[4] && gw <= z[5]), z = x || q[0] || HL[3]; return { k, id: z[0], arm: z[1], kg, KH, lf, gw, ok: !!x && kb <= 1800, r: [z[4], z[5]], by: 'kg', up: z[6], lh: z[7], R: z[8] };
}
/* where the front is while it opens, o = 0…1. y up and z out, from the back of the shut front at its top edge.
   HL: the printed rise, reach and end reach of all four arms fit one arm length each, swinging from 88° under the level to 43° over it. HS: the same swing with the 307 LH, tipping back 50°, clear of the printed 117 × 31 cornice.
   HF: the upper leaf turns on its hinges, the telescopic arm holds a point 170 or 189 under the middle joint (this gives the printed LH: 443, 512, 632). */
const RAD = Math.PI / 180, PIN = 22;      // the arm's pin stands this far behind the front
function flapMove(L, o) {
  if (L.k === 'bl_hl' || L.k === 'bl_hs') { const R = L.k === 'bl_hl' ? L.R : 214, a = (-88 + 131 * o) * RAD, s = Math.sin(88 * RAD), c = Math.cos(88 * RAD), e = R * s + 100.5, y = R * (Math.sin(a) + s) - e, z = R * (Math.cos(a) - c) - PIN, t = L.k === 'bl_hs' ? 50 * RAD * Math.pow(o, 1.8) : 0; return { arm: a, R, piv: [-100.5, -R * c - PIN], end: [y, z], e, t, y: y + e * Math.cos(t) + PIN * Math.sin(t), z: z - e * Math.sin(t) + PIN * Math.cos(t) }; }
  const h = L.KH / 2, P = [-116, -12 - PIN], Zp = Math.hypot(L.Z, PIN), B = [-(h + L.Z), -PIN], R = Math.hypot(B[0] - P[0], B[1] - P[1]), a = L.ang * RAD * o, up = 10 * Math.sin(a), J = [up - h * Math.cos(a), h * Math.sin(a)], dy = P[0] - J[0], dz = P[1] - J[1], D = Math.hypot(dy, dz), g = Math.acos(Math.max(-1, Math.min(1, (Zp * Zp + D * D - R * R) / (2 * Zp * D)))), q = Math.atan2(dz, -dy) + g, E = [J[0] - Zp * Math.cos(q), J[1] + Zp * Math.sin(q)];
  return { t: a, y: up, z: 0, J, b: q + Math.atan2(PIN, L.Z), R, piv: P, end: E, arm: Math.atan2(E[0] - P[0], E[1] - P[1]) };
}
function liftOf(d, f) { if (f.hd != null && !d.__u) d = dU(d, { id: 'x', hd: f.hd });
  const I = item(d.lift) || {}; if (I.b === 'blum' && f.lk && f.lk !== 'bl_hk') return bigLift(d, f);
  const L = item(d.lift) || {}, kg = doorKg(f), KH = Math.round(f.h + GAP), lf = Math.round(KH * (kg + .15)); if (L.b === 'blum') { const q = HK.filter(x => lf >= x[1] && lf <= x[2]), x = q[q.length - 1]; return { k: 'bl_hk', id: x ? x[0] : lf < 420 ? 'bl_2300' : 'rm_1568', kg, KH, lf, ok: !!x && kg <= 18 && KH <= 603, r: x && [x[1], x[2]] }; }
  if (L.b === 'kb') { const push = L.x === 'push', mini = lf <= 4400; return { id: mini ? (push ? '74391' : '53281') : d.lift === '80055' ? '80055' : push ? '74389' : '74387', kg, KH, lf, ok: lf <= 9000 && KH >= (mini ? 225 : 350) && KH <= 653, r: mini ? [0, 4400] : [4400, 9000] }; }
  return { id: d.lift, kg, KH, lf, ok: true };
}
/* LEGRABOX (catalogue 2022–2026): base LW − 35 × NL − 10, back LW − 38 × 63 (M) or 148 (C), sides 90.5 or 177; opening 106 for M and 193 for C. MOVENTO 760H 40 kg, 766H 70 kg from NL 450: a wooden box like TANDEM. */
const LWb = B => B.LW, LEG = { bl_lm: { h: 90.5, b: 63, min: 106 }, bl_lc: { h: 177, b: 148, min: 193 } };
const legOk = (f, G) => f.di === 0 ? f.h >= G.min + 33 : f.h + GAP >= G.min;   // the top drawer also has the unit's top rail over it
const runId = (d, f, NL) => { const k = d.runner; return k === 'bl_lc' && !legOk(f, LEG.bl_lc) ? 'bl_lm' : k === 'bl_766' && NL < 450 ? 'bl_760' : k; };   // a low front takes the M side, a short runner the 40 kg one
function boxOf(d0, u, f) { const d = dU(d0, u);               // the drawer box behind a front
  const R = item(d.runner) || {}, LW = f.lw || u.w - 2 * T, NL = nlOf(deep(d, u) - (f.inn ? innB(f) - 20 : 0)), bh = Math.round(clamp(f.h - 60, typeof f.zi === 'string' ? 52 : 80, 220)), tb = d.runner === 'rm_1221', id = runId(d, f, NL), G = LEG[id];
  if (G) return { metal: 1, leg: id, id, NL, LW, by: 4, in: 46, sh: G.h, base: [LW - 35, NL - 10, 16], back: [LW - 38, G.b, 16], low: !legOk(f, G) }; if (R.x === 'metal') return tb ? { metal: 1, id, NL, by: -8, in: 78, base: [LW - 75, NL - 24, 16], back: [LW - 87, 84, 16], LW } : { metal: 1, id, NL, by: -8, in: 78, ask: 1, LW };
  return { LW, NL, id, by: 0, in: 44, side: [NL - 10, bh, 16], end: [LW - 42, bh, 16], base: [LW - 31, NL - 31, 8], out: LW - 42 + 32, bh };
}
const sysOf = d => (item(d.runner) || {}).b === 'blum' || (item(d.hinge) || {}).b === 'blum' ? 'blum' : 'hettich';
/* a unit with a handle of its own (u.hd, '' = opens by a push) is worked out as if the whole kitchen had it: gaps, hinges and runners follow */
const sysFor = (s, push) => s === 'blum' ? { hinge: push ? 'bl_tl' : 'rm_1082', runner: push ? 'rm_1218' : 'rm_1212', lift: 'bl_hk' } : { hinge: push ? '29817' : '44726', runner: push ? '31047' : '30303', lift: push ? '74389' : '74387' };
function dU(d, u) {
  if (d.__u) { if (!u || d.__u === (u.id || 'x')) return d; d = d.__b; } if (!u || u.hd == null || u.hd === (d.handle || '') || u.hd && !item(u.hd)) return d;
  const o = Object.create(d); o.__u = u.id || 'x'; o.__b = d; o.handle = u.hd; if (!d.handle !== !u.hd) { const q = sysFor(sysOf(d), !u.hd), met = (item(d.runner) || {}).x === 'metal'; o.hinge = q.hinge; if (!met) o.runner = q.runner; if (!BLIFT[d.lift]) o.lift = q.lift; } return o;
}
function setSys(d, s) { const push = !d.handle; d.sys = s; if (s === 'blum') { d.hinge = push ? 'bl_tl' : 'rm_1082'; d.runner = push ? 'rm_1218' : 'rm_1212'; d.lift = 'bl_hk'; } else { d.hinge = push ? '29817' : '44726'; d.runner = push ? '31047' : '30303'; d.lift = push ? '74389' : '74387'; } }
/* shelves that stay beside a mechanism: iMove keeps the room under its tray, a pull-down basket the room above it */
const accShelf = (u, hh) => { const i = u.acc && item(u.acc); if (i && (i.keep || i.s === 'sink' && !/^door/.test(u.t))) return null; return !i || !['wall', 'door', 'sink'].includes(i.s) ? null : i.s !== 'wall' ? [] : /iMove/.test(i.en) ? hh > 700 ? [hh - 2 * T - 470] : [] : !i.bo && hh > 780 ? [592] : []; };
/* where a product is fixed to the sides near the front: a hinge never goes there. y from the inside floor, h = clear height */
const sideOf = (i, h) => i.sb ? i.sb.map(q => q.map(v => v < 0 ? h + v : v)) : i.s === 'door' && i.id !== '74398' ? [40, Math.min(h - 220, 330)].map(y => [y + 14, y + 64]) : i.s === 'rack' ? [[8, 104], [Math.min(h - 200, 330) - 16, Math.min(h - 200, 330) + 64]] : i.s === 'trs' ? [[h - 98, h - 20]] : i.m === 'tie' || i.id === '30430' ? [[h - 130, h - 34]] : i.s === 'wshelf' ? [[36, 116]] : /iMove/.test(i.en) ? [[h - 474, h - 86]] : [];
function hingeNo(d, u, O, f) {           // heights a hinge has to keep off, from the unit's lower edge
  const N = [], xh = f && f.cx != null ? f.hg === 'r' ? f.cx + f.lw : f.cx : null; O.P.forEach(q => { if (xh != null && !q.jv && (q.x > xh + 60 || q.x + q.w < xh - 60 || (f.hg === 'l' ? q.x + q.w < xh + 5 : q.x > xh - 5))) return; const c = q.y + T / 2; if (q.k === 'fix') N.push([c - 20, c + 20]); else if (q.k === 'shelf') N.push([c - 11, c + 11]); else if (q.k === 'shoe') N.push([c - 62, c + 82]); else if (q.jv && q.z > 100) N.push([q.y - 12, q.y + q.h]); }); O.P.forEach(q => { if (q.k === 'side' && q.nt && /f/.test(q.nt[2])) { const a = /t/.test(q.nt[2]) ? q.y + q.h - q.nt[1] : q.y; N.push([a - 24, a + q.nt[1] + 24]); } }); const a = u.acc && item(u.acc); if (a) sideOf(a, O.h - 2 * T).forEach(q => N.push([q[0] + T, q[1] + T]));
  if (u.z || u.cols) zones(d, u).forEach(c => c.Z.forEach(z => { const i = z.acc && item(z.acc); if (i) sideOf(i, i.s === 'wshelf' && z.n && !i.tall ? (z.h + T) / (z.n + 1) - T : z.h).forEach(q => N.push([q[0] + z.y, q[1] + z.y])); })); return N;
}
/* what lies in a drawer needs that drawer's clear height: the first one from the top that has it */
const INH = { 81198: 125, 81199: 110, 86243: 92, 86244: 62 }, inHigh = i => i.nh || INH[i.id] || (i.s === 'wdraw' ? 40 : 52);
/* the drawers from the top down, and which of them are high enough for a product */
function drawersFor(d, u, F, i) { const met = (item(d.runner) || {}).x === 'metal', D = F.map((f, k) => [f, k]).filter(q => q[0].k === 'drawer').sort((a, b) => b[0].y - a[0].y), top = PL + CH - T; return D.map(([f, k], n) => ({ k, n, ok: (!i.top || !n) && (n ? D[n - 1][0].y + LIFTY - 26 : top) - (f.y + LIFTY + (met ? 28 : 22)) >= inHigh(i) })); }
function insAt(d, u, F, i) { const q = drawersFor(d, u, F, i).find(z => z.ok); return q ? q.k : -1; }
/* where the trays lie, as places in the list of fronts: the drawers he chose (u.ad, counted from the top), or the first one that takes it */
function traysAt(d, u, F, i) { const L = drawersFor(d, u, F, i).filter(z => z.ok), W = L.filter(z => (u.ad || []).includes(z.n)); return (W.length ? W : L.slice(0, 1)).map(z => z.k); }
/* a product for the drawers, put in the one that is open in front of him (k = its place in the list of fronts); returns the drawer it went into */
function putTray(d, id, acc, k) {
  const was = (find(d, id) || { u: {} }).u.acc, r = setAcc(d, id, acc); if (r === false) return false; const f = find(d, id), u = f && f.u, i = u && item(u.acc); if (!i || i.s !== 'draw') { if (u) delete u.ad; return -1; }
  const F = fronts(d, f.r, u), q = drawersFor(d, u, F, i).find(z => z.k === k && z.ok); if (q) u.ad = was === acc && u.ad ? [...new Set(u.ad.concat(q.n))].sort() : [q.n]; return q ? q.k : traysAt(d, u, F, i)[0];
}
const fixQ = (i, hh) => { // a fixed shelf closes a frame that is shorter than the unit; a telescopic one is set so that a useful cupboard is left above it
  if (!i || i.s !== 'pantry' || i.keep || i.fx === 0) return 0; const o = hh - 2 * T, mn = ((i.f || {}).h || [])[0] || 0; if (i.fm) return o <= i.fm ? 0 : clamp(hh - T - 240, mn + T, i.fm + T); const q = i.fx || 1790; return o > q - T + 25 ? q : 0; };
const panFix = (u, hh) => { const q = fixQ(u.t === 'pantry' && u.acc && item(u.acc), hh); return q ? [q] : null; };
const SHELF = (d, u, hh) => accShelf(u, hh) ? accShelf(u, hh).length : u.sh != null && ['door1', 'door2', 'u1', 'u2', 'glass', 'lift', 'open', 'uopen', 'pantry'].includes(u.t) && !(u.t === 'pantry' && u.acc && !(item(u.acc) || {}).keep) ? u.sh : ({ door1: 1, door2: 1, u1: hh > 800 ? 3 : 2, u2: hh > 800 ? 3 : 2, glass: hh > 800 ? 3 : 2, lift: liftId(d, u) === 'bl_hf' && hh > 800 ? 2 : 1, open: 2, uopen: Math.max(1, Math.round(hh / 330) - 1), ucorner: 2, corner: u.acc ? 0 : 1, pantry: u.acc && !(item(u.acc) || {}).keep ? 0 : 5, fridge: 1, oven: 3 }[u.t] || 0);

/* ---------- one unit as real panels: the 3D, the exploded drawing, the drilling and the cut list all read this ----------
   x from the left end, y from the unit's lower edge, z from the back to the front. a = length (grain), b = width, ed = [long edges, short edges] with banding */
const LIFTY = 30.5;
/* the shelves of an L corner, from the unit's lower edge; both legs read the corner's own number */
const lcSh = (u, d) => { const o = u.t === 'lcb' ? (find(d, u.of) || {}).u || u : u, n = o.sh != null ? clamp(o.sh, 0, 3) : 1; return Array.from({ length: n }, (_, i) => CH * (i + 1) / (n + 1) - T / 2); };
/* ---------- changes to the boards of one unit (owner, 1 Jan 2027: the assistant must be able to change the unit itself) ----------
   every board has a name that stays the same: side#l, bottom#1, shelf#2… u.pt = the list of changes:
   { op: 'add', id, k: 'shelf' | 'fix' | 'div' | 'rail' | 'panel', n, x, y, z, w, h, d, m } a new board · { op: 'set', key, x, y, z, w, h, d, nt } the same board moved, cut or notched · { op: 'off', key } left out.
   x from the unit's left end, y from its lower edge, z from the back. W0, H0, D0 = the unit's size when it was asked for, so the change follows when the unit grows */
const AXS = [['x', 'w', 'W'], ['y', 'h', 'H'], ['z', 'd', 'D']], PTK = { shelf: 'رف', fix: 'رف ثابت', div: 'قاطوع', rail: 'مدادة', panel: 'لوح' };
function keyP(P) { const n = {}; P.forEach(p => { if (p.key || p.nc) return; const k = p.k === 'side' ? 'side#' + (p.s || '') : p.k + '#' + (n[p.k] = (n[p.k] || 0) + 1); p.key = k; }); }
function ptSize(e, C) { // the numbers of a change, carried to the unit's size today
  const o = {}; AXS.forEach(([a, s, N]) => { const d0 = C[N] - (e[N + '0'] || C[N]); let p = e[a], l = e[s]; if (p == null && l == null) return; if (p != null && l != null && d0) { const A = p, B = e[N + '0'] - p - l; if (a === 'y' ? A <= T + 3 && B <= T + 3 : A <= T + 6 && B <= (a === 'z' ? 34 : T + 6)) l += d0; else if (B < A) p += d0; } if (p != null) o[a] = p; if (l != null) o[s] = l; }); return o;
}
const ptAB = p => { const ax = p.h <= p.w && p.h <= p.d ? 'h' : p.w <= p.d ? 'w' : 'd', r = Math.round; return ax === 'h' ? [r(p.w), r(p.d)] : ax === 'w' ? [r(p.h), r(p.d)] : p.h >= p.w ? [r(p.h), r(p.w)] : [r(p.w), r(p.h)]; };
function notch(p, nt) { // a corner cut out of a board: [width, depth, which corner]
  const ax = p.h <= 19 ? 'y' : p.w <= 19 ? 'x' : 'z', U = ax === 'x' ? p.d : p.w, V = ax === 'y' ? p.d : p.h, a = clamp(nt[0], 5, U - 30), b = clamp(nt[1], 5, V - 30), q = String(nt[2] || ''), hi = ax === 'y' ? /f/.test(q) : /t/.test(q), rt = ax === 'x' ? /f/.test(q) : /r/.test(q);
  let P = [[a, 0], [U, 0], [U, V], [0, V], [0, b], [a, b]]; if (rt) P = P.map(v => [U - v[0], v[1]]); if (hi) P = P.map(v => [v[0], V - v[1]]); p.pl = { ax, P }; p.cutout = `${Math.round(a)} × ${Math.round(b)}`; p.nt = nt;
}
function ptApply(d, u, O, C) {
  const P = O.P; (u.pt || []).forEach(e => {
    if (e.op === 'off') { const i = P.findIndex(p => p.key === e.key); if (i >= 0 && !/^(side|bottom)#/.test(e.key)) P.splice(i, 1); return; }
    const q = ptSize(e, C); if (e.op === 'set') { const p = P.find(z => z.key === e.key); if (!p) return; const o = { w: p.w, h: p.h, d: p.d }, lk = v => ['w', 'h', 'd'].find(k => Math.round(o[k]) === v), A = lk(p.a), B = ['w', 'h', 'd'].find(k => k !== A && Math.round(o[k]) === p.b); Object.assign(p, q); if (!p.pl || !p.cutout || p.nt) { if (A) p.a = Math.round(p[A]); if (B) p.b = Math.round(p[B]); } if (e.nt) notch(p, e.nt); p.ch = 1; return; }
    const k = PTK[e.k] ? e.k : 'panel', th = [8, 16, T].reduce((a, b) => Math.abs(b - Math.min(q.w, q.h, q.d)) < Math.abs(a - Math.min(q.w, q.h, q.d)) ? b : a, T), ax = q.h <= q.w && q.h <= q.d ? 'h' : q.w <= q.d ? 'w' : 'd'; q[ax] = th; const p = Object.assign({ k: k === 'panel' ? 'pan' : k, n: e.n || PTK[k], th, m: e.m === 'front' ? C.mat : e.m ? e.m : C.body, key: e.id, ch: 2 }, q); [p.a, p.b] = ptAB(p); p.ed = p.m === C.mat && p.m !== C.body ? [2, 2] : [1, 0];
    if (k === 'fix' || k === 'rail') p.j = 1; if (k === 'rail' && ax === 'd') p.jv = 1; if (k === 'div') p.jt = 1; if (e.nt) notch(p, e.nt); P.push(p);
  });
}
/* what is wrong with the changed boards, in plain words; empty = they can be made */
function ptBad(d, id) {
  const f = find(d, id); if (!f) return []; const u = f.u, O = panels(d, f.r, u, sides(d)[id]), C = { W: u.w, H: O.h, D: O.D }, mine = O.P.filter(p => p.ch), out = [], c = v => Math.round(v) / 10, nm = p => `${p.n} (${p.key})`, i = u.acc && item(u.acc), nh = i && !['draw', 'wdraw'].includes(i.s) ? needH(i) : 0, sg = sinkGeo(d, u);
  const box = p => [p.x, p.y, p.z, p.x + p.w, p.y + p.h, p.z + p.d], over = (a, b) => Math.min(a[3] - b[0], b[3] - a[0], a[4] - b[1], b[4] - a[1], a[5] - b[2], b[5] - a[2]), cuts = p => p.pl && p.pl.ax === 'y' && !p.nt;
  mine.forEach(p => { const b = box(p); if (Math.min(p.w, p.h, p.d) < 7 || [p.w, p.h, p.d].filter(v => v >= 40).length < 2) { out.push(`${nm(p)} أصغر من إنه يتقص.`); return; } if (b[0] < -.6 || b[3] > C.W + .6 || b[1] < -.6 || b[4] > C.H + .6 || b[2] < -.6 || b[5] > C.D + .6) { out.push(`${nm(p)} طالع برّه الوحدة: جواها من الشمال ${c(T)} لـ ${c(C.W - T)}، ومن تحت ${c(T)} لـ ${c(C.H - T)}، ومن ورا 2.2 لـ ${c(C.D)} سم.`); return; }
    O.P.forEach(q => { if (q === p || q.k === 'front' || q.nc || q.ch && q.key > p.key) return; const o = over(b, box(q)); if (o <= 1.2) return; if (p.nt || cuts(p) || cuts(q)) { if (q.k === 'back' || o < 1.6) return; } if (/^back/.test(q.key || '') && p.key && /^(side|top|bottom)/.test(p.key)) return; out.push(`${nm(p)} داخل في ${q.n} ${c(o)} سم.`); });
    if (p.k === 'side' && p.nt) { const y0 = /t/.test(p.nt[2]) ? p.y + p.h - p.nt[1] : p.y, y1 = y0 + p.nt[1]; if (O.F.some(q => q.k === 'drawer' && q.y - O.y0 < y1 - 1 && q.y - O.y0 + q.h > y0 + 1 && (/f/.test(p.nt[2]) || p.nt[0] > O.D - innB(q) - boxOf(d, u, q).NL - 8))) out.push(`${nm(p)}: التفريغ جاي على مجرى درج. خلّيه أقل أو فوق الأدراج.`); if (/f/.test(p.nt[2]) && O.F.some(q => ['door', 'glass'].includes(q.k) && q.h < p.nt[1] + 200)) out.push(`${nm(p)}: التفريغ واخد مكان المفصلات.`); }
    const inn = b[0] > T - 2 && b[3] < C.W - T + 2; if ((u.t === 'cargo' || u.t === 'flip') && inn) { out.push(`${nm(p)} مالوش مكان: ${u.t === 'flip' ? 'القلابات واخدين' : 'السحّاب واخد'} الوحدة من جوه كلها.`); return; } if (nh && inn && p.k === 'div' && b[1] < T + nh - 2) { out.push(`${nm(p)} هيقف في طريق ${i.n}.`); return; } if (nh && inn && b[1] < T + nh - 2 && p.h < 200 && p.k !== 'rail') out.push(`${nm(p)} هيخبط في ${i.n}: محتاج ${c(nh)} سم فاضية من تحت.`); if (sg && inn && b[4] > T + sg.yb + 2 && p.k !== 'rail') out.push(`${nm(p)} هيخبط في الحوض: الحوض نازل لحد ${c(T + sg.yb)} سم من تحت.`); });
  return [...new Set(out)];
}
const ptKey = u => { let n = 1; while ((u.pt || []).some(e => e.id === 'new#' + n)) n++; return 'new#' + n; };
/* one change to one board; a second change of the same board joins the first. Returns what stops it, or nothing */
function ptSet(d, id, e) {
  const f = find(d, id); if (!f || isGap(f.u) || ['dw', 'fill', 'wfill', 'ufill', 'ffree', 'hood', 'lcb'].includes(f.u.t)) return ['الوحدة دي مفيهاش ألواح تتعدّل.']; const u = f.u, O = panels(d, f.r, u, sides(d)[id]), b4 = JSON.stringify(u.pt || null), C = { W0: u.w, H0: O.h, D0: O.D }; u.pt = (u.pt || []).slice();
  if (e.op === 'off') { const a = u.pt.findIndex(q => q.op === 'add' && q.id === e.key); if (a >= 0) u.pt.splice(a, 1); else { if (!O.P.some(p => p.key === e.key)) return [`مفيش لوح اسمه ${e.key}.`]; if (/^(side|bottom)#/.test(e.key)) return ['الجنب والأرضية شايلين الوحدة، ماينفعش يتشالوا.']; u.pt = u.pt.filter(q => q.key !== e.key); u.pt.push({ op: 'off', key: e.key }); } }
  else if (e.op === 'back') { u.pt = u.pt.filter(q => q.key !== e.key && q.id !== e.key); }
  else if (e.op === 'set') { const a = u.pt.find(q => q.op === 'add' && q.id === e.key), p = O.P.find(q => q.key === e.key); if (!p) return [`مفيش لوح اسمه ${e.key}.`]; const v = {}; ['x', 'y', 'z', 'w', 'h', 'd', 'nt', 'n', 'm'].forEach(k => { if (e[k] !== undefined) v[k] = e[k]; }); if (a) { const i = u.pt.indexOf(a); u.pt[i] = Object.assign({}, a, { x: p.x, y: p.y, z: p.z, w: p.w, h: p.h, d: p.d }, v, C); } else { if (p.pl && !p.nt && ['x', 'z', 'w', 'd', 'nt'].some(k => v[k] !== undefined)) return [`${p.n} مقطوع حرف L: يتغيّر ارتفاعه بس.`]; AXS.forEach(([x, s]) => { if (v[x] !== undefined || v[s] !== undefined) { if (v[x] === undefined) v[x] = p[x]; if (v[s] === undefined) v[s] = p[s]; } }); const i = u.pt.findIndex(q => q.op === 'set' && q.key === e.key); const was = i >= 0 ? u.pt[i] : { op: 'set', key: e.key }; const now = Object.assign({}, was, v, C); if (i >= 0) u.pt[i] = now; else u.pt.push(now); } }
  else { const v = Object.assign({ op: 'add', id: ptKey(u) }, e, C); delete v.key; u.pt.push(v); e.id = v.id; }
  if (!u.pt.length) delete u.pt; const bad = ptBad(d, id); if (bad.length) { const q = JSON.parse(b4); if (q) u.pt = q; else delete u.pt; } return bad;
}
/* what belongs to the design of a unit and not to its place: kept before the first change of its own, so it can go back, and copied into the library */
const SHAPE = ['t', 'pt', 'hk', 'hd', 'fk', 'gl', 'fs', 'n', 'dh', 'sh', 'm', 'mb', 'g', 'nm', 'z', 'cols', 'acc', 'ad', 'accSoft', 'bk', 'fly', 'lk', 'hg', 'under', 'fr', 'lv', 'mr', 'h', 'dp', 'lit'], spec = u => { const o = {}; SHAPE.forEach(k => { if (u[k] !== undefined) o[k] = clone(u[k]); }); return o; };
function mark(d, id) { const f = find(d, id); if (f && !isGap(f.u) && !f.u.o0) f.u.o0 = spec(f.u); }
function unmark(d, id) { const f = find(d, id); if (!f || !f.u.o0) return false; const u = f.u, o = u.o0; if (!!u.lc && o.t !== u.t) return false; SHAPE.forEach(k => { if (o[k] === undefined) delete u[k]; else u[k] = clone(o[k]); }); delete u.o0; if (u.acc) reacc(d, u, f.r); return true; }
/* a kept unit put back over a corner: a corner has its own place, so only its design is taken */
function wear(d, id, b) { const f = find(d, id); if (!f || f.u.t !== b.t) return false; mark(d, id); const u = f.u; SHAPE.forEach(k => { if (k === 't') return; if (b[k] === undefined) delete u[k]; else u[k] = clone(b[k]); }); if (u.acc && fitWhy(item(u.acc) || {}, inner(d, u)).length) delete u.acc; return !ptBad(d, id).length; }
/* ready boards for the buttons: where a new one goes when nobody says where */
function ptNew(d, id, k) {
  const f = find(d, id); if (!f) return null; const u = f.u, O = panels(d, f.r, u, sides(d)[id]), W = u.w, H = O.h, D = O.D, bk = (u.bk || 8) === 18 ? T + 2 : 22, L = O.P.filter(p => ['shelf', 'fix', 'bottom', 'top'].includes(p.k) || p.k === 'rail' && !p.jv && p.y > H / 2).map(p => p.y).concat(0, H - T).sort((a, b) => a - b); let g = [0, 0]; L.forEach((y, i) => { if (i && y - L[i - 1] > g[1] - g[0]) g = [L[i - 1], y]; }); const y = Math.round((g[0] + g[1]) / 2);
  if (k === 'shelf') return { op: 'add', k, x: T + 1, y, z: bk, w: W - 2 * T - 2, h: T, d: D - 30 - (bk - 20) - 20 + 18 }; if (k === 'fix') return { op: 'add', k, x: T, y, z: bk, w: W - 2 * T, h: T, d: D - bk - 30 }; if (k === 'div') return { op: 'add', k, x: Math.round(W / 2 - T / 2), y: g[0] + T, z: bk, w: T, h: g[1] - g[0] - T, d: D - bk - 30 }; if (k === 'rail') return { op: 'add', k, x: T, y: Math.min(H - T - 100, g[1] - 100), z: bk, w: W - 2 * T, h: 100, d: T }; return null;
}
function panels(d0, r, u, sd) { const d = dU(d0, u);
  const P = [], R = [], y = TY[u.t].row, mat = u.m || { low: d.m.base, tall: d.m.tall, up: d.m.wall }[y], body = u.mb || d.m.body, D = deep(d, u), y0 = baseY(d, u), hh = topU(d, u) - y0, w = u.w, iw = w - 2 * T, F = fronts(d, r, u), O = { P, R, F, D, y0, h: hh, w, mat, body, fly: !!u.fly && canFly(u) }, EN = endOf(d, r, u, sd); if (sd) { sd = Object.assign({}, sd); ['l', 'r'].forEach(k => { if (EN[k] === 'ext') { sd[k] = sd['f' + k] = 0; sd['x' + k] = 1; } if (EN[k] === 'cap') sd['c' + k] = 1; }); } O.sd = sd || {};
  const add = (k, n, x, yy, z, bw, bh, bd, a, b, th, m, ed, o) => { if (a > 0 && b > 0) P.push(Object.assign({ k, n, x, y: yy, z, w: bw, h: bh, d: bd, a: Math.round(a), b: Math.round(b), th, m, ed: ed || [0, 0] }, o)); };
  if (u.t === 'gap' || u.t === 'sp') return O;
  if (isLc(u) || u.t === 'lcb') { // the box of an L corner: one floor and one top cut to an L, two backs, a side at each end. c = the corner's side of this unit
    const leg = u.t === 'lcb', c = leg ? u.cs : hideSide(d, r, u), X = (a, bw) => c === 'l' ? a : w - a - bw, o = leg ? CO - LCW + w : 0, e = c === 'l' ? 'r' : 'l', sx = e === 'r' ? w - T : 0, B = LCW - T, A = w - T, tp = [['bottom', 'أرضية ركنة L', 0], ['top', 'سقف ركنة L', hh - T]], own = leg ? (find(d, u.of) || { u: {} }).u.acc : u.acc, sh = !own || !item(own);
    const ends = sd && sd['f' + e] ? add('side', 'جنب ظاهر نازل للأرض', sx, -PL, 0, T, hh + PL, D + (sd['c' + e] ? EDGE : 0), hh + PL, D + (sd['c' + e] ? EDGE : 0), T, mat, [2, 2], { s: e, cap: sd['c' + e] }) : sd && sd[e] ? add('side', 'جنب ظاهر بلون الواجهة', sx, 0, 0, T, hh, D, hh, D, T, mat, [2, 2], { s: e }) : add('side', 'جنب', sx, 0, 0, T, hh, D, hh, D, T, body, [1, 0], { s: e });
    if (leg) { const a0 = D - CO, L = B - D; tp.forEach(([k, n, y1]) => add(k, n, X(a0, L), y1, 0, L, T, D, 1, 1, T, body, [0, 0], { nc: 1, j: 1, hid: 1 })); add('back', 'ضهر', X(a0, L), 9, 12, L, hh - 18, 8, 1, 1, 8, body, [0, 0], { nc: 1 }); if (sh) lcSh(u, d).forEach(y1 => add('shelf', 'رف', X(a0, L - 1), y1, 22, L - 1, T, D - 52, 1, 1, T, body, [0, 0], { nc: 1, hid: 1 })); }
    else { tp.forEach(([k, n, y1]) => add(k, n, X(0, A), y1, 0, A, T, D, A, B, T, body, [0, 0], { j: 1, ban: A + B - 2 * D, cutout: `${A - D} × ${B - D}`, pl: { ax: 'y', P: [[0, 0], [A, 0], [A, D], [D, D], [D, B], [0, B]].map(q => c === 'l' ? q : [A - q[0], q[1]]) } })); add('back', 'ضهر', X(21, A - 13), 9, 12, A - 13, hh - 18, 8, A - 13, hh - 18, 8, body); add('back', 'ضهر الناحية التانية', X(12, 8), 9, 12, 8, hh - 18, D - 14, B - 4, hh - 18, 8, body); if (sh) lcSh(u, d).forEach(y1 => add('shelf', 'رف ركنة L', X(22, A - 23), y1, 22, A - 23, T, D - 52, A - 23, B - 23, T, body, [0, 0], { ban: A + B - 2 * D + 60, cutout: `${A - D + 30} × ${B - D + 30}`, pl: { ax: 'y', P: [[0, 0], [A - 23, 0], [A - 23, D - 52], [D - 52, D - 52], [D - 52, B - 23], [0, B - 23]].map(q => c === 'l' ? q : [A - 23 - q[0], q[1]]) } })); }
  }
  else if (/^[uw]?fill$/.test(u.t)) { /* only its front */ }
  else if (u.t === 'ffree') { const b = 1860 - PL, h = hh - b; if (h > 150) { add('side', 'جنب', 0, b, 0, T, h, D, h, D, T, body, [1, 1]); add('side', 'جنب', w - T, b, 0, T, h, D, h, D, T, body, [1, 1]); add('bottom', 'أرضية', T, b, 0, iw, T, D, iw, D, T, body, [1, 0], { j: 1 }); add('top', 'سقف', T, b + h - T, 0, iw, T, D, iw, D, T, body, [1, 0], { j: 1 }); add('back', 'ضهر', 2, b + 2, 0, w - 4, h - 4, 8, w - 4, h - 4, 8, body); } }
  else if (u.t === 'dw') { if (sd && !sd.xl && !sd.xr && !(u.dk && (sd.l && u.dk.l === 0 || sd.r && u.dk.r === 0))) add('side', 'جنب ظاهر جنب الغسالة', sd.l ? 0 : w - T, -PL, 0, T, CH + PL, D + 20, CH + PL, D + 20, T, mat, [1, 1]); }
  else {
    const cu = cust(u) ? plot(d, u) : null, wd = y === 'tall' && ['ward', 'wcorner', 'slide'].includes(u.t), C = wd ? zones(d, u) : [], kn = wd && C[0].Z[0].k === 'knee', sy = kn ? -PL : 0, sh = hh - sy;
    [['l', 0], ['r', w - T]].forEach(([s, x]) => sd && sd['f' + s] ? add('side', 'جنب ظاهر نازل للأرض', x, -PL, 0, T, hh + PL, D + (sd['c' + s] ? EDGE : 0), hh + PL, D + (sd['c' + s] ? EDGE : 0), T, mat, [2, 2], { s, cap: sd['c' + s] }) : sd && sd[s] ? add('side', 'جنب ظاهر بلون الواجهة', x, sy, 0, T, sh, D, sh, D, T, mat, [2, 2], { s }) : add('side', 'جنب', x, sy, 0, T, sh, D, sh, D, T, body, [1, 0], { s }));
    const bi = item(u.acc) || {}, rw = Math.max(30, Math.min(58, Math.floor((D - ((bi.v || {}).D || 182) - 20) / 2))); if (bi.bo) [D - rw, 0].forEach(z => add('rail', 'مدادة أرضية', T, 0, z, iw, T, rw, iw, rw, T, body, [1, 0], { j: 1 })); else if (!kn) add('bottom', 'أرضية', T, 0, 0, iw, T, D, iw, D, T, body, [1, 0], { j: 1 });
    if (u.t === 'sink') [D - T, 0].forEach(z => add('rail', 'مدادة على سيفها', T, hh - 100, z, iw, 100, T, iw, 100, T, body, [1, 0], { j: 1, jv: 1 })); else if (y === 'low' && !bi.tp) { add('rail', 'مدادة', T, hh - T, D - 100, iw, T, 100, iw, 100, T, body, [1, 0], { j: 1 }); add('rail', 'مدادة', T, hh - T, 0, iw, T, 100, iw, 100, T, body, [1, 0], { j: 1 }); } else add('top', 'سقف', T, hh - T, 0, iw, T, D, iw, D, T, body, [1, 0], { j: 1 });
    const op = u.t === 'open' || u.t === 'uopen', bk = u.bk || 8, open0 = u.t === 'fridge' || u.t === 'oven' || u.t === 'hob' && u.under === 'oven'; if (u.t === 'slide') C.forEach((c, i) => { const l = i ? c.x - T / 2 : 8, e = i < C.length - 1 ? c.x + c.w + T / 2 : w - 8; add('back', 'ضهر', l + 1, 9, 12, e - l - 2, hh - 18, 8, hh - 18, e - l - 2, 8, body); }); else if (cu && u.g.s === 'v' && w > 1250 && (u.bk || 8) === 8) { const B = [8, ...cu.boards.filter(b => b.p === 'g').map(b => b.x + T / 2), w - 8]; for (let i = 0; i < B.length - 1; i++) { let j = i + 1; while (j < B.length - 1 && B[j + 1] - B[i] <= 1200) j++; const l = B[i], e = B[j]; add('back', 'ضهر', l + 1, 9, 12, e - l - 2, hh - 18, 8, Math.max(hh - 18, e - l - 2), Math.min(hh - 18, e - l - 2), 8, body); i = j - 1; } } else if (open0) { const fx = u.t === 'fridge' ? hh > CH + 1300 ? [[CH + 1240 + T / 2, hh]] : [] : u.t === 'oven' ? [[0, CH - T], ...(hh > CH + 1080 ? [[CH + 980 + T / 2, hh]] : [])] : []; fx.forEach(([a, b]) => { const y1 = Math.max(9, a), h1 = Math.min(hh - 9, b) - y1; if (h1 > 90) add('back', 'ضهر', 9, y1, 12, w - 18, h1, 8, Math.max(w - 18, h1), Math.min(w - 18, h1), 8, body); }); if (u.t !== 'oven' && !fx.length && u.t === 'fridge') add('rail', 'مدادة ضهر', T, hh - T - 100, 0, iw, 100, T, iw, 100, T, body, [0, 0], { j: 1, jv: 1 }); }   // nothing behind a built-in appliance: it needs the whole depth and the air
    else if (u.t !== 'sink') bk === 18 ? add('back', 'ضهر', T, kn ? 0 : T, 0, iw, hh - (kn ? T : 2 * T), T, hh - (kn ? T : 2 * T), iw, T, op ? mat : body) : add('back', 'ضهر', 9, 9, 12, w - 18, hh - 18, 8, hh >= w ? hh - 18 : w - 18, hh >= w ? w - 18 : hh - 18, 8, op ? mat : body);
    const bz = bk === 18 ? T + 2 : 22, SDP = (u.acc && item(u.acc) && item(u.acc).keep ? item(u.acc).sd : 0) + (litOn(d, u) ? 20 : 0), sf = (x, sw, yy, a, m, k, n, o) => add(k || 'shelf', n || 'رف', x, yy, bz, sw, T, D - 30 - SDP - (o && o.cut || 0), sw, D - 30 - SDP - (o && o.cut || 0), T, m || body, [1, 0], o);
    if (cu) {
      cu.boards.forEach(b => { b.s === 'v' ? add('div', 'قاطوع', b.x, b.y, bz, T, b.h, D - bz, b.h, D - bz, T, body, [1, 0], { jt: 1 }) : sf(b.x, b.w, b.y, 0, 0, 'fix', 'رف ثابت', { j: 1 }); });
      cu.cells.forEach(c => { const z = c.n, own = c.own && z.f === 'up' || c.fr && nodeAt(u, c.fr).f === 'up', room = own && c.Y1 > cu.H - 1 ? c.h - liftRoom(d, 0, u) : c.h, back = c.fr || c.own ? 0 : 0;
        if (z.k === 'draw' && (c.fr || c.own)) [c.x, c.x + c.w - T].forEach((x, e) => add('pad', 'تخانة جنب الأدراج', x, c.y, bz, T, c.h, D - 42 - bz, c.h, D - 42 - bz, T, body, [1, 0], { s: e ? 'R' : 'L', zi: c.p, ci: c.x }));   // inner drawers clear the hinges of the door in front of them
        if (z.k === 'shelf') { const m = shN(z.n, c.h), k = own ? Math.min(m, Math.max(0, Math.floor(room / 168))) : m; for (let e = 1; e <= k; e++) sf(c.x + 1, c.w - 2, own ? c.y + room * e / k - T : c.y + c.h * e / (k + 1) - T / 2, 0, 0, 0, 0, { zi: c.p }); }
        if (z.k === 'shoe') for (let e = 0; e < z.n; e++) add('shoe', 'رف جزم مايل', c.x + 1, c.y + c.h * (e + .12) / z.n + 40, D - 400, c.w - 2, T, 380, c.w - 2, 380, T, body, [1, 0], { tilt: 1 });
        if (z.k === 'hang') R.push({ k: 'rod', x: c.x, y: c.y + c.h - 50, z: D / 2, l: c.w }); if (z.k === 'trs') R.push({ k: 'trs', x: c.x, y: c.y + c.h - 110, z: 40, l: c.w }); });
    } else if (!wd) { const n = SHELF(d, u, hh), fx = u.t === 'oven' ? [CH - T, CH + 595 - T / 2, CH + 980 - T / 2].filter(q => q < hh - 60) : u.t === 'fridge' ? (hh > CH + 1300 ? [CH + 1240 - T / 2] : []) : panFix(u, hh); const as = accShelf(u, hh); if (as) as.forEach(q => sf(T + 1, iw - 2, q, 0, op ? mat : body)); else if (fx) fx.forEach(q => sf(T, iw, q, 0, 0, 'fix', 'رف ثابت', { j: 1 })); else if (u.t === 'lift' && (hh <= 603 || bigKind(d, hh, u))) { const hfk = liftKind(d, hh, u) === 'bl_hf', hi = hh - T - liftRoom(d, hh, u), k = Math.min(n, Math.max(0, Math.floor((hi - T) / 168))), low = k && hh * k / (k + 1) + T / 2 > hi; for (let i = 1; i <= k; i++) sf(T + 1, iw - 2, low ? hi * i / k - T : hh * i / (k + 1) - T / 2, 0, body, 0, 0, hfk ? { cut: 50 } : 0); } else for (let i = 1; i <= n; i++) sf(T + 1, iw - 2, hh * i / (n + 1) - T / 2, 0, op ? mat : body); }
    else {
      const cut = u.t === 'slide' ? 100 : 0; C.forEach((c, i) => {
        if (i) add('div', 'قاطوع', c.x - T, T, bz, T, hh - 2 * T, D - 20 - cut - (bz - 20), hh - 2 * T, D - 20 - cut - (bz - 20), T, body, [1, 0], { jt: 1 });
        c.Z.forEach((z, q) => {
          const L = c.Z.length; if (q < L - 1) sf(c.x, c.w, z.y + z.h, 0, 0, 'fix', c.Z[0].k === 'knee' && q < 2 ? 'قرصة التسريحة' : 'رف ثابت', { j: 1, cut });
          if (cut && z.k === 'draw') [c.x, c.x + c.w - T].forEach((x, e) => add('pad', 'تخانة جنب الأدراج', x, z.y, bz, T, z.h, D - 122 - bz, z.h, D - 122 - bz, T, body, [1, 0], { s: e ? 'R' : 'L', zi: q, ci: c.x }));   // drawers narrowed so they pass the next sliding door
          if (z.k === 'shelf') for (let e = 1; e <= z.n; e++) sf(c.x + 1, c.w - 2, z.y + z.h * e / (z.n + 1) - T / 2, 0, 0, 0, 0, { cut, zi: q });
          if (z.k === 'shoe' && !(z.acc && /81196/.test(z.acc))) for (let e = 0; e < z.n; e++) add('shoe', 'رف جزم مايل', c.x + 1, z.acc ? z.y + 45 + (z.n > 1 ? e * (z.h - 235) / (z.n - 1) : 0) : z.y + z.h * (e + .12) / z.n + 40, D - cut - 400, c.w - 2, T, 380, c.w - 2, 380, T, body, [1, 0], { tilt: 1 });
          if (z.k === 'hang' && !(z.acc && item(z.acc))) R.push({ k: 'rod', x: c.x, y: z.y + z.h - 50, z: (D - cut) / 2, l: c.w }); if (z.k === 'hang' && z.acc) R.push({ k: 'lift', x: c.x, y: z.y + z.h - 90, z: (D - cut) / 2, l: c.w }); if (z.k === 'trs') R.push({ k: 'trs', x: c.x, y: z.y + z.h - 110, z: 40, l: c.w });
          if (z.k === 'mir') P.push({ k: 'mirror', n: 'مراية', x: c.x + 5, y: z.y + 5, z: bz, w: c.w - 10, h: z.h - 10, d: 4, a: Math.round(z.h - 10), b: Math.round(c.w - 10), th: 4, m: 'mirror', ed: [0, 0] });
        }); });
    }
  }
  keyP(P); if (u.pt && !O.raw) ptApply(d, u, O, { mat, body, W: w, H: hh, D });
  if (sd) ['l', 'r'].forEach(k => { if (!sd['x' + k]) return; const e = D + panelD(d, r, u, k), up = y === 'up' || !!u.fly, dn = y === 'up' && u.t !== 'hood' ? batT(d) : 0, h = up ? hh + dn : hh + PL; add('side', up ? 'جنب ديكور' : 'جنب ديكور نازل للأرض', k === 'l' ? -T : w, up ? -dn : -PL, 0, T, h, e, h, e, T, mat, [2, 2], { s: k, cap: 1, ext: 1 }); });
  F.forEach((f, fi) => {
    const fy = f.y - y0, z = D + 2, nm = { drawer: 'وش درج', door: 'ضلفة', flap: 'وش غسالة', pull: 'وش سحّاب', flapup: 'ضلفة قلاب', panel: 'تكملة', tilt: 'ضلفة قلابة', slide: 'ضلفة جرّار *' }[f.k]; if (['oven', 'micro', 'hood', 'fridge', 'open'].includes(f.k)) return;
    if (isGl(f)) { f.gf === 'wd' ? add('front', f.k === 'flapup' ? 'ضلفة قلاب' : 'ضلفة', f.x, fy, z, f.w, f.h, T, f.h, f.w, T, mat, [2, 2], { fi, gw: 1 }) : add('front', glName(f) + (f.k === 'flapup' ? '، قلاب' : ''), f.x, fy, z, f.w, f.h, 20, f.h, f.w, 4, 'glass', [0, 0], { fi }); return; }
    if (f.k === 'drawer') {
      const B = boxOf(d, u, f), cx = f.cx == null ? T : f.cx, zf = D - innB(f); d.gd === 'v' ? add('front', nm, f.x, fy, f.inn ? zf : z, f.w, f.h, T, f.h, f.w, T, mat, [2, 2], { fi }) : add('front', nm, f.x, fy, f.inn ? zf : z, f.w, f.h, T, f.w, f.h, T, mat, [2, 2], { fi, gh: 1 });
      if (B.ask) add('dbase', 'أرضية درج معدن *', cx + 21, fy + LIFTY + B.by, zf - 484, B.LW - 42, 16, 484, B.LW - 42, 484, 16, body, [0, 0], { fi }); else if (B.metal) { const nk = B.leg ? 'ليجرابوكس' : 'جاليري'; add('dbase', 'أرضية درج ' + nk, cx + (LWb(B) - B.base[0]) / 2, fy + LIFTY + B.by, zf - B.base[1], B.base[0], 16, B.base[1], B.base[0], B.base[1], 16, body, [0, 0], { fi }); add('dend', 'ضهر درج ' + nk, cx + (LWb(B) - B.back[0]) / 2, fy + LIFTY + B.by + 16, zf - B.base[1], B.back[0], B.back[1], 16, B.back[0], B.back[1], 16, body, [1, 0], { fi }); }
      else { const b = fy + LIFTY, z0 = zf - B.side[0]; add('dside', 'جنب درج', cx + 5, b, z0, 16, B.bh, B.side[0], B.side[0], B.bh, 16, body, [1, 0], { fi }); add('dside', 'جنب درج', cx + B.LW - 21, b, z0, 16, B.bh, B.side[0], B.side[0], B.bh, 16, body, [1, 0], { fi }); add('dend', 'وش وضهر درج داخلي', cx + 21, b, zf - 16, B.end[0], B.bh, 16, B.end[0], B.bh, 16, body, [1, 0], { fi }); add('dend', 'وش وضهر درج داخلي', cx + 21, b, z0, B.end[0], B.bh, 16, B.end[0], B.bh, 16, body, [1, 0], { fi }); add('dbase', 'أرضية درج', cx + 15, b + 13, z0 + 10, B.base[0], 8, B.base[1], B.base[0], B.base[1], 8, body, [0, 0], { fi }); }
      return;
    }
    add('front', nm, f.x, fy, f.k === 'slide' ? D - 45 - (f.li % 2) * 30 : z, f.w, f.h, T, f.h, f.w, T, mat, f.k === 'panel' && /^[uw]?fill$/.test(u.t) ? [f.w < 12 ? 0 : 1, 0] : [2, 2], { fi }); if (f.mir) add('front', 'مراية على الضلفة', f.x + 20, fy + 20, z + T, f.w - 40, f.h - 40, 4, f.h - 40, f.w - 40, 4, 'mirror', [0, 0], { fi });
  });
  const bk8 = u.t !== 'sink' && (u.bk || 8) === 8 && !(u.t === 'hob' && u.under === 'oven') && !['ffree', 'dw', 'fill', 'wfill', 'ufill'].includes(u.t);
  P.forEach((p, i) => { p.i = i; p.e = p.ban || p.ed[0] * p.a + p.ed[1] * p.b; p.et = p.k === 'front' || p.ed[0] + p.ed[1] === 4 || p.m === mat && p.m !== body ? 2 : .8; if (bk8 && !p.ext && ['side', 'top', 'bottom'].includes(p.k)) p.gr = 1; }); return O;
}
/* the size the saw cuts: finished size less the banding on each edge, plus what the edgebander mills off first.
   ed[0] = banded edges along the length (they eat the width), ed[1] = banded edges across it (they eat the length) */
const cutOf = (d, p) => { const t = (p.et || 0) - (d.pm || 0), r = v => Math.round(v * 10) / 10; return [r(p.a - (p.ed || [0, 0])[1] * t), r(p.b - (p.ed || [0, 0])[0] * t)]; };
/* a door hung on an upright inside the unit covers half of it */
const onDiv = (u, f) => f.cx != null && !f.inn && (f.hg === 'l' ? f.cx > T + 2 : f.hg === 'r' && f.cx + f.lw < u.w - T - 2);
const insName = d => ({ rm_1082: 'داخلية 71B3750، على الجنب الباين', bl_tl: 'داخلية 70T3750.TL، على الجنب الباين' }[d.hinge] || 'داخلية، على الجنب الباين');
const cutTxt = (d, u) => { const i = item(u.acc), q = i && i.rz && u.t === 'draw' ? trayIn(i, boxIn(d, u)) : null; return q && q.cut ? `تتقص ${Math.floor(q.w) / 10} × ${Math.floor(q.d) / 10} سم` : undefined; };
/* what one unit takes from the store */
/* the hinge of one door. u.hk = 'w' wide angle, 155° and soft | 'w7' 170°, no damper | 'n' the ordinary 110°. An L corner takes the wide one unless he says otherwise:
   its doors then fold right back and leave the whole opening. An aluminium frame takes the hinge made for it, and the filler of a blind corner its own */
const WIDE = { blum: { w: 'bl_w155', w7: 'bl_w170', p: 'bl_w155t', al: 'bl_al', alp: 'bl_alt' }, hettich: { w: 'ht_w165', w7: 'ht_w165', p: 'bl_w155t', al: '29812', alp: 'bl_alt' } };
const hkOf = (d, u) => { const o = u.t === 'lcb' ? (find(d, u.of) || {}).u || u : u; return o.hk || (isLc(o) ? 'w' : 'n'); };
function doorHinge(d0, u, F, f) {
  const d = dU(d0, u), cf0 = byFiller(F, f), ph = !!f.lc && lcPush(d), cf = !ph && !!cf0, own = f.bt ? upHinge(d) : d.hinge, push = ph || (cf ? f.bt ? upPush(d) : pushC(d) : (item(own) || {}).x === 'push'), W = WIDE[sysOf(d)], k = hkOf(d, u), half = onDiv(u, f);
  if (cf) return { cf, id: cornerHinge(d).id, tip: push, a: 90 };
  if (f.k === 'glass' && f.gf !== 'wd') { const id = push ? W.alp : W.al; return { id, tip: push, a: 95, al: 1, n: f.ins ? 'داخلية، على الجنب الباين' : half ? 'نص ركبة، على قاطوع' : undefined }; }
  if (k !== 'n') { const id = push ? W.p : W[k] || W.w; return { id, tip: push, wide: 1, a: id === 'bl_w170' ? 170 : id === 'ht_w165' ? 165 : 155, n: f.ins ? 'داخلية، على الجنب الباين' : half ? 'نص ركبة، على قاطوع' : undefined }; }
  const id = ph ? pushHinge(d) : own; return { id, tip: id === 'bl_tl', a: 110, n: f.ins ? insName(d) : half ? 'نص ركبة، على قاطوع' : undefined };
}
function unitHw(d0, u, O) { const d = dU(d0, u);
  const L = [], hw = (id, q, n) => { if (id && q) { const e = L.find(z => z.id === id && z.n === n); e ? e.q += q : L.push({ id, q, n }); } }, y = TY[u.t].row; if (isGap(u)) return L; const fx = O.P.filter(p => p.k === 'fix');
  O.F.forEach(f => {
    if ((f.k === 'door' || f.k === 'glass') && !f.mech) { const q = doorHinge(d, u, O.F, f); hw(q.cf ? '__hc' : q.id, hingeN(f).n, q.n); if (q.tip) hw('rm_1517', 1); }
    if (f.k === 'drawer') { const B = boxOf(d, u, f); hw(B.id, 1, B.NL === 500 ? undefined : `طول ${B.NL / 10} سم`); } if (f.k === 'flapup' && f.hf !== 2) { const L = liftOf(d, f); hw(L.id, 1); if (L.arm) hw(L.arm, 1); if (L.hn) { hw('hf_top', L.hn); hw('hf_mid', L.hn); hw('hf_pl', 2 * L.hn + 2); } } if (handleOf(d, f) && f.k !== 'panel') hw(d.handle, 1);
  });
  if (u.t === 'slide') hw(slideId(d, u), 1);
  if (u.acc) hw(u.acc, (item(u.acc) || {}).s === 'draw' ? Math.max(1, traysAt(d, u, O.F, item(u.acc)).length) : 1, carried(u) ? 'الضلفة بتتثبت عليه، من غير مفصلات' : cutTxt(d, u)); if (u.z || u.cols) colsOf(u).forEach(c => c.forEach(z => { if (z.acc && item(z.acc)) hw(z.acc, z.k === 'shoe' && !/81196/.test(z.acc) ? Math.max(1, z.n) : 1); })); const rl = O.R.filter(q => q.k === 'rod').reduce((s, q) => s + q.l, 0); if (rl) hw(d.rod, rl / 3000, 'rod');
  if (u.t === 'sink') { hw(d.sink, 1); hw(d.tap, 1); } if (y !== 'up' && !(u.fly && canFly(u)) && !['dw', 'ffree', 'fill', 'wfill', 'ufill'].includes(u.t) && !(u.z && u.z[0].k === 'knee')) hw('81140', u.t === 'lcb' ? 2 : isLc(u) ? 6 : u.w > 1600 ? 8 : u.w > 900 ? 6 : 4); if (u.t === 'flip') hw({ 1: 'rm_1826', 2: 'rm_1827', 3: 'rm_1828' }[clamp(u.n || 3, 1, 3)], 1); return L;
}
/* how far a door opens, in radians: 90 for the ordinary hinge as it is used here, 104 for the plain L corner, and the wide one as far as its neighbour, a wall or the handles let it */
/* what stands in the way of a door that goes past square: every other unit at its height, on any wall, with its fronts */
function boxesAt(d, u, y0, y1) { const B = [], SD = sides(d); for (const r of Object.keys(d.runs)) for (const row of ['low', 'up']) { if (!d.runs[r][row] || row === 'up' && isS(r)) continue; for (const p of place(d, r, row)) { const v = p.u; if (v === u || isGap(v) || v.id && v.id === u.id) continue; const b = baseY(d, v) - (row === 'low' && !v.fly ? PL : 0), t = topU(d, v); if (t < y0 + 2 || b > y1 - 2) continue; const e = SD[v.id] ? endOf(d, r, v, SD[v.id]) : {}, xl = e.l === 'ext' ? T : 0, xr = e.r === 'ext' ? T : 0; B.push(foot(d, r, { x: p.x + 1 - xl, w: p.w - 2 + xl + xr }, (deep(d, v) + (v.t === 'oven' || v.t === 'hob' && v.under === 'oven' ? 62 : xl || xr ? 23 : 17)))); } } return B; }
const inPoly = (P, x, z) => { let k = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], c = (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]); if (Math.abs(c) < 1e-6) continue; if (c > 0) k |= 1; else k |= 2; } return k === 1 || k === 2; };
function openA(d, r, p, f) {
  const u = p.u; if (f.hg !== 'l' && f.hg !== 'r') return 1.57; const q = f.mech ? {} : doorHinge(d, u, [f], f); if (!q.wide) return f.lc ? 1.82 : 1.57; let A = Math.min(q.a, 165) * Math.PI / 180; if (u.g && onDiv(u, f) || f.ins || !u.id) return 1.57;
  const l = f.hg === 'l', P = place(d, r, TY[u.t].row === 'up' ? 'up' : 'low'), hx = p.x + (l ? f.x : f.x + f.w), N = P.filter(v => v.u !== u && !isGap(v.u) && (l ? v.x + v.w <= hx + 3 : v.x >= hx - 3)).sort((a, b) => l ? b.x - a.x : a.x - b.x)[0], gap = N ? l ? hx - N.x - N.w : N.x - hx : 1e9, H1 = handleOf(dU(d, u), f), pr1 = H1 ? OUT[H1.k] || 39 : 0, c1 = H1 ? l ? H1.x : f.w - H1.x - H1.w : 1e9;
  const room = l ? hx : d.runs[r].len - hx; if (!isF(r) && !isS(r) && room < f.w * Math.abs(Math.cos(A))) A = Math.min(A, Math.PI - Math.acos(clamp(room / f.w, 0, 1)));
  if (N && gap <= f.w) { let pr2 = 0, c2 = 1e9; fronts(d, r, N.u).forEach(e => { const h = handleOf(dU(d, N.u), e); if (!h || e.y + h.y > f.y + f.h || e.y + h.y + h.h < f.y) return; const a = l ? hx - (N.x + e.x + h.x + h.w) : N.x + e.x + h.x - hx; if (a < f.w) { pr2 = OUT[h.k] || 39; c2 = Math.min(c2, Math.max(8, a)); } });
    const need = Math.max(pr1 ? Math.atan((pr1 + 6) / Math.max(20, c1)) : 0, pr2 ? Math.atan((pr2 + 8) / c2) : 0, pr1 && pr2 ? Math.atan((pr1 + pr2 + 8) / Math.max(20, Math.min(c1, Math.max(c2, 20)))) : 0); A = Math.min(A, Math.PI - need); }
  /* and the door itself, turned step by step: its outer face, and its handle, against all of them */
  const F = frame(d, r), B = boxesAt(d, u, f.y, f.y + f.h), zf = deep(d, u) + 2, s = l ? 1 : -1, near = B.filter(b => { const o = F.map(hx, zf); return b.some(q => Math.hypot(q[0] - o[0], q[1] - o[1]) < f.w + 2600); }); let ok = Math.PI / 2;
  for (let a = ok; a <= A + 1e-4; a = a + 1e-4 >= A ? 9 : Math.min(A, a + Math.PI / 36)) { const z0 = zf + 18 * (1 - Math.cos(a)), C = Math.cos(a), S = Math.sin(a), at = (w, n) => { const q = F.map(hx + s * (18 * S + w * C - n * S), z0 + w * S + n * C); return near.some(b => inPoly(b, q[0], q[1])); }, pt = (w, n) => F.map(hx + s * (18 * S + w * C - n * S), z0 + w * S + n * C), leaf = [pt(8, 0), pt(f.w + 2, 0), pt(f.w + 2, 19.5), pt(8, 19.5)], hit = near.some(b => b.some(v => inPoly(leaf, v[0], v[1]))) || [0, .08, .2, .35, .5, .65, .8, .9, 1].some(t => at(t * f.w, 0) || at(t * f.w, 19)) || pr1 && [0, .5, 1].some(t => at(c1 + H1.w * t, 20 + pr1) || at(c1 + H1.w * t, 20 + pr1 / 2)); if (hit && a > ok + .01) break; if (!hit) ok = a; }
  return Math.max(1.57, Math.min(A, ok));
}
/* a door hung on the filler of a blind corner takes the corner hinge; one hung on the unit's own side takes the ordinary one */
const byFiller = (F, f) => { const p = F.find(q => q.k === 'panel'), e = f.hg === 'l' ? f.x : f.x + f.w; return !!p && (f.k === 'door' || f.k === 'glass') && /[lr]/.test(f.hg || '') && Math.abs(f.hg === 'l' ? e - p.x - p.w : p.x - e) < GAP + 3; };
/* the doors of an L corner: each hangs on its own end of the box and stands at the edge of its neighbour when open, never in front of it. A handle that stands out near the inside corner would stop the other door, so there they open by a push */
const lcPush = d => { const H = item(d.handle); return !!H && H.k !== 'gola'; }, pushHinge = d => sysOf(d) === 'blum' ? 'bl_tl' : '29817';
const pushC = d => !d.handle || (item(d.hinge) || {}).x === 'push', cornerHinge = d => { const L = Object.values(CAT.items).filter(i => i.t === 'hingec'), blum = (item(d.hinge) || {}).b === 'blum'; return pushC(d) && L.find(i => i.x === 'push') || L.find(i => i.x !== 'push' && (i.b === 'blum') === blum) || L[0]; };
/* a product inside that fixes the side itself is swapped for one made for the side he asked for. null = nothing to swap, 0 = no such product fits, plain shelves */
function hsideAcc(d, r, u, s) {
  const by = sideBy(u); if (!by || by === 'no' || by === s) return null; const v = Object.assign({}, u, { hc: s }); delete v.acc;
  const L = fits(d, v, r).filter(i => i.s === 'corner' && !carried({ t: 'corner', acc: i.id }) && (s === 'in' || !traysOut(i))), k = i => (s === 'in' && !traysOut(i) ? 4 : 0) + ((i.f || {}).ask ? 2 : 0) + (i.sp === (item(u.acc) || {}).sp ? 0 : 1); return L.sort((a, b) => k(a) - k(b))[0] || 0;
}
function setHside(d, id, s) { const q = find(d, id); if (!q || sideBy(q.u) === 'no') return false; const a = hsideAcc(d, q.r, q.u, s); if (a) q.u.acc = a.id; else if (a === 0) delete q.u.acc; q.u.hc = s; }
/* the corner's door as it stands: side, hinge, how many, how wide the filler is, and why */
function cornerDoor(d, r, u) {
  if (!/^u?corner$/.test(u.t) || u.lc) return null; const by = sideBy(u), cs = hideSide(d, r, u), F = fronts(d, r, u), f = F.find(q => q.k === 'door'), on = swings(u), push = pushC(d), alt = { in: hsideAcc(d, r, u, 'in'), out: hsideAcc(d, r, u, 'out') }; if (by === 'acc') return { by, cs, in: false, acc: item(u.acc), alt };
  const it = on ? cornerHinge(d) : item(d.hinge); return { by, cs, in: on, it, n: f ? hingeN(f).n : 0, push, alt, wide: on && cornerFill(d, r, u) > (u.t === 'ucorner' ? 50 : 60) ? cornerFill(d, r, u) : 0, acc: by === 'in' ? item(u.acc) : null };
}
const slideId = (d, u) => { const n = u.lv || 2, L = Object.values(CAT.items).filter(i => i.t === 'slide' && i.lv === n); return (L.find(i => i.id === (u.sys || d.slide)) || L[0] || {}).id; };

/* ---------- the plinth, piece by piece ----------
   the board's face stands 36 behind the box (56 behind the doors); at an end that is seen it turns back to the wall, 50 in from the side;
   where two runs meet, each one stops at the other's board */
const PLE = 50, PLT = 16, STICK = 4000;
const plinthOn = u => !isGap(u) && !(u.fly && canFly(u)) && u.t !== 'ffree' && !(u.z && u.z[0].k === 'knee'), backZ = (d, u) => deep(d, u) - 52;
function plinth(d) {
  const sd = sides(d), L = [], X = [], to = (r, p) => { const F = frame(d, r), o = F.map(0, 0), e = F.map(1, 0), z = F.map(0, 1), a = p[0] - o[0], b = p[1] - o[1]; return [a * (e[0] - o[0]) + b * (e[1] - o[1]), a * (z[0] - o[0]) + b * (z[1] - o[1])]; };
  const lows = {}; Object.keys(d.runs).forEach(r => { lows[r] = place(d, r, 'low'); });
  if (!d.bare) Object.keys(d.runs).forEach(r => { if (!isS(r)) ['l', 'r'].forEach(z => { const k = tuck(d, r, z), p = k && k.corner && lows[r].find(q => plinthOn(q.u) && Math.abs((z === 'l' ? q.x : q.x + q.w) - k.x) < 3); if (!p) return; const c = (lows[k.r] || []).filter(q => isCorner(q.u)).find(q => { const e = openEnd(d, { u: q.u, r: k.r, row: 'low', x: q.x }), u = to(k.r, frame(d, r).map(k.x, 0))[0]; return Math.abs(u - (e === 'l' ? q.x + q.w : q.x)) < 6; }); if (c) X.push({ r, z, id: p.u.id, by: c.u.id, e: Math.max(0, CO - backZ(d, c.u) - PLT), zb: backZ(d, p.u) }); }); });
  const cap = item(d.plinth) ? STICK : 2400;
  for (const r of Object.keys(d.runs)) {
    const I = lows[r], S = []; I.forEach((p, i) => { if (!plinthOn(p.u)) return; const z = backZ(d, p.u), q = S[S.length - 1]; if (q && q.i1 === i - 1 && Math.abs(q.z - z) < 12 && Math.abs(q.x1 - p.x) < 3) { q.x1 = p.x + p.w; q.i1 = i; } else S.push({ z, x0: p.x, x1: p.x + p.w, i0: i, i1: i }); });
    S.forEach(q => {
      const T2 = []; ['l', 'r'].forEach(k => {
        const p = I[k === 'l' ? q.i0 : q.i1], n = I[k === 'l' ? q.i0 - 1 : q.i1 + 1], g = k === 'l' ? 1 : -1, key = k === 'l' ? 'x0' : 'x1', m = X.find(v => v.r === r && v.z === k && v.id === p.u.id), c = X.find(v => v.by === p.u.id && openEnd(d, { u: p.u, r, row: 'low', x: p.x }) !== k);
        if (m) { q[key] -= g * m.e; q[k] = 'meet'; return; } if (c) { q[key] += g * c.zb; q[k] = 'in'; return; }
        const e = sd[p.u.id] || {}; if (e['f' + k] || e['x' + k]) { q[key] += endOf(d, r, p.u, e)[k] === 'ext' ? 0 : g * T; q[k] = 'side'; q.dn = (q.dn || 0) + 1; return; }
        if (e['t' + k]) { q[key] += g * PLE; T2.push({ r, k: 'turn', s: k, x: q[key], z0: 0, z1: q.z, uid: p.u.id }); q[k] = 'turn'; return; }
        if (n && plinthOn(n.u) && Math.abs(n.x + (k === 'l' ? n.w : 0) - q[key]) < 3 && q.z - backZ(d, n.u) >= 12) { T2.push({ r, k: 'step', s: k, x: q[key], z0: backZ(d, n.u) + PLT, z1: q.z, uid: p.u.id }); q[k] = 'turn'; } else q[k] = 'end'; });
      let a = q.x0; while (q.x1 - a > cap + 1) { const e = I.map(p => p.x + p.w).filter(v => v > a + 300 && v <= a + cap && v < q.x1 - 150).pop() || a + cap; L.push({ r, k: 'front', x0: a, x1: e, z: q.z, l: a === q.x0 ? q.l : 'join', r1: 'join' }); a = e; } L.push({ r, k: 'front', x0: a, x1: q.x1, z: q.z, l: a === q.x0 ? q.l : 'join', r1: q.r }); L.push(...T2);
    });
    if (r === 'S' && I.some(p => !isGap(p.u))) { let a = 0; const e = d.runs.S.len; while (a < e - 1) { const b = Math.min(e, a + cap); L.push({ r, k: 'back', x0: a, x1: b, z: 34, l: a ? 'join' : 'end', r1: b < e ? 'join' : 'end' }); a = b; } }
    if (isF(r)) skins(d, r).filter(q => q.k === 'back').forEach(q => { // between the end panels that stand on the floor, not through them
      const U1 = I.filter(p => !isGap(p.u) && p.x + p.w > q.x + 2 && p.x < q.x + q.w - 2), in1 = (p, k) => { const e = p && sd[p.u.id] || {}; return p && (e['f' + k] || e['x' + k]) ? endOf(d, r, p.u, e)[k] === 'ext' ? 0 : T : null; }, l0 = in1(U1[0], 'l'), r0 = in1(U1[U1.length - 1], 'r'), a0 = l0 == null ? q.x : Math.max(q.x, U1[0].x + l0), e = r0 == null ? q.x + q.w : Math.min(q.x + q.w, U1[U1.length - 1].x + U1[U1.length - 1].w - r0); let a = a0; while (a < e - 1) { const b = Math.min(e, a + cap); L.push({ r, k: 'back', x0: a, x1: b, z: 34, l: a > a0 ? 'join' : 'end', r1: b < e ? 'join' : 'end' }); a = b; } });
  }
  L.forEach((q, i) => { q.len = Math.round(q.k === 'front' || q.k === 'back' ? q.x1 - q.x0 : q.z1 - q.z0); q.code = 'P-' + String(i + 1).padStart(2, '0'); }); const P = L.filter(q => q.len > 5), B = [];
  P.slice().sort((a, b) => b.len - a.len).forEach(q => { const b = B.find(v => v.use + q.len + 4 <= STICK); if (b) { b.P.push(q); b.use += q.len + 4; } else B.push({ P: [q], use: q.len }); });
  return { P, sticks: B, len: P.reduce((a, q) => a + q.len, 0), out: P.filter(q => q.k === 'turn' || q.k === 'step').length, turn: P.filter(q => q.k === 'turn').length, down: Object.values(lows).flat().reduce((a, p) => { const q = sd[p.u.id] || {}; return a + (q.fl || 0) + (q.fr || 0) + (q.xl || 0) + (q.xr || 0); }, 0), inn: X.length, join: P.filter(q => q.l === 'join').length, clips: P.reduce((a, q) => a + (q.k === 'step' ? 1 : Math.max(2, Math.ceil(q.len / 600))), 0) };
}
/* ---------- what closes the space over the units: d.crown = 'fil' a board up to the ceiling, 'cor' a cornice, 'cof' both. Pieces along each wall, met at the corners like the plinth ----------
   the board stands in line with the doors; the cornice leans 60 out of them and is 80 high */
const CRN = { h: 80, p: 60, stick: 2400, pts: [[0, 0], [8, 0], [8, 14], [20, 22], [30, 34], [42, 50], [52, 58], [52, 68], [60, 68], [60, 80], [0, 80]] };
function crown(d) {
  const kind = d.crown || '', out = { P: [], V: [], kind, bad: [], sticks: 0, len: 0, out: 0, inn: 0 }; if (!kind || d.bare) return out; const sd = sides(d), S = [], roof = d.room.h - 2;
  for (const r of Object.keys(d.runs)) { if (isS(r)) continue; const I = place(d, r, 'low').filter(p => !isGap(p.u) && isTall(p.u)).concat(place(d, r, 'up').filter(p => !isGap(p.u))).sort((a, b) => a.x - b.x); let q = null;
    I.forEach(p => { const e = sd[p.u.id] || {}, en = e.fl || e.fr || e.xl || e.xr ? endOf(d, r, p.u, e) : {}, x0 = p.x - (en.l === 'ext' ? T : 0), x1 = p.x + p.w + (en.r === 'ext' ? T : 0), z = deep(d, p.u) + 20, y = topU(d, p.u); if (q && Math.abs(q.z - z) < 6 && Math.abs(q.y - y) < 6 && x0 - q.x1 < 26) { q.x1 = Math.max(q.x1, x1); q.J.push(p.x); q.sr = !!(e.r || e.fr || e.xr); q.ids.push(p.u.id); return; } q = { r, x0, x1, z, y, sl: !!(e.l || e.fl || e.xl), sr: !!(e.r || e.fr || e.xr), J: [], ids: [p.u.id], m: TY[p.u.t].row === 'up' ? d.m.wall : d.m.tall }; S.push(q); }); }
  const pt = (r, x, z) => frame(d, r).map(x, z), loc = (r, p) => { const F = frame(d, r), o = F.map(0, 0), e = F.map(1, 0), z = F.map(0, 1), a = p[0] - o[0], b = p[1] - o[1]; return [a * (e[0] - o[0]) + b * (e[1] - o[1]), a * (z[0] - o[0]) + b * (z[1] - o[1])]; }, dir = r => { const F = frame(d, r), a = F.map(0, 0), b = F.map(1, 0); return [b[0] - a[0], b[1] - a[1]]; };
  S.forEach(q => { const space = d.room.h - q.y; if (kind === 'cor' ? space < CRN.h + 3 : kind === 'cof' ? space < CRN.h + 20 : space < 25) { q.no = 1; out.bad.push(q); } });
  const L = S.filter(q => !q.no); L.forEach(q => ['l', 'r'].forEach(k => {
    const s = k === 'l' ? -1 : 1, key = k === 'l' ? 'x0' : 'x1', len = d.runs[q.r].len; let m = null;
    L.forEach(o => { if (o.r === q.r || o.y < q.y - 6) return; const D = dir(q.r), a = loc(o.r, pt(q.r, q[key], q.z)), b = loc(o.r, pt(q.r, q[key] + 100, q.z)), vz = (b[1] - a[1]) / 100, vx = (b[0] - a[0]) / 100; if (Math.abs(vz) < .2) return; const t = (o.z - a[1]) / vz, X = a[0] + vx * t; if (a[1] > o.z + 160 || a[1] < -60 || s * t > 160 || X < o.x0 - 160 || X > o.x1 + 160) return; if (!m || s * t < s * m.t) m = { t, o, c: Math.abs(vx) }; });
    if (m && s * m.t > -(q.x1 - q.x0) + 20) { q['e' + k] = 'in'; q['t' + k] = q[key] + m.t; return; }
    const n = L.concat(S).find(o => o !== q && o.r === q.r && Math.abs((k === 'l' ? o.x1 : o.x0) - q[key]) < 26 && !o.no), wall = !q['s' + k] && (k === 'l' ? q[key] : len - q[key]) < 30;
    if (n && n.y > q.y + 6) q['e' + k] = 'butt'; else if (n && Math.abs(n.y - q.y) < 6 && n.z > q.z) q['e' + k] = 'butt'; else if (n && Math.abs(n.y - q.y) < 6) { q['e' + k] = 'out'; q['z' + k] = n.z; } else if (wall && !n) q['e' + k] = 'wall'; else { q['e' + k] = 'out'; q['z' + k] = 0; }
  }));
  L.forEach(q => { ['l', 'r'].forEach(k => { if (q['t' + k] != null) q[k === 'l' ? 'x0' : 'x1'] = q['t' + k]; }); const lay = []; if (kind !== 'cor') lay.push({ t: 'fil', y: q.y, h: Math.round(roof - q.y) }); if (kind !== 'fil') lay.push({ t: 'cor', y: kind === 'cof' ? d.room.h - CRN.h : q.y, h: CRN.h });
    lay.forEach(v => { const cap = v.t === 'cor' ? CRN.stick : 2380; let a = q.x0; const add = (x0, x1, l, r1) => out.P.push({ t: v.t, k: 'front', r: q.r, x0, x1, z: q.z, y: v.y, h: v.h, l, r1, m: q.m, ids: q.ids }); while (q.x1 - a > cap + 1) { const e = q.J.filter(j => j > a + 300 && j <= a + cap && j < q.x1 - 200).pop() || a + cap; add(a, e, a === q.x0 ? q.el : 'join', 'join'); a = e; } add(a, q.x1, a === q.x0 ? q.el : 'join', q.er); ['l', 'r'].forEach(k => { if (q['e' + k] === 'out') out.P.push({ t: v.t, k: 'ret', s: k, r: q.r, x: k === 'l' ? q.x0 : q.x1, z0: q['z' + k] || 0, z1: q.z, y: v.y, h: v.h, m: q.m, ids: q.ids }); }); }); });
  const out1 = (q, e) => q.t === 'cor' && e === 'out' ? CRN.p : 0; out.P.forEach((q, i) => { q.len = Math.round(q.k === 'front' ? q.x1 - q.x0 + out1(q, q.l) + out1(q, q.r1) : q.z1 - q.z0 + (q.t === 'cor' ? CRN.p : -(q.t === 'fil' ? T : 0))); q.code = 'C-' + String(i + 1).padStart(2, '0'); });
  const B = []; out.P.filter(q => q.t === 'cor').sort((a, b) => b.len - a.len).forEach(q => { const i = B.findIndex(b => b + q.len + 6 <= CRN.stick + 60); if (i >= 0) B[i] += q.len + 6; else B.push(q.len); }); out.sticks = B.length; out.len = out.P.filter(q => q.t === 'cor').reduce((a, q) => a + q.len, 0); out.out = out.P.filter(q => q.k === 'ret').length; out.inn = L.filter(q => q.el === 'in' || q.er === 'in').length; out.B = battens(d, out); if (kind !== 'cor') each(d, (u, r, row, x) => { if (u.t !== 'fridge') return; const p = out.P.find(q => q.t === 'fil' && q.k === 'front' && q.ids.includes(u.id)); if (p) { const h = Math.min(60, p.h - 60); if (h > 20) out.V.push({ r, x: x + u.w / 2 - 250, y: p.y + (p.h - h) / 2, z: p.z, w: 500, h }); } }); return out;
}
/* what holds it: a batten 60 x 18 on the units, one under the ceiling, posts between them when it is tall. x, y, z are the low corner on the wall */
function battens(d, c) {
  const B = []; c.P.forEach(q => { if (c.kind === 'cof' && q.t === 'cor') return; const fil = q.t === 'fil', fr = q.k === 'front', in0 = fil ? T : 0, z = q.z - in0 - T, x = q.s === 'l' ? q.x + in0 : q.x - in0 - T, a = fr ? q.x0 + (q.l === 'out' ? in0 + T : 2) : q.z0 + 2, b = fr ? q.x1 - (q.r1 === 'out' ? in0 + T : 2) : q.z1 - in0 - T, l = Math.round(b - a); if (l < 60) return; const put = (y, h, s, w) => B.push(fr ? { r: q.r, x: a + s, y, z, w, h, d: T, l: Math.max(w, h) } : { r: q.r, x, y, z: a + s, w: T, h, d: w, l: Math.max(w, h) });
    put(q.y, 60, 0, l); B[B.length - 1].k = 'low'; if (!fil) return; const y1 = d.room.h - 60; if (y1 - q.y < 70) return; put(y1, 60, 0, l); B[B.length - 1].k = 'top'; if (q.h > 300) { const n = Math.max(2, Math.ceil(l / 600) + 1); for (let i = 0; i < n; i++) { put(q.y + 60, y1 - q.y - 60, (l - 60) * i / (n - 1), 60); B[B.length - 1].k = 'post'; } } });
  return B;
}
/* where the legs stand under a unit: behind the plinth, in from an open side */
function legs(d, u, sd) { if (!plinthOn(u) || u.t === 'dw' || /^[uw]?fill$/.test(u.t)) return []; const z = [70, backZ(d, u) - 32], m = k => sd && sd['t' + k] ? PLE + PLT + 32 : sd && sd['f' + k] ? T + 60 : 60, a = m('l'), b = u.w - m('r'), n = u.w > 1600 ? 4 : u.w > 900 ? 3 : 2; return u.w < 200 ? z.map(q => [u.w / 2, q]) : Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1)).flatMap(x => z.map(q => [x, q])); }

/* ---------- cut list and hardware ---------- */
const R0 = (d, r) => d.runs[r].len;
function parts(d) {
  const P = [], H = {}, sd = sides(d), U = {}; let no = 0;
  const runLen = { top: 0, plinth: 0, splash: 0 };
  each(d, (u, r, row, x) => {
    if (isGap(u)) return; no++; const name = `${r[0]}${no}`; u.no = name; const O = panels(d, r, u, sd[u.id]), hw = unitHw(d, u, O), L = []; U[u.id] = O; O.hw = hw; O.L = L; O.sd = O.sd || {}; if ((O.sd.xl || O.sd.xr) && row === 'low' && !isTall(u) && !dress(d)) runLen.top += T * ((O.sd.xl || 0) + (O.sd.xr || 0));
    O.P.flatMap(p => { if (p.nc) return []; if (p.gw) return glassPieces(p, O.F[p.fi]); const s = p.k === 'front' && p.fi != null ? faceOf(d, u, O.F[p.fi]) : null; return s ? facePieces(p, s, O.F[p.fi]) : [p]; }).forEach(p => { const c = p.c || 1, e = L.find(q => q.n === p.n && q.a === p.a && q.b === p.b && q.m === p.m && q.col === p.col && q.th === p.th && q.et === p.et && !q.gr === !p.gr && q.ed.join() === p.ed.join()); if (e) { e.q += c; e.e += Math.round(p.e); if (p.i != null) e.ids.push(p.i); } else L.push({ u: name, uid: u.id, un: label(d, u), n: p.n, a: p.a, b: p.b, q: c, cutout: p.cutout, col: p.col, fs: p.fs, m: p.m, e: Math.round(p.e), th: p.th, ed: p.ed, et: p.et, gr: p.gr, gh: p.gh, k: p.k, ids: p.i == null ? [] : [p.i] }); });
    L.forEach((q, i) => { q.no = i + 1; q.code = `${name}-${String(i + 1).padStart(2, '0')}`; }); P.push(...L); hw.forEach(h => { const k = h.id + '|' + (h.n || ''); (H[k] = H[k] || { id: h.id, q: 0, n: h.n }).q += h.q; });
  });
  Object.keys(H).forEach(k => { const h = H[k]; delete H[k]; H[k === h.id + '|' ? h.id : k] = h; if (h.n === 'rod') { const l = Object.values(U).flatMap(O => O.R).filter(q => q.k === 'rod').map(q => q.l).sort((a, b) => b - a), B = []; l.forEach(v => { const b = B.find(q => q + v + 5 <= 3000); if (b != null) B[B.indexOf(b)] += v + 5; else B.push(v + 5); }); h.q = B.length; h.n = `${(l.reduce((a, v) => a + v, 0) / 1000).toFixed(1)} متر`; } });
  { const M = {}; each(d, (u, r, row) => { const id = u.hd != null ? u.hd : d.handle, G = item(id); if (!G || G.k !== 'gola') return; let m = 0; if (cust(u) && row === 'low' && !isTall(u)) m = fronts(d, r, u).filter(q => !q.inn && ['door', 'glass', 'drawer'].includes(q.k)).reduce((s, q) => s + q.w + GAP, 0); else if (!cust(u) && row === 'low' && !isTall(u) && u.t !== 'fill' && u.t !== 'sp') m = u.w * (u.t === 'draw' ? (u.n || 3) : 1); M[id] = (M[id] || 0) + m; }); const G = item(d.handle); if (G && G.k === 'gola' && !(d.handle in M)) M[d.handle] = 0; Object.keys(M).forEach(id => { H[id] = { id, q: Math.ceil(M[id] / 4100), n: `${(M[id] / 1000).toFixed(1)} متر` }; }); }
  for (const r of Object.keys(d.runs)) { const L = d.runs[r].low.filter(u => !isTall(u) && !isGap(u)); runLen.top += sum(L);  if (!isS(r) && L.length) runLen.splash += sum(L) + (d.fp ? ['l', 'r'].reduce((m, z) => { const k = tuck(d, r, z), q = k && place(d, r, 'low').find(p => !isGap(p.u) && Math.abs((z === 'l' ? p.x : p.x + p.w) - k.x) < 3); return m + (q ? z === 'l' ? k.x : R0(d, r) - k.x : 0); }, 0) : r === 'B' || r === 'C' ? CO : 0); }
  const PLN = plinth(d); runLen.plinth = PLN.len;
  if (item(d.plinth) && runLen.plinth) H[d.plinth] = { id: d.plinth, q: PLN.sticks.length, n: `${(runLen.plinth / 1000).toFixed(1)} متر` };
  else PLN.P.forEach(q => P.push({ u: '—', un: 'وزرة', n: 'وزرة', a: q.len, b: 98, q: 1, m: d.m.base, e: q.len, th: T, ed: [1, 0], et: 2, code: q.code }));
  const CR = crown(d); CR.P.forEach(q => { if (q.t === 'fil') P.push({ u: '—', un: 'تقفيل', n: q.k === 'ret' ? 'تقفيل سقف، جنب' : 'تقفيل سقف', a: q.len, b: Math.round(d.room.h - q.y + 10), site: 1, q: 1, m: q.m, e: q.len, th: T, ed: [1, 0], et: 2, gh: 1, code: q.code }); }); { const G = {}; (CR.B || []).forEach(b => { const n = b.k === 'post' ? 'قايم كادر التقفيل' : 'مدادة كادر التقفيل', l = Math.round(b.l), k = n + l; (G[k] = G[k] || { u: '—', un: 'تقفيل', n, a: l, b: 60, q: 0, m: d.m.body, e: 0, th: T, ed: [0, 0], et: 0 }).q++; }); Object.values(G).forEach((g, i) => { g.code = 'CB-' + String(i + 1).padStart(2, '0'); P.push(g); }); }
  const BT = under(d); BT.P.forEach(q => { const ed = [1, q.n]; P.push({ u: '—', un: 'بطنية', n: 'بطنية عريضة', a: q.len, b: Math.round(q.z), q: BT.th / T, m: q.m, e: (q.len + q.n * q.z) * BT.th / T, th: T, ed, et: 2, gh: 1, code: q.code }); });
  if (H.__hc) { const h = cornerHinge(d); H[h.id] = { id: h.id, q: H.__hc.q }; delete H.__hc; }
  let xn = 0; const xp = (n, a, b, q, m) => P.push({ u: '—', un: n.split(' ')[0], n, a: Math.round(a), b: Math.round(b), q, m, e: Math.round((a + b) * 2 * q), th: T, ed: [2, 2], et: 2, code: `X-${String(++xn).padStart(2, '0')}` });
  if (has(d, 'S') && d.runs.S.low.some(u => !isGap(u))) { xp('ضهر الجزيرة', d.runs.S.len, CH, 1, d.m.base); xp('جنب الجزيرة', CH + PL, DB + 20, 2, d.m.base); }
  Object.keys(d.runs).filter(isF).forEach(r => skins(d, r).forEach(q => xp('ضهر مجموعة حرة', q.t ? q.h : q.w, q.t ? q.w : q.h, 1, q.m)));
  if (d.fp) Object.keys(d.runs).forEach(r => { if (!isS(r)) ['l', 'r'].forEach(z => { const on = (k, row) => k && k.corner && place(d, r, row).some(p => !isGap(p.u) && p.u.t !== 'hood' && Math.abs((z === 'l' ? p.x : p.x + p.w) - k.x) < 3); if (on(tuck(d, r, z), 'low') && !place(d, r, 'low').some(p => p.u.t === 'lcb' && p.u.cs === z)) xp('تكملة ركنة', dress(d) ? topY(d) - PL : CH, CO - DT + 20, 1, dress(d) ? d.m.tall : d.m.base); if (!dress(d) && on(tuck(d, r, z, 'up'), 'up')) xp('تكملة ركنة علوي', topY(d) - UB + batT(d), CU - DW, 1, d.m.wall); }); }); else ['B', 'C'].forEach(r => { if (!has(d, r)) return; const q = d.runs[r].low, k = d.runs[r].up || [], e = r === 'C' ? 0 : 1, n1 = q[e ? q.length - 1 : 0]; if (n1 && !isGap(n1) && n1.t !== 'lcb' && d.runs.A && d.runs.A.low.some(isCorner)) xp('تكملة ركنة', dress(d) ? topY(d) - PL : CH, CO - DT + 20, 1, dress(d) ? d.m.tall : d.m.base); const c = k.length && k[e ? k.length - 1 : 0]; if (c && !['gap', 'hood'].includes(c.t)) xp('تكملة ركنة علوي', topY(d) - UB + batT(d), CU - DW, 1, d.m.wall); });
  P.forEach(p => { [p.ca, p.cb] = cutOf(d, p); });
  ledHw(d).forEach(h => { if (item(h.id)) H[h.id] = h; });
  const area = {}, edge = {}; P.forEach(p => { const k = p.m + '|' + p.th; area[k] = (area[k] || 0) + p.a * p.b * p.q / 1e6; edge[p.m] = (edge[p.m] || 0) + p.e / 1000; });
  { const rowOf = {}, on = row => { const k = (d.fs || {})[row] || ''; return !!FACE[k] && !(k === 'shk' && d.fsm === 'five'); }, col = { low: d.m.base, up: d.m.wall, tall: d.m.tall }, pc = new Set(P.filter(p => p.m === MDF.id).map(p => p.col)); each(d, u => { rowOf[u.id] = u; }); const turn = p => { p.col = p.m; p.m = MDF.id; p.e = 0; p.ed = [0, 0]; p.et = 0; };
    P.forEach(p => { if (p.m === MDF.id || p.th !== T || !pc.has(p.m)) return; const u = p.uid && rowOf[p.uid]; if (u) { const own = u.m || col[TY[u.t].row], k = faceK(d, u); if (p.m === own && k && !(k === 'shk' && d.fsm === 'five') && (p.k === 'front' || /ظاهر|ديكور/.test(p.n))) turn(p); return; } if (/تقفيل سقف|الجزيرة|حرة|تكملة ركنة|^وزرة/.test(p.n)) { const row = /علوي/.test(p.n) ? 'up' : /سقف/.test(p.n) ? p.m === col.up && on('up') ? 'up' : 'tall' : dress(d) ? 'tall' : 'low'; if (on(row)) turn(p); } }); P.forEach(p => { [p.ca, p.cb] = cutOf(d, p); }); }
  const paint = {}; P.forEach(p => { if (p.m === MDF.id) paint[p.col] = (paint[p.col] || 0) + (2 * p.a * p.b + 2 * (p.a + p.b) * p.th) * p.q / 1e6; });
  return { cr: CR, bt: BT, paint, P, H: Object.values(H), area, edge, len: runLen, units: no, U, pl: PLN };
}

/* ---------- a fresh kitchen ---------- */
/* what a unit is called on the lists: a dressing unit by what is inside it */
function label(d, u) {
  if (cust(u)) return u.nm || TY[u.t].n; if (u.t === 'slide') return `جرّار ${u.lv || 2} ضلف`; if (u.t === 'wcorner') return 'ركنة دريسنج'; if (u.t !== 'ward') return TY[u.t].n; const Z = zones(d, u)[0].Z, L = [], c = k => Z.filter(z => z.k === k); if (Z[0].k === 'knee') return 'تسريحة'; if (skin(d, u) === 'mir' && Z.length === 1) return 'دولاب بمراية';
  const h = c('hang'); if (h.length > 1) L.push('تعليق دورين'); else if (h.length) L.push(h[0].h >= 1400 ? 'تعليق طويل' : 'تعليق'); const g = c('draw').reduce((s, z) => s + (z.n || 3), 0); if (g) L.push(g === 1 ? 'درج' : g === 2 ? 'درجين' : g + ' أدراج'); if (c('trs').length) L.push('بناطيل'); if (c('shoe').length) L.push('جزم'); if (c('mir').length) L.push('مراية'); if (c('shelf').some(z => z.n)) L.push('رفوف'); return L.slice(0, 3).join(' و') || 'وحدة دريسنج';
}
const number = d => { let n = 0; each(d, (u, r) => { if (isGap(u)) delete u.no; else u.no = r[0] + ++n; }); };
function blank(o) {
  return Object.assign({ v: 1, id: 'k' + Date.now().toString(36), name: 'مطبخ جديد', client: '', shape: 'L', side: 'R', isl: 0, aisle: 1100, room: { w: 3600, d: 3000, h: 2700 }, lenB: 2600, lenC: 2600, lenS: 1800,
    win: { on: 1, wall: 'A', x: 1500, w: 1200, h: 1100, sill: 1050 }, wallH: 900, ups: 'full', fridge: 'fridge', handle: '54111', hinge: '', runner: '30303', lift: '74387', plinth: '54064', sink: '', tap: '', led: 1, kind: 'kit', auto: 1, robe: 2400, wf: 'open', rod: 'rm_1611', slide: '28224', joint: 'screw', jv: 2, scr: 'c', gd: 'h', pm: 0, by: 'cnc', pins: [],
    m: { base: '', wall: '', tall: '', top: '', splash: '', body: '', floor: '' }, runs: {} }, o || {});
}
/* ---------- the face of a door: d.fs = { low, up, tall }, u.fs = this unit's own. fw = width of the frame, dp = how deep, p = step of the lines. dp leaves enough board behind a 13 mm hinge cup ---------- */
const FACE = { shk: { n: 'شيكر', fw: 70, dp: 6 }, slm: { n: 'شيكر رفيع', fw: 20, dp: 3 }, pan: { n: 'بانوه', fw: 70, dp: 8 }, vgr: { n: 'فريزة طولي', p: 100, dp: 3 }, flt: { n: 'ريش', p: 20, dp: 3 } };
const faceK = (d, u) => { const k = u.fs != null ? u.fs : (d.fs || {})[TY[u.t].row] || ''; return FACE[k] ? k : ''; };
function faceOf(d, u, f) { // what is cut into this front, or null when it stays plain
  if (!['door', 'drawer', 'flap', 'pull', 'flapup', 'tilt'].includes(f.k) || f.mir || f.gz) return null; const k = faceK(d, u), q = FACE[k]; if (!k) return null; const s = Math.min(f.w, f.h); let fw = q.fw || 0; if (k === 'shk' || k === 'pan') { const hinged = f.k === 'door'; fw = s >= (hinged ? 230 : 300) ? 70 : s >= 190 ? 55 : 0; if (hinged && fw === 55 && d.fsm === 'five' && k === 'shk') fw = 0; if (!fw) return null; } if (k === 'slm' && s < 90 || !fw && f.w < 130) return null;
  const five = k === 'shk' && d.fsm === 'five', mid = (k === 'shk' || k === 'pan') && f.h > 1500 ? [Math.round(f.h / 2 - fw / 2)] : [], Y = [fw, ...mid.flatMap(m => [m, m + fw]), f.h - fw], O = []; if (fw) for (let i = 0; i < Y.length; i += 2) O.push([fw, Y[i], f.w - 2 * fw, Y[i + 1] - Y[i]]); const n = q.p ? Math.max(2, Math.round(f.w / q.p)) : 0; return { k, n: q.n, fw, dp: q.dp, mid, O, five, c: n, p: n ? f.w / n : 0 }; }
const MDF = { id: 'mdf', code: 'MDF', n: 'MDF خام للدهان', k: 'solid', c: '#c9a57b', s: '' };
/* a styled front on the cut list: one raw MDF piece for the router and the paint, or a frame of four with a thin panel in its groove */
function facePieces(p, s, f) {
  if (!s) return [p]; if (!s.five) return [Object.assign({}, p, { n: `${p.n} ${s.n}`, m: MDF.id, col: p.m, e: 0, ed: [0, 0], et: 0, gh: 0, fs: s.k })]; const w = f.w, h = f.h, fw = s.fw, in1 = w - 2 * fw, q = (n, a, b, c, th, ed, x) => Object.assign({}, p, { n: `${n} ${p.n}`, a, b, th, ed, e: (ed[0] * a + ed[1] * b) * c, gh: 0, i: null, fs: s.k, c }, x);
  return [q('قايم شيكر', h, fw, 2, T, [2, 2], { i: p.i }), q('عارضة شيكر', in1, fw, 2 + s.mid.length, T, [2, 0], { gh: 1 }), ...s.O.map(o => q('حشو شيكر', o[3] + 18, o[2] + 18, 1, 8, [0, 0], { et: 0 }))];
}
function glassPieces(p, f) { const fw = GFR.wd.w, w = f.w, h = f.h, in1 = w - 2 * fw, q = (n, a, b, c, th, ed, x) => Object.assign({}, p, { n, a: Math.round(a), b: Math.round(b), th, ed, e: (ed[0] * a + ed[1] * b) * c, i: null, gh: 0, c }, x);
  return [q('قايم إطار زجاج ' + p.n, h, fw, 2, T, [2, 2], { i: p.i }), q('عارضة إطار زجاج ' + p.n, in1, fw, 2, T, [2, 0], { gh: 1 }), q(`لوح زجاج ${GLZ[f.gt].n}، في فرزة 10 × 10`, h - 2 * fw + 16, in1 + 16, 1, 4, [0, 0], { m: 'glass', et: 0 })]; }
/* ---------- light strips: every one on its wall, in millimetres. d.led = under the wall units; d.lit = { in: inside what is open or glass, pl: under the base units, top: over the wall units }; u.lit = this unit's own choice ---------- */
const litCan = (d, u) => !isGap(u) && !['corner', 'ucorner', 'wcorner', 'dw', 'fill', 'wfill', 'ufill', 'ffree', 'fridge', 'hood', 'sink', 'hob', 'cargo', 'draw', 'oven', 'slide', 'flip', 'lcb'].includes(u.t);
const litOn = (d, u) => litCan(d, u) && (u.lit != null ? !!u.lit : !!(d.lit || {}).in && (['uopen', 'open'].includes(u.t) || u.t === 'glass' && u.fk !== 'wd' && u.fk !== 'mir' || u.fk === 'gl' || (u.z || u.cols) && ['open', 'glass'].includes(skin(d, u)) || !!u.g && plot(d, u).cells.some(c => !['l', 'r', '2', 'up'].includes(c.n && c.n.f))));
function leds(d) {
  let BT = null; const L = [], q = d.lit || {}, hot = u => !isGap(u) && u.t !== 'hood';
  for (const r of Object.keys(d.runs)) { const low = place(d, r, 'low'), up = place(d, r, 'up');
    if (d.led && batOn(d) && r !== 'S') (BT = BT || under(d)).P.filter(q => q.r === r).forEach(q => (d.bat.led || 'f').split('').forEach(k => L.push({ k: 'under', r, id: q.ids[0], x: q.x0 + 20, y: q.y - 1, z: k === 'f' ? q.z - 32 : 27, l: q.len - 40, at: k }))); else if (d.led && r !== 'S' && !dress(d)) up.forEach(p => { if (hot(p.u)) L.push({ k: 'under', r, id: p.u.id, x: p.x + 20, y: UB - 8, z: (item(p.u.acc) || {}).bo ? deep(d, p.u) - 26 : 60, l: p.w - 40 }); });
    if (q.top && r !== 'S') up.concat(low.filter(p => isTall(p.u) && p.u.t !== 'ffree')).forEach(p => { if (hot(p.u) && !['fil', 'cof'].includes(d.crown) && d.room.h - topU(d, p.u) > 120) L.push({ k: 'top', r, id: p.u.id, x: p.x + 10, y: topU(d, p.u) + 4, z: 60, l: p.w - 20 }); });
    if (q.pl) low.forEach(p => { if (!isGap(p.u) && !['fill', 'wfill', 'ufill', 'ffree'].includes(p.u.t)) { const z = deep(d, p.u) - 20, h = isCorner(p.u) && !d.bare ? hideSide(d, r, p.u) : p.u.t === 'lcb' ? '-' + p.u.cs : '', cut = h === 'l' || h === 'r' ? z + 3 : 0, more = h[0] === '-' ? CO - z - 5 : 0; L.push({ k: 'pl', r, id: p.u.id, x: p.x + 5 + (h === 'l' ? cut : 0) - (h === '-l' ? more : 0), y: baseY(d, p.u) - 8, z, l: p.w - 10 - cut + more }); } });   // round an inner corner the strip follows what is seen of the plinth
    low.concat(up).forEach(p => { if (!litOn(d, p.u)) return; const u = p.u, y0 = baseY(d, u) + T, y1 = topU(d, u) - T, D = deep(d, u) - 14, C = u.g ? [{ x: T, w: u.w - 2 * T }] : u.z || u.cols ? zones(d, u) : [{ x: T, w: u.w - 2 * T }]; C.forEach(c => [c.x + 2, c.x + c.w - 2].forEach((x, i) => L.push({ k: 'in', r, id: u.id, x: p.x + x, y: y0 + 25, z: D, l: y1 - y0 - 50, v: 1, s: i ? -1 : 1, box: [p.x + c.x - 2, y0 - 4, 0, p.x + c.x + c.w + 2, y1 + 4, D + 26] }))); });
  }
  return L;
}
/* what the strips need from the supplier: 9.6 W a metre, a transformer filled to 80 %, sticks of 3 m, reels of 5 m */
function ledHw(d) { const L = leds(d), H = []; if (!L.length) return H; const m = k => L.filter(q => k.includes(q.k)).reduce((a, q) => a + q.l, 0) / 1000, sticks = k => { const B = []; L.filter(q => k.includes(q.k)).flatMap(q => { const o = []; let l = q.l; while (l > 0) { o.push(Math.min(3000, l)); l -= 3000; } return o; }).sort((a, b) => b - a).forEach(v => { const i = B.findIndex(b => b + v + 4 <= 3000); if (i >= 0) B[i] += v + 4; else B.push(v); }); return B.length; }, f = ['under', 'pl', 'top'], a = m(f), b = m(['in']), t = a + b; if (a) H.push({ id: 'rm_1724', q: sticks(f), n: `${a.toFixed(1)} متر` }); if (b) H.push({ id: 'rm_1725', q: sticks(['in']), n: `${b.toFixed(1)} متر` }); H.push({ id: 'rm_1762', q: Math.ceil(t / 5), n: `${t.toFixed(1)} متر` }); let w = t * 9.6 / .8; const S = [['rm_1770', 300], ['rm_1769', 200], ['rm_1768', 150], ['rm_1767', 100], ['rm_1766', 60]], N = {}; while (w > 0) { const s = S.slice().reverse().find(q => q[1] >= w) || S[0]; N[s[0]] = (N[s[0]] || 0) + 1; w -= s[1]; } Object.keys(N).forEach(k => H.push({ id: k, q: N[k] })); const inn = new Set(L.filter(q => q.k === 'in').map(q => q.id)), sw = ['under', 'pl', 'top'].filter(k => L.some(q => q.k === k)).length; H.push({ id: 'rm_1771', q: sw + (inn.size ? 1 : 0) }); H.push({ id: 'rm_1772', q: L.length }); return H; }
const fixTxt = i => { const f = i.f || {}; return f.on ? `بيتثبت في ${f.on}.${f.cl ? ` الخلوص: ${f.cl}.` : ''}${f.ask ? ' المقاس تقديري، راجعه على ورقة المورد.' : ''}` : 'حسب مقاس الوحدة'; };
const ordTxt = i => ((i || {}).f || {}).ord || '';
/* who sells an item. Blum has two dealers in Egypt (blum.com): Tarek El Sallab and MTC, so they stand beside whoever lists it */
const supOf = i => { const S = CAT.sup || {}, n = S[i.sp] || ''; return i.b === 'blum' && !['bd', 'sl'].includes(i.sp) && n ? `${n}، أو طارق السلاب أو MTC` : i.sp === 'sl' ? `${n}، أو MTC` : n; };
const API = { supOf, openA, boxesAt, dU, GLZ, GFR, glOf, canFk, fkOf, isGl, glName, FKS, doorHinge, hkOf, WIDE, ptSet, ptBad, ptNew, PTK, spec, mark, unmark, wear, slit, batOn, batT, batOp, batZ, upHinge, upPush, under, boxIn, trayIn, effW, sinkGeo, underSink, loose1, noGo, blocked, cure, zblocked, decoAt, decoSet, isS, isF, islOf, ovOf, bkOf, backs, lipOf, skins, freeRuns, dropAt, moveGroup, turnFree, pullOut, gaps4, setGap, nudge, clash, normFree, frontOf, midU, midR, boxR, angOf, nearW, wallOnly, canFree, swings, sideBy, drawersFor, traysAt, putTray, cornerDoor, setHside, hsideAcc, carried, traysOut, cornerFill, doorHits, easeDoor, padWall, roomy, lcPush, pushHinge, battens, isLc, setLc, lcOk, legAt, legOf, canFly, FZ, LCW, slotOf, crown, CRN, FACE, MDF, faceK, faceOf, facePieces, fixTxt, ordTxt, leds, ledHw, litCan, litOn, znear, panFix, goW, wFor, decoFit, panelD, openWall, endOf, EDGE, plinth, plinthOn, backZ, legs, PLE, PLT, STICK, side, canSide, catches, lines, cust, plot, nodeAt, upOf, idxOf, cutCell, divide, dropBoard, slideBoard, holdSize, evenOut, setFront, setIn, mirrorU, cleanTree, toCust, recut, custNotes, CK, innB, onDiv, minN, needN, drN, fitsU, nm, fpw, wl, we, wth, joint, square, wallPoly, colPoly, mitre, wins, doors, blocks, holes, tuck, tidy, reroom, toRoom, newRoom, loop, area2, floorOf, lay, flip, setLen, cornerIn, fillLow, pickWalls, arrange, island, swing, fronted, carry, spread, foot, meet, uid, settle, at2, liftId, cornerHinge, byFiller, BLIFT, liftKind, flapMove, flapNeed, runId, LEG, hingeNo, insAt, FIT, fitOf, fitWhy, inner, zfits, zfitWhy, flapUp, cutOf, SLOT, T, PL, CH, TOP, WT, UB, DB, DT, DW, CO, CU, GO, TY, SWAP, NAMES, setCatalog: c => { CAT = c; }, clone, sum, lim, stiff, isTall, isGap, isCorner, dress, item, wallH, topY, topU, baseY, deep, nlOf, LIB, ZK, ZMIN, Z, zones, colsOf, skin, panels, unitHw, slideId, pos, setPos, put, moveTo, toWall, dup, close, fillGap, ideas, empty, label, number, freeOf, segsOf, LIFTY, sides, has, usesCorner, frame, islX, lowRange, upRange, place, each, find, firstOf, generate, genUp, followUp, rigid: u => !!(TY[u.t].fix || TY[u.t].fixed || u.blk), afterLow, fits, near, resize, edge, change, move, remove, split, add, whole, NL, doorKg, hingeN, hingeAt, liftOf, boxOf, sysOf, setSys, SHELF, GAP, setAcc, fronts, handleOf, hideSide, setWin, checks, fixIt, parts, blank, centre };
if (typeof module !== 'undefined') module.exports = API; else g.K = API;
})(typeof window !== 'undefined' ? window : globalThis);
