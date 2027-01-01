/* A3 presentation sheets drawn on a canvas, then packed as a PDF of pictures */
(function (g) {
'use strict';
const K = g.K, D = g.Draw, W = 2480, H = 1754, MM = 150 / 25.4; // A3 landscape at 150 dpi
const F = (s, w) => `${w || 400} ${s}px 'IBM Plex Sans Arabic',Tahoma,sans-serif`;
const img = u => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = n; i.src = u; });
const svgImg = (s, w, h) => img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', `<svg width="${Math.round(w)}" height="${Math.round(h)}" `)));
const vb = s => s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
function page() { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.direction = 'rtl'; x.textAlign = 'right'; x.fillStyle = '#141414'; return [c, x]; }
const t = (x, s, a, b, f, c, al, mw) => { x.font = f; x.fillStyle = c || '#141414'; x.textAlign = al || 'right'; x.fillText(s, a, b, mw); };
async function block(x, d, L, no, title, scale) { // title block along the foot
  const y = H - 150; x.fillStyle = '#141414'; x.fillRect(60, y, W - 120, 3); x.drawImage(L.elmen, W - 60 - 230, y + 46, 230, 48); x.drawImage(L.ninety, 60, y + 50, 250, 38); t(x, 'Ninety Fabrication', 60, y + 116, F(20, 500), '#62625f', 'left');
  const c = [['المشروع', d.name || '—'], ['العميل', d.client || '—'], ['اللوحة', title], ['رقم اللوحة', `${(d.no || 'K-01')}/${no}`], ['مقياس الرسم', scale || '—'], ['التاريخ', new Date().toLocaleDateString('en-GB')]], x0 = W - 360, w = (x0 - 380) / c.length;
  c.forEach(([a, b], i) => { const q = x0 - i * w; t(x, a, q, y + 48, F(19), '#62625f', 'right', w - 16); t(x, b, q, y + 86, F(25, 600), '#141414', 'right', w - 16); });
}
async function swatch(x, dec, a, b, w, h) { if (dec.t) { try { const i = await img(await D.tex(dec)), k = Math.max(w / i.width, h / i.height), sw = w / k, sh = h / k; x.drawImage(i, (i.width - sw) / 2, (i.height - sh) / 2, sw, sh, a, b, w, h); } catch (e) { x.fillStyle = dec.c; x.fillRect(a, b, w, h); } } else { x.fillStyle = dec.c; x.fillRect(a, b, w, h); } x.strokeStyle = '#00000022'; x.lineWidth = 2; x.strokeRect(a, b, w, h); }
function photo(x, L, it, a, b, s) { const C = 132, i = it.a; x.fillStyle = '#fff'; x.fillRect(a, b, s, s); x.drawImage(L.items, (i % 16) * C, Math.floor(i / 16) * C, C, C, a, b, s, s); x.strokeStyle = '#dcdbd7'; x.lineWidth = 2; x.strokeRect(a, b, s, s); }
async function make(d, shot, dec, onStep) {
  await Promise.all([F(20), F(20, 500), F(20, 600), F(20, 700)].map(f => document.fonts.load(f, 'مطبخ').catch(() => 0)));
  const L = { elmen: await img('elmen.svg'), ninety: await img('ninety.png'), items: await img('items.jpg') }, out = [];
  // 1 — the picture and the materials
  { const [c, x] = page(), i = await img(shot), ph = H - 230, pw = 1800, k = Math.max(pw / i.width, ph / i.height); x.drawImage(i, (i.width - pw / k) / 2, (i.height - ph / k) / 2, pw / k, ph / k, 60, 60, pw, ph);
    const X = W - 60, w = 500; t(x, d.name || 'مطبخ', X, 112, F(50, 700), 0, 'right', w); if (d.client) t(x, d.client, X, 164, F(28), '#62625f', 'right', w);
    const M = K.dress(d) ? [['tall', 'الوشوش'], ['body', 'من جوه'], ['floor', 'الأرضية'], ...(d.isl ? [['top', 'سطح الجزيرة']] : [])] : [['base', 'الوحدات السفلية'], ['wall', 'الوحدات العلوية'], ['tall', 'الوحدات الطولية'], ['top', 'الرخامة']]; if (d.m.splash) M.push(['splash', 'ورا الرخامة']); let y = 210; const h = M.length > 4 ? 190 : 230;
    for (const [m, n] of M) { const q = dec(d.m[m]); await swatch(x, q, X - 210, y, 210, h - 34); t(x, n, X - 234, y + 36, F(23), '#62625f', 'right', 266); t(x, q.n, X - 234, y + 78, F(30, 600), 0, 'right', 266); t(x, q.code, X - 234, y + 118, F(23), '#62625f', 'right', 266); t(x, L.sup ? '' : (g.CATALOG.sup[q.s] || ''), X - 234, y + 152, F(22), '#62625f', 'right', 266); y += h; }
    const hd = K.item(d.handle); if (hd) { photo(x, L, hd, X - 210, y, 210); t(x, 'المقبض', X - 234, y + 36, F(23), '#62625f'); t(x, hd.n, X - 234, y + 78, F(28, 600), 0, 'right', 266); if (hd.sku) t(x, hd.sku, X - 234, y + 118, F(23), '#62625f', 'right', 266); }
    await block(x, d, L, 1, 'التصميم'); out.push(c); onStep && onStep(1); }
  K.parts(d); let no = 1;
  // plan with the list of units beside it
  { const [c, x] = page(), s = D.plan(d, { fs: 100, sw: 6, no: 1 }), v = vb(s), S = [10, 15, 20, 25, 30, 40, 50].find(q => v[2] * MM / q < 1500 && v[3] * MM / q < H - 330) || 75, w = v[2] * MM / S, h = v[3] * MM / S; t(x, 'المسقط الأفقي', W - 60, 118, F(46, 700)); x.drawImage(await svgImg(s, w, h), 60 + (1520 - w) / 2, 60 + (H - 260 - h) / 2, w, h);
    const U = []; K.each(d, u => { if (u.no) U.push(u); }); const X = W - 60, tw = 740, rh = Math.min(50, (H - 420) / (U.length + 1)); let y = 190; const row = (q, f, col) => { t(x, q[0], X, y, f, col); t(x, q[1], X - 90, y, f, col, 'right', 210); t(x, q[2], X - 320, y, f, col); t(x, q[3], X - 410, y, f, col, 'right', 330); }; row(['رقم', 'الوحدة', 'العرض', 'جواها'], F(21), '#62625f'); U.forEach(u => { x.fillStyle = '#e3e2de'; x.fillRect(X - tw, y + 14, tw, 2); y += rh; const it = u.acc && K.item(u.acc); row([u.no, K.label(d, u), D.cm(u.w), it ? it.n : ''], F(23, 500)); });
    t(x, 'كل المقاسات بالسنتيمتر', X, H - 172, F(20), '#62625f'); await block(x, d, L, ++no, 'المسقط الأفقي', `1:${S}`); out.push(c); onStep && onStep(no); }
  // elevations, as many sheets as a readable scale needs
  { const A = Object.keys(d.runs).filter(r => !d.fp || K.pos(d, r, 'low').length || K.pos(d, r, 'up').length).map(r => ({ n: K.nm(d, r), s: g.TXF ? g.TXF.defs(D.elevation(d, r, { dec, fill: g.TXF.fill, fs: 90, sw: 5, no: 1 })) : D.elevation(d, r, { dec, fs: 90, sw: 5, no: 1 }) })).map(q => Object.assign(q, { v: vb(q.s) })), bot = H - 190;
    const pack = s => { const k = MM / s, G = [[]]; let y = 70, xx = W - 60, rh = 0; for (const q of A) { const w = q.v[2] * k, h = q.v[3] * k + 54; if (w > W - 120 || h > bot - 70) return null; if (xx - w < 60) { y += rh + 40; xx = W - 60; rh = 0; } if (y + h > bot) { G.push([]); y = 70; xx = W - 60; rh = 0; } G[G.length - 1].push([q, xx - w, y, w, h - 54]); xx -= w + 60; rh = Math.max(rh, h); } return G; };
    let S = 25, G = null; for (const s of [15, 20, 25, 30, 40, 50, 75]) { G = pack(s); if (G && G.length <= (s < 20 ? 1 : 2)) { S = s; break; } }
    for (const P of G || []) { const [c, x] = page(), dy = Math.max(0, (bot - Math.max(...P.map(q => q[2] + q[4] + 54))) / 2), dx = Math.max(0, (Math.min(...P.map(q => q[1])) - 60) / 2); for (const [q, a, b, w, h] of P) { t(x, q.n, a + w - dx, b + dy + 32, F(30, 700)); x.drawImage(await svgImg(q.s, w, h), a - dx, b + dy + 54, w, h); } t(x, 'كل المقاسات بالسنتيمتر', W - 60, H - 172, F(20), '#62625f'); await block(x, d, L, ++no, 'الواجهات', `1:${S}`); out.push(c); onStep && onStep(no); } }
  // 3 — accessories with codes
  { const [c, x] = page(), p = K.parts(d), G = p.H.map(h => [K.item(h.id), h]).filter(q => q[0]).sort((a, b) => ({ acc: 0, sink: 1, tap: 2, handle: 3 }[a[0].t] ?? 4) - ({ acc: 0, sink: 1, tap: 2, handle: 3 }[b[0].t] ?? 4)), cols = 3, cw = (W - 120) / cols, rh = Math.min(270, Math.floor((H - 350) / Math.ceil(G.length / cols))); t(x, 'الإكسسوارات والتجهيزات', W - 60, 118, F(46, 700));
    G.forEach(([it, h], i) => { const a = W - 60 - (i % cols) * cw, b = 170 + Math.floor(i / cols) * rh, s = Math.min(210, rh - 24); photo(x, L, it, a - s, b, s); t(x, it.n, a - s - 24, b + 40, F(26, 600), 0, 'right', cw - s - 60); t(x, [(g.K || {}).supOf(it), it.sku || it.mk].filter(Boolean).join('  ·  '), a - s - 24, b + 78, F(22), '#62625f', 'right', cw - s - 60); t(x, `العدد: ${h.q}${h.n ? '  (' + h.n + ')' : ''}`, a - s - 24, b + 116, F(24, 600), '#141414', 'right', cw - s - 60); });
    await block(x, d, L, ++no, 'الإكسسوارات'); out.push(c); onStep && onStep(no); }
  return out;
}
async function pdf(pages, size) { // each page is one JPEG; size = [w, h] in mm, A3 when left out
  const enc = new TextEncoder(), B = []; let off = 0; const O = [], put = b => { b = typeof b === 'string' ? enc.encode(b) : b; B.push(b); off += b.length; }, obj = (n, s) => { O[n] = off; put(`${n} 0 obj\n${s}\nendobj\n`); }; put('%PDF-1.4\n%\u00e2\u00e3\n'); const n = pages.length, w = size ? size[0] * 72 / 25.4 : 1190.55, h = size ? size[1] * 72 / 25.4 : 841.89;
  obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${n}/Kids[${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
  for (let i = 0; i < n; i++) { const b = new Uint8Array(await (await new Promise(y => pages[i].toBlob(y, 'image/jpeg', .9))).arrayBuffer()), a = 3 + i * 3, s = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`; obj(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I ${a + 1} 0 R>>>>/Contents ${a + 2} 0 R>>`); O[a + 1] = off; put(`${a + 1} 0 obj\n<</Type/XObject/Subtype/Image/Width ${pages[i].width}/Height ${pages[i].height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>\nstream\n`); put(b); put('\nendstream\nendobj\n'); obj(a + 2, `<</Length ${s.length}>>\nstream\n${s}\nendstream`); }
  const x = off, m = 3 + n * 3; put(`xref\n0 ${m}\n0000000000 65535 f \n` + Array.from({ length: m - 1 }, (_, i) => String(O[i + 1]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${m}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(B, { type: 'application/pdf' });
}
g.Sheet = { make, pdf, page, t, block, photo, swatch, svgImg, img, vb, F, W, H };
})(window);
