// Fill in book figures, now and whenever new ones are drawn.
window.showPics = root => { if (window.PICS) root.querySelectorAll('img[data-pic]:not([src])').forEach(e => { e.src = 'data:image/webp;base64,' + PICS[e.dataset.pic]; }); };
new MutationObserver(() => showPics(document)).observe(document.getElementById('app'), { childList: true, subtree: true });

{
const $ = (s, r = document) => r.querySelector(s), app = $('#app'), { draw, ar, esc, str } = M, SAVE = 'birkary7';
// names of points stay together («م ن»), and so does a number with its unit
const GLUE = /(^|[\s(=،>])([ء-ي]ـ?) (?=[ء-ي]ـ?(?:[\s.،؛؟)=<:]|$))/g;
const txt = s => String(s).replace(GLUE, '$1$2\u00a0').replace(/\} (?=سم|ملم)/g, '}\u00a0').replace(/\}(?=سم|ملم|م(?![ء-ۿ]))/g, '}\u2060').replace(/\{([^{}]*)\}/g, (_, e) => draw(e)).replace(/\[\[(.*?)\]\]/g, '<b class="hl">$1</b>'), no = n => ar(n);
let P = { a: {}, t: {}, v: {}, w: {}, last: '' };   // a: 1 right at once, 2 right at the second try, 0 to do again; v: what was answered; w: one wrong try so far; t: tests
try { const o = JSON.parse(localStorage.getItem(SAVE)); if (o && o.a && o.t) P = { ...P, ...o }; } catch {}
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(P)); } catch {} };

// ---- teaching pages, and the opening page of each chapter, come from learn1.js …
for (const c of CH) {
  for (const s of c.sections) if (LEARN[s.id]) Object.assign(s, LEARN[s.id]);
  const o = LEARN['open' + c.n]; if (o) c.sections.unshift({ id: 'open' + c.n, t: c.title, ex: [], page: '٢', ...o });
}
// ---- one flat list of questions for each section
const UN = [['سم', 'م', 'کم', 'ملم'], ['گم', 'کگم', 'تەن'], ['ملل', 'ل']];
const headOf = g => (Array.isArray(g) ? txt(g[1]) : g.head ? txt(g.head) : g.unit ? HEAD.unit : '').replace(/^پێداچوونەوە: /, '').replace(LEAD, (m, w, e) => e === ': ' ? `<b class="ld">${w}</b> ` : m);
const HEAD = { unit: 'کورتکراوەی یەکەی مەتری گونجاو بەکاربێنە.' };
// pictures at the end of a question, so that the board shows a shared picture once
const tail = q => { const m = /(?:<img class="ph"[^>]*>)+$/.exec(q.text || ''); return m && m.index ? m[0] : ''; };
const LEAD = /^((?!نرخی کامیان|بەراوردبکە|بدۆزەرەوە|ئەژمێربکە|ساغبکەرەوە|لێکدانی|لاکێشە|چوارگۆشە)[^:{}<>؟]{2,28})(: |؟ (?=.{12}))/;
// the coloured word that opens a question; the photo, table or note that goes with it (extra.js)
const dress = (t, n, x, inHead) => t.replace(/^پێداچوونەوە: /, '').replace(LEAD, (m, w, e) => e === ': ' || /^هەڵە|^پرسیار/.test(w) ? `<b class="ld">${w}${e === ': ' ? '' : '؟'}</b> ` : m) + (x.ref && x.ref[n] && !inHead ? ` <span class="rf">(${x.ref[n]})</span>` : '');
const SEC = new Map(CH.flatMap(c => c.sections.map(s => { s.ch = c; return [s.id, s]; })));
for (const s of SEC.values()) {
  const keysOf = (k, e) => (typeof k.keys === 'function' ? k.keys(e) : (k.keys || '') + (s.ch.n > 2 && !/[-^*]/.test(k.keys || '') ? '-' : ''));
  s.qs = []; s.x = EXTRA[s.id] || {};
  s.ex.forEach((g, gi) => {
    const add = q => { const tl = tail(q); if (tl) q = { ...q, text: q.text.slice(0, -tl.length) }; const hd = headOf(g) && s.qs.at(-1)?.g !== gi; return s.qs.push({ ...q, head: (/\{/.test(q.head || '') ? txt(q.head) : q.head || (g.open && g.head && txt(g.head)) || '').replace(/^پێداچوونەوە: /, ''), ...(q.text ? { text: dress(q.text, q.n, s.x, hd) } : q.ask ? { ask: dress(q.ask, q.n, s.x, hd) } : {}), fig: tl ? tl : s.x.pic && s.x.pic[q.n] ? [].concat(s.x.pic[q.n]).map(i => F.pic(i)).join('') : g.fig || '', lead: (() => { const b = /^(.*\d|[٠-٩–]+)[أ-ي]/.exec(String(q.n)), f = b && s.qs.find(o => o.text && o !== q && String(o.n).replace(/[أ-ي]+$/, '') === b[1]), i = f ? f.text.lastIndexOf('<br>') : -1; return i > 0 ? f.text.slice(0, i) : ''; })(), nte: s.x.note && s.x.note[q.n] ? `<small class="nte"><b>تێبینی:</b> ${txt(s.x.note[q.n])}</small>` : '', g: gi, i: s.qs.length, id: `${s.id}|${q.n}` }); };
    if (Array.isArray(g)) for (const x of g[2].split(';')) { const c = x.indexOf('|'), e = x.slice(c + 1), k = KIND[g[0]]; add({ kd: g[0], e, n: x.slice(0, c), head: txt(g[1]), ask: k.ask(e), keys: keysOf(k, e), tip: k.tip, tap: k.tap, range: k.tap && k.range(e), near: k.near && (v => k.near(v, e)), sort: k.sort && k.sort(e),  opts: k.pick && k.pick(e), row: g[0] === 'cmp', ok: v => k.ok(v, e), ans: () => k.ans(e), how: () => k.how(e) }); }
    else if (g.word) for (const [n, t, e, how, o = {}] of g.word) { const k = KIND[o.t || g.t || 'num']; add({ kd: o.t || g.t || 'num', e, base: o.base, view: o.view, tap: k.tap, range: k.tap && (o.base ? Math.max(6, ...[...Object.values(o.base.pts), ...o.base.all].flatMap(p => p.split(',').map(c => Math.abs(c) + 1))) : k.range(e)), n, head: g.head, text: txt(t), keys: keysOf(k, e), tip: k.tip, opts: k.pick && k.pick(e), near: k.near && !o.near && (v => k.near(v, e)), ok: v => o.near ? Math.abs(v - e) <= o.near : k.ok(v, e), ans: () => k.ans(e), how: () => how ? how.map(txt) : k.how(e) }); }
    else if (g.pick) for (const [n, t, opts, right, how] of g.pick) add({ n, text: txt(t), opts: opts.map(txt), ok: v => +v === right, ans: () => txt(opts[right]), how: () => (how || []).map(txt) });
    else if (g.unit) for (const [n, t, u] of g.unit) { const opts = UN.find(l => l.includes(u)); add({ n, head: g.head || HEAD.unit, text: txt(t.replace('…', '<i class="box"></i> بە نزیککراوەیی.')), opts, ok: v => opts[+v] === u, ans: () => u, how: () => [] }); }
    else for (const [n, t, a] of g.open) add({ n, text: txt(t), open: true, how: () => [].concat(a).map(txt) });
  });
}
const label = s => /^\d-\d$/.test(s.id) ? no(s.id.split('-').join('–')) : '';
const done = s => s.qs.filter(q => P.a[q.id] === 1 || P.a[q.id] === 2).length;
const top = (back, t, r = '') => `<header class="top"><div class="in"><a href="#${back}" aria-label="گەڕانەوە">‹</a><strong>${t}</strong><span>${r}</span></div></header>`;

// ---- home
const VER = +(document.querySelector('script[src*="app.js"]')?.src.match(/v=(\d+)/)?.[1] || 0);
function globe() {
  let l = '';
  for (const k of [.2, .55, .85]) l += `<ellipse cx="150" cy="150" rx="${128 * k}" ry="128"/>`;
  for (const y of [-92, -48, 0, 48, 92]) { const r = Math.sqrt(128 ** 2 - y * y); l += `<path d="M${150 - r} ${150 + y}Q150 ${150 + y + 22} ${150 + r} ${150 + y}"/>`; }
  return `<svg viewBox="0 0 300 300" aria-hidden="true"><defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f26a2e"/><stop offset=".5" stop-color="#f9c14a"/><stop offset=".52" stop-color="#8a4bb8"/><stop offset="1" stop-color="#27409a"/></linearGradient></defs><circle cx="150" cy="150" r="134" fill="url(#gs)"/><circle cx="204" cy="122" r="17" fill="#fff3c9"/><path d="M158 190h92M176 206h58M190 222h30" stroke="#ffd98a" stroke-width="4" stroke-linecap="round"/><g fill="none" stroke="#6b4a08" stroke-width="11">${l}<circle cx="150" cy="150" r="130"/></g><g fill="none" stroke="#e5b93c" stroke-width="7">${l}<circle cx="150" cy="150" r="130"/></g></svg>`;
}
const count = l => { const q = l.filter(s => !s.test); return [q.reduce((a, s) => a + done(s), 0), q.reduce((a, s) => a + s.qs.length, 0)]; };
const bar = (d, n) => `<span class="bar"><i style="width:${n ? d / n * 100 : 0}%"></i></span>`;
function home() {
  const last = SEC.has(P.last) ? P.last : 'open1', any = Object.keys(P.a).length || Object.keys(P.t).length;
  app.innerHTML = `<div class="hero"><div class="in"><div><h1>بیرکاری بۆ هەمووان</h1><p>پۆلی حەفتەمی بنەڕەتی</p><a class="go" href="#s-${last}">${any ? 'بەردەوامبە' : 'دەستپێبکە'}</a></div>${globe()}</div></div>
  <div class="in"><ul class="list">${CH.map(c => { const [d, n] = count(c.sections); return `<li><a href="#c-${c.n}"><span class="no">${no(c.n)}</span><span><strong>${c.title}</strong>${bar(d, n)}</span><span class="cnt">${no(d)}/${no(n)}</span></a></li>`; }).join('')}<li><a href="#s-words"><span class="no x">ئـ</span><span><strong>فەرهەنگۆک</strong><bdi class="en">Glossary</bdi><small>لاپەڕە ٢٧٠–٢٨٣</small></span><span class="cnt"></span></a></li></ul>
  ${any ? '<section class="sec" id="wipe"><button class="plain" data-do="wipe">سڕینەوەی پێشکەوتن</button></section>' : ''}<p class="ver">وەشانی ${no(VER)}</p></div>`;
}
function chapter(c) {
  const [d, n] = count(c.sections);
  app.innerHTML = `${top('home', `بەشی ${no(c.n)}`, `${no(d)}/${no(n)}`)}<div class="in"><h1 class="ct">${c.title}</h1><ul class="list">${c.sections.map(s => {
    const t = P.t[s.id], k = s.qs.length, dn = done(s);
    return `<li><a href="#s-${s.id}"><span class="no${label(s) ? '' : ' x'}">${label(s) || (s.test ? '✓' : '•')}</span><span><strong>${s.t}</strong>${s.en ? `<bdi class="en">${s.en}</bdi>` : ''}<small>لاپەڕە ${s.page}</small>${s.test || !k ? '' : bar(dn, k)}</span><span class="cnt">${!k ? '' : s.test ? (t && t.end ? `${no(t.right)}/${no(k)}` : `${no(k)} پرسیار`) : `${no(dn)}/${no(k)}`}</span></a></li>`; }).join('')}</ul></div>`;
}

// ---- learning page
const FIG = {
  power: () => `<div class="big">${draw('2^4')}<span><small style="color:var(--vi)">توان: ${no(4)}</small><small style="color:var(--no)">بنچینە: ${no(2)}</small></span></div>`,
  order: () => `<ol class="order">${['کردارەکانی ناو هێماکانی یەکتربەستن ئەنجامبدە.', 'هێزەکان ئەژمێربکە (هێزەکان بدۆزەرەوە).', 'لێکبدە و دابەشبکە بەڕیز لە ڕاستەوە بۆ چەپ.', 'کۆبکەرەوە و لێدەربکە بەڕیز لە ڕاستەوە بۆ چەپ.'].map((t, i) => `<li><b>${no(i + 1)}</b>${t}</li>`).join('')}</ol>`,
  squares: () => `<div class="tool" data-tool="sq"><label for="sqn">ڕووبەر بگۆڕە</label><input type="range" id="sqn" min="1" max="150" value="30"><div id="sqo"></div></div>`,
  tryDiv: () => `<div class="tool" data-tool="dv"><label for="dvn">ژمارەیەک بنووسە و تاقیبکەرەوە</label><input type="text" id="dvn" inputmode="numeric" autocomplete="off" maxlength="9" value="${no(5248)}"><div class="yn" id="dvo"></div></div>`,
  sieve: () => `<div class="tool" data-tool="sv"><p id="svm"></p><div class="sieve" id="svo"></div><div class="btns"><button class="go" data-do="sv+">هەنگاوی دواتر</button><button class="plain" data-do="sv0">سەرلەنوێ</button></div></div>`,
  tree: () => `<div class="tool" data-tool="tr"><label for="trn">ژمارەیەک بنووسە بۆ درەختی شیتەڵ</label><input type="text" id="trn" inputmode="numeric" autocomplete="off" maxlength="4" value="${no(280)}"><div id="tro"></div></div>`,
};
const step = ([e, t]) => `<div class="step">${e ? `<span class="eq">${draw(e)}</span>` : ''}${t ? e ? `<small>${txt(t)}</small>` : `<div>${txt(t)}</div>` : ''}</div>`;
// every part of every example has its own clip; it opens and plays at a touch
let LS = null;
const see = k => `<button class="see" data-clip="${k}" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5Z"/></svg><span>بە جووڵە ببینە</span></button><div></div>`;
const clip = pi => { const k = `${LS.id}|${exn - 1}|${pi}`; return globalThis.ANIM && ANIM.has(k) ? see(k) : ''; };
// exercises: the clip is made from the numbers of the question
const QC = new Map();
const qclip = q => { if (typeof CL === 'undefined') return ''; const k = 'q|' + q.id; if (!QC.has(k)) { const c = (q.kd && !CQ.plan[q.id] && !CQ.Q[q.id] && CL.auto(q.kd, q.e, q.how(), q.i)) || CQ.clip(q); QC.set(k, !!c); if (c) ANIM.CLIP[k] = () => c; } return QC.get(k) ? see(k) : ''; };
const LET = 'أبجدهـوز'.match(/هـ|./g);
let exn = 0;
function block(b) {
  const [k, x, y, z, w] = b;
  if (FIG[k]) return FIG[k]();
  if (k === 'p') return `<p>${txt(x)}</p>`;
  if (k === 'eqs') return `<div class="eqs">${x.map(e => `<span class="eq">${draw(e)}</span>`).join('')}</div>`;
  if (k === 'pic') return `<figure>${F.pic(x)}${y ? `<figcaption>${txt(y)}</figcaption>` : ''}</figure>`;
  if (k === 'pics') return `<figure class="row">${x.map(i => F.pic(i)).join('')}</figure>`;
  if (k === 'yel') return `<div class="yel">${x.map(e => `<span class="eq">${draw(e)}</span>`).join('')}</div>`;
  if (k === 'steps') return `<div class="steps">${x.map(step).join('')}</div>`;
  if (k === 'toc') return `<div class="toc"><h3>لەم بەشەدا</h3><ul>${x.map(t => `<li>${t}</li>`).join('')}</ul></div>`;
  if (k === 'career') return `<div class="gate"><h3>پیشە ${x} <bdi class="en">Career: ${y}</bdi></h3><p>${txt(z)}</p></div>`;
  if (k === 'gate') return `<div class="gate"><h3>دەروازەیەک لەسەر ${x}</h3>${y ? F.pic(y) : ''}<p>${txt(z)}</p></div>`;
  if (k === 'erratum') return `<p class="err">${txt(x)}</p>`;
  if (k === 'rule') return `<div class="rule"><h3>${x}</h3><div>${txt(y)}</div>${z.map(e => `<span class="eq">${draw(e)}</span>`).join('')}</div>`;
  if (k === 'prop') return `<div class="rule prop"><h3>${x}</h3>${y ? F.pic(y) : ''}<dl>${[2, 4, 6].map(i => `<div><dt>${b[i + 1]}</dt><dd>${txt(b[i + 2])}</dd></div>`).join('')}</dl></div>`;
  if (k === 'hint') return `<div class="hint"><h3>${x}</h3><p>${txt(y)}</p></div>`;
  if (k === 'think') return `<div class="think"><h3>${y || 'بیربکەوە و تاوتوێبکە'}</h3><ol>${x.map(t => `<li>${txt(t)}</li>`).join('')}</ol></div>`;
  if (k === 'table') return `<div class="tb">${z ? `<b>${z}</b>` : ''}<table>${x.length ? `<tr>${x.map(t => `<th>${txt(t)}</th>`).join('')}</tr>` : ''}${y.map(r => { const one = r.length > 1 && r.slice(1).every(t => t === ''); return `<tr${one ? ' class="hd"' : ''}>${one ? `<td colspan="${r.length}">${txt(r[0])}</td>` : r.map(t => `<td>${txt(t)}</td>`).join('')}</tr>`; }).join('')}</table></div>`;
  if (k === 'rev') { exn++; return `<div class="exm"><h2><span><b>${x}</b></span><em>${y} <span class="rf">(لاپەڕە ${z})</span></em></h2>${w.map(([q, st], pi) => `<div class="part"><div class="q"><i class="lt">■</i><div>${txt(q)}</div></div>${st.map(step).join('')}${clip(pi)}</div>`).join('')}</div>`; }
  if (k === 'html') return txt(x);
  if (k === 'anim') return globalThis.ANIM && ANIM[x] ? ANIM.frame(x) : '';
  if (k === 'sum') return `<div class="rule"><table class="vs">${x.map(l => `<tr>${l.map(t => `<td>${t ? draw(t).replace('class="o"', 'class="u"') : ''}</td>`).join('')}</tr>`).join('')}</table></div>`;
  if (k === 'ladder') return `<div class="rule"><h3>دابەشکردنی پلەدار</h3><div class="lads">${x.map(n => `<div>${KIND.fac.how(n)[1]}${draw(`${n}=${M.powers(M.primes(n))}`)}</div>`).join('')}</div></div>`;
  if (k === 'ex') return `<div class="exm"><h2><span>نموونە <b>${no(++exn)}</b></span><em>${txt(x)}</em></h2>${z ? `<p class="ins">${txt(z)}</p>` : ''}${y.map(([q, st], pi) => `<div class="part">${q ? `<div class="q">${y.length > 1 ? `<i class="lt">${LET[pi]}</i>` : ''}<div>${txt(q)}</div></div>` : ''}${st.map(step).join('')}${clip(pi)}</div>`).join('')}</div>${w && !clip(0) ? block(['anim', w]) : ''}`;
}
const toNum = s => +s.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776).replace(/\D/g, '');
let sv = 0;
const TOOL = {
  sq() { const n = +$('#sqn').value, k = Math.floor(Math.sqrt(n)), w = k * k === n ? k : k + 1; let c = '';
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const inn = x < k && y < k; c += `<i class="${inn ? '' : k * k + (x >= k ? y : w + (w - 2 - x)) < n ? 'e' : 'h'}"></i>`; }
    $('#sqo').innerHTML = `<div class="sq" style="grid-template-columns:repeat(${w},1fr)">${c}</div><p style="text-align:center;margin-top:10px" class="eq">${k * k === n ? draw(`v${n}=${k}`) : draw(`${k * k}<${n}<${w * w}`)}</p><p style="text-align:center">${k * k === n ? 'دووجای تەواوە' : draw(`v${n}~${Math.round(Math.sqrt(n))}`)}</p>`; },
  dv() { const n = toNum($('#dvn').value); $('#dvo').innerHTML = [2, 3, 4, 5, 6, 8, 9, 10].map(d => { const y = n > 0 && n % d === 0; return `<span class="${y ? 'y' : ''}">${no(d)} ${y ? '✓' : '✗'}</span>`; }).join(''); },
  sv() { const ps = [2, 3, 5, 7].slice(0, Math.max(0, sv - 1)); let h = '';
    for (let i = 1; i <= 100; i++) { const pr = ps.includes(i) || (sv >= 6 && M.isPrime(i)), off = !pr && ((sv > 0 && i === 1) || ps.some(p => i % p === 0)); h += `<button data-do="sv+" tabindex="-1" class="${pr ? 'pr' : off ? 'off' : ''}">${no(i)}</button>`; }
    $('#svo').innerHTML = h;
    $('#svm').textContent = sv === 0 ? 'هەموو ژمارەکان لە ١ تا ١٠٠' : sv === 1 ? 'ژمارە ١ لاببە.' : sv < 6 ? `ژمارە ${no(ps.at(-1))} دەوربدە، و ئەوانەی بەسەر ${no(ps.at(-1))} دا دابەشدەبن لاببە.` : `${no(25)} ژمارەی خۆبەش هەیە بچووکتر لە ${no(100)}.`; },
  tr() { const n = toNum($('#trn').value); if (n < 2) return $('#tro').textContent = 'ژمارەیەکی گەورەتر لە ١ بنووسە.';
    const nodes = [], lines = []; let leaf = 0;
    const go = (v, y) => { const l = M.primes(v); if (l.length === 1) { const x = leaf++; nodes.push([x, y, v, 1]); return x; }
      const f = M.factors(v), a = f.filter(d => d > 1 && d * d <= v).at(-1), p = go(a, y + 1), q = go(v / a, y + 1), x = (p + q) / 2; nodes.push([x, y, v]); lines.push([x, y, p], [x, y, q]); return x; };
    go(n, 0); const h = Math.max(...nodes.map(c => c[1])), W = 340, sx = x => leaf === 1 ? W / 2 : W - 28 - x * (W - 56) / (leaf - 1), sy = y => 22 + y * 58;
    $('#tro').innerHTML = `<svg class="tree" viewBox="0 0 ${W} ${sy(h) + 22}" role="img" aria-label="درەختی شیتەڵ">${lines.map(([x, y, c]) => `<line x1="${sx(x)}" y1="${sy(y) + 12}" x2="${sx(c)}" y2="${sy(y + 1) - 14}"/>`).join('')}${nodes.map(([x, y, v, p]) => `${p ? `<circle cx="${sx(x)}" cy="${sy(y)}" r="14" fill="#f2b632"/>` : ''}<text class="${p ? 'p' : ''}" x="${sx(x)}" y="${sy(y) + 6}">${no(v)}</text>`).join('')}</svg><p class="eq" style="text-align:center">${draw(`${n}=${M.powers(M.primes(n))}`)}</p>`; },
};
const bk = s => `<a class="book" href="#b-${s.id}">لاپەڕەی کتێب ${s.page}</a>`;
function learn(s) {
  exn = 0; LS = s;
  app.innerHTML = `${top(`c-${s.ch.n}`, `${label(s)} ${s.t}`)}<div class="in">${tabs(s, 0)}<div class="ttl">${label(s) ? `<b>${label(s)}</b>` : ''}<div><h1>${s.t}</h1>${s.en ? `<bdi class="en">${s.en}</bdi>` : ''}</div></div>${bk(s)}
  ${s.goal ? `<p class="goal">${label(s) ? '<b>فێربە</b> ' : ''}${txt(s.goal)}</p>` : ''}${s.voc ? `<div class="voc"><h3>زاراوەکان <bdi class="en">Vocabularies</bdi></h3><ul>${s.voc.map(([k, e]) => `<li><b>${k}</b><bdi class="en">${e}</bdi></li>`).join('')}</ul></div>` : ''}
  <div class="learn">${s.learn.map(block).join('')}</div>${s.qs.length ? `<a class="go wide" href="#s-${s.id}-ex">ڕاهێنان</a>` : (n => n ? `<a class="go wide" href="#s-${n.id}">دواتر</a>` : '')(s.ch.sections[s.ch.sections.indexOf(s) + 1])}</div>`;
  sv = 0; app.querySelectorAll('[data-tool]').forEach(t => TOOL[t.dataset.tool]());
}
const tabs = (s, on) => s.learn && s.qs.length ? `<nav class="tabs"><a href="#s-${s.id}" ${on ? '' : 'aria-current="page"'}>فێربوون</a><a href="#s-${s.id}-ex" ${on ? 'aria-current="page"' : ''}>ڕاهێنان</a></nav>` : '<div style="height:20px"></div>';
// ---- glossary
const WB = { id: 'words', page: '٢٧٠–٢٨٣' };
const fold = s => s.toLowerCase().replace(/[\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/[كک]/g, 'ک').replace(/[يىێئ]/g, 'ی').replace(/ۆ/g, 'و').replace(/ڕ/g, 'ر').replace(/ڵ/g, 'ل').replace(/[ةە]/g, 'ه');
const GL = WORDS.split('\n').filter(l => l[0] !== '@').map(l => l[0] === '#' ? l.slice(1) : l.split('|'));
function glossary(f = '') {
  const q = fold(f.trim()), l = q ? GL.filter(r => Array.isArray(r) && fold(r.join('|')).includes(q)) : GL;
  $('#gl').innerHTML = l.length ? `<table class="gl"><thead><tr><th>کوردی</th><th>عربي</th><th><bdi class="en">English</bdi></th></tr></thead><tbody>${l.map((r, i) => Array.isArray(r) ? `<tr><td>${r[0]}</td><td lang="ar">${r[1]}</td><td><bdi class="en" lang="en">${r[2]}</bdi></td></tr>` : `<tr class="hd" id="g${i}"><td colspan="3">${r}</td></tr>`).join('')}</tbody></table>` : '<p class="key">هیچ وشەیەک نەدۆزرایەوە.</p>';
}
function words() {
  app.innerHTML = `${top('home', 'فەرهەنگۆک')}<div class="in"><div class="ttl"><div><h1>فەرهەنگۆک</h1><bdi class="en">Glossary</bdi></div></div>${bk(WB)}
  <input id="gq" type="search" autocomplete="off" placeholder="گەڕان: کوردی، عربي، English" aria-label="گەڕان لە فەرهەنگۆک">
  <nav class="abc" aria-label="پیتەکان">${GL.map((r, i) => Array.isArray(r) ? '' : `<button data-do="abc" data-i="${i}">${r}</button>`).join('')}</nav><div id="gl"></div></div>`;
  glossary();
}
// ---- the scanned pages of the book
function book(s) {
  const [a, b = a] = s.page.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).split('–').map(Number); let h = '';
  for (let i = a; i <= b; i++) h += `<div class="pg"><button data-do="zoom" aria-label="گەورەکردنی لاپەڕە ${no(i)}"><img src="pages/${i}.webp" width="1000" height="1290" ${i > a + 1 ? 'loading="lazy"' : ''} alt="لاپەڕە ${no(i)}"></button></div>`;
  app.innerHTML = `${top(`s-${s.id}`, `لاپەڕەی کتێب ${s.page}`)}<div class="in pgs"><p class="key">پەنجە لە لاپەڕەکە بدە بۆ گەورەکردنی.</p>${h}</div>`;
}

// ---- list of exercises
const plainLen = h => h.replace(/<sup>/g, '').replace(/<[^>]*>/g, '').replace(/&\w+;/g, '+').length;
function card(s, q, v, res) {
  const near = s.qs[q.i - 1], body = (q.text || q.ask || '') + (near && near.fig === q.fig ? '' : q.fig) + q.nte, few = q.opts && !q.row, media = /<(img|svg class="fig|table|div)/.test(body);
  const wide = media || few || plainLen(body) > 17 || (q.sort && q.sort.length > 3);
  const st = v === 1 ? 'y' : v === 2 ? 'w' : v === 0 ? 'z' : v === 3 ? 's' : '', mark = { y: '✓', w: '✓', z: '✗', s: '•' }[st] || '';
  const ans = st && st !== 's' && !q.open ? `<span class="an">${q.ans()}</span>` : '';
  return `<a href="#q-${s.id}-${q.i}" class="qc ${st}${wide ? ' wide' : plainLen(body) > 11 ? ' sm' : ''}"><span class="qn">${no(q.n)}</span><div class="qt${/^<(img|div class="scr)/.test(body) ? ' io' : ''}">${body}${q.sort ? `<div class="so">${q.sort.map(o => `<span>${o}</span>`).join('')}</div>` : ''}${few ? `<ol class="po">${q.opts.map((o, i) => `<li><i>${LET[i]}</i><span>${o}</span></li>`).join('')}</ol>` : ''}${ans}</div>${mark ? `<span class="mk">${mark}</span>` : ''}</a>`;
}
// what the book prints above a question: the green bar, «see example», an instruction; and the box at the side of it
const BAR = { g: 'ڕاهێنانی ئاراستەکراو', f: 'ڕاهێنانی ئازاد', p: 'ڕاهێنان و شیکاری پرسیارەکان' };
function before(s, q) {
  const { bar: b = {}, see = {}, say = {}, pre = {} } = s.x, k = b[q.n];
  return [(pre[q.n] ? `<div class="say">${pre[q.n]}</div>` : '') + (k === 'r' ? '<div class="bhd r">پێداچوونەوە</div>' : BAR[k] ? `<div class="bhd">${BAR[k]}</div>` : k ? `<div class="bhd c">${k}</div>` : '') + side(s, q, 1) + (say[q.n] ? `<div class="say">${txt(say[q.n])}</div>` : ''), see[q.n] ? `<span class="see">تەماشای نموونەی <i>${no(see[q.n])}</i></span>` : ''];
}
const side = (s, q, first = 0) => { const d = s.x.side && s.x.side[q.n]; return d && (d[3] || 0) === first ? `<aside class="sd${/^لەبیرت|^تێبینی|^یارمەتی|^ئاگادار/.test(d[1]) ? ' m' : ''}"><h3>${d[1]}</h3>${[].concat(d[0] || []).map(i => F.pic(i)).join('')}${d[2] ? `<p>${txt(d[2])}</p>` : ''}</aside>` : ''; };
function board(s) {
  const t = P.t[s.id], res = s.test && t && t.end;
  const next = s.qs.find(q => s.test ? !(t && q.id in t.v) : P.a[q.id] === undefined) || s.qs[0];
  const val = q => s.test ? (res ? +!!t.ok[q.id] : t && q.id in t.v ? 3 : undefined) : P.a[q.id];
  app.innerHTML = `${top(`c-${s.ch.n}`, `${label(s)} ${s.t}`, s.test ? '' : `${no(done(s))}/${no(s.qs.length)}`)}<div class="in">${tabs(s, 1)}${bk(s)}
  ${res ? `<div class="score"><b>${no(t.right)} لە ${no(s.qs.length)}</b><p>پرسیارێک بکەرەوە بۆ بینینی شیکارەکەی.</p></div>` : s.test ? '<p class="key">وەڵامەکان دوای تەواوکردنی تاقیکردنەوە دەردەکەون.</p>' : ''}
  ${res ? '<button class="go wide" data-do="again">دووبارە تاقیبکەرەوە</button>' : `<a class="go wide" href="#q-${s.id}-${next.i}">${next.i ? 'بەردەوامبە لە پرسیاری ' + no(next.n) : 'دەستپێبکە'}</a>`}<div style="height:24px"></div>
  ${s.ex.map((g, gi) => { const h = headOf(g), l = s.qs.filter(q => q.g === gi); if (!l.length) return ''; const [b, e] = before(s, l[0]), r = h && s.x.ref && s.x.ref[l[0].n], same = !b && !r && gi && h === headOf(s.ex[gi - 1]); return `<section class="grp">${b}${h && !same || e ? `<h2>${e}${same ? '' : h}${r ? ` <span class="rf">(${no(r)})</span>` : ''}</h2>` : ''}<div class="cards">${l.map((q, i) => (i ? `<div class="bw">${before(s, q).join('')}</div>`.replace('<div class="bw"></div>', '') : '') + card(s, q, val(q), res) + side(s, q)).join('')}</div></section>`; }).join('')}</div>`;
  // a picture or table shared by questions that follow each other is drawn once
  app.querySelectorAll('.cards').forEach(c => { let last = new Set(); c.querySelectorAll('.qc').forEach(q => { const now = new Set(); q.querySelectorAll('.qt>img,.qt>svg,.qt>table,.qt>div:not(.so)').forEach(e => { const k = e.outerHTML; now.add(k); if (last.has(k)) e.remove(); }); last = now; }); });
}

// ---- one question
let Q = null;   // { s, q, v: typed, st: '' | 'y' | 'z' , sol }
function question(s, q) {
  const t = P.t[s.id], res = s.test && t && t.end, was = P.a[q.id];
  Q = { s, q, v: '', st: '', sol: false, res };
  if (s.test && t && q.id in t.v) Q.v = t.v[q.id];
  if (res) { Q.st = q.open ? '' : t.ok[q.id] ? 'y' : 'z'; Q.sol = true; }
  if (!s.test && was !== undefined && q.id in P.v) { Q.v = P.v[q.id]; Q.st = q.open ? '' : was ? 'y' : 'z'; Q.sol = Q.old = true; }
  paint();
}
const show = (q, v) => q.opts ? q.opts[v] : q.sort ? v.split(',').map(i => q.sort[i]).join('، ') : q.tap === 'plane' ? draw(`(${v})`) : draw(v);
const solution = q => `<div class="sol">${!q.open && Q.st === 'z' && Q.v !== '' ? `<div class="mine">وەڵامی تۆ: ${show(q, Q.v)}</div>` : ''}${q.how().map(x => `<div>${x}</div>`).join('')}${q.open ? '' : `<div class="r">وەڵام: ${q.ans()}</div>`}${qclip(q)}</div>`;
const CAP = { '.': ',', ':': '<span>کەرت</span>', '^': '<span>توان</span>', '*': '×', '/': '÷', ';': '؛', ',': '،', '+': '+', '-': '−', '(': '(', ')': ')', '=': '=' }, NAMES = { 'ه': 'هـ', 'ج': 'جـ' };
function pad(q) {
  const all = q.keys.split(''), many = all.length > 3, x = many ? [] : all;
  const key = k => k === undefined ? '<span></span>' : `<button class="f" data-k="${k}">${CAP[k] || NAMES[k] || k}</button>`, dig = k => `<button data-k="${k}">${no(k)}</button>`;
  return `${many ? `<div class="pad more" dir="rtl" style="grid-template-columns:repeat(${all.length > 7 ? Math.ceil(all.length / 2) : all.length},1fr)">${all.map(key).join('')}</div>` : ''}<div class="pad" dir="ltr">${[7, 8, 9].map(dig).join('')}<button class="f" data-k="del" aria-label="سڕینەوەی یەک">⌫</button>${[4, 5, 6].map(dig).join('')}${many ? '<button class="f" data-k="clr" style="grid-row:span 2">سڕینەوە</button>' : key(x[0])}${[1, 2, 3].map(dig).join('')}${many ? '' : key(x[1])}${many ? '' : x[2] ? key(x[2]) : '<button class="f" data-k="clr">سڕینەوە</button>'}${dig(0)}<button class="go" data-do="check" style="grid-column:span ${many ? 3 : 2}">${Q.s.test ? 'پاشەکەوتکردن' : 'پشکنین'}</button></div>`;
}
function paint() {
  const { s, q, v, st, sol } = Q, right = st === 'y', shut = right || sol, next = s.qs[q.i + 1], test = s.test && !Q.res;
  const opts = q.opts && `<div class="opts${q.row ? ' row' : ''}">${q.opts.map((o, i) => `<button data-pick="${i}" ${shut ? 'disabled' : ''} class="${shut && q.ok(i) ? 'y' : String(i) === v && v !== '' ? (st === 'z' ? 'z' : 'sel') : ''}">${o}</button>`).join('')}</div>`;
  const link = (h, l) => `<a class="plain" style="display:grid;place-items:center;text-decoration:none" href="#${h}">${l}</a>`;
  const nav = next ? `<a class="go" href="#q-${s.id}-${next.i}" id="next">دواتر</a>` : test ? '<button class="go" data-do="finish">تەواوکردن</button>' : `<a class="go" href="#s-${s.id}-ex">تەواو</a>`;
  const field = q.open ? `<textarea id="own" rows="3" ${shut ? 'readonly' : ''} placeholder="وەڵامەکەت لێرە بنووسە" aria-label="وەڵامەکەت">${esc(v)}</textarea>`
    : opts ? opts : q.sort ? `<div class="srt ${st}">${q.sort.map((o, i) => { const p = v === '' ? -1 : v.split(',').indexOf(String(i)); return `<button data-sort="${i}" ${shut ? 'disabled' : ''} class="${p < 0 ? '' : 'sel'}">${p < 0 ? '' : `<b>${no(p + 1)}</b>`}${o}</button>`; }).join('')}</div>`
    : q.tap ? `<div id="tap" class="tapp ${st}">${q.tap === 'plane' ? F.plane({ ...(q.base ? q.base.pts : {}), ...(v ? { _v: v } : {}) }, { n: q.range, join: q.base && q.base.join }) : F.line(...q.range, v ? [+v] : [])}</div>${v && q.tap === 'plane' ? `<p class="eq" style="text-align:center">${draw(`(${v})`)}</p>` : v ? '' : '<p class="cnt" style="white-space:normal">پەنجە لەسەر شوێنەکە دابنێ.</p>'}`
    : `<div class="out ${st}" id="out" aria-live="polite">${v ? draw(v) : ''}${shut ? '' : '<i class="c"></i>'}</div>`;
  const msg = !st || q.open ? '' : right ? P.a[q.id] === 2 && !Q.res ? 'ڕاستە، لە هەوڵی دووەمدا.' : 'ڕاستە!' : Q.near && !shut ? 'بەهاکەی ڕاستە، بەڵام سادەتری بکە.' : shut ? 'ڕاست نییە.' : 'ڕاست نییە، جارێکی تر هەوڵبدەوە.';
  const self = q.open && sol && (!s.test || Q.res);
  app.innerHTML = `${top(`s-${s.id}-ex`, `پرسیاری ${no(q.n)}`, `${no(q.i + 1)}/${no(s.qs.length)}`)}<div class="in work">
  ${q.head ? `<p class="head">${q.head}</p>` : ''}${q.lead ? `<div class="ask txt ldq">${q.lead}</div>` : ''}${q.text ? `<div class="ask txt">${q.text}${q.view ?? q.fig}${q.nte}</div>` : `<div class="ask">${q.ask}</div>${q.fig}${q.nte}`}${q.tip && !shut ? `<p class="cnt" style="white-space:normal">${q.tip}</p>` : ''}
  ${field}
  ${msg ? `<p class="msg ${st}" role="status">${msg}</p>` : ''}
  ${shut ? solution(q) : ''}
  ${shut || q.open || q.opts ? '' : q.tap || q.sort ? `<button class="go wide" data-do="check">${test ? 'پاشەکەوتکردن' : 'پشکنین'}</button>` : pad(q)}
  ${self ? `<p class="head">وەڵامەکەت لەگەڵ ئەمە بەراورد بکە: ڕاستە؟</p><div class="btns"><button class="go" data-mark="1">بەڵێ، ڕاستە</button><button class="plain" data-mark="0">نەخێر</button></div>` : ''}
  <div class="btns">${test ? `${link(`s-${s.id}-ex`, 'لیستی پرسیارەکان')}${q.open ? `<button class="go" data-do="check">${next ? 'دواتر' : 'تەواوکردن'}</button>` : nav}`
    : shut ? `${Q.old ? '<button class="plain" data-do="redo">دووبارە هەوڵبدەوە</button>' : ''}${self && !Q.old ? '' : nav}`
    : q.open ? `<button class="go" data-do="sol">وەڵام ببینە</button>${link(next ? `q-${s.id}-${next.i}` : `s-${s.id}-ex`, 'بازدان')}` : link(next ? `q-${s.id}-${next.i}` : `s-${s.id}-ex`, 'بازدان')}</div></div>`;
}
const testOf = s => P.t[s.id] ||= { v: {}, ok: {}, end: false, right: 0 };
function check() {
  const { s, q, v } = Q; if (Q.st === 'y' || Q.sol) return;
  if (s.test) { if (v === '' && !q.open) return; testOf(s).v[q.id] = v; save(); const n = s.qs[q.i + 1]; if (n) location.hash = `q-${s.id}-${n.i}`; else finish(); return; }
  if (v === '') return;
  const y = q.ok(v), was = P.a[q.id]; Q.st = y ? 'y' : 'z'; Q.near = !y && !!q.near && q.near(v);
  if (Q.near) return paint();
  if (y) P.a[q.id] = was === 1 || (was === undefined && !P.w[q.id]) ? 1 : 2;
  else if (P.w[q.id]) { if (was !== 1) P.a[q.id] = 0; Q.sol = true; }    // second wrong try: now the answer
  else { P.w[q.id] = 1; save(); return paint(); }
  delete P.w[q.id]; if (P.a[q.id] !== 1 || y) P.v[q.id] = v; save(); paint();
}
function finish() {
  const s = Q.s, t = P.t[s.id] ||= { v: {}, ok: {}, end: false, right: 0 };
  t.ok = {}; for (const q of s.qs) if (!q.open && q.id in t.v && q.ok(t.v[q.id])) t.ok[q.id] = 1;
  t.right = Object.keys(t.ok).length; t.end = true; save();
  if (location.hash === `#s-${s.id}-ex`) route(); else location.hash = `s-${s.id}-ex`;
}
function press(k) {
  if (!Q || Q.q.opts || Q.q.tap || Q.q.sort || Q.q.open || Q.st === 'y' || Q.sol) return;
  let v = Q.v;
  if (k === 'del') v = v.slice(0, -1); else if (k === 'clr') v = '';
  else if (/\d/.test(k)) v = v.length < 60 ? v + k : v;
  else if (Q.q.keys.includes(k)) {
    const can = M.can(v, k);
    if (can) v += k;
  }
  Q.v = v;
  if (Q.st) { Q.st = ''; paint(); } else $('#out').innerHTML = (v ? draw(v) : '') + '<i class="c"></i>';
}

// ---- events
app.addEventListener('click', e => {
  const pl = e.target.closest('#tap svg');
  if (pl && Q.st !== 'y' && !Q.sol) {
    const r = pl.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    if (Q.q.tap === 'line') { const a = +pl.dataset.a, n = pl.dataset.b - a; Q.v = String(Math.round(Math.max(0, Math.min(1, (fx * 330 - 18) / 294)) * n * 20) / 20 + a); }
    else { const n = +pl.dataset.n, W = 2 * (n * 24 + 16), f = v => Math.max(-n, Math.min(n, Math.round((v * W - W / 2) / 24))) || 0; Q.v = `${f(fx)},${-f(fy) || 0}`; }
    Q.st = ''; return paint();
  }
  const b = e.target.closest('button'); if (!b) return;
  const { k, pick, mark, do: d } = b.dataset;
  if (k) return press(k);
  if (b.dataset.sort) { const i = b.dataset.sort, l = Q.v === '' ? [] : Q.v.split(','), at = l.indexOf(i); at < 0 ? l.push(i) : l.splice(at, 1); Q.v = l.join(); Q.st = ''; return paint(); }
  if (pick) { Q.v = pick; Q.st = ''; return check(); }
  if (mark) { const { s, q } = Q; if (s.test) { const t = P.t[s.id]; if (+mark) t.ok[q.id] = 1; else delete t.ok[q.id]; t.right = Object.keys(t.ok).length; } else { P.a[q.id] = +mark; P.v[q.id] = Q.v; } save(); const n = Q.s.qs[Q.q.i + 1]; return location.hash = n ? `q-${Q.s.id}-${n.i}` : `s-${Q.s.id}-ex`; }
  if (d === 'check') check();
  if (d === 'sol') { Q.sol = true; paint(); }
  if (d === 'redo') { Q.v = ''; Q.st = ''; Q.sol = Q.old = false; paint(); }
  if (d === 'zoom') b.parentNode.classList.toggle('big');
  if (d === 'finish') finish();
  if (d === 'again') { const s = cur(); delete P.t[s.id]; save(); route(); }
  if (d === 'sv+') { sv = Math.min(6, sv + 1); TOOL.sv(); }
  if (d === 'sv0') { sv = 0; TOOL.sv(); }
  if (d === 'wipe') $('#wipe').innerHTML = '<p>هەموو پێشکەوتنەکەت دەسڕێتەوە؟</p><div class="btns"><button class="plain" data-do="wipe!">بەڵێ، بیسڕەوە</button><button class="go" data-do="keep">نەخێر</button></div>';
  if (d === 'wipe!') { P = { a: {}, t: {}, v: {}, w: {}, last: '' }; save(); route(); }
  if (d === 'abc') { const g = $('#gq'); if (g.value) { g.value = ''; glossary(); } $('#g' + e.target.closest('[data-i]').dataset.i).scrollIntoView({ block: 'start' }); }
  if (d === 'keep') route();
});
app.addEventListener('input', e => { if (e.target.id === 'own') { Q.v = e.target.value; return; } if (e.target.id === 'gq') return glossary(e.target.value); const t = e.target.closest('[data-tool]'); if (t) TOOL[t.dataset.tool](); });
addEventListener('keydown', e => {
  if (!location.hash.startsWith('#q-') || e.metaKey || e.ctrlKey || e.target.matches('input,textarea')) return;
  const k = e.key.replace(/[٠-٩]/, d => d.charCodeAt(0) - 1632).replace(/[۰-۹]/, d => d.charCodeAt(0) - 1776);
  if (k === 'Enter' && !e.target.matches('button,a')) { e.preventDefault(); return Q.st === 'y' ? $('#next')?.click() : check(); }
  if (k === 'Backspace') { e.preventDefault(); press('del'); }
  if (k === '،') press(','); if (/^[\d.*^;:/+()\u0621-\u06d3-]$/.test(k)) press(k); if (k === ',') press('.');
});
const at = () => location.hash.slice(1).match(/^([sqcb])-(.+?)(?:-(ex))?$/) || [];
function cur() { let [, k, id] = at(); if (k === 'q') id = id.replace(/-\d+$/, ''); return SEC.get(id); }
function route() {
  const [, k, id, ex] = at(), s = cur();
  if (id === 'words') { k === 'b' ? book(WB) : words(); }
  else if (!s) { const c = k === 'c' && CH.find(c => c.n === +id); c ? chapter(c) : home(); }
  else { if (!s.test && P.last !== s.id) { P.last = s.id; save(); }
    if (k === 'q') { const q = s.qs[+id.match(/-(\d+)$/)?.[1]]; q ? question(s, q) : board(s); } else if (k === 'b') book(s); else if (s.qs.length && (ex || !s.learn)) board(s); else learn(s); }
  scrollTo(0, 0);
}
addEventListener('hashchange', route);

globalThis.ANIM && (ANIM.txt = txt, ANIM.stepsOf = k => { if (k.startsWith('q|')) return []; const [id, e, i] = k.split('|'); const b = SEC.get(id).learn.filter(b => b[0] === 'ex' || b[0] === 'rev')[e]; return b[b[0] === 'ex' ? 2 : 4][i][1]; });
route();
globalThis.B7 = { SEC, solve() { Q.sol = true; paint(); } };
}
