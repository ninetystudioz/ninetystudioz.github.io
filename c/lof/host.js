/* inside the factory system: the page sits in a full-screen frame. The system hands it the person, the saving, the files and the assistant,
   and the program itself comes from the server after the sign-in: nothing of the products or the workshop's know-how is in this public file. */
(function (g) {
'use strict';
let h = null; try { if (g.parent !== g && g.parent.NFLB) h = g.parent.NFLB.link(g); } catch (e) { h = null; }
if (!h) { location.replace('/#/lofb'); return; }
g.NFH = h; const R = document.documentElement; R.classList.add('nf'); if (h.theme) R.dataset.theme = h.theme;
const load = () => document.getElementById('load'), run = (name, text) => { const s = document.createElement('script'); s.textContent = text + '\n//# sourceURL=lof/' + name; document.head.appendChild(s); s.remove(); };
/* a product's shapes, read the first time it is opened */
h.shape = async id => { const k = 'lib2/' + id + '.js', v = (await h.lib([k]))[k]; if (!v) throw new Error('lib'); run(k, v); };
/* ---------- the assistant, in the words the program already uses ---------- */
const b64 = b => new Promise((y, n) => { const r = new FileReader(); r.onload = () => y(String(r.result).split(',')[1] || ''); r.onerror = n; r.readAsDataURL(b); });
async function pic(b) { // big sheets are made smaller before they travel
  let o = b; try { const m = await createImageBitmap(b), k = Math.min(1, 2000 / Math.max(m.width, m.height)); if (k < 1 || b.size > 1400000 || !/^image\/(jpeg|png|webp)$/.test(b.type)) { const c = document.createElement('canvas'); c.width = Math.round(m.width * k); c.height = Math.round(m.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(m, 0, 0, c.width, c.height); o = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.86)); } m.close && m.close(); } catch (e) { throw Object.assign(new Error('image'), { code: 'image_rejected' }); }
  return { type: 'image', source: { type: 'base64', media_type: o.type || 'image/jpeg', data: await b64(o) } };
}
async function sample(t, o) {
  o = o || {}; let system = ''; const M = (typeof t === 'string' ? [{ role: 'user', content: t }] : t).map(m => ({ role: m.role, content: m.content })); if (M.length > 1 && M[0].role === 'user') system = M.shift().content;
  if (o.images && o.images.length) { const z = M[M.length - 1], P = []; for (const b of o.images.slice(0, 14)) { if (o.signal && o.signal.aborted) break; P.push(await pic(b)); } z.content = [...P, { type: 'text', text: z.content }]; }
  const off = () => { if (o.signal && o.signal.aborted) throw Object.assign(new Error('stop'), { code: 'cancelled' }); }; off();
  const r = await h.ask({ system, messages: M, effort: o.effort || 'medium', web: !!o.webSearch, max_tokens: 30000 }, { signal: o.signal, onText: x => o.onText && o.onText({ text: x }) }); off();
  return { text: r.text, modelApplied: r.model, sources: r.sources || [] };
}
sample.limits = async () => ({ images: { maxCount: 14 }, webSearch: true });
g.claude = { use: async k => { if (k === 'sample') return sample; if (k === 'downloads') return { save: async f => { const r = await h.save(g, f.filename, f.data); if (r && r.word) await tap(r.word, r.go); } }; throw Object.assign(new Error('off'), { code: 'not_granted' }); } };
/* on a phone the share sheet opens only from a tap of its own */
function tap(word, go) { return new Promise((y, n) => { const d = document.createElement('div'); d.id = 'nftap'; d.innerHTML = '<div><b>الملف جاهز</b><button class="bt p"></button><button class="bt">إلغاء</button></div>'; const [a, c] = d.querySelectorAll('button'); a.textContent = word; a.onclick = async () => { try { await go(); d.remove(); y(); } catch (e) { d.remove(); n(e); } }; c.onclick = () => { d.remove(); n(Object.assign(new Error('no'), { code: 'declined' })); }; document.body.appendChild(d); a.focus(); }); }
/* ---------- the program ---------- */
(async () => {
  try {
    const st = await h.boot(), list = JSON.parse((await h.lib(['app.json']))['app.json']), F = await h.lib([...list, 'thumbs.json', 'logo.svg']);
    h.thumbs = JSON.parse(F['thumbs.json'] || '{}'); const lg = document.querySelector('.lg'); if (lg && F['logo.svg']) { const u = 'url("data:image/svg+xml;utf8,' + encodeURIComponent(F['logo.svg']) + '") center/contain no-repeat'; lg.style.webkitMask = u; lg.style.mask = u; }
    for (const f of list) { if (!F[f]) throw new Error('missing ' + f); if (f === 'ui.js') await g.SYS.boot(st); run(f, F[f]); }
    h.up = 1; document.getElementById('bk').hidden = false; h.ready && h.ready();
  } catch (e) { console.warn('lof', e && e.stack || e); const l = load(); if (l) { l.textContent = e && e.code === 'off' ? 'محتاج نت أول مرة تفتح البرنامج على الجهاز ده. اتأكد من النت وجرّب تاني.' : 'البرنامج مافتحش. اتأكد من النت وجرّب تاني.'; const b = document.createElement('button'); b.className = 'bt'; b.textContent = 'رجوع'; b.onclick = h.back; l.appendChild(document.createElement('br')); l.appendChild(b); } }
})();
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#bk'); if (b) h.back(); });
})(window);
