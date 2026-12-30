// Small drawings used inside lessons and questions.
const F = (() => {
  const lab = s => M.ar(String(s)).replace(/([٠-٩])\.([٠-٩])/g, '$1,$2').replace(/\^([٠-٩]+)/g, '<tspan font-size="70%" dy="-6">$1</tspan><tspan dy="6">\u200b</tspan>').replace(/-/g, '−');
  const text = (x, y, s, o = '') => `<text x="${x}" y="${y}" direction="rtl" ${o}>${lab(s)}</text>`;
  const svg = (w, h, inner, name = 'وێنە') => `<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-label="${name}">${inner}</svg>`;
  // a closed shape with a label beside each side
  function poly(pts, sides, o = {}) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs) - 72, y0 = Math.min(...ys) - 30, w = Math.max(...xs) + 72 - x0, h = Math.max(...ys) + 30 - y0;
    const cx = xs.reduce((a, b) => a + b) / xs.length, cy = ys.reduce((a, b) => a + b) / ys.length;
    const t = (sides || []).map((s, i) => { if (!s) return ''; const a = pts[i], b = pts[(i + 1) % pts.length], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; let nx = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nx, ny); nx /= l; ny /= l; if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; } const wide = 9 + String(s).length * 4.4; return text(mx + nx * wide, my + ny * 16 + 5, s); }).join('');
    return `<svg class="fig" style="max-width:${Math.min(330, w * 1.3)}px" viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="وێنە"><polygon class="ln sh" points="${pts.map(p => p.join()).join(' ')}"/>${t}${o.more || ''}</svg>`;
  }
  const rect = (a, b, w = 150, h = 80) => poly([[0, 0], [w, 0], [w, h], [0, h]], [a, b]);
  // algebra tiles: 'x+3|5' -> long tile, squares
  const tiles = s => `<div class="tiles">${s.match(/\d+|\S/g).map(t => t === 'x' ? '<i class="w">+</i>' : /\d/.test(t) ? `<span>${'<i>+</i>'.repeat(+t)}</span>` : `<b>${t === '-' ? '−' : t}</b>`).join('')}</div>`;
  // number line; dots = marked numbers, jumps = [from, to, label]
  function line(a, b, dots = [], jumps = []) {
    const W = 330, n = b - a, x = v => 18 + (v - a) * (W - 36) / n, top = 16 + jumps.length * 24, every = n > 13 ? Math.ceil(n / 10) : 1;
    let h = `<path class="ax" d="M4 ${top}H${W - 4}M10 ${top - 4}L4 ${top}l6 4M${W - 10} ${top - 4}l6 4l-6 4"/>`;
    for (let v = a; v <= b; v++) h += `<path class="ax" d="M${x(v)} ${top - 4}v8"/>` + ((v - a) % every === 0 && Math.abs(v) >= every || v === 0 || dots.includes(v) ? text(x(v), top + 22, v, 'style="font-size:12px"') : '');
    jumps.forEach(([p, q, t], i) => { const y = top - 14 - i * 22, s = q > p ? -1 : 1; h += `<path class="jp" d="M${x(p)} ${y - 5}v10M${x(p)} ${y}H${x(q)}M${x(q) + 6 * s} ${y - 4}L${x(q)} ${y}l${6 * s} 4"/>` + text((x(p) + x(q)) / 2, y - 5, t, 'style="font-size:12px"'); });
    for (const v of dots) h += `<circle class="pt" cx="${x(v)}" cy="${top}" r="4.5"/>`;
    return svg(W, top + 30, h, 'هێڵی ژمارەکان').replace('class="fig"', `class="fig nl" data-a="${a}" data-b="${b}"`);
  }
  // the coordinate plane; pts = {name: 'x,y'}; o.join = list of 'x,y' joined and closed
  function plane(pts = {}, o = {}) {
    const n = o.n || 6, u = 24, c = n * u + 16, W = 2 * c, X = v => c + v * u, Y = v => c - v * u; let h = '';
    for (let i = -n; i <= n; i++) h += `<path class="gr" d="M${X(i)} ${Y(n)}V${Y(-n)}M${X(-n)} ${Y(i)}H${X(n)}"/>`;
    h += `<path class="ax" d="M4 ${c}H${W - 4}M${c} 4V${W - 4}"/>`;
    for (let i = -n; i <= n; i++) if (i) h += text(X(i), c + 14, i, 'style="font-size:10px"') + text(c - 10, Y(i) + 4, i, 'style="font-size:10px"');
    h += text(W - 8, c - 8, 'س') + text(c + 12, 14, 'ص');
    for (const l of [].concat(o.lines || [])) h += `<polyline class="ln" fill="none" points="${l.split(' ').map(p => p.split(',').map(Number)).map(([a, b]) => `${X(a)},${Y(b)}`).join(' ')}"/>`;
    if (o.join) h += `<polygon class="ln" points="${o.join.map(p => p.split(',').map(Number)).map(([a, b]) => `${X(a)},${Y(b)}`).join(' ')}"/>`;
    for (const [k, p] of Object.entries(pts)) { const [a, b] = p.split(',').map(Number); h += `<circle class="pt" cx="${X(a)}" cy="${Y(b)}" r="${k === '_v' ? 7 : 5}"${k === '_v' ? ' style="fill:var(--gold);stroke:var(--ink)"' : ''}/>` + (/^_/.test(k) ? '' : text(X(a) + (a > 0 ? -11 : 11), Y(b) - 7, ({ 'ه': 'هـ', 'ج': 'جـ' })[k] || k)); }
    return `<svg class="fig plane" data-n="${n}" viewBox="0 0 ${W} ${W}" role="img" aria-label="ڕووتەختی پۆتان">${h}</svg>`;
  }
  const COL = ['#6d3fc0', '#2f7fd6', '#e08a1e', '#c2303d', '#2c9a5b', '#0f8b8d', '#9a6a2f'];
  // columns, right to left; series = [[…]] or a flat list
  function bars(labels, vals, o = {}) {
    const S = Array.isArray(vals[0]) ? vals : [vals], all = S.flat(), step = o.step || 1, hi = o.max ?? Math.ceil(Math.max(0, ...all) / step) * step, lo = o.min ?? Math.floor(Math.min(0, ...all) / step) * step;
    const W = 340, L = o.pad || 34, H = 190, T = 14, y = v => T + (hi - v) / (hi - lo) * H, g = (W - L - 8) / labels.length, bw = o.hist ? g : Math.min(34, g * .72 / S.length); let h = '';
    for (let v = lo; v <= hi + 1e-9; v += step) h += `<path class="gr" d="M${L} ${y(v)}H${W - 4}"/>` + text(L / 2, y(v) + 4, +v.toFixed(6), 'style="font-size:11px"');
    labels.forEach((t, i) => { const c = W - 4 - g * (i + .5); S.forEach((s, j) => { const v = s[i], x = c + (S.length / 2 - j) * bw - bw; h += `<rect x="${x + 1}" y="${Math.min(y(v), y(0))}" width="${bw - 2}" height="${Math.abs(y(v) - y(0))}" rx="2" fill="${COL[S.length > 1 ? j : o.one ? 0 : i % COL.length]}"/>`; if (o.show) h += text(x + bw / 2, v < 0 ? y(v) + 13 : y(v) - 4, v, 'style="font-size:11px"'); });
      String(t).split('|').forEach((q, k) => h += text(c, T + H + 18 + k * 14, q, `style="font-size:${labels.length > 7 ? 9 : 11}px"`)); });
    h += `<path class="ax" d="M${L} ${T}V${T + H}M${L} ${y(0)}H${W - 4}"/>`;
    return (o.title ? `<p class="ft">${o.title}</p>` : '') + svg(W, T + H + 24 + (labels.some(t => /\|/.test(t)) ? 14 : 0), h, o.title || 'وێنەی ڕوونکردنەوەیی') + (o.key ? legend(o.key) : '') + (o.y ? `<p class="fc">${o.y}</p>` : '');
  }
  const legend = (l, c = []) => `<div class="leg">${l.map((t, i) => `<span><i style="background:${c[i] || COL[i % COL.length]};outline:1px solid var(--line)"></i>${t}</span>`).join('')}</div>`;
  // parts = [[label, size], …]; cuts = number of equal slices to draw
  function pie(parts, o = {}) {
    const sum = parts.reduce((a, p) => a + p[1], 0), P = a => `${100 + 90 * Math.sin(a)} ${100 - 90 * Math.cos(a)}`; let at = 0, h = '';
    parts.forEach(([, v, col], i) => { const b = at + v / sum * 2 * Math.PI; h += `<path d="M100 100L${P(at)}A90 90 0 ${b - at > Math.PI ? 1 : 0} 1 ${P(b)}Z" fill="${col || COL[i % COL.length]}" stroke="${parts.some(p => p[2]) ? 'var(--ink)' : 'var(--bg)'}" stroke-width="2"/>`; at = b; });
    if (o.cuts) for (let i = 0; i < o.cuts; i++) h += `<path d="M100 100L${P(i / o.cuts * 2 * Math.PI)}" stroke="var(--bg)" stroke-width="1"/>`;
    return (o.title ? `<p class="ft">${o.title}</p>` : '') + `<svg class="fig" style="max-width:210px" viewBox="0 0 200 200" role="img" aria-label="${o.title || 'بازنە'}">${h}</svg>` + legend(parts.map(p => p[0]), parts.map(p => p[2]));
  }
  // yellow and red counters
  const chips = (p, n) => `<div class="chp">${[[p, 'p'], [n, 'n']].filter(x => x[0]).map(([k, c]) => `<div>${`<i class="${c}">${c === 'p' ? '+' : '−'}</i>`.repeat(k)}</div>`).join('')}</div>`;
  // rows of small shapes: [['star', 4, '#2f7fd6'], …]
  const SH = { circle: '<circle cx="12" cy="12" r="10"/>', sq: '<rect x="2" y="2" width="20" height="20" rx="2"/>', tri: '<path d="M12 2L23 22H1Z"/>', star: '<path d="M12 1l3.2 7.3 7.8.8-5.900 5.200 1.700 7.700L12 18l-6.800 4 1.700-7.700L1 9.100l7.800-.8Z"/>', moon: '<path d="M15 2a10.500 10.500 0 1 0 7 15A9 9 0 0 1 15 2Z"/>', heart: '<path d="M12 22C4 15 1 11 1 7a5.500 5.500 0 0 1 11-2 5.500 5.500 0 0 1 11 2c0 4-3 8-11 15Z"/>', dia: '<path d="M12 1l8 11-8 11-8-11Z"/>', pen: '<rect x="8" y="1" width="8" height="16"/><path d="M8 18h8l-4 5Z"/>', rub: '<rect x="1" y="7" width="22" height="11" rx="3"/>' };
  const row = (...l) => `<div class="shp" role="img" aria-label="وێنە">${l.map(([k, n, c]) => `<svg viewBox="0 0 24 24" fill="${c}">${SH[k]}</svg>`.repeat(n)).join('')}</div>`;
  // pictures cut out of the book, names of angles, lines and segments, and a protractor laid on a picture
  // the picture itself is filled in by showPics (app.js) once pics.js has loaded
  const img = id => { const [w, h] = PICSZ[id]; return `<img class="ph" data-pic="${id}" width="${Math.round(w / 2)}" height="${Math.round(h / 2)}" alt="وێنەی لاپەڕە ${M.ar(id.split('-')[0])}">`; };
  // pictures of the teaching pages, one file each in img/
  const pic = (id, cls = '') => { const [w, h] = IMGSZ[id], k = /^(115-e2|116-e1|168-e[1256]|172-e[124]|173-e[14]|179-e[12]|180-e3|61-e1)$/.test(id) ? 1.7 : h < 90 ? 1.25 : !['188-e', '194-b', '215-d', '262-a'].includes(id) && !/-e\d/.test(id) && w > 700 && w / h > 3 ? 1.7 : 2, i = `<img class="ph ${cls}" loading="lazy" src="img/${id}.webp" width="${Math.round(w / k)}" height="${Math.round(h / k)}" alt="وێنەی لاپەڕە ${M.ar(id.split('-')[0])}">`; return k === 1.7 ? `<div class="scr${/-e\d/.test(id) ? ' xs' : ''}">${i}</div>` : i; };
  // rows written under each other, a line above the last
  const vs = rows => `<table class="vs">${rows.map(l => `<tr>${l.map(t => `<td>${t ? M.draw(t) : ''}</td>`).join('')}</tr>`).join('')}</table>`;
  const names = s => [...s].map(c => ({ 'ه': 'هـ', 'ج': 'جـ' })[c] || c).join('\u00a0');
  const over = d => s => `<bdi class="ov"><svg viewBox="0 0 40 8" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>${names(s)}</bdi>`;
  const ang = over('M2 7L20 2L38 7'), lin = over('M6 1L1 4L6 7M1 4H39M34 1L39 4L34 7'), seg = over('M1 5H39');
  function prot(id, x, y, turn) {
    let h = '<path d="M-100 0A100 100 0 0 1 100 0Z" class="pb"/>';
    for (let a = 0; a <= 180; a += 5) { const r = a * Math.PI / 180, c = Math.cos(r), s = -Math.sin(r), k = a % 10 ? 93 : 86; h += `<path d="M${c * k} ${s * k}L${c * 100} ${s * 100}"/>`; if (a % 30 === 0) h += `<text x="${c * 72}" y="${s * 72}" transform="rotate(${turn} ${c * 72} ${s * 72})" dy="4">${M.ar(a)}</text>`; }
    return `<div class="prw"><div class="prt">${img(id)}<svg viewBox="-100 -100 200 200" style="left:${x}%;top:${y}%;transform:translate(-50%,-50%) rotate(${-turn}deg)" aria-hidden="true">${h}</svg></div></div>`;
  }
  return { img, pic, vs, names, ang, lin, seg, prot, row, bars, pie, legend, line, plane, chips, lab, text, svg, poly, rect, tiles };
})();
