// Arithmetic, right-to-left maths display, answer checking and worked solutions.
// Expressions are ASCII in reading order: 36-(2*6)/3, 5^2, v30 (square root), 3:8 (fraction).
const M = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ar = s => String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const clean = n => +(+n).toPrecision(12);
  const str = n => { n = clean(n); const s = String(n); return /e/.test(s) ? n.toFixed(12).replace(/\.?0+$/, '') : s; };
  // digits of a number as the book prints them: thousands apart, comma for decimals
  function digits(s) {
    let [a, b] = String(s).split('.');
    if (a.length > 3) a = a.replace(/\B(?=(\d{3})+$)/g, '\u202f');
    return ar(a) + (b === undefined ? '' : ',' + ar(b));
  }
  const num = s => `<bdo dir="ltr" class="n">${digits(s)}</bdo>`;
  const OPS = { '*': '×', '/': '÷', '+': '+', '-': '−', '=': '=', '<': '&lt;', '>': '&gt;', '~': '≈', '?': '<i class="box"></i>', '%': '٪', '≠': '≠', '≟': '<span class="qe">=</span>', '✓': '<b class="r">✓</b>', '✗': '<b class="r">✗</b>' };
  const VAR = /[\u0621-\u064a\u066e-\u06d3]/, NAME = { 'ه': 'هـ', 'ج': 'جـ' };
  // draws any expression, finished or half typed
  function draw(src) {
    const t = String(src).match(/\d+(?:\.\d*)?|\.\d+|\S/g) || [];
    let i = 0;
    const bare = h => h.replace(/^<span class="g">\((.*)\)<\/span>$/s, '$1');
    const atom = () => {
      const p = t[i - 1], x = t[i++];
      if (x === undefined) return '<i class="box"></i>';
      if (x === '#') return `<bdo dir="ltr" class="n">${ar(t[i++]).replace('.', ',')}</bdo>`;   // digits joined, no gaps
      if (/[\d.]/.test(x)) return num(x) + (t[i] === '_' ? (i++, '<span class="gap"></span>') : '');
      if (x === '(' || x === '[') {
        const end = x === '(' ? ')' : ']'; let h = '';
        while (i < t.length && t[i] !== end) h += piece();
        const shut = t[i] === end; if (shut) i++;
        return `<span class="g">${x}${h}${shut ? end : ''}</span>`;
      }
      if (x === '«' || x === '‹') { const end = x === '«' ? '»' : '›'; let h = ''; while (i < t.length && t[i] !== end) h += piece(); i++; return `<span class="c${x === '«' ? 'r' : 'b'}">${h}</span>`; }
      if (x === 'v') return `<span class="rt"><svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M10 11 L8 9.5 L4.5 19 L0 .7" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg><span>${bare(atom())}</span></span>`;
      if (x === '|') { let h = ''; while (i < t.length && t[i] !== '|') h += piece(); i++; return `<span class="ab">${h}</span>`; }
      if (x === ';') return '<span class="sep">؛</span>';
      if (x === ',') return '<span class="sep">،</span>';
      if (x === '…') return '<span class="sep">…</span>';
      if (x === '!') return `<mark>${piece()}</mark>`;
      if (x === '_') return '';
      if (x === '-' && (p === undefined || '([=<>+-*/:^~;,?|«‹≟'.includes(p))) return '<span class="u">−</span>';
      return x === '%' ? '<span class="u">٪</span>' : OPS[x] ? `<span class="o">${OPS[x]}</span>` : VAR.test(x) ? `<span class="x">${NAME[x] || x}</span>` : esc(x);
    };
    const pow = () => {
      let h = atom();
      while (t[i] === '^') { i++; h = `<span class="pw">${h}<sup${t[i] === '0' ? ' class="z0"' : ''}>${i < t.length && /[\d(\-]|[\u0621-\u06d3]/.test(t[i]) ? (t[i] === '-' ? (i++, '−' + atom()) : atom()) : '<i class="box"></i>'}</sup></span>`; }
      return h;
    };
    const piece = () => {
      let h = pow();
      while (t[i] === ':') { i++; const m = t[i] === '-' ? (i++, '<span class="u">−</span>') : ''; h = `<span class="fr"><span>${bare(h)}</span><span>${m}${bare(pow())}</span></span>`; }
      return h;
    };
    let h = '';
    while (i < t.length) h += piece();
    // a sign never leaves its number at the end of a line
    h = h.replace(/(<span class="u">−<\/span>)(<bdo[^>]*>[^<]*<\/bdo>|<span class="x">[^<]*<\/span>)/g, '<span class="nw">$1$2</span>');
    return `<span class="mx" dir="rtl" data-x="${esc(src)}">${h}</span>`;   // data-x: clips.js reads the expression back
  }

  // ---- reading an expression into a tree
  function parse(src) {
    const t = String(src).match(/\d+(?:\.\d+)?|\S/g) || []; let i = 0;
    const bad = () => { throw new Error('expression: ' + src); };
    const prim = () => {
      const x = t[i++];
      if (/^\d/.test(x || '')) {
        if (t[i] === '%') { i++; const s = x.split('.'), k = (s[1] || '').length; return { k: 'n', v: clean(x / 100), f: low([Math.round(x * 10 ** k), 100 * 10 ** k]) }; }
        if (t[i] === '_') { i++; const a = +t[i], b = +t[i + 2]; i += 3; return { k: 'n', v: +x + a / b, f: low([+x * b + a, b]) }; }
        return { k: 'n', v: +x };
      }
      if (x === 'v') return { k: 'v', a: prim() };
      if (x === '|') { const a = sum(); if (t[i++] !== '|') bad(); return { k: 'abs', a }; }
      if (x === '(' || x === '[') { const a = sum(); if (t[i++] !== (x === '(' ? ')' : ']')) bad(); return { k: 'g', a, b: x }; }
      if (x && VAR.test(x)) return { k: 'x', n: x };
      bad();
    };
    const pow = () => {
      if (t[i] === '-') { i++; const a = pow(); return a.k === 'n' ? { k: 'n', v: -a.v, f: a.f && [-a.f[0], a.f[1]] } : { k: 'neg', a }; }
      let a = prim(); while (t[i] === '^') { i++; const m = t[i] === '-' && ++i; const b = prim(); a = { k: '^', a, b: m ? { k: 'n', v: -b.v } : b }; }
      while (t[i] === ':') { i++; a = { k: '/', fr: true, a, b: pow() }; }
      return a;
    };
    const prod = () => {
      let a = pow();
      for (;;) {
        if (t[i] === '*' || t[i] === '/') { const k = t[i++]; a = { k, a, b: pow() }; }
        else if (t[i] && (/[(\[v|]/.test(t[i]) && !(t[i] === '|' && inAbs()) || VAR.test(t[i]))) a = { k: '*', a, b: pow(), hid: true };
        else return a;
      }
    };
    const inAbs = () => t.slice(0, i).filter(x => x === '|').length % 2 === 1;
    const sum = () => { let a = prod(); while (t[i] === '+' || t[i] === '-') { const k = t[i++]; a = { k, a, b: prod() }; } return a; };
    const r = sum(); if (i < t.length) bad(); return r;
  }
  const op = (k, a, b) => clean(k === '+' ? a + b : k === '-' ? a - b : k === '*' ? a * b : k === '/' ? a / b : a ** b);
  const val = (x, env) => x.k === 'n' ? x.v : x.k === 'x' ? (env && x.n in env ? env[x.n] : NaN) : x.k === 'g' ? val(x.a, env) : x.k === 'v' ? Math.sqrt(val(x.a, env)) : x.k === 'abs' ? Math.abs(val(x.a, env)) : x.k === 'neg' ? -val(x.a, env) : op(x.k, val(x.a, env), val(x.b, env));
  const calc = (s, env) => clean(val(parse(s), env));
  const paren = s => s.startsWith('-') ? `(${s})` : s;
  const show = x => x.mk ? `⟦${show({ ...x, mk: 0 })}⟧` : x.k === 'n' ? str(x.v) : x.k === 'x' ? x.n : x.k === 'g' ? x.b + show(x.a) + (x.b === '(' ? ')' : ']') : x.k === 'v' ? 'v' + show(x.a) : x.k === 'abs' ? `|${show(x.a)}|` : x.k === 'neg' ? '-' + show(x.a)
    : (x.k === '^' ? paren(show(x.a)) : show(x.a)) + (x.hid && (x.b.k === 'g' || x.b.k === 'x') ? '' : x.fr ? ':' : x.k) + paren(show(x.b));
  // why this operation comes first: the four rules of lesson 1-5
  const OP = { '+': 'کۆکردنەوە', '-': 'لێدەرکردن', '*': 'لێکدان', '/': 'دابەشکردن', '^': 'هێزەکان', v: 'ڕەگەکە' }, LEVEL = { '^': 3, v: 3, '*': 2, '/': 2, '+': 1, '-': 1 };
  const reason = (x, all) => {
    const me = all.find(q => q.x === x); if (!me || !OP[x.k] || all.some(q => q.x.fr || !OP[q.x.k] && q.x.k !== 'abs')) return '';
    const rest = all.filter(q => q !== me && OP[q.x.k]); if (!rest.length) return `تەنها ${x.k === '^' ? 'هێزەکە' : OP[x.k]} ماوە.`;
    const near = rest.filter(q => q.depth === me.depth && q.ctx === me.ctx), names = l => ['*', '/', '+', '-'].filter(k => l.some(q => q.x.k === k)).map(k => OP[k]).join(' و '), r = [];
    if (me.depth && rest.some(q => q.depth < me.depth)) r.push(me.ctx === 'v' ? 'سەرەتا کرداری ژێر ڕەگەکە ئەنجامدەدەین.' : me.ctx === 'abs' ? '' : `سەرەتا کرداری ناو کەوانەکان${rest.some(q => q.depth && q.depth < me.depth) ? 'ی ناوەوە' : ''} ئەنجامدەدەین.`);
    const low = near.filter(q => LEVEL[q.x.k] < LEVEL[x.k]), eq = near.filter(q => LEVEL[q.x.k] === LEVEL[x.k] && LEVEL[x.k] < 3);
    if (low.length) r.push(x.k === '^' ? `هێزەکان پێش ${names(low)} ئەژمێردەکەین.` : x.k === 'v' ? `ڕەگەکە پێش ${names(low)} ئەژمێردەکەین.` : `${OP[x.k]} پێش ${names(low)} ئەنجامدەدەین.`);
    if (eq.length) r.push(`${LEVEL[x.k] === 2 ? 'لێکدان و دابەشکردن' : 'کۆکردنەوە و لێدەرکردن'} بەڕیز لە ڕاستەوە بۆ چەپ ئەنجامدەدەین.`);
    return r.filter(Boolean).join(' ');
  };
  const reasons = s => { const w = []; try { steps(s, w); } catch (e) { return []; } return w; };
  // one step at a time, in the order the book teaches
  function steps(s, why) {
    const root = { k: 'g', b: '(', a: parse(s) }, out = [];
    const RANK = { '^': 3, v: 3, abs: 4, neg: 2.5, '*': 2, '/': 2, '+': 1, '-': 1 };
    for (let guard = 0; root.a.k !== 'n' && guard < 40; guard++) {
      let best = null, order = 0; const all = [];
      const walk = (x, p, key, depth, ctx) => {
        if (x.k === 'n') return;
        if (x.k === 'g') return x.a.k === 'n' ? (p[key] = x.a) : walk(x.a, x, 'a', depth + 1, p.k === 'v' || p.k === 'abs' ? p.k : 'g');
        const inn = x.k === 'abs' ? 'abs' : ctx; walk(x.a, x, 'a', depth, inn); if (x.b) walk(x.b, x, 'b', depth, ctx); if (x.k !== 'neg') all.push({ x, depth, ctx });
        if (x.a.k === 'n' && (!x.b || x.b.k === 'n')) {
          const c = { p, key, x, score: depth * 1e4 + RANK[x.k] * 1e3 - order++ };
          if (!best || c.score > best.score) best = c;
        }
      };
      const tidy = (x, p, key) => { if (!x || x.k === 'n') return; tidy(x.a, x, 'a'); tidy(x.b, x, 'b'); if (x.k === 'g' && x.a.k === 'n') p[key] = x.a; };
      tidy(root.a, root, 'a'); if (root.a.k === 'n') break;
      walk(root.a, root, 'a', 0);
      if (why) { best.x.mk = 1; why.push([reason(best.x, all), show(root.a)]); best.x.mk = 0; }
      best.p[best.key] = { k: 'n', v: clean(val(best.x)) };
      tidy(root.a, root, 'a');
      out.push(show(root.a));
    }
    return out;
  }

  // ---- letters: putting numbers in, like terms, comparing two expressions
  function subs(e, env) {
    const t = e.match(/\d+(?:\.\d+)?|\S/g);
    return t.map((x, i) => x in env && VAR.test(x) ? (/[\d)]$/.test(t[i - 1] || '') || VAR.test(t[i - 1] || '') || (env[x] < 0 && (i > 0 || t[1] === '^' || t[1] === ':')) || (/\D/.test(env[x]) && t[i + 1] === '^') ? `(${env[x]})` : `${env[x]}`) : x).join('');
  }
  // an expression as a list of [coefficient, letters], not yet gathered
  function terms(e) {
    const one = (c, k) => [[c, k]], join = (a, b) => { const m = {}; for (const [l, n] of [...a, ...b]) m[l] = (m[l] || 0) + n; return Object.entries(m); };
    const go = x => {
      if (x.k === 'n') return one(x.v, []);
      if (x.k === 'x') return one(1, [[x.n, 1]]);
      if (x.k === 'g') return go(x.a);
      if (x.k === 'neg') return go(x.a).map(([c, k]) => [-c, k]);
      if (x.k === '+') return [...go(x.a), ...go(x.b)];
      if (x.k === '-') return [...go(x.a), ...go(x.b).map(([c, k]) => [-c, k])];
      if (x.k === '*') return go(x.a).flatMap(([c, k]) => go(x.b).map(([d, l]) => [clean(c * d), join(k, l)]));
      if (x.k === '/') { const v = val(x.b); return go(x.a).map(([c, k]) => [c / v, k]); }
      if (x.k === '^') { let r = one(1, []); const a = go(x.a); for (let i = 0; i < x.b.v; i++) r = r.flatMap(([c, k]) => a.map(([d, l]) => [c * d, join(k, l)])); return r; }
      throw new Error('terms: ' + e);
    };
    return go(parse(e));
  }
  const word = k => k.map(([l, n]) => n > 1 ? `${l}^${n}` : l).join('');
  const poly = l => l.filter(([c]) => c).map(([c, k], i) => { const w = word(k), a = Math.abs(c); return (c < 0 ? '-' : i ? '+' : '') + (a === 1 && w ? '' : str(a)) + w; }).join('') || '0';
  const gather = l => { const m = new Map(); for (const [c, k] of l) { const w = [...k].sort().join(); m.has(w) ? m.get(w)[0] = clean(m.get(w)[0] + c) : m.set(w, [c, k]); } return [...m.values()]; };
  const simplify = e => poly(gather(terms(e)));
  const letters = e => [...new Set(String(e).match(new RegExp(VAR.source, 'g')) || [])];
  function eqv(a, b) {
    const l = letters(a + b);
    try { return [3.7, 11.3, 5.9].every((s, i) => { const env = Object.fromEntries(l.map((x, j) => [x, s + 1.37 * j * (i + 1)])); return Math.abs(calc(a, env) - calc(b, env)) < 1e-7 * Math.max(1, Math.abs(calc(b, env))); }); } catch { return false; }
  }

  // ---- exact fractions, as [top, bottom]
  const low = ([a, b]) => { if (b < 0) { a = -a; b = -b; } const g = gcd2(Math.abs(a), b) || 1; return [a / g, b / g]; };
  function rat(e, env) {
    const go = x => {
      if (x.k === 'n') { const s = str(x.v), k = (s.split('.')[1] || '').length; if (x.f) return x.f; return low([Math.round(x.v * 10 ** k), 10 ** k]); }
      if (x.k === 'x') return typeof env[x.n] === 'number' ? [env[x.n], 1] : env[x.n];
      if (x.k === 'g') return go(x.a);
      if (x.k === 'neg') { const [a, b] = go(x.a); return [-a, b]; }
      if (x.k === 'abs') { const [a, b] = go(x.a); return [Math.abs(a), b]; }
      const [a, b] = go(x.a), [c, d] = go(x.b);
      if (x.k === '^') { let r = [1, 1]; for (let i = 0; i < c; i++) r = low([r[0] * a, r[1] * b]); return r; }
      return low(x.k === '+' ? [a * d + c * b, b * d] : x.k === '-' ? [a * d - c * b, b * d] : x.k === '*' ? [a * c, b * d] : [a * d, b * c]);
    };
    return go(parse(e));
  }
  const fs = ([a, b]) => b === 1 ? `${a}` : `${a}:${b}`;
  const ends = ([, b]) => { while (b % 2 === 0) b /= 2; while (b % 5 === 0) b /= 5; return b === 1; };
  // mixed number, when there is one: -11:4 -> -2_3:4
  const mix = ([a, b]) => { const n = Math.abs(a); return b === 1 || n < b ? null : `${a < 0 ? '-' : ''}${Math.floor(n / b)}_${n % b}:${b}`; };

  // ---- whole numbers
  const gcd2 = (a, b) => b ? gcd2(b, a % b) : a;
  const gcd = l => l.reduce(gcd2), lcm = l => l.reduce((a, b) => a / gcd2(a, b) * b);
  function primes(n) { const r = []; for (let p = 2; n > 1; p++) while (n % p === 0) { r.push(p); n /= p; } return r; }
  const isPrime = n => n > 1 && primes(n).length === 1;
  const powers = l => { const m = new Map(); for (const p of l) m.set(p, (m.get(p) || 0) + 1); return [...m].map(([p, e]) => e > 1 ? `${p}^${e}` : `${p}`).join('*') || '1'; };
  const factors = n => { const r = []; for (let d = 1; d <= n; d++) if (n % d === 0) r.push(d); return r; };
  const sci = n => { const e = Math.floor(Math.log10(n) + 1e-12); return `${str(n / 10 ** e)}*10^${e}`; };
  // may this key follow what is already typed?
  function can(v, k) { const val = /[\d)\u0621-\u06d3]$/.test(v); return k === '.' ? /\d$/.test(v) && !/(\.\d*|\^\d*)$/.test(v) : k === '^' ? val && !/\^\d*$/.test(v) : k === ':' ? val && !v.split(/[;+*\/-]/).at(-1).includes(':') : k === '-' && /:$/.test(v) ? false : k === ',' ? val && !v.includes(',') : k === '-' ? !/[-.^]$/.test(v) : k === '(' || /[\u0621-\u06d3]/.test(k) ? !/[.^]$/.test(v) : k === ')' ? val && v.split('(').length > v.split(')').length : val; }
  return { can, rat, fs, low, ends, mix, subs, terms, poly, gather, simplify, letters, eqv, esc, ar, str, num, draw, calc, steps, reasons, gcd, lcm, primes, isPrime, powers, factors, sci, clean, same: (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1e-6, Math.abs(a), Math.abs(b)) };
})();
