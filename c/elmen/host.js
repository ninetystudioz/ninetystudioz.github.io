/* inside the factory system: the page sits in a full-screen frame, and the system hands it the product, the saving, the files and the chat.
   Opened on its own (claude.ai), none of this is here and the page works as before. */
(function (g) {
'use strict';
let h = null; try { if (g.parent !== g && g.parent.NFKX) h = g.parent.NFKX.link(g); } catch (e) { h = null; }
if (!h) { if (/\/c\/elmen\//.test(location.pathname)) location.replace('/#/kd'); return; }
g.NFH = h; const R = document.documentElement; R.classList.add('nf'); if (h.theme) R.dataset.theme = h.theme; if (h.ro) R.classList.add('ro');
/* the chat: the system's own assistant, asked through text, runs the same tools the page offers */
const b64 = b => new Promise((y, n) => { const r = new FileReader(); r.onload = () => y(String(r.result)); r.onerror = n; r.readAsDataURL(b); });
const HOW = T => `\n\nHow to use the tools: answer with ONE JSON object and nothing else, {"tool":"name","input":{…}}. You get the result back and may use a tool again, up to 8 times. When you are done, answer in plain words with no JSON.\n${T.map(t => `- ${t.name}: ${t.description} input: ${JSON.stringify(t.inputSchema.properties)}`).join('\n')}`;
function call(s) { // the first whole JSON object that names a tool
  const a = s.search(/\{\s*"tool"/); if (a < 0) return null; let n = 0, q = 0; for (let i = a; i < s.length; i++) { const c = s[i]; if (q) { if (c === '\\') i++; else if (c === '"') q = 0; } else if (c === '"') q = 1; else if (c === '{') n++; else if (c === '}' && !--n) { try { const j = JSON.parse(s.slice(a, i + 1)); return j && j.tool ? j : null; } catch (e) { return null; } } } return null;
}
const stop = (o, t) => { if (o.signal && o.signal.aborted) throw Object.assign(new Error('stop'), { code: 'cancelled', text: t }); };
async function sample(words, o) {
  const T = o.tools || [], M = words.map((w, i) => ({ role: w.role, content: i ? w.content : [{ type: 'text', text: w.content + HOW(T), cache_control: { type: 'ephemeral' } }] })); if (o.images && o.images.length) { const P = []; for (const b of o.images.slice(0, 4)) { const m = /^data:(image\/\w+);base64,(.+)$/.exec(await b64(b)); if (m) P.push({ type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } }); } const z = M[M.length - 1]; z.content = [...P, { type: 'text', text: z.content }]; }
  let by = '', t = ''; for (let n = 0; n < 9; n++) { stop(o, t); const r = await h.ask(M, { effort: o.effort, signal: o.signal, onText: x => { if (o.onText && !/^\s*[{`]/.test(x)) o.onText({ text: x }); } }); stop(o, t); by = r.by || by; const c = n < 8 && call(r.text); if (!c) { t = r.text.replace(/\{\s*"tool"[\s\S]*$/, '').trim(); if (o.onText) o.onText({ text: t }); return { text: t, by }; }
    const f = T.find(q => q.name === c.tool); let v; try { v = f ? String(await f.execute(c.input || {})) : 'no such tool'; } catch (e) { v = 'error: ' + (e.message || e); } M.push({ role: 'assistant', content: JSON.stringify(c) }, { role: 'user', content: `Result of ${c.tool}:\n${v.slice(0, 24000)}` }); }
  return { text: t, by };
}
sample.limits = async () => ({ tools: true, images: true });
/* saved units and floor pictures: shared by everyone who may use the designer */
const db = { doc: p => { const [c, id] = p.split('/'); return { set: v => c === 'units' ? h.putUnit(id, v) : c === 'pics' ? h.putPic(id, v) : Promise.resolve(), get: async () => { const v = c === 'pics' ? await h.getPic(id) : null; return { data: () => v }; } }; }, collection: c => ({ get: async () => ({ docs: c === 'units' ? h.units().map(u => ({ id: u.id, data: () => u })) : [] }) }) };
const shim = { sample: h.ai ? sample : null, db, downloads: null, dictation: null }; g.claude = { use: async k => { if (shim[k] == null) throw Object.assign(new Error('off'), { code: 'not_granted' }); return shim[k]; } };

/* a short mark of what a list says, whatever order its fields come back in from the database */
const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.keys(v).sort().reduce((o, k) => { if (v[k] !== undefined && v[k] !== null) o[k] = canon(v[k]); return o; }, {}) : v;
h.sig = v => { const s = JSON.stringify(canon(v)); let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = a * 33 ^ c; b = b * 31 + c | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length.toString(36); };
/* what the system keeps on the product for the factory: the cut list, the materials and the route. No money, and no machine files. */
h.record = (d, m, dec) => {
  const K = g.K, Mk = g.Make, it = i => K.item(i) || {}, r1 = v => Math.round(v * 10) / 10, by = d.by || 'cnc', nm = q => [q.n, q.code].filter(Boolean).join(' '), G = {}, glass = {};
  m.p.P.forEach(q => { if (q.m === 'glass' || q.m === 'mirror') { const k = q.m + '|' + q.th, e = glass[k] = glass[k] || { m: q.m, th: q.th, m2: 0, L: {} }; e.m2 += q.a * q.b * q.q / 1e6; const s = `${Math.round(q.a)}×${Math.round(q.b)}`; e.L[s] = (e.L[s] || 0) + q.q; return; }
    const job = Mk.jobOf(q, dec), k = [q.n, q.m, q.th, q.ca, q.cb, (q.ed || [0, 0]).join(), q.et, job].join('|'), c = Mk.mat(q.m, dec), e = G[k] = G[k] || { part: q.n, parts: [], material: 'wood', board: nm(c), decor: c.code || q.m, thk: q.th, w: q.ca, h: q.cb, finishedW: q.a, finishedH: q.b, qty: 0, grain: !!Mk.grainOf(q, dec), edge: Mk.edges(q), machine: by === 'saw' ? 'panelsaw' : 'router', features: job ? job.split('، ') : [] }; e.qty += q.q; e.parts.push(q.code + (q.q > 1 ? `×${q.q}` : '')); });
  const bom = [], add = (item, spec, material, qty, unit, category, x) => bom.push(Object.assign({ item, spec, material, qty, unit, category, materialId: null, kx: 1 }, x));
  m.B.forEach(b => add(`${nm(b.q)} ${b.th} مم`, `لوح ${b.H}×${b.W}، صافي ${r1(b.m2)} م²`, 'wood', b.S.length, 'لوح', 'SHT', { thk: b.th })); m.E.forEach(e => add(`شريط حرف ${nm(e.q)}`, `${e.th} مم، بزيادة 10%`, 'other', Math.ceil(e.o), 'متر', 'CNS'));
  Object.values(glass).forEach(e => add(e.m === 'glass' ? `زجاج ${e.th} مم` : `مراية ${e.th} مم`, Object.entries(e.L).map(([s, q]) => `${s} ×${q}`).join('، '), 'glass', Math.round(e.m2 * 100) / 100, 'م²', 'GLS')); const tl = m.p.len && m.p.len.top; if (tl) add(`رخامة ${nm(dec(d.m.top))}`, 'على مقاس السفلي', 'other', r1(tl / 1000), 'متر', 'TOP');
  m.p.H.forEach(x => { const i = it(x.id); if (i.n) add(i.n, [i.sku, i.mk, K.supOf(i), x.n, K.ordTxt(i)].filter(Boolean).join(' · '), 'hw', x.q, 'قطعة', 'HRD'); }); m.loose.forEach(q => { const n = parseFloat(q[1]); add(q[0], [isFinite(n) && String(n) === String(q[1]) ? '' : q[1], q[2]].filter(Boolean).join(' · '), 'hw', isFinite(n) ? n : 1, 'قطعة', 'CNS'); });
  const T = k => m.time.find(t => t.k === k) || { h: 0, q: 0 }, step = (dept, op, opEn, mins, setup, qc) => ({ dept, op, opEn, mins: Math.max(1, Math.round(mins)), setup, qc }), route = { steps: [step('carp', by === 'saw' ? 'تقطيع الألواح على المنشار' : 'تقطيع الألواح على الراوتر', by === 'saw' ? 'Cut the boards on the saw' : 'Cut the boards on the router', T('cut').h * 60, 15, ['المقاس ±0.5 مم', 'اتجاه العرق زي قايمة القص', 'الاستيكر على كل قطعة']), step('carp', 'لزق شريط الحرف', 'Edge banding', T('edge').h * 60, 10, ['الشريط على الحروف المعلّمة بس', 'مفيش صمغ ظاهر']), step('carp', 'التخريم', 'Drilling', T('drill').h * 60, 15, ['طابق ورقة التخريم في الداتا شيت', 'جرّب ضلفة ودرج الأول'])], finalQc: ['عدد الوحدات والقطع زي قايمة القص', 'الضلف والأدراج بتفتح وتقفل من غير ما تخبط', 'تغليف الوشوش'], kx: 1 };
  const pt = Object.values(m.p.paint || {}).reduce((a, v) => a + v, 0); if (pt) route.steps.push(step('paint', 'دهان الوشوش', 'Paint the fronts', pt * 15, 30, ['اللون مطابق للعيّنة', 'اللمعة واحدة على الوشين'])); route.steps.push(step('carp', 'تجميع الوحدات وتركيب الإكسسوارات', 'Assemble the units and fit the hardware', T('asm').h * 60, 10, ['القطرين متساويين', 'الضلف على نفس الخط', 'الأدراج بتقفل هادي']));
  Object.values(G).forEach(e => { const u = [...new Set(e.parts.map(c => c.replace(/-.*$/, '')))]; e.part = `${e.part} ${e.decor} · ${u.slice(0, 6).join(' ')}${u.length > 6 ? ` +${u.length - 6}` : ''}`; });
  return { cut: { kx: 1, kerf: (Mk.CUT[by] || Mk.CUT.cnc)[1], stock: [], profiles: [], nest: m.B.filter(b => b.S.length).map(b => ({ material: 'wood', board: nm(b.q), thk: b.th, n: b.S.length, w: b.H, h: b.W, util: Math.round(b.use * 100) })), sheets: Object.values(G) }, bom, route, units: m.p.units };
};
})(window);
