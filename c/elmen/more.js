/* panels that came later: the floor, the wall paint, the lighting */
(function (g) {
'use strict';
let U = null; const Fl = () => g.Floor, on = b => `aria-pressed="${!!b}"`;
const ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"><path d="${p}"/></svg>`;
const M = { all: 0 };
const PAINT = [['#f1eee8', 'أبيض دافي'], ['#fafafa', 'أبيض'], ['#e4ddd0', 'بيج'], ['#d9cdbd', 'رملي'], ['#cfd3d2', 'رمادي فاتح'], ['#9b9f9f', 'رمادي'], ['#c4cbbd', 'ميرمية'], ['#6f7f70', 'أخضر هادي'], ['#b9c5cc', 'أزرق فاتح'], ['#4a5963', 'كحلي'], ['#c99f86', 'طوبي'], ['#3b3d3f', 'فحمي']];
/* ---------- the floor ---------- */
function floor() {
  const d = U.d(), F = Fl(), id = d.m.floor, own = F.parse(id), o = F.from(id), q = U.dec(id), B = F.base(o.b), wd = B.k === 'wood', pic = B.k === 'pic', how = pic ? ['slab', 'grid'] : F.FOR[wd ? 'wood' : 'other'], { btn, esc, sw } = U, sz = F.sizes(o.p).filter(s => s[0]);
  const chip = (b, n, st) => btn('flb', b, `<i style="${st}"></i><span dir="auto">${esc(n)}</span>`, ' ', on(own && o.b === b));
  const wood = F.CODES.wood.map(c => U.code(c)).filter(Boolean), stone = F.CODES.stone.map(c => U.code(c)).filter(Boolean);
  return `<div class="now"><i class="dot" style="${sw(q)}"></i><span><b>${esc(q.n)}</b>${q.code ? `<span class="sm dim">${esc(own ? q.code : 'جاهزة')}</span>` : ''}<br><span class="sm dim">الأرضية للعرض بس، مش داخلة في التصنيع.</span></span></div>
  ${M.all ? `<div class="sec" style="margin-top:14px">${btn('flall', '', 'رجوع للأرضيات', 'btn w', 'style="margin-bottom:12px"')}${U.grid(o.b, 'flb')}</div>` : `
  <div class="sec" style="margin-top:14px"><h3>جاهزة</h3><div class="sws">${U.CAT().floors.map(x => btn('dec', x.id, `<i style="${sw(x)}"></i><span dir="auto">${esc(x.n)}</span>`, ' ', on(x.id === id))).join('')}${F.SET.map(s => { const b = /^(x[0-9a-f]{6}|ter\d)$/.test(s[1]) ? s[1] : (U.code(s[1]) || {}).id; if (!b) return ''; const k = F.make({ b, p: s[2], w: s[3], h: s[4], a: s[5], g: s[6] }); return btn('dec', k, `<i style="${sw(U.dec(k))}"></i><span dir="auto">${s[0]}</span>`, ' ', on(k === id)); }).join('')}</div></div>
  <div class="sec"><h3>الرصّة</h3><div class="g g4 how">${how.map(k => btn('fls', 'p:' + k, `${ic(F.HOW[k][1])}<span>${F.HOW[k][0]}</span>`, 'opt', on(own && o.p === k))).join('')}</div>
  ${pic ? U.num('flw', 'عرض الصورة على الطبيعة', o.w || B.mm, 5) : sz.length ? `<div class="hs" style="margin-top:12px" aria-label="المقاس">${sz.map(s => btn('fls', `s:${s[0]}x${s[1]}`, `<span class="ltr">${s[1] ? `${s[0] / 10} × ${s[1] / 10}` : s[0] / 10}</span>`, 'chip', on(own && o.w === s[0] && o.h === s[1]))).join('')}</div>` : ''}
  <div class="row" style="margin-top:8px"><span>الاتجاه</span><span class="seg">${[[0, 'عدل'], [45, 'مايل'], [90, 'بالعرض']].map(([a, n]) => btn('fls', 'a:' + a, n, ' ', on(own && o.a === a))).join('')}</span></div>
  ${o.p === 'slab' ? '' : `<div class="row"><span>الفواصل</span><span class="seg">${F.GAP.map(([k, n]) => btn('fls', 'g:' + k, n, ' ', on(own && o.g === k))).join('')}</span></div>`}</div>
  <div class="sec"><h3>رخام وحجر</h3><div class="sws">${stone.map(x => chip(x.id, x.n, sw(x))).join('')}${Object.keys(F.TER).map(k => chip(k, F.TER[k][0], `background:radial-gradient(circle at 30% 30%,${F.TER[k][2][0]} 2px,transparent 3px) 0 0/13px 13px,radial-gradient(circle at 60% 70%,${F.TER[k][2][1]} 3px,transparent 4px) 0 0/19px 17px,${F.TER[k][1]}`)).join('')}</div></div>
  <div class="sec"><h3>خشب</h3><div class="sws">${wood.map(x => chip(x.id, x.n, sw(x))).join('')}</div></div>
  <div class="sec"><h3>لون سادة</h3><div class="sws">${F.SOLID.map(([k, n]) => chip(k, n, 'background:#' + k.slice(1))).join('')}</div></div>
  <div class="sec"><h3>من عندك</h3>${Object.keys(F.PICS).length ? `<div class="sws" style="margin-bottom:12px">${Object.entries(F.PICS).map(([k, p]) => chip(k, p.n || 'صورتك', `background:url(${p.u}) center/cover`)).join('')}</div>` : ''}<label class="btn w up">ارفع صورة خامة<input type="file" accept="image/*" id="flup"></label>${btn('flall', '', 'اختار من كل الخامات', 'btn w', 'style="margin-top:8px"')}</div>`}`;
}
const setFl = f => U.commit(x => { const F = Fl(), o = F.from(x.m.floor); f(o); const k = F.base(o.b).k, A = k === 'pic' ? ['slab', 'grid'] : F.FOR[k === 'wood' ? 'wood' : 'other']; if (!A.includes(o.p)) { o.p = A[0]; const s = F.sizes(o.p)[0]; o.w = s[0]; o.h = s[1]; o.g = k === 'wood' ? 'd' : 'l'; } if (k === 'pic') { const p = F.PICS[o.b], w = o.w0 || p.mm || 600; o.w = w; o.h = Math.round(w * (p.r || 1)); } x.m.floor = F.make(o); });
/* ---------- the face of the doors ---------- */
const FIC = { '': 'M7 4h22v36H7z', shk: 'M7 4h22v36H7zM12 9h12v26H12z', slm: 'M7 4h22v36H7zM9.500 6.500h17v31h-17z', pan: 'M7 4h22v36H7zM11 8h14v28H11zM14 12h8v20h-8z', vgr: 'M7 4h22v36H7zM12.500 4v36M18 4v36M23.500 4v36', flt: 'M7 4h22v36H7zM10 4v36M13 4v36M16 4v36M19 4v36M22 4v36M25 4v36' };
const facePick = (act, cur, pre) => `<div class="g g3 fc">${['', ...Object.keys(U.K.FACE)].map(k => U.btn(act, pre + k, `<svg viewBox="0 0 36 44" fill="none" stroke="currentColor" stroke-width="1.3">${`<path d="${FIC[k]}"/>`}</svg>${k ? U.K.FACE[k].n : 'سادة'}`, 'opt', on(cur === k))).join('')}</div>`;
const ROW = { base: 'low', wall: 'up', tall: 'tall' };
function faces(surf) { // on the colour tab, for the row in hand
  const d = U.d(), row = ROW[surf]; if (!row) return ''; const cur = (d.fs || {})[row] || '', all = ['low', 'up', 'tall'].every(r => ((d.fs || {})[r] || '') === cur), dr = d.kind === 'dress';
  return `<div class="sec" style="margin-top:14px"><h3>شكل الضلفة</h3>${facePick('fs', cur, row + ':')}${dr || all ? '' : U.btn('fsall', row, 'نفس الشكل للمطبخ كله', 'btn w', 'style="margin-top:10px"')}${cur === 'shk' ? U.seg('بتتعمل إزاي', [['', 'MDF ودهان'], ['five', '5 قطع']].map(([k, n]) => U.btn('fsm', k, n, ' ', on((d.fsm || '') === k)))) : ''}${cur ? `<p class="sm dim" style="margin-top:8px">${cur === 'shk' && d.fsm === 'five' ? 'برواز من نفس اللوح وحشو 8 مم.' : 'MDF بيتفرّز على الراوتر وبيتدهن بنفس اللون.'}${['shk', 'pan'].includes(cur) ? ' الدرج اللي وشه أقل من 19 سم بيفضل سادة.' : ''}</p>` : ''}</div>`;
}
function face1(u) { const d = U.d(), own = u.fs != null, cur = U.K.faceK(d, u); return ['dw', 'ffree', 'fill', 'wfill', 'ufill', 'open', 'uopen', 'slide', 'hood'].includes(u.t) ? '' : `<div class="sec"><h3>شكل الضلفة، الوحدة دي بس</h3>${facePick('ufs', cur, '')}${own ? U.btn('ufs', '-', 'زي الباقي', 'btn w', 'style="margin-top:10px"') : ''}</div>`; }
function faceSec() { const d = U.d(), L = g.Works.facesIn(d); return L.length ? `<div class="sec"><h3>تفصيلة الضلف</h3>${L.map(q => `<div class="dw" style="margin-bottom:10px">${g.Works.facePic(d, q.s.k)}</div><p class="sm dim" style="margin-bottom:14px">${q.s.n}: ${q.n} وش${q.plain ? `، و${q.plain} وش صغير سادة` : ''}.</p>`).join('')}</div>` : ''; }
/* ---------- over the units ---------- */
function crown() { const d = U.d(), c = d.crown || '', I = { '': 'M6 34V16h28v18', fil: 'M6 34V16h28v18M6 16V4h28v12', cor: 'M6 34V16h28v18M6 16l-3-5h34l-3 5', cof: 'M6 34V16h28v18M6 16V9h28v7M6 9L3 4h34l-3 5' }; return `<div class="sec"><h3>فوق الوحدات</h3><div class="g g4 fc">${[['', 'فاضي'], ['fil', 'تقفيل للسقف'], ['cor', 'كورنيش'], ['cof', 'كورنيش للسقف']].map(([k, n]) => U.btn('crown', k, `<svg viewBox="0 0 40 38" fill="none" stroke="currentColor" stroke-width="1.5"><path d="${I[k]}"/></svg>${n}`, 'opt', on(c === k))).join('')}</div></div>`; }
/* the wide board under the wall units: what it changes is said in words */
function bat(one) {
  const d = U.d(), K = U.K, b = d.bat, H = K.item(d.handle), face = H && !['gola', 'edge'].includes(H.k), op = b && K.batOp(d), I = { 0: 'M7 6h22v22H7zM33 6v22', 18: 'M7 6h22v19H7zM33 6v22M5 25h21v3H5z', 36: 'M7 6h22v16H7zM33 6v22M5 22h21v6H5z' }, lt = !b || !d.led ? '' : b.led || 'f';
  const pic = `<div class="g g3 fc">${[[0, 'من غير'], [18, '1.8 سم'], [36, '3.6 سم']].map(([k, n]) => U.btn('bat', k, `<svg viewBox="0 0 40 38" fill="none" stroke="currentColor" stroke-width="1.5"><path d="${I[k]}"/></svg>${n}`, 'opt', on(k ? !!b && (b.th === 36 ? 36 : 18) === k : !b))).join('')}</div>`;
  const say = !b ? '' : { grip: 'الضلفة نازلة لحد آخر البطنية، والبطنية راجعة وراها 2.4 سم: دي المسكة، من غير مقبض.', hand: 'الضلفة نازلة لحد آخر البطنية، والمقبض على وشها زي ما هو.', push: 'الضلفة نازلة لحد آخر البطنية، وبتفتح بالضغط.' }[op];
  return `<div class="${one ? '' : 'sec'}"${one ? ' style="margin-block:14px"' : ''}><h3 style="margin-bottom:10px">بطنية عريضة تحت العلوي</h3>${pic}${b ? U.seg('الليد', [['', 'من غير'], ['f', 'أمامي'], ['b', 'خلفي'], ['fb', 'الاتنين']].map(([k, n]) => U.btn('batled', k, n, ' ', on(lt === k)))) + U.seg('العلوي بيفتح', [...(face ? [['hand', 'بالمقبض']] : []), ['grip', 'مسكة ورا الضلفة'], ['push', 'بالضغط']].map(([k, n]) => U.btn('batop', k, n, ' ', on(op === k)))) + `<p class="sm dim" style="margin-top:8px">${say}</p>` : ''}</div>`;
}
function batSec(m) { const c = m.p.bt; return c && c.P.length ? `<div class="sec"><h3>تفصيلة البطنية</h3><div class="dw">${g.Works.batPic(U.d())}</div>${table(['كود', 'القطعة', 'الطول مم', 'العمق'], g.Works.batRows(U.d(), c))}</div>` : ''; }
function crownSec(m) { const c = m.p.cr; return c && c.P.length ? `<div class="sec"><h3>تفصيلة فوق الوحدات</h3><div class="dw">${g.Works.crownPic(U.d())}</div>${table(['كود', 'القطعة', 'الطول مم', 'الارتفاع'], g.Works.crownRows(U.d(), c))}</div>` : ''; }
const table = (H, R) => `<table class="cl" style="margin-top:12px"><thead><tr>${H.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr>${r.map((v, i) => i ? `<td class="${typeof v === 'number' ? 'n' : ''}">${typeof v === 'number' ? `<b>${v}</b>` : U.esc(v)}</td>` : `<td class="cd">${U.esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
/* ---------- a corner unit's kind, and a unit that hangs on the wall ---------- */
function corner(f) { const d = U.d(), can = f.u.lc || U.K.legAt(d, f); return can ? U.seg('نوع الركنة', [['', 'ركنة عميا'], ['1', 'ركنة L']].map(([k, n]) => U.btn('lcor', f.u.id + ':' + k, n, ' ', on(!!f.u.lc === !!k)))) + (f.u.lc ? `<p class="sm dim" style="margin-top:8px">90 × 90 بضلفتين، كل واحدة بتفتح ناحيتها وبتقف على حرف اللي جنبها. بتاخد السلة ¾ دائرة.${U.K.lcPush(d) ? ' بالضغط من غير مقبض، عشان المقبض البارز بيخبط في الضلفة التانية.' : ''}</p>` : '') : ''; }
/* which side the corner's door is hung on. The hinge follows by itself: an ordinary one on the unit's side, the blind-corner one on the closed part */
function hside(f) {
  const d = U.d(), K = U.K, q = K.cornerDoor(d, f.r, f.u); if (!q) return ''; const E = U.esc, N = i => E(i.n.replace(/ (يمين|شمال)$/, '')), nm = s => s === 'r' ? 'يمين' : 'شمال', far = q.cs === 'r' ? 'l' : 'r', i = q.it, none = q.by === 'acc';
  const to = (s, n) => q.alt[s] === null ? '' : `لو اخترت ${n}، هيتبدّل بـ${q.alt[s] ? ` ${N(q.alt[s])}` : 'رفوف عادية'}.`, T = [];
  if (none) T.push(`الضلفة متثبتة على ${N(q.acc)} نفسه، من غير مفصلات.`, q.alt.in && q.alt.out ? `لو اخترت ناحية، هيتبدّل باللي بياخد ضلفة بمفصلات: جنب الركن ${N(q.alt.in)}، و${nm(far)} ${N(q.alt.out)}.` : to('in', 'جنب الركن') + ' ' + to('out', nm(far)));
  else if (q.in) T.push(q.by === 'in' ? `${N(q.acc)} محتاجها هنا. ${to('out', nm(far))}` : '', 'الضلفة وهي مفتوحة هتقف قدام أول وحدة في الحيطة التانية، فمش هيتفتحوا مع بعض.', q.wide ? `الجزء الثابت بقى ${U.cm(q.wide)} سم، عشان مقبض الضلفة مايخبطش في مقبض اللي جنبه.` : '', q.push ? 'المطبخ من غير مقابض، فمعاها صباع TIP-ON. المفصلة دي مش في قايمة المورد عندنا، اطلبها بالكود.' : '');
  else T.push('الضلفة وهي مفتوحة بعيدة عن الحيطة التانية، فالوحدات اللي هناك بتفتح عادي.');
  return U.seg('المفصلات', [...(none ? [['', 'من غير', 1]] : []), ['in', `${nm(q.cs)}، جنب الركن`, q.in], ['out', nm(far), !q.in && !none]].map(([k, n, o]) => k ? U.btn('hside', k, n, ' ', on(!!o)) : U.btn('hside', '', n, ' ', on(true) + ' disabled')))
    + (i ? `<div class="li" style="border-top:0;padding-bottom:0">${U.ph(i)}<span>${E(i.n)}<small>${q.in ? 'على ضهر الجزء الثابت جنب الركن' : 'على جنب العلبة'}${i.mk || i.sku ? ` · <span class="ltr">${E(i.mk || i.sku)}</span>` : ''}</small></span><span class="q">${q.n}</span></div>` : '') + `<p class="sm dim" style="margin-top:8px">${T.filter(x => x && x.trim()).join(' ')}</p>`;
}
function fly(u) { return U.K.canFly(u) ? `${U.tog('fly', 'متعلقة على الحيطة من غير رجول', u.fly)}${u.fly ? U.num('fly', 'ارتفاعها من الأرض', u.fly, 5) : ''}` : ''; }
/* ---------- wall paint ---------- */
function paint() { const d = U.d(), c = d.wallC || PAINT[0][0]; return `<div class="sec" style="margin-top:14px"><h3>دهان الحيطة</h3><div class="sws">${PAINT.map(([k, n]) => U.btn('paint', k, `<i style="background:${k}"></i><span>${n}</span>`, ' ', on(c === k))).join('')}</div><label class="row" style="margin-top:12px"><span>لون تاني</span><input type="color" id="paintc" value="${c}"></label></div>`; }
/* ---------- furnishing ---------- */
function decor() { const d = U.d(), D = g.Decor, L = D.list(d), all = L.every(([k]) => D.on(d, k)); return `<div class="sec" style="margin-top:14px"><h3>فرش وديكور</h3>${U.btn('dcall', '', all ? 'شيل الفرش كله' : 'افرش كله', 'btn p w', 'style="margin-bottom:8px"')}${L.map(([k, n]) => U.tog('dc:' + k, n, D.on(d, k))).join('')}<p class="sm dim" style="margin-top:8px">للعرض بس، مش داخل في التصنيع. اللي مالوش مكان مش بيظهر.</p></div>`; }
/* ---------- light ---------- */
function light() {
  const d = U.d(), q = d.lit || {}, L = U.K.leds(d), m = L.reduce((a, z) => a + z.l, 0) / 1000, dr = d.kind === 'dress';
  return `<div class="sec"><h3>الإضاءة</h3>${dr ? '' : U.tog('led', 'ليد تحت العلوي', d.led)}${U.tog('lit:in', dr ? 'ليد جوه الدواليب المفتوحة والزجاج' : 'ليد جوه الرفوف المفتوحة والزجاج', q.in)}${U.tog('lit:pl', 'ليد تحت الوزرة', q.pl)}${U.tog('lit:top', dr ? 'ليد فوق الدواليب' : 'ليد فوق العلوي والطولي', q.top)}${m ? `<p class="sm dim">${m.toFixed(1)} متر ليد. العيدان والبكر والترانسات محسوبين في التصنيع.</p>` : ''}</div>`;
}
/* numbers of these panels: how to read one and how to set it */
const num = { fly: [() => (U.K.find(U.d(), U.sel()).u.fly || 0), (x, v) => { U.K.find(x, U.sel()).u.fly = Math.max(120, Math.min(1500, Math.round(v))); }], flw: [() => { const o = Fl().parse(U.d().m.floor); return o ? o.w : 600; }, (x, v) => { const o = Fl().parse(x.m.floor), p = o && Fl().PICS[o.b]; if (!o) return; o.w = Math.max(100, Math.min(6000, Math.round(v))); o.h = Math.round(o.w * (p ? p.r || 1 : 1)); x.m.floor = Fl().make(o); }] };
const A = {
  flb: v => { M.all = 0; setFl(o => { o.b = v; }); }, fls: v => { const [k, z] = v.split(':'); setFl(o => { if (k === 'p') { o.p = z; const s = Fl().sizes(z)[0]; o.w = s[0]; o.h = s[1]; } if (k === 's') { const [w, h] = z.split('x'); o.w = +w; o.h = +h; } if (k === 'a') o.a = +z; if (k === 'g') o.g = z; if (k === 'w') o.w0 = +z; else if (/^up/.test(o.b)) o.w0 = o.w; }); },
  fs: v => { const [r, k] = v.split(':'); U.commit(x => { x.fs = Object.assign({}, x.fs, { [r]: k }); if (k === 'shk' && x.fsm == null) { const m = U.dec(x.m[{ low: 'base', up: 'wall', tall: 'tall' }[r]]); x.fsm = m.k === 'wood' ? 'five' : ''; } }); },
  fsall: r => U.commit(x => { const k = (x.fs || {})[r] || ''; x.fs = { low: k, up: k, tall: k }; U.K.each(x, u => { delete u.fs; }); }), fsm: v => U.commit(x => { x.fsm = v; }), ufs: v => U.commit(x => { const u = U.K.find(x, U.sel()).u; if (v === '-') delete u.fs; else u.fs = v; }),
  hside: v => { if (!v) return; const d = U.d(), id = U.sel(), q = U.K.find(d, id), a = q && U.K.hsideAcc(d, q.r, q.u, v); U.commit(x => U.K.setHside(x, id, v), a === null ? {} : { say: a ? `المفصلات اتنقلت، واتركّب ${a.n.replace(/ (يمين|شمال)$/, '')}` : 'المفصلات اتنقلت، والركنة بقت رفوف' }); },
  lcor: v => { const [id, k] = v.split(':'), r = U.commit(x => U.K.setLc(x, id, !!k)); if (r === false) U.toast('ركنة L محتاجة 26 سم زيادة على الحيطة التانية. صغّر وحدة هناك الأول.'); },
  fly: () => U.commit(x => { const u = U.K.find(x, U.sel()).u; if (u.fly) delete u.fly; else u.fly = 300; }),
  crown: v => U.commit(x => { x.crown = v; }),
bat: v => U.commit(x => { if (+v) { if (!x.bat) x.led = 1; x.bat = Object.assign({}, x.bat, { th: +v }); } else delete x.bat; }), batop: v => U.commit(x => { x.bat = Object.assign({}, x.bat, { op: v === 'hand' ? '' : v }); if (!x.bat.op) delete x.bat.op; }), batled: v => U.commit(x => { x.led = v ? 1 : 0; if (v) x.bat = Object.assign({}, x.bat, { led: v }); }),
  dcall: () => U.commit(x => { const D = g.Decor, L = D.list(x), v = L.every(([k]) => D.on(x, k)) ? 0 : 1; x.dc = Object.assign({}, x.dc); L.forEach(([k]) => { x.dc[k] = v; }); }), ...Object.fromEntries(['top', 'seat', 'plant', 'lamp'].map(k => ['dc:' + k, () => U.commit(x => { x.dc = Object.assign({}, x.dc, { [k]: (x.dc || {})[k] ? 0 : 1 }); })])),
  flall: () => { M.all = M.all ? 0 : 1; U.render(); }, paint: v => U.commit(x => { x.wallC = v; }),
  'lit:in': () => lit('in'), 'lit:pl': () => lit('pl'), 'lit:top': () => lit('top'),
  ulit: v => U.commit(x => { const u = U.K.find(x, v).u; u.lit = U.K.litOn(x, u) ? 0 : 1; })
};
const lit = k => U.commit(x => { x.lit = Object.assign({}, x.lit, { [k]: (x.lit || {})[k] ? 0 : 1 }); });
document.addEventListener('change', async e => {
  if (e.target.id === 'paintc') { A.paint(e.target.value); return; } if (e.target.id !== 'flup') return; const f = e.target.files[0]; if (!f) return; try { const id = await Fl().add(f, 600); setFl(o => { o.b = id; o.p = 'slab'; o.w0 = 600; }); U.toast('الصورة بقت أرضية. ظبط عرضها على الطبيعة.'); } catch (x) { U.toast('الصورة دي مافتحتش. جرّب JPG أو PNG.'); }
});
g.More = { num, init: u => { U = u; Object.assign(u.A, A); }, corner, hside, fly, faces, face1, faceSec, crown, crownSec, bat, batSec, table, floor, paint, decor, light, all: () => M.all, setFl };
})(window);
