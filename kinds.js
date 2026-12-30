// Every kind of question: how it is asked, checked and solved. e = the item as written in ch1.js.
const UNIT = { 'ملم': ['l', 1], 'سم': ['l', 10], 'دسم': ['l', 100], 'م': ['l', 1e3], 'کم': ['l', 1e6], 'ملگم': ['w', 1], 'گم': ['w', 1e3], 'کگم': ['w', 1e6], 'تەن': ['w', 1e9], 'ملل': ['c', 1], 'ل': ['c', 1e3] };
const KIND = (() => {
  const { clean, draw, calc, steps, same, str, primes, powers, gcd, lcm, sci, factors, ar, isPrime } = M;
  const d = draw, line = (...x) => x.join(' ');
  const list = s => s.split(',').map(Number);
  const read = s => { try { return /[*+()]|[^:]-/.test(s) || !s ? NaN : calc(s.replace('/', ':')); } catch { return NaN; } };
  const nums = s => s.split(';').filter(Boolean).map(Number);
  const comma = l => l.map(x => d(str(x))).join('، ');
  const lowest = s => { const m = s.replace(/[()]/g, '').match(/^-?(\d+):(\d+)$/); return !m || gcd([+m[1], +m[2]]) === 1 && +m[2] > 1; };
  const keysNum = '.', keysPow = '^', keysMul = '*^';
  const factored = s => /^\d+(\^\d+)?(\*\d+(\^\d+)?)*$/.test(s) ? s.split('*').map(p => p.split('^').map(Number)) : null;
  const solveNum = e => { const s = steps(e); return s.length ? s.map((x, i) => (i ? '' : d(e) + ' ') + d('=' + x)) : [d(e)]; };
  const ladder = n => { let h = '', x = n; for (const p of primes(n)) { h += `<tr><td>${d(str(x))}</td><td>${d(str(p))}</td></tr>`; x /= p; } return `<table class="lad" dir="ltr">${h}<tr><td>${d('1')}</td><td></td></tr></table>`; };
  // sums and products: look for the pair that makes a multiple of ten
  function pairs(e) {
    const o = e.includes('+') ? '+' : '*', a = e.split(o).map(Number), f = (x, y) => o === '+' ? x + y : x * y, ten = x => x % 10 === 0;
    let best = null;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
      const rest = a.filter((_, k) => k !== i && k !== j), p = f(a[i], a[j]);
      const q = rest.reduce(f), score = (ten(p) ? 2 : 0) + (rest.length > 1 && ten(q) ? 1 : 0);
      if (!best || score > best.score) best = { score, p, q, txt: `(${a[i]}${o}${a[j]})${o}${rest.length > 1 ? `(${rest.join(o)})` : rest[0]}` };
    }
    return [d(e), d('=' + best.txt), d(`=${best.p}${o}${best.q}`), d('=' + calc(e))];
  }
  function spread(e) {
    let [a, b] = e.split('*').map(Number);
    if (b < 10 && a >= 10) [a, b] = [b, a];
    if (a > b && a % 10 !== 0 && b > 10) [a, b] = [b, a];
    const t = Math.floor(b / 10) * 10, u = b - t;
    return [d(`${e}=${a}*(${t}+${u})`), d(`=(${a}*${t})+(${a}*${u})`), d(`=${a * t}+${a * u}`), d('=' + a * b)];
  }
  function root(n) {
    const f = Math.floor(Math.sqrt(n) + 1e-9), near = Math.round(Math.sqrt(n));
    if (f * f === n) return [d(`v${n}=${f}`) + ' چونکە ' + d(`${f}^2=${n}`)];
    return [d(`${f * f}<${n}<${(f + 1) ** 2}`), d(`v${f * f}<v${n}<v${(f + 1) ** 2}`), d(`${f}<v${n}<${f + 1}`), `${d('' + n)} نزیکترە لە ${d('' + near * near)}، کەواتە ${d(`v${n}~${near}`)}`];
  }
  const conv = e => { const [v, a, b] = e.split('|'); return { v: +v, a, b, r: M.clean(+v * UNIT[a][1] / UNIT[b][1]) }; };
  const convHow = e => {
    const c = conv(e), k = UNIT[c.a][1] / UNIT[c.b][1];
    return k >= 1 ? [`${d('1')} ${c.a} = ${d(str(k))} ${c.b}، کەواتە لێکبدە`, `${d(`${str(c.v)}*${str(k)}=${str(c.r)}`)} ${c.b}`]
      : [`${d('1')} ${c.b} = ${d(str(1 / k))} ${c.a}، کەواتە دابەشبکە`, `${d(`${str(c.v)}/${str(1 / k)}=${str(c.r)}`)} ${c.b}`];
  };
  const sciOk = (s, v) => { const m = s.match(/^(\d+(?:\.\d+)?)\*10(?:\^(\d+))?$/); if (!m) return false; const a = +m[1]; return a >= 1 && a < 10 && same(a * 10 ** (m[2] === undefined ? 1 : +m[2]), v); };
  const sciHow = v => { const e = +sci(v).split('^')[1]; return [`فاریزەکە ${d('' + e)} خانە بۆ لای چەپ ببە.`, `توانەکە لە هێزی ژمارە ${d('10')}دا دەبێتە ${d('' + e)}.`, d(`${str(v)}=${sci(v)}`)]; };
  // brackets: every place one pair can go, and what it gives
  function brackets(e) {
    const [l, r] = e.split('='), t = l.match(/\d+(\^\d+)?|\S/g), all = [];
    const n = (t.length + 1) / 2;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      let hat = ''; const u = t.map((x, k) => { if (k === 2 * j && /\^/.test(x) ) { hat = x.slice(x.indexOf('^')); x = x.slice(0, x.indexOf('^')); return x + ')' + hat; } return (k === 2 * i ? '(' : '') + x + (k === 2 * j ? ')' : ''); }).join('');
      all.push(u);
    }
    const good = all.filter(x => same(calc(x), +r)), rest = all.filter(x => !same(calc(x), +r));
    const opts = [good[0], ...rest.slice(0, 2)]; const at = (+r + n) % opts.length; opts.splice(at, 0, opts.shift());
    return { opts, i: at };
  }
  const exprNum = (how = solveNum) => ({ keys: keysNum, ask: d, ok: (s, e) => same(read(s), calc(e)), ans: e => d(str(calc(e))), how });
  const pick = (opts, right, how, ask) => ({ pick: opts, ask, ok: (s, e) => +s === right(e), ans: e => opts(e)[right(e)], how });
  const K = {
    num: exprNum(), add: exprNum(pairs), dist: exprNum(spread),
    frac: { keys: '.:', ask: d, ok: (s, e) => same(read(s), calc(e)), ans: e => { const [, a, b, n] = e.match(/\((\d+):(\d+)\)\^(\d+)/); return d(`${a ** n}:${b ** n}`); }, how: e => { const [, a, b, n] = e.match(/\((\d+):(\d+)\)\^(\d+)/); return [d(`${e}=${Array(+n).fill(`${a}:${b}`).join('*')}`), d(`=${a ** n}:${b ** n}`)]; } },
    pw: { ...exprNum(), how: e => { const [a, n] = e.split('^').map(x => x.replace(/[()]/g, '')); return +n === 0 ? [`هەر ژمارەیەک جگە لە سفر، بە توانی سفر یەکسانە بە ${d('1')}.`, d(e + '=1')] : +n === 1 ? [`هەر ژمارەیەک بە توانی ${d('1')} یەکسانە بە خۆی.`, d(`${e}=${a}`)] : [`بنچینە ${d(a)}، ${d(n)} جار دووبارە دەبێت`, d(`${e}=${Array(+n).fill(a).join('*')}`), d('=' + str(calc(e)))]; } },
    base: { keys: keysPow, ask: e => { const [n, b] = e.split(','); return `${d(n)}، بنچینە ${d(b)}`; }, ok: (s, e) => { const [n, b] = list(e), m = s.match(/^(\d+)\^(\d+)$/); return !!m && +m[1] === b && same(b ** +m[2], n); }, ans: e => { const [n, b] = list(e); return d(`${b}^${Math.round(Math.log(n) / Math.log(b))}`); }, how: e => { const [n, b] = list(e), k = Math.round(Math.log(n) / Math.log(b)); return k > 1 ? [d(`${n}=${Array(k).fill(b).join('*')}`), `بنچینە ${d('' + b)}، ${d('' + k)} جار دووبارە دەبێتەوە`, d(`=${b}^${k}`)] : [d(`${n}=${b}^${k}`)]; } },
    two: (() => { const ways = n => { const r = []; for (let b = 2; b * b <= n; b++) for (let k = 2, p = b * b; p <= n; k++, p *= b) if (p === n) r.push(`${b}^${k}`); return r; };
      return { keys: '^;', tip: 'هەردوو ڕێگاکە بە ؛ لە یەکتر جیابکەرەوە', ask: d, ok: (s, e) => { const l = [...new Set(s.split(';').filter(Boolean))]; return l.length >= 2 && l.every(x => ways(+e).includes(x)); }, ans: e => ways(+e).map(d).join('، '), how: e => ways(+e).map(x => d(`${e}=${x}`)) }; })(),
    sce: { keys: '.*^', ask: d, ok: (s, e) => { const m = s.match(/^([1-9](?:\.\d+)?)\*10(?:\^(\d+))?$/); return !!m && Math.abs(m[1] * 10 ** (m[2] === undefined ? 1 : +m[2]) / e - 1) < .07; }, ans: e => 'نزیکەی ' + d(sci(+e)), how: e => sciHow(+e) },
    sci: { keys: '.*^', ask: d, ok: (s, e) => sciOk(s, calc(e)), ans: e => d(sci(calc(e))), how: e => /\*/.test(e) ? [d(`${e}=${str(calc(e))}`), ...sciHow(calc(e))] : sciHow(+e) },
    std: { ...exprNum(), how: e => { const n = e.split('^')[1]; return [`توانەکە لە هێزی ژمارە ${d('10')}دا بریتییە لە ${d(n)}.`, `فاریزەکە ${d(n)} خانە بۆ لای ڕاست ببە.`, d(`${e}=${str(calc(e))}`)]; } },
    ten: { ...exprNum(), how: e => { const div = e.includes('/'), r = e.split(/[*/]/)[1], z = Math.round(Math.log10(calc(r))); return [`${div ? 'دابەشکردن' : 'لێکدان'} بە ${d(r)}: فاریزەکە ${d('' + z)} خانە بۆ لای ${div ? 'چەپ' : 'ڕاست'} ببە.`, d(`${e}=${str(calc(e))}`)]; } },
    fac: { keys: keysMul, ask: d, ok: (s, e) => { const f = factored(s); return !!f && f.every(([p]) => isPrime(p)) && f.reduce((a, [p, k = 1]) => a * p ** k, 1) === +e; }, ans: e => d(powers(primes(+e))), how: e => ['لەسەر دابەشکردن بەسەر ژمارەی خۆبەشدا بەردەوام بە تا ئەنجام ' + d('1') + ' دەستدەکەوێت.', ladder(+e), d(`${e}=${primes(+e).join('*')}`), ...(powers(primes(+e)) !== primes(+e).join('*') ? [d('=' + powers(primes(+e)))] : [])] },
    gcd: { keys: '', ask: e => comma(list(e)), ok: (s, e) => read(s) === gcd(list(e)), ans: e => d('' + gcd(list(e))), how: e => [...list(e).map(n => d(`${n}=${powers(primes(n))}`)), 'کۆڵکە خۆبەشە هاوبەشەکان لێکبدە:', d(`${powers(primes(gcd(list(e))))}=${gcd(list(e))}`)] },
    lcm: { keys: '', ask: e => comma(list(e)), ok: (s, e) => read(s) === lcm(list(e)), ans: e => d('' + lcm(list(e))), how: e => [...list(e).map(n => d(`${n}=${powers(primes(n))}`)), 'هەموو کۆڵکە خۆبەشەکان، هەریەکە بە گەورەترین توانی، لێکبدە:', d(`${powers(primes(lcm(list(e))))}=${lcm(list(e))}`)] },
    root: { keys: '', ask: d, ok: (s, e) => read(s) === Math.round(calc(e)), ans: e => d('' + Math.round(calc(e))), how: e => root(+e.slice(1)) },
    // sums of roots: rounding each part or the total are both fair estimates
    roots: (() => { const parts = e => e.replace(/v(\d+)/g, (_, n) => Math.round(Math.sqrt(+n))); return { keys: '', ask: d, ok: (s, e) => [calc(parts(e)), Math.round(calc(e))].includes(read(s)), ans: e => [...new Set([calc(parts(e)), Math.round(calc(e))])].map(x => d('' + x)).join(' یان '), how: e => [...e.match(/v\d+/g).map(r => { const n = +r.slice(1), k = Math.round(Math.sqrt(n)); return d(`${r}${k * k === n ? '=' : '~'}${k}`); }), d(`${e}~${parts(e)}=${calc(parts(e))}`), `بە بژمێر: ${d(`${e}~${str(Math.round(calc(e) * 100) / 100)}`)}`] }; })(),
    conv: { keys: keysNum, ask: e => { const c = conv(e); return `${d(str(c.v))} ${c.a} = <i class="box"></i> ${c.b}`; }, ok: (s, e) => same(read(s), conv(e).r), ans: e => `${d(str(conv(e).r))} ${conv(e).b}`, how: convHow },
    convs: { keys: '.*^', ask: e => K.conv.ask(e), ok: (s, e) => sciOk(s, conv(e).r), ans: e => `${d(sci(conv(e).r))} ${conv(e).b}`, how: e => [...convHow(e), d(`${str(conv(e).r)}=${sci(conv(e).r)}`)] },
    cmp: pick(() => ['&gt;', '=', '&lt;'], e => { const [a, b] = e.split('?').map(calc); return same(a, b) ? 1 : a > b ? 0 : 2; }, e => [...(e.match(/\d:\d/g) || []).length === 2 ? (([a, b]) => { const L = lcm([a[1], b[1]]); return a[1] === b[1] ? [] : ['دوو کەرتەکە هەمان ژێرەیان هەبێت:', ...[a, b].map(q => d(`${M.fs(q)}=${q[0] * L / q[1]}:${L}`))]; })(e.split('?').map(x => M.rat(x))) : e.split('?').filter(x => str(calc(x)) !== x).map(x => d(`${x}${same(calc(x), +calc(x).toFixed(3)) ? '=' : '~'}${str(+calc(x).toFixed(3))}`)), (([x, y]) => { const a = calc(x), b = calc(y); return d(`${x}${same(a, b) ? '=' : a > b ? '>' : '<'}${y}`); })(e.split('?'))], d),
    par: pick(e => brackets(e).opts.map(d), e => brackets(e).i, e => { const b = brackets(e), g = b.opts[b.i]; return [d(g), ...steps(g).map(x => d('=' + x))]; }, d),
    place: { keys: '', ask: e => { const [n, i] = e.split('|'), g = n.length, h = [...n].map((c, k) => (k && (g - k) % 3 === 0 ? '\u202f' : '') + (k === +i ? `<b>${ar(c)}</b>` : ar(c))).join(''); return `<bdo dir="ltr" class="n pl">${h}</bdo>`; }, val: e => { const [n, i] = e.split('|'); return +n[i] * 10 ** (n.length - 1 - i); }, ok: (s, e) => read(s) === K.place.val(e), ans: e => d('' + K.place.val(e)), how: e => { const [n, i] = e.split('|'); return [d(`${n[i]}*${10 ** (n.length - 1 - i)}=${K.place.val(e)}`)]; } },
    near: { keys: '', ask: e => d(e.split(',')[0]), val: e => { const [n, k] = list(e); return Math.round(n / k) * k; }, ok: (s, e) => read(s) === K.near.val(e), ans: e => d('' + K.near.val(e)), how: e => { const [n, k] = list(e), a = Math.floor(n / k) * k; return [d(`${a}<${n}<${a + k}`), `${d('' + n)} ${n % k * 2 === k ? 'لە ناوەڕاستدایە، بۆ سەرەوە نزیکی دەکەینەوە' : 'نزیکترە لە ' + d('' + K.near.val(e))}`]; } },
    mult: { keys: ';', tip: 'ژمارەکان بە ؛ لە یەکتر جیابکەرەوە', ask: d, ok: (s, e) => nums(s).join() === [1, 2, 3, 4, 5].map(k => k * e).join(), ans: e => comma([1, 2, 3, 4, 5].map(k => k * e)), how: e => [1, 2, 3, 4, 5].map(k => d(`${k}*${e}=${k * e}`)) },
    facs: { keys: ';', tip: 'ژمارەکان بە ؛ لە یەکتر جیابکەرەوە', ask: d, ok: (s, e) => [...new Set(nums(s))].sort((a, b) => a - b).join() === factors(+e).join(), ans: e => comma(factors(+e)), how: e => factors(+e).filter(x => x * x <= e).map(x => d(`${x}*${e / x}=${e}`)) },
    ord: { keys: '.;', tip: 'ژمارەکان بە ؛ لە یەکتر جیابکەرەوە', ask: e => comma(list(e)), ok: (s, e) => nums(s).join() === list(e).sort((a, b) => a - b).join(), ans: e => comma(list(e).sort((a, b) => a - b)), how: e => [d(list(e).sort((a, b) => a - b).join('<'))] },
    // a number of four different digits that divides by all of these
    div: { keys: '', ask: e => 'دابەش ببێت بەسەر ' + list(e).map(x => d('' + x)).join(' و '), ok: (s, e) => /^[1-9]\d{3}$/.test(s) && new Set(s).size === 4 && +s % lcm(list(e)) === 0, find: e => { for (let n = 1234; ; n++) if (KIND.div.ok('' + n, e)) return n; }, ans: e => 'بۆ نموونە ' + d('' + K.div.find(e)), how: e => { const n = K.div.find(e); return list(e).map(x => d(`${n}/${x}=${n / x}`)); } },
    // ---- letters
    // value of an expression: 2س-3|س=4,ص=2
    ev: { keys: '.', cut: e => { const [x, v] = e.split('|'); return [x, Object.fromEntries(v.split(',').map(p => p.split('=')).map(([a, b]) => [a, b]))]; }, val: e => { const [x, v] = K.ev.cut(e); return calc(M.subs(x, v)); },
      ask: e => { const [x, v] = K.ev.cut(e); return `${d(x)} <small>کە</small> ${Object.entries(v).map(([a, b]) => d(`${a}=${b}`)).join(' و ')}`; }, ok: (s, e) => same(read(s), K.ev.val(e)), ans: e => d(str(K.ev.val(e))),
      how: e => { const [x, v] = K.ev.cut(e), y = M.subs(x, v); return [...Object.entries(v).map(([a, b]) => `لە جیاتی ${d(a)} ژمارە ${d(b)} دابنێ.`), d(y), ...steps(y).map(z => d('=' + z))]; } },
    // write an expression; any equal one is right
    ex: { keys: e => M.letters(e).join('') + (e.includes('^') ? '^' : '') + '+-*/()' + (/\d\.\d/.test(e) ? '.' : ''), ask: d, ok: (s, e) => M.eqv(s, e), ans: d, how: e => [d(e)] },
    // gather like terms; the answer must be finished
    simp: { keys: e => M.letters(e).join('') + '^+-' + (/\d[.:]\d/.test(e) ? '.' : ''), ask: d, near: (s, e) => M.eqv(s, e), ok: (s, e) => { const a = M.simplify(e), n = x => x.replace(/^-/, '').split(/[+-]/).length; return !/[()*]/.test(s) && n(s) === n(a) && M.eqv(s, a); }, ans: e => d(M.simplify(e)),
      how: e => { const t = M.poly(M.terms(e)), a = M.simplify(e), l = [d(e)]; if (/\(/.test(e) && t !== a) l.push(d('=' + t)); if (t === a && !/\(/.test(e)) l.push('ئەم بڕە ڕادەی لێکچووی تێدا نییە.'); else l.push(/^[\d.]+\*?\([^()]*\)$|^\([^()]*\)\*[\d.]+$/.test(e) ? 'سیفەتی بەشینەوە بەکاربێنە:' : 'ڕادە لێکچووەکان کۆبکەرەوە:', d('=' + a)); return /[+-]/.test(t.slice(1)) ? l : [d(e), 'ژمارەکە لە هاوکۆڵکەکە بدە:', d('=' + a)]; } },
    // one unknown
    eq: { keys: e => K.eq.fr(e) ? '.-:' : '.-', root: e => { const [l, r] = e.split('='), x = M.letters(e)[0], f = v => { const a = M.rat(l, { [x]: v }), b = M.rat(r, { [x]: v }); return M.low([a[0] * b[1] - b[0] * a[1], a[1] * b[1]]); }, a = f(0), b = f(1), s = M.low([b[0] * a[1] - a[0] * b[1], a[1] * b[1]]); return M.low([-a[0] * s[1], a[1] * s[0]]); },
      fr: e => /\d:\d/.test(e) || !M.ends(K.eq.root(e)), val: e => { const q = K.eq.root(e); return K.eq.fr(e) ? M.fs(q) : str(q[0] / q[1]); }, ask: d, ok: (s, e) => { const [a, b] = K.eq.root(e); return same(read(s), a / b) && lowest(s); }, near: (s, e) => { const [a, b] = K.eq.root(e); return same(read(s), a / b); }, ans: e => { const q = K.eq.root(e), m = K.eq.fr(e) && M.mix(q); return d(`${M.letters(e)[0]}=${K.eq.val(e)}`) + (m ? ' یان ' + d(m) : ''); },
      how: e => {
        const x = M.letters(e)[0], r = K.eq.val(e), [l, q] = e.split('='), left = l.includes(x), s = left ? l : q, v = left ? q : l, U = '\\d+(?:\\.\\d+)?(?:_\\d+:\\d+|:\\d+)?', N = `(${U}|\\(-?${U}\\)|-${U})`, m = p => s.match(new RegExp('^' + p.replace('X', x).replace('N', N) + '$')), put = (a, b) => d(left ? `${a}=${b}` : `${b}=${a}`), out = [d(e)], par = t => /^-/.test(t) ? `(${t})` : t;
        const done = () => [...out, put(x, r), 'ساغبکەرەوە:', d(e.replace(x, (_, i) => /[\d)-]/.test(e[i - 1] || '') || r[0] === '-' || /:/.test(r) && e[i + 1] === ':' ? `(${r})` : r))]; let k;
        const say = (a, b) => `هاوکێشەی ${a}ە، کەواتە ${b} بەکاربێنە.`, plus = n => { out.push(`${d(n)} بخەرە سەر هەرلایەک بۆ جیاکردنەوەی ${d(x)}.`, put(`${s}+${n}`, `${v}+${n}`)); };
        const over = n => { if (/:/.test(n) && !/_/.test(n)) { const [a, b] = n.split(':'), t = a[0] === '-' ? `(-${b}:${a.slice(1)})` : `${b}:${a}`; out.push(`هەردوولا لە ${d(t.replace(/[()]/g, ''))} بدە:`, put(`${t}*${par(n)}${x}`, `${t}*${par(v)}`)); } else out.push(`هەردوولا دابەشی ${d(n)} بکە بۆ جیاکردنەوەی نەزانراوەکە.`, put(`${s}/${par(n)}`, `${v}/${par(n)}`)); };
        const bare = t => t.replace(/[()]/g, '');
        if ((k = m('X-N'))) { out.push(say('لێدەرکردن', 'کۆکردنەوە')); plus(bare(k[1])); }
        else if ((k = m('N\\+X')) && /^\(?-/.test(k[1])) plus(bare(k[1]).slice(1));
        else if ((k = m('X\\+N') || m('N\\+X'))) out.push(say('کۆکردنەوەی', 'لێدەرکردن'), `${d(bare(k[1]))} لە هەردوولا دەربکە بۆ جیاکردنەوەی ${d(x)}.`, put(`${s}-${k[1]}`, `${v}-${k[1]}`));
        else if ((k = m('X[:/]N'))) out.push(say('دابەشکردن', 'لێکدان'), `هەردوولا لە ${d(bare(k[1]))} بدە بۆ جیاکردنەوەی نەزانراوەکە.`, put(`${s}*${par(k[1])}`, `${v}*${par(k[1])}`));
        else if ((k = m('NX') || m('N\\*X') || m('X\\*N'))) { out.push(say('لێکدان', 'دابەشکردن')); over(bare(k[1])); }
        else if ((k = m('N-X'))) out.push(put(x, `${k[1]}-${par(v)}`));
        return done();
      } },
    // is this value a solution? 19=س+4|5
    sol: pick(() => ['شیکارە', 'شیکار نییە'], e => { const [q, v] = e.split('|'), [l, r] = q.split('=').map(x => calc(M.subs(x, { [M.letters(q)[0]]: v }))); return same(l, r) ? 0 : 1; }, e => { const [q, v] = e.split('|'), x = M.letters(q)[0], z = q.split('=').map(p => M.subs(p, { [x]: v })), [l, r] = z.map(p => calc(p)); return [d(q), `ژمارەی ${d(v)} لەجیاتی ${d(x)} دابنێ.`, d(z.join('=')), `${d(str(l))} ${same(l, r) ? '=' : '≠'} ${d(str(r))}`]; }, e => { const [q, v] = e.split('|'); return `${d(q)}، ${d(`${M.letters(q)[0]}=${v}`)}`; }),
    // the inverse operation that checks a sum
    inv: (() => { const cut = e => { const [, a, o, b, c] = e.match(/^([\d.]+)(.)([\d.]+)=([\d.]+)$/); return { a, b, c, o }; }, W = { '+': '-', '-': '+', '*': '/', '/': '*' }; const right = e => +cut(e).c % 3; return { ...pick(e => { const { a, b, c, o } = cut(e), g = `${c}${W[o]}${b}=${a}`, l = [`${c}${o}${b}=${a}`, `${a}${W[o]}${b}=${c}`]; l.splice(right(e), 0, g); return l.map(d); }, right, e => { const { a, b, c, o } = cut(e); return [d(`${c}${W[o]}${b}=${a}`)]; }, d) }; })(),
    // ---- whole numbers with a sign
    opp: { keys: '-', ask: e => /\|/.test(e) ? `دژی ${d(e)}` : d(e), ok: (s, e) => same(read(s), -calc(e)), ans: e => d(str(-calc(e))), how: e => { const v = calc(e), m = Math.max(5, Math.abs(v)); return [...(/\|/.test(e) ? [d(`${e}=${str(v)}`)] : []), 'دووریی هەردووکیان لە سفر یەکسانە، بەڵام بەلای بەرامبەر:', Number.isInteger(v) && m <= 12 ? F.line(-m, m, [v, -v]) : '', `دژی ${d(str(v))} بریتییە لە ${d(str(-v))}.`].filter(Boolean); } },
    abs: { keys: e => /:/.test(e) ? '.-:' : '.-', ask: d, ok: (s, e) => same(read(s), calc(e)), ans: e => d(/:/.test(e) ? e.replace(/[|-]/g, '') : str(calc(e))), how: e => { if (/:/.test(e)) return [d(`${e}=${e.replace(/[|-]/g, '')}`)]; const v = calc(e.replace(/\|/g, '')); return [...(Math.abs(v) <= 12 && Number.isInteger(v) ? [F.line(Math.min(v, 0) - 1, Math.max(v, 0) + 1, [v])] : []), `${d(str(v))} دوورییەکەی لە سفر، ${d(str(Math.abs(v)))} یەکەیە.`, d(`${e}=${str(calc(e))}`)]; } },
    asc: { keys: '-;', tip: 'ژمارەکان بە ؛ لە یەکتر جیابکەرەوە', ask: e => comma(list(e)), ok: (s, e) => nums(s).join() === list(e).sort((a, b) => a - b).join(), ans: e => comma(list(e).sort((a, b) => a - b)), how: e => [F.line(Math.min(...list(e)) - 1, Math.max(...list(e)) + 1, list(e))] },
    desc: { keys: '-;', tip: 'ژمارەکان بە ؛ لە یەکتر جیابکەرەوە', ask: e => comma(list(e)), ok: (s, e) => nums(s).join() === list(e).sort((a, b) => b - a).join(), ans: e => comma(list(e).sort((a, b) => b - a)), how: e => [F.line(Math.min(...list(e)) - 1, Math.max(...list(e)) + 1, list(e))] },
    // adding, taking away, multiplying two whole numbers: the rule, then the answer
    isum: { ...exprNum(), keys: '-', how: e => { const c = calc(e), m = e.match(/^\(?(-?[\d.]+)\)?([+-])\(?(-?[\d.]+)\)?$/); if (!m) return solveNum(e);
      let a = +m[1], b = +m[3]; const out = [d(e)], B = v => v < 0 ? `(${str(v)})` : str(v);
      if (m[2] === '-') { if (a >= b && b >= 0) return [d(`${e}=${str(c)}`)]; b = -b; out.push('لێدەرکردنی ژمارەیەک کۆکردنەوەی دژەکەیەتی:', d(`=${str(a)}+${B(b)}`)); }
      const A = Math.abs(a), Z = Math.abs(b);
      if (a * b > 0) out.push('دوو ژمارە هەمان نیشانەیان هەیە، بەها ڕووتەکانیان کۆبکەوە:', d(`${str(A)}+${str(Z)}=${str(A + Z)}`));
      else if (a * b < 0) out.push('نیشانەکان جیاوازن، بەها ڕووتەکانیان لێک دەربکە:', d(`${str(Math.max(A, Z))}-${str(Math.min(A, Z))}=${str(Math.abs(A - Z))}`), A === Z ? 'دوو ژمارەی دژی یەکترن.' : 'نیشانەی ئەو ژمارەیە دابنێ گەورەترین بەها ڕووتی هەیە.');
      return [...out, d('=' + str(c))]; } },
    imul: { ...exprNum(), keys: '.-', how: e => { const m = e.match(/^\(?(-?[\d.]+)\)?([*\/])\(?(-?[\d.]+)\)?$/); if (!m) return solveNum(e); const a = Math.abs(m[1]), b = Math.abs(m[3]); return [d(e), d(`${str(a)}${m[2]}${str(b)}=${str(calc(`${a}${m[2]}${b}`))}`), m[1] * m[3] === 0 ? '' : m[1] * m[3] > 0 ? 'دوو ژمارەکە هەمان نیشانەیان هەیە، کەواتە ئەنجامەکە موجەبە.' : 'دوو نیشانەی جیاواز، کەواتە ئەنجامەکە سالبە.', d('=' + str(calc(e)))].filter(Boolean); } },
    // rational numbers; the answer in lowest terms, a decimal is fine too
    rat: { keys: e => K.rat.fr(e) ? '.-:' : '.-', fr: e => /:/.test(e) || !M.ends(M.rat(e)), ask: d, near: (s, e) => same(read(s), calc(e)), ok: (s, e) => same(read(s), calc(e)) && lowest(s),
      ans: e => { const q = M.rat(e), m = M.mix(q); return K.rat.fr(e) ? d(M.fs(q)) + (m ? ' یان ' + d(m) : '') : d(str(calc(e))); },
      how: e => {
        const t = e.match(/\(-?[\d.:_]+\)|(?<=^|[+\-*\/])-?[\d.:_]+|[+\-*\/]/g), T = t.filter((_, i) => i % 2 === 0).map(x => x.replace(/[()]/g, '')), O = t.filter((_, i) => i % 2), pr = x => x[0] === '-' ? `(${x})` : x;
        if (!/:/.test(e)) return T.length === 2 ? (/[*\/]/.test(O[0]) ? K.imul : K.isum).how(e) : solveNum(e);
        const q = T.map(x => M.rat(x)), out = [d(e)], R = M.rat(e), say = (l, o) => d('=' + l.map((x, i) => (i ? o[i - 1] + pr(x) : x)).join(''));
        if (O.every(o => /[+-]/.test(o))) {
          const L = lcm(q.map(x => x[1])), n = q.map(x => x[0] * L / x[1]), sum = n.reduce((a, b, i) => O[i - 1] === '-' ? a - b : a + b);
          out.push('ژێرەکان یەکبخە:', say(n.map(x => `${x}:${L}`), O), d(`=${sum}:${L}`)); if (M.fs(R) !== `${sum}:${L}`) out.push(d('=' + M.fs(R)));
        } else {
          const w = q.map((x, i) => O[i - 1] === '/' ? M.low([x[1], x[0]]) : x), neg = w.filter(x => x[0] < 0).length;
          if (O.includes('/')) out.push('لە جیاتی دابەشکردن، لە هەڵگەڕاوەی کەرتەکە بدە:', say(w.map(M.fs), O.map(() => '*')));
          out.push(neg % 2 ? 'ژمارەی نیشانە سالبەکان تاکە، کەواتە ئەنجامەکە سالبە.' : neg ? 'ژمارەی نیشانە سالبەکان جووتە، کەواتە ئەنجامەکە موجەبە.' : '');
          const a = w.reduce((s, x) => s * x[0], 1), b = w.reduce((s, x) => s * x[1], 1); out.push(d(`=${a}:${b}`)); if (`${a}:${b}` !== M.fs(R)) out.push(d('=' + M.fs(R)));
        }
        return out.filter(Boolean);
      } },
    // a number written as a fraction
    fr: { keys: '-:', ask: d, ok: (s, e) => /:\d/.test(s) && same(read(s), calc(e)), ans: e => { const q = M.rat(e); return d(`${q[0]}:${q[1]}`); }, how: e => { const k = (e.split('.')[1] || '').length, q = M.rat(e), n = Math.round(calc(e) * 10 ** k); return [d(`${e}=${n}:${10 ** k}`), ...(q[1] !== 10 ** k ? [d(`=${q[0]}:${q[1]}`)] : [])]; } },
    frs: { keys: '-:', ask: d, near: (s, e) => K.fr.ok(s, e), ok: (s, e) => K.fr.ok(s, e) && lowest(s), ans: e => K.fr.ans(e), how: e => K.fr.how(e) },
    big: pick(e => e.split('?').map(d), e => { const [a, b] = e.split('?').map(calc); return a > b ? 0 : 1; }, e => K.cmp.how(e), () => 'کامیان گەورەترە؟'),
    // tap the place on a number line
    nl: { tap: 'line', range: e => { const v = Math.floor(calc(e)), a = v - 1 - Math.abs(v) % 2; return [a, a + 4]; }, ask: d, ok: (s, e) => Math.abs(s - calc(e)) <= .13, ans: d, how: e => { const [a, b] = K.nl.range(e), v = calc(e), q = M.rat(e), m = M.mix(q), i = Math.floor(v); return [...(m && !/[._]/.test(e) ? [d(`${e}=${m}`)] : []), F.line(a, b, [v]), Number.isInteger(v) ? '' : `${d(e)} دەکەوێتە نێوان ${d('' + i)} و ${d('' + (i + 1))}.`].filter(Boolean); } },
    // tap the cards in order
    up: { sort: e => e.split(',').map(d), ask: () => '', ok: (s, e) => K.up.dir(s, e, 1), dir: (s, e, g) => { const l = e.split(',').map(x => calc(x)), o = s.split(',').map(i => l[i]); return o.length === l.length && o.every((x, i) => !i || (x - o[i - 1]) * g >= -1e-9); }, list: (e, g) => e.split(',').sort((a, b) => (calc(a) - calc(b)) * g), ans: e => K.up.list(e, 1).map(d).join('، '), how: e => { const f = e.split(',').filter(x => /:/.test(x)); return [...f.map(x => { const v = calc(x), w = +v.toFixed(3); return d(`${x}${same(v, w) ? '=' : '~'}${str(w)}`); }), d(K.up.list(e, 1).join('<'))]; } },
    down: { sort: e => e.split(',').map(d), ask: () => '', ok: (s, e) => K.up.dir(s, e, -1), ans: e => K.up.list(e, -1).map(d).join('، '), how: e => [...K.up.how(e).slice(0, -1), d(K.up.list(e, -1).join('>'))] },
    // ratios, proportions, percent
    ratio: { keys: ':', tip: 'ڕێژەکە وەک کەرت بنووسە.', ask: d, ok: (s, e) => /^\d+:\d+$/.test(s) && same(read(s), calc(e)), ans: e => { const [a, b] = e.split(':'); return `${d(e)} یان ${d(a)} بۆ ${d(b)}`; }, how: e => { const q = M.fs(M.rat(e)); return q !== e && /:/.test(q) ? [`بە سادەترین شێوە: ${d(`${e}=${q}`)}`] : []; } },
    eqr: { keys: ':;', tip: 'ڕێژەکان وەک کەرت بنووسە، و بە ؛ لە یەکتر جیابکەرەوە.', ask: d, some: e => { const [a, b] = M.rat(e); return [1, 2, 3, 4].map(k => `${a * k}:${b * k}`).filter(x => x !== e).slice(0, 3); }, ok: (s, e) => { const l = [...new Set(s.split(';').filter(Boolean))].filter(x => x !== e); return l.length >= 3 && l.every(x => /^\d+:\d+$/.test(x) && same(read(x), calc(e))); }, ans: e => 'بۆ نموونە ' + K.eqr.some(e).map(x => d(x)).join('، '), how: e => ['هەریەکە لە سەرە و ژێرە لە هەمان ژمارە بدە، یان دابەشی هەمان ژمارەی بکە:', ...K.eqr.some(e).map(x => d(`${e}=${x}`))] },
    prop: { keys: e => M.ends(K.prop.root(e)) ? '.' : '.:', cut: e => { const [[a, b], [c, g]] = e.split('=').map(x => x.split(':')); return { l: [a, g], r: [b, c] }; }, root: e => { const { l, r } = K.prop.cut(e), x = M.letters(e)[0], [w, z] = l.includes(x) ? [l, r] : [r, l], k = w.find(t => t !== x); return M.rat(`${z[0]}*${z[1]}/${k}`); },
      ask: d, ok: (s, e) => { const q = K.prop.root(e); return same(read(s), q[0] / q[1]); }, val: e => { const q = K.prop.root(e); return M.ends(q) ? str(q[0] / q[1]) : M.fs(q); }, ans: e => d(`${M.letters(e)[0]}=${K.prop.val(e)}`),
      how: e => { const { l, r } = K.prop.cut(e), x = M.letters(e)[0], [w, z] = l.includes(x) ? [l, r] : [r, l], k = w.find(t => t !== x), p = str(z[0] * z[1]); return [d(e), 'هەردوو ئەنجامی لێکدانی تیرەیی یەکسانن:', d(`${w.join('*')}=${z.join('*')}`), d(`${k}${x}=${p}`), `هەردوو لا دابەشی ${d(k)} بکە:`, d(`${x}=${K.prop.val(e)}`)]; } },
    pf: { keys: ':', ask: e => d(e + '%'), near: (s, e) => same(read(s), e / 100), ok: (s, e) => same(read(s), e / 100) && lowest(s), ans: e => d(M.fs(M.rat(e + '%'))), how: e => { const q = M.fs(M.rat(e + '%')); return ['ڕێژە سەدییەکە بە شێوەی کەرت بنووسە کە ژێرەی ' + d('100') + ' بێت.', d(`${e}%=${e}:100`), ...(q !== `${e}:100` ? [d('=' + q)] : [])]; } },
    pd: { keys: '.', ask: e => d(e + '%'), ok: (s, e) => same(read(s), e / 100), ans: e => d(str(e / 100)), how: e => [d(`${e}%=${e}:100`), d(`=${str(e / 100)}`)] },
    pc: { keys: '.', tip: 'تەنها ژمارەکە بنووسە، بەبێ هێمای ٪.', ask: d, ok: (s, e) => same(read(s), calc(e) * 100), ans: e => d(str(calc(e) * 100) + '%'), how: e => { const v = str(calc(e)), q = M.rat(e), k = 100 / q[1]; return /:/.test(e) && Number.isInteger(k) ? [d(`${e}=${q[0] * k}:100`), d(`=${q[0] * k}%`)] : [...(/:/.test(e) ? ['سەرە بەسەر ژێرەدا دابەشبکە:', d(`${e}=${v}`)] : []), 'لە ' + d('100') + ' بدە و هێمای ڕێژەی سەدی دابنێ:', d(`${v}*100=${str(v * 100)}`), d(str(v * 100) + '%')]; } },
    // a list of data
    rng: { keys: '.', ask: e => comma(list(e)), ok: (s, e) => same(read(s), K.rng.val(e)), val: e => clean(Math.max(...list(e)) - Math.min(...list(e))), ans: e => d(str(K.rng.val(e))), how: e => ['بچووکترین بەها لە گەورەترین بەها دەربکە:', d(`${Math.max(...list(e))}-${Math.min(...list(e))}=${str(K.rng.val(e))}`)] },
    mean: { keys: '.', ask: e => comma(list(e)), val: e => list(e).reduce((a, b) => a + b) / list(e).length, whole: e => same(K.mean.val(e) * 100, Math.round(K.mean.val(e) * 100)), ok: (s, e) => K.mean.whole(e) ? same(read(s), K.mean.val(e)) : Math.abs(read(s) - K.mean.val(e)) < .051, ans: e => K.mean.whole(e) ? d(str(K.mean.val(e))) : 'نزیکەی ' + d(K.mean.val(e).toFixed(1)), how: e => { const l = list(e), t = str(l.reduce((a, b) => a + b)); return ['گشت بەهاکان کۆبکەوە:', d(l.join('+')), d('=' + t), `سەرجەم بەسەر ژمارەی بەهاکاندا دابەشبکە، کە ${d('' + l.length)}ە:`, d(`${t}/${l.length}${K.mean.whole(e) ? '=' : '~'}${K.mean.whole(e) ? str(K.mean.val(e)) : K.mean.val(e).toFixed(1)}`)]; } },
    med: { keys: '.', ask: e => comma(list(e)), srt: e => list(e).sort((a, b) => a - b), val: e => { const l = K.med.srt(e), h = l.length / 2; return l.length % 2 ? l[h - .5] : (l[h - 1] + l[h]) / 2; }, ok: (s, e) => same(read(s), K.med.val(e)), ans: e => d(str(K.med.val(e))), how: e => { const l = K.med.srt(e), h = l.length / 2; return ['پێدراوەکان بەرەوژوور ڕیزبکە:', comma(l), ...(l.length % 2 ? [`ژمارەی بەهاکان تاکە، کەواتە ئەو بەهایەی دەکەوێتە ناوەڕاست: ${d(str(l[h - .5]))}`] : ['ژمارەی بەهاکان جووتە، کەواتە ناوەندی ئەو دوو بەهایەی دەکەونە ناوەڕاست:', d(`(${l[h - 1]}+${l[h]}):2=${str(K.med.val(e))}`)])]; } },
    mode: (() => { const of = e => { const l = K.med.srt(e), u = [...new Set(l)], c = u.map(x => l.filter(y => y === x).length), m = Math.max(...c), w = u.filter((_, i) => c[i] === m); if (m === 1) return { opts: [...u.slice(0, 3).map(x => d(str(x))), 'باو نییە'], i: 3, m }; const o = [w[0], ...u.filter(x => x !== w[0]).slice(-2)].sort((a, b) => a - b); return { opts: [...o.map(x => d(str(x))), 'باو نییە'], i: o.indexOf(w[0]), m, v: w[0] }; };
      return pick(e => of(e).opts, e => of(e).i, e => { const o = of(e); return o.m === 1 ? ['هیچ بەهایەک لەوانی تر زۆرتر دووبارە نەبووەتەوە.'] : [`بەهای ${d(str(o.v))} زۆرتر لەوانی تر دووبارە بووەتەوە: ${d('' + o.m)} جار.`]; }, e => comma(list(e))); })(),
    // a row of numbers, in the order asked
    seq: { keys: ';', tip: 'ژمارەکان بە ڕیز بنووسە، و بە ؛ لە یەکتر جیابکەرەوە.', ask: () => '', ok: (s, e) => nums(s).join() === list(e).join(), ans: e => comma(list(e)), how: () => [] },
    // degrees
    deg: { keys: '', ask: d, ok: (s, e) => same(read(s), calc(e)), ans: e => d(str(calc(e))) + '°', how: e => [d(`${e}=${str(calc(e))}`)] },
    // points of the plane
    pt: { keys: '-,', plane: true, ask: d, ok: (s, e) => s.replace(/[()]/g, '') === e, ans: e => d(`(${e})`), how: e => { const [x, y] = list(e); return ['لەخاڵی بنەڕەت دەستپێبکە:', x ? `${d('' + Math.abs(x))} بەلای ${x > 0 ? 'ڕاست' : 'چەپ'}` : 'لەسەر تەوەری صادی', y ? `${d('' + Math.abs(y))} بۆ ${y > 0 ? 'سەرەوە' : 'خوارەوە'}` : 'لەسەر تەوەری سینی']; } },
    plot: { tap: 'plane', range: e => Math.max(6, ...list(e).map(x => Math.abs(x) + 1)), ask: e => d(`(${e})`), ok: (s, e) => s === e, ans: e => d(`(${e})`), how: e => K.pt.how(e) },
  };
  return K;
})();
