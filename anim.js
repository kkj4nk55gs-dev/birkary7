// Short teaching clips, drawn in the page. Each clip is a list of steps [caption, milliseconds, final hold]
// and a function draw(s) where s[i] is how far step i has come (0..1). Nothing moves until ▶ is pressed.
{
const N = n => (typeof n === 'number' ? String(+n.toFixed(2)).replace('-', '−').replace('.', ',') : String(n)).replace(/\d/g, d => String.fromCharCode(1632 + +d));
const RED = '#d23b3b', BLU = '#2c63c9', GRN = '#1f8f5f', VIO = '#6a35b0', GLD = '#f2b632', INK = '#2a1a42', ORG = '#ee7d2b', SKY = '#36a9dc', PNK = '#e05592';
const mix = (a, b, p) => a + (b - a) * p, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = p => p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2, back = p => p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2, bounce = p => { const a = 7.56, b = 2.75; return p < 1 / b ? a * p * p : p < 2 / b ? a * (p -= 1.5 / b) * p + .75 : p < 2.5 / b ? a * (p -= 2.25 / b) * p + .9375 : a * (p -= 2.625 / b) * p + .984375; };
const f = n => Math.round(n * 100) / 100, rad = d => d * Math.PI / 180;
const at = (o = {}) => Object.entries(o).map(([k, v]) => ` ${k}="${typeof v === 'number' ? f(v) : v}"`).join('');
const rect = (x, y, w, h, c, o) => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, w))}" height="${f(Math.max(0, h))}" fill="${c}"${at(o)}/>`;
const circ = (x, y, r, c, o) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(0, r))}" fill="${c}"${at(o)}/>`;
const line = (x, y, X, Y, c = INK, w = 3, o) => `<path d="M${f(x)} ${f(y)}L${f(X)} ${f(Y)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"${at(o)}/>`;
const path = (d, c = INK, w = 3, fill = 'none', o) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round"${at(o)}/>`;
const pts = l => l.map(p => `${f(p[0])} ${f(p[1])}`).join('L');
const poly = (l, fill, c = INK, w = 2.5, o) => path(`M${pts(l)}Z`, c, w, fill, o);
const text = (x, y, t, s = 18, c = INK, o) => `<text x="${f(x)}" y="${f(y)}" font-size="${f(s)}" fill="${c}"${at(o)}>${t}</text>`;
const g = (h, tr, op = 1) => op <= 0 ? '' : `<g${tr ? ` transform="${tr}"` : ''}${op < 1 ? ` opacity="${f(op)}"` : ''}>${h}</g>`;
const mv = (h, x, y, op) => g(h, `translate(${f(x)} ${f(y)})`, op);
const pop = (h, x, y, p) => p <= 0 ? '' : g(h, `translate(${f(x)} ${f(y)}) scale(${f(back(p))})`);
const pill = (x, y, t, bg = VIO, c = '#fff', s = 17, w = 0) => { const W = w || t.replace(/<[^>]*>/g, '').length * s * .56 + 22; return rect(x - W / 2, y - s * .95, W, s * 1.9, bg, { rx: s * .95 }) + text(x, y + s * .35, t, s, c); };
// an arc of an angle at (x,y) from a to b degrees (0 = right, counter-clockwise)
const pt = (x, y, r, a) => [x + r * Math.cos(rad(a)), y - r * Math.sin(rad(a))];
const wedge = (x, y, r, a, b, c, o) => { if (Math.abs(b - a) < .2) return ''; if (Math.abs(b - a) >= 359.9) return circ(x, y, r, c, o); const [p, q] = [pt(x, y, r, a), pt(x, y, r, b)]; return `<path d="M${f(x)} ${f(y)}L${pts([p])}A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 0 : 1} ${pts([q])}Z" fill="${c}"${at(o)}/>`; };
const arc = (x, y, r, a, b, c = RED, w = 3, o) => Math.abs(b - a) < .2 ? '' : path(`M${pts([pt(x, y, r, a)])}A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 0 : 1} ${pts([pt(x, y, r, b)])}`, c, w, 'none', o);
const arrow = (x, y, X, Y, c = INK, w = 3) => { const a = Math.atan2(Y - y, X - x), k = 9; return Math.hypot(X - x, Y - y) < 3 ? '' : line(x, y, X, Y, c, w) + path(`M${pts([[X - k * Math.cos(a - .5), Y - k * Math.sin(a - .5)], [X, Y], [X - k * Math.cos(a + .5), Y - k * Math.sin(a + .5)]])}`, c, w); };
const stick = (x, y, X, Y, p, c, w) => p <= 0 ? '' : line(x, y, mix(x, X, p), mix(y, Y, p), c, w);
// a pair of compasses: needle at (x,y), pencil at (X,Y)
const compass = (x, y, X, Y, op = 1) => { const mx = (x + X) / 2, my = (y + Y) / 2, d = Math.hypot(X - x, Y - y), h = Math.sqrt(Math.max(400, 105 ** 2 - d * d / 4)), k = (Y - y) / (d || 1), tx = mx + k * h * .35, ty = my - h; return g(line(tx, ty, x, y, '#8a8f9c', 5) + line(tx, ty, X, Y, '#5f6674', 5) + circ(tx, ty, 7, '#3b4150') + circ(x, y, 3, INK) + circ(X, Y, 3.5, RED), '', op); };
const BG = {
  grid: '#fdfbf4', board: '#1f4d3f', sky: '#dff1fb', night: '#241545', desk: '#f7ead7', mint: '#e6f6ec', lilac: '#f2eafb', rose: '#fdeef0', sun: '#fff6d8', wood: '#e9d2b0',
};
const back0 = (k, w, h) => rect(0, 0, w, h, BG[k]) + (k === 'grid' ? `<path d="${Array.from({ length: Math.ceil(w / 17) }, (_, i) => `M${i * 17} 0V${h}`).join('')}${Array.from({ length: Math.ceil(h / 17) }, (_, i) => `M0 ${i * 17}H${w}`).join('')}" stroke="#dbe6f2" stroke-width="1"/>` : k === 'board' ? rect(4, 4, w - 8, h - 8, 'none', { stroke: '#a9743c', 'stroke-width': 8, rx: 10 }) : k === 'night' ? Array.from({ length: 26 }, (_, i) => circ((i * 97) % w, (i * 53) % h, i % 3 ? .9 : 1.6, '#cdbcf0', { opacity: .6 })).join('') : k === 'sky' ? [[50, 30], [230, 24]].map(([x, y]) => g(circ(0, 0, 11, '#fff') + circ(13, -5, 14, '#fff') + circ(29, 0, 11, '#fff') + rect(0, 0, 29, 11, '#fff'), `translate(${x} ${y})`, .9)).join('') : k === 'wood' ? `<path d="M0 34H${w}M0 78H${w}M0 126H${w}M0 172H${w}M0 218H${w}M0 262H${w}" stroke="#d3b488" stroke-width="2"/>` : '');

const A = {};
// 1-1  8 × 74 as an area
A.array = { bg: 'grid', h: 230, steps: [['{8*74}', 1500], ['{74} وەک سەرجەمی {70+4} بنووسە', 1300], ['{=(«8*70»)+(«8*4»)}', 1300], ['{=560+32}', 1800], ['{=592}', 1300]], draw([a, b, c, d, e]) {
  const k = 3.5, hh = 100, y = 66, R = 312, gap = 16 * ease(b) * (1 - ease(e)), w70 = 70 * k, w4 = 4 * k; let h = '';
  const W = 74 * k * ease(a), cell = (x, w, col, light, n, p) => { let t = rect(x, y, w, hh, light, { stroke: col, 'stroke-width': 2 }); for (let r = 0; r < 8; r++) t += rect(x, y + r * hh / 8, w, hh / 8 * seg(p, r / 8, (r + 1) / 8), col, { opacity: .82 }); for (let i = 1; i < n; i++) t += line(x + w * i / n, y, x + w * i / n, y + hh, '#fff', i % 10 ? .5 : 1.4); for (let r = 1; r < 8; r++) t += line(x, y + r * hh / 8, x + w, y + r * hh / 8, '#fff', .7); return t; };
  if (b <= 0) h += `<svg x="${f(R - W)}" y="0" width="${f(W + 2)}" height="230" viewBox="${f(R - W)} 0 ${f(W + 2)} 230">${cell(R - 74 * k, 74 * k, VIO, '#e3d6f5', 74, 0)}</svg>`;
  else h += cell(R - w70, w70, VIO, '#e3d6f5', 70, d) + cell(R - w70 - gap - w4, w4, ORG, '#fde0c6', 4, d);
  h += text(326, y + 57, N(8), 20, GRN);
  h += b < .5 ? text(R - W / 2, y - 14, N(74), 22, VIO, { opacity: seg(a, .4, .9) * (1 - b * 2) }) : text(R - w70 / 2, y - 14, N(70), 22, VIO) + text(R - w70 - gap - w4 / 2, y - 14, N(4), 22, ORG);
  h += pop(pill(0, 0, `${N(8)} × ${N(70)}`, VIO, '#fff', 17, 86), R - w70 / 2, 192, c * (1 - seg(d, 0, .15))) + pop(pill(0, 0, `${N(8)} × ${N(4)}`, ORG, '#fff', 15, 66), 44, 192, c * (1 - seg(d, 0, .15)));
  if (d > .15) { const m = ease(e); h += e < 1 ? mv(pill(0, 0, N(Math.round(560 * seg(d, .15, 1))), VIO, '#fff', 19, 78), mix(R - w70 / 2, 175, m), 192, 1 - seg(e, .6, 1)) + mv(pill(0, 0, N(Math.round(32 * seg(d, .15, 1))), ORG, '#fff', 17, 58), mix(44, 175, m), 192, 1 - seg(e, .6, 1)) : ''; h += pop(pill(0, 0, `${N(592)}`, GRN, '#fff', 24, 110), 175, 194, seg(e, .55, 1)); }
  return h; } };
// 1-5  5 + 6² × 10 on the blackboard
A.order = { bg: 'board', h: 250, steps: [['{5+6^2*10}', 1200], ['توانەکە ئەژمێربکە.', 1500], ['لێکبدە.', 1500], ['کۆبکەرەوە.', 1500]], draw([a, b, c, d]) {
  const W = '#f7f5e6', Y = '#ffd95a', S = 26, row = (y, l) => l.map(([x, t, col, p = 1]) => p > 0 ? text(x, y, t, S, col || W, { opacity: p }) : '').join('');
  const hoop = (x, y, w, p, col) => p <= 0 ? '' : `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="22" fill="none" stroke="${col}" stroke-width="2.5" stroke-dasharray="${f(300 * p)} 400" transform="rotate(-6 ${x} ${y})"/>`;
  const fall = (x, y, X, Y2, p, col) => p <= 0 ? '' : path(`M${x} ${y}Q${(x + X) / 2 + 14} ${(y + Y2) / 2} ${f(mix(x, X, p))} ${f(mix(y, Y2, p))}`, col, 2, 'none', { 'stroke-dasharray': '2 6' });
  const sq = (x, y) => text(x, y, `${N(6)}`, S, W) + text(x - 14, y - 11, N(2), 16, W);
  let h = g(row(48, [[262, N(5)], [226, '+'], [138, '×'], [94, N(10)]]) + sq(186, 48), '', seg(a, 0, .7));
  h += hoop(181, 39, 26, seg(b, 0, .35), Y) + fall(181, 64, 184, 88, seg(b, .35, .6), Y) + row(110, [[262, N(5), W, seg(b, .5, .8)], [226, '+', W, seg(b, .5, .8)], [184, N(36), Y, seg(b, .6, 1)], [138, '×', W, seg(b, .5, .8)], [94, N(10), W, seg(b, .5, .8)]]);
  h += hoop(140, 101, 66, seg(c, 0, .35), '#8fe0ff') + fall(140, 126, 160, 150, seg(c, .35, .6), '#8fe0ff') + row(172, [[262, N(5), W, seg(c, .5, .8)], [226, '+', W, seg(c, .5, .8)], [172, N(360), '#8fe0ff', seg(c, .6, 1)]]);
  h += hoop(212, 163, 74, seg(d, 0, .35), '#ffa7b8') + fall(212, 188, 212, 206, seg(d, .35, .6), '#ffa7b8') + pop(text(0, 9, N(365), 34, '#ffa7b8'), 212, 219, seg(d, .55, 1));
  return h; } };
// 2-7  a balance for س − 8 = 17
A.balance = { bg: 'sky', h: 260, steps: [['{س-8=17}', 1200], ['{8} بخەرە سەر هەرلایەک بۆ جیاکردنەوەی س.', 1400], ['{8} بخەرە سەر هەرلایەک بۆ جیاکردنەوەی س.', 1400], ['{س=25}', 1500], ['ساغبکەرەوە. {«25»-8=17}', 1500]], draw([a, b, c, d, e]) {
  const tilt = (ease(seg(b, .5, 1)) - ease(seg(c, .5, 1))) * 9 + (a < 1 ? Math.sin(a * 14) * 5 * (1 - a) : 0) + (c > .5 && c < 1 ? Math.sin(c * 20) * 2 * (1 - c) : 0), L = 112, cx = 170, cy = 92, [rx, ry] = [cx + L * Math.cos(rad(tilt)), cy + L * Math.sin(rad(tilt))], [lx, ly] = [2 * cx - rx, 2 * cy - ry];
  const pan = (x, y) => path(`M${f(x)} ${f(y)}L${f(x - 46)} ${f(y + 78)}M${f(x)} ${f(y)}L${f(x + 46)} ${f(y + 78)}`, '#7c6a55', 2) + path(`M${f(x - 54)} ${f(y + 78)}h108q-10 22 -54 22t-54 -22Z`, '#8a5a1f', 2, GLD);
  const box = (x, y, t, col, s = 34) => rect(x - s / 2, y - s, s, s, col, { rx: 7 }) + text(x, y - s / 2 + 7, t, 19, '#fff'), ball = (x, y, t, col) => circ(x, y - 16, 16, col) + text(x, y - 10, t, 16, '#fff');
  let h = path(`M150 236h40M170 236V${cy}`, '#6d4a1d', 9) + rect(cx - 52, 230, 104, 14, '#8a5a1f', { rx: 7 }) + line(lx, ly, rx, ry, '#8a5a1f', 8) + circ(cx, cy, 9, GLD, { stroke: '#8a5a1f', 'stroke-width': 3 }) + pan(rx, ry) + pan(lx, ly);
  const by = ry + 77, bl = ly + 77, chk = e > .3, gone = seg(d, .15, .6);
  h += box(rx + 22 - 22 * gone, by, chk ? N(25) : 'س', chk ? GRN : VIO, 38);
  h += mv(ball(0, 0, `−${N(8)}`, RED), rx - 18 + (e > .3 ? -8 : 0), by - 40 * gone * (1 - ease(seg(e, .3, .8))), e > .3 ? seg(e, .3, .7) : 1 - gone);
  if (b > 0) h += mv(ball(0, 0, `+${N(8)}`, GRN), mix(rx - 18, rx - 18, b), mix(20, by - 33, bounce(seg(b, 0, .6))) - 40 * gone, 1 - gone);
  h += d < .5 ? box(lx + 18, bl, N(17), BLU, 38) : '';
  if (c > 0 && d < .5) h += mv(ball(0, 0, `+${N(8)}`, GRN), lx - 24 + 24 * seg(d, .1, .5), mix(20, bl, bounce(seg(c, 0, .6))));
  if (d >= .5) h += e > .5 ? box(lx, bl, N(17), BLU, 38) : pop(box(0, 21, N(25), BLU, 42), lx, bl - 21, seg(d, .5, .9));
  h += pop(pill(0, 0, e > .3 ? `${N(25)} − ${N(8)} = ${N(17)} ✓` : `س = ${N(25)}`, GRN, '#fff', 18, e > .3 ? 150 : 100), 170, 30, e > .3 ? seg(e, .5, .9) : seg(d, .6, 1));
  return h; } };
// 3-3  a frog on the number line
A.jump = { bg: 'mint', h: 210, steps: [['لە سفر دەستپێبکە', 900], ['{4} بەلای ڕاست', 2400], ['پاشان {7} بەلای چەپ بجووڵێ.', 3600], ['{4+(-7)=-3}', 900]], draw([a, b, c, d]) {
  const X = n => 170 + n * 30, y = 146; let h = rect(0, y + 8, 340, 60, '#bfe5c9') + line(12, y, 328, y, '#35523f', 3), x = 0, lift = 0, dir = 1;
  for (let i = -5; i <= 5; i++) h += `<ellipse cx="${X(i)}" cy="${y}" rx="12" ry="5" fill="${i ? '#5bb36f' : GLD}"/>` + text(X(i), y + 30, N(i), 16, '#20402b');
  const hop = (from, n, s, p, col) => { let t = ''; const q = p * n; for (let i = 0; i < n; i++) { const k = clamp(q - i); if (k <= 0) break; const x0 = X(from + s * i), x1 = X(from + s * (i + 1)), X1 = mix(x0, x1, k); t += path(`M${x0} ${y - 6}Q${f((x0 + X1) / 2)} ${f(y - 6 - 56 * k)} ${f(X1)} ${f(y - 6 - 50 * 4 * k * (1 - k) * .9)}`, col, 2.5, 'none', { 'stroke-dasharray': '1 6' }); } const w = q % 1; return [t, from + s * q, 4 * w * (1 - w)]; };
  if (b > 0) { const r = hop(0, 4, 1, b, BLU); h += r[0]; if (c <= 0) { x = r[1]; lift = r[2]; } }
  if (c > 0) { const r = hop(4, 7, -1, c, RED); h += r[0]; x = r[1]; lift = r[2]; dir = -1; }
  h += b > 0 ? pill(X(2), 26, N(Math.round(4 * b)), BLU, '#fff', 17, 44) : ''; h += c > 0 ? pill(X(-1), 26, `−${N(Math.round(7 * c))}`, RED, '#fff', 17, 54) : '';
  const fr = `<g transform="scale(${dir} 1)"><ellipse cx="-3" cy="-9" rx="15" ry="${f(10 + lift * 2)}" fill="#3c9b4e"/><circle cx="8" cy="-18" r="8" fill="#3c9b4e"/><circle cx="10" cy="-23" r="4.5" fill="#fff"/><circle cx="11" cy="-23" r="2.2" fill="#111"/><path d="M8 -14q5 2 8 -1" stroke="#143" stroke-width="1.6" fill="none"/><path d="M-14 -4l${f(-6 - 8 * lift)} ${f(4 + 5 * lift)}M6 -3l${f(5 + 5 * lift)} ${f(4 + 3 * lift)}" stroke="#2e7d3e" stroke-width="5" stroke-linecap="round"/></g>`;
  h += mv(fr, X(x), y - 1 - lift * 46 - (a < 1 ? (1 - bounce(a)) * 90 : 0));
  return h + pop(circ(0, 0, 17, 'none', { stroke: RED, 'stroke-width': 3 }), X(-3), y + 25, d); } };
// coloured discs  −6 − 3
A.chips = { bg: 'wood', h: 262, steps: [['لەسەرەتادا {6} پەپکی سوور دابنێ بۆ نواندنی ژمارە {-6}.', 1900], ['سەرنج بدە کە ناتوانی {3} پەپکی زەرد لابەریت.', 1200], ['{3} پەپکی سوور و {3} پەپکی زەرد زیادبکە.', 2000], ['ئێستا لە توانادایە {3} پەپکە زەردەکە لابەریت.', 1700], ['{-6-3=-9}', 1200]], draw([a, b, c, d, e]) {
  const chip = (x, y, col, t) => circ(x + 1.5, y + 3, 19, '#0003') + circ(x, y, 19, col) + circ(x, y, 14.5, 'none', { stroke: '#fff9', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }) + text(x, y + 6, t, 19, col === GLD ? INK : '#fff'); let h = '';
  const drop = (x, y, p, col, t) => p <= 0 ? '' : chip(x, mix(-30, y, bounce(p)), col, t), pos = i => [272 - i % 3 * 48, 54 + (i / 3 | 0) * 48];
  for (let i = 0; i < 6; i++) { let [x, y] = pos(i), k = ease(e); h += drop(x, y, seg(a, i / 9, (i + 4) / 9), RED, '−'); }
  if (b > 0 && c < .3) h += g([0, 1, 2].map(i => circ(74, 54 + i * 48, 19, 'none', { stroke: '#a67c22', 'stroke-width': 2.5, 'stroke-dasharray': '5 5' })).join('') + text(74, 112, '؟', 30, '#a67c22'), '', b * (1 - seg(c, 0, .3)));
  for (let i = 0; i < 3; i++) { h += drop(272 - i * 48, 150, seg(c, i / 6, (i + 3) / 6), RED, '−'); const p = seg(d, i / 6, (i + 4) / 6); if (p < 1) h += mv(drop(0, 0, 1, GLD, '+').replace('', ''), mix(272 - i * 48, 40 - 90 * (p > .6 ? p : .6 * p), 0) - 330 * ease(p), 198 - 50 * Math.sin(p * 3), seg(c, .3 + i / 8, .5 + i / 8)); }
  if (e > 0) h += rect(150, 28, 150, 148, 'none', { rx: 16, stroke: '#fff', 'stroke-width': 4, 'stroke-dasharray': `${f(600 * e)} 700` }) + pop(pill(0, 0, `−${N(9)}`, RED, '#fff', 26, 88), 78, 102, seg(e, .4, 1));
  else h += a > .2 ? pill(74, 236, `−${N(6)}`, RED, '#fff', 20, 74) : '';
  return h; } };
// 4-2  cross products of ٣/٤ = ن/١٦
A.cross = { bg: 'night', h: 260, steps: [['هەردوو ئەنجامی لێکدانی تیرەیی بدۆزەرەوە.', 1800], ['{«3*16»=‹4*ن›} هەردوو ئەنجامی لێکدان یەکسانن.', 1700], ['{«48»=‹4ن›}', 1300], ['هەردوو لای بەسەر {4} دابەشبکە.', 1400], ['{12=ن}', 1300]], draw([a, b, c, d, e]) {
  const W = '#fff', r = '#ff8b8b', u = '#8fc3ff', fr = (x, t, bt) => text(x, 62, t, 32, W) + line(x - 22, 74, x + 22, 74, W, 3) + text(x, 106, bt, 32, W), beam = (x, y, X, Y, p, col) => p <= 0 ? '' : line(x, y, mix(x, X, p), mix(y, Y, p), col, 11, { opacity: .25 }) + line(x, y, mix(x, X, p), mix(y, Y, p), col, 3.5) + circ(mix(x, X, p), mix(y, Y, p), 5, '#fff');
  let h = beam(242, 48, 98, 98, ease(seg(a, 0, .5)), r) + beam(242, 98, 98, 48, ease(seg(a, .5, 1)), u) + fr(258, N(3), N(4)) + fr(82, 'ن', N(16)) + text(170, 84, '=', 30, W);
  const m = ease(b), op = 1 - seg(d, 0, .3); if (b > 0 && c < 1) h += g(text(mix(258, 262, m), mix(62, 164, m), N(3), 28, r) + text(mix(82, 208, m), mix(106, 164, m), N(16), 28, r) + text(236, 164, '×', 24, r, { opacity: m }) + text(mix(258, 122, m), mix(106, 164, m), N(4), 28, u) + text(mix(82, 74, m), mix(62, 164, m), 'ن', 28, u) + text(98, 164, '×', 24, u, { opacity: m }) + text(170, 164, '=', 26, W, { opacity: m }), '', 1 - seg(c, .2, .7));
  if (c > .4) h += g(text(236, 164, N(48), 30, r) + text(170, 164, '=', 26, W) + text(98, 164, `${N(4)}ن`, 30, u), '', seg(c, .4, 1));
  if (d > 0) h += g(line(212, 174, 260, 174, W, 2.5) + text(236, 202, N(4), 26, GLD) + line(74, 174, 122, 174, W, 2.5) + text(98, 202, N(4), 26, GLD), '', seg(d, .1, .7));
  h += e > 0 ? line(110, 150, 122, 166, GLD, 3, { opacity: 0 }) + pop(pill(0, 0, `ن = ${N(12)}`, GLD, INK, 24, 130), 170, 232, seg(e, .2, .9)) + pop(text(0, 0, N(12), 28, GLD), 48, 60, seg(e, .5, 1)) : '';
  return h; } };
// 4-3  4/5 on the hundred square
A.hundred = { bg: 'lilac', h: 270, steps: [['{4:5}', 1700], ['کەرتێکی هاوتا بنووسە ژێرەی {100}بێت.', 1800], ['{(4*20):(5*20)=80:100}', 2200], ['{«80»:100=«80»%}', 1200]], draw([a, b, c, d]) {
  const S = 180, x0 = 142, y0 = 44, q = S / 10; let h = rect(x0 - 5, y0 - 5, S + 10, S + 10, '#fff', { rx: 8 });
  for (let i = 0; i < 5; i++) { const x = x0 + S - (i + 1) * S / 5, p = seg(a, .1 + i * .15, .3 + i * .15); h += rect(x, y0, S / 5, S, '#f0e8fa') + (i < 4 ? rect(x, y0 + S * (1 - p), S / 5, S * p, VIO, { opacity: .85 }) : '') + rect(x, y0, S / 5, S, 'none', { stroke: INK, 'stroke-width': 2.5 }); }
  for (let i = 1; i < 10; i++) { const p = seg(b, (i - 1) / 12, (i + 2) / 12), v = i / 10 * S; if (p > 0) h += line(x0 + S, y0 + v, x0 + S - S * p, y0 + v, '#fff', 1.6) + line(x0 + S - S * (.8 * 0) - S * p, y0 + v, x0 + S - S * p, y0 + v, INK, 1) + (i % 2 ? line(x0 + v, y0, x0 + v, y0 + S * p, i === 1 ? '#c9b4e6' : '#fff', 1.6) : ''); }
  if (b > .5) h += rect(x0, y0, S / 5, S, 'none', { stroke: '#c9b4e6', 'stroke-width': 1 });
  const n = Math.floor(80 * c); for (let i = 0; i < n; i++) { const col = i / 10 | 0, r = i % 10; h += circ(x0 + S - (col + .5) * q, y0 + (r + .5) * q, 4.2, GLD); }
  const fr = (y, t, bt, c1) => text(70, y, t, 28, c1) + line(44, y + 10, 96, y + 10, INK, 3) + text(70, y + 38, bt, 28, INK);
  h += g(fr(78, N(4), N(5), VIO), '', seg(a, 0, .3)); h += b > 0 ? g(text(70, 140, '=', 26) + fr(172, c > 0 ? N(n) : '؟', N(100), VIO), '', b) : '';
  return h + pop(pill(0, 0, `${N(80)}٪`, GRN, '#fff', 22, 92), 232, 243, seg(d, 0, .8)); } };
// 4-4  10% off a shirt of 45 thousand
A.discount = { bg: 'rose', h: 270, steps: [['{10%} لە {45} هەزار دینار ئەژمێربکە؟', 1300], ['{10%}', 1700], ['{0.10*45=«4.5»} هەزار دینار', 1500], ['{4.5} لە {45} دەربکە', 1800], ['ئاشتی {40.5} هەزار دینار دەدات.', 1300]], draw([a, b, c, d, e]) {
  const sw = Math.sin((a + b + c + d + e) * 7) * 3 * (1 - e * .6), x0 = 22, w = 29.6, y = 196, cut = ease(seg(d, .35, 1)); let h = line(40, 22, 300, 22, '#b08a6a', 5);
  h += g(path('M170 22q8 8 0 14l-46 20h92Z', '#7a5a3c', 3, 'none') + path('M136 50L112 62L92 104L116 114L124 96V160H216V96L224 114L248 104L228 62L204 50Q170 74 136 50Z', '#1d4f9e', 2.5, '#4a86dd') + path('M170 64V160', '#1d4f9e', 1.5) + [82, 102, 122, 142].map(v => circ(170, v, 2.6, '#fff')).join('') + path('M136 50L170 68L204 50', '#1d4f9e', 2.5, '#d9e7fb'), `rotate(${f(sw)} 170 22)`);
  h += pop(g(path('M-34 -17H22L38 0L22 17H-34Z', '#8a2030', 2, '#ffe08a') + circ(26, 0, 3.5, '#fff', { stroke: '#8a2030', 'stroke-width': 1.5 }) + text(-7, 7, e > .3 ? N(40.5) : N(45), 19, '#8a2030')), 274, 104, seg(a, .2, 1));
  const p = seg(b, 0, .5); for (let i = 0; i < 10; i++) { const last = i === 9, x = x0 + (9 - i) * w; if (last && cut >= 1) continue; const s = rect(-w / 2 + 1, -15, w - 2, 30, last && b > .5 ? RED : GRN, { rx: 4 }) + (b > .5 || p > i / 10 ? text(0, 5, last && c > .3 ? N(4.5) : `${N(10)}٪`, last && c > .3 ? 14 : 11, '#fff') : ''); h += last ? g(s, `translate(${f(x + w / 2 - 8 * cut)} ${f(y + 15 + 70 * cut)}) rotate(${f(-70 * cut)})`, 1 - seg(cut, .7, 1)) : mv(s, x + w / 2, y + 15, seg(a, 0, .5)); }
  if (d > 0 && d < .6) { const o = seg(d, 0, .35), sc = Math.abs(Math.sin(d * 24)) * 16; h += g(`<g transform="rotate(${f(sc)})"><path d="M0 0V-34" stroke="#555" stroke-width="4"/><circle cx="6" cy="9" r="7" fill="none" stroke="${RED}" stroke-width="4"/></g><g transform="rotate(${f(-sc)})"><path d="M0 0V-34" stroke="#777" stroke-width="4"/><circle cx="-6" cy="9" r="7" fill="none" stroke="${RED}" stroke-width="4"/></g>`, `translate(${x0 + w} ${f(mix(262, 226, o))})`, 1 - seg(d, .5, .6)); }
  return h + pop(pill(0, 0, `${N(45)} − ${N(4.5)} = ${N(40.5)}`, VIO, '#fff', 19, 178), 185, 250, seg(e, 0, .7)); } };
// 4-5  the spinner
A.spin = { bg: 'sun', h: 270, steps: [['کاتێک نیشاندەری ئەم پەپکەیە دەکەوێتە جوولان', 3400], ['سوور {25%}', 800], ['شین {25%}', 800], ['بەراوردبکە : {25%=25%}', 1700], ['کەواتە ئەگەری دوو ڕووداوەکە یەکسانن.', 900]], draw([a, b, c, d, e]) {
  const x = 170, y = 132, r = 96, Y = '#f4b41c', t = 1 - (1 - a) ** 3; let h = circ(x, y + 4, r + 7, '#0002') + circ(x, y, r + 6, '#fff', { stroke: INK, 'stroke-width': 2 });
  h += wedge(x, y, r, 90, 270, Y) + wedge(x, y, r, 0, 90, RED) + wedge(x, y, r, -90, 0, '#3438a0') + line(x, y - r, x, y + r, INK, 1.5) + line(x, y, x + r, y, INK, 1.5);
  if (b > 0) h += text(x + 44, y - 32, `${N(25)}٪`, 20, '#fff', { opacity: b }); if (c > 0 && d <= 0) h += text(x + 44, y + 46, `${N(25)}٪`, 20, '#fff', { opacity: c });
  h += text(x - 48, y + 7, `${N(50)}٪`, 21, INK, { opacity: seg(a, .8, 1) });
  if (d > 0) h += g(wedge(0, 0, r, -90, 0, '#3438a0', { opacity: .72, stroke: '#fff', 'stroke-width': 3 }) + text(44, 46, `${N(25)}٪`, 20, '#fff', { opacity: 1 - d }), `translate(${x} ${y}) rotate(${f(-90 * ease(d))})`) + text(x + 44, y - 32, `${N(25)}٪`, 20, '#fff');
  h += g(path('M-6 8L0 -76L6 8Z', '#111', 1, '#222') + circ(0, 0, 11, '#222'), `translate(${x} ${y}) rotate(${f(1845 * t - 45 * 0)})`, d > 0 ? 1 - .8 * seg(d, 0, .3) : 1);
  return h + (e > 0 ? pop(pill(0, 0, `${N(25)}٪ = ${N(25)}٪`, GRN, '#fff', 19, 140), x, 250, e) : ''); } };
// 4-6  sorting the marbles of the bag
A.bag = { bg: 'desk', h: 280, steps: [['توورەگەیەک {6} گۆی شین و {6}ی سوور و {3}ی سەوز و گۆیەکی زەردی تێدایە', 1500], ['ڕاکێشانی گۆیەکی سوور یان گۆیەکی شین؟', 4200], ['گۆیە سوورەکان یەکسانە بە ژمارەی گۆیە شینەکان', 1100], ['ئەگەری دوو ڕووداوەکان یەکسان دەبێت.', 1100]], draw([a, b, c, d]) {
  const K = [[RED, 6], [BLU, 6], [GRN, 3], [GLD, 1]], order = [0, 1, 1, 2, 0, 3, 1, 0, 2, 1, 0, 0, 1, 2, 1, 0], cnt = [0, 0, 0, 0], X = [196, 154, 112, 70], bx = 285, by = 200, sh = Math.sin(a * 30) * 4 * (1 - a) + (b > 0 && b < 1 ? Math.sin(b * 100) * 1.6 : 0); let h = line(44, 246, 222, 246, '#8a6a42', 4), inn = '', out = '';
  order.forEach((k, i) => { const p = seg(b, i / 19, (i + 3.5) / 19), n = cnt[k]++, q = i * 2.4, sx = bx - 24 + (i % 4) * 16, sy = by + 34 - (i / 4 | 0) * 15, tx = X[k], ty = 233 - n * 27, r = mix(8, 12.5, p); const bl = circ(0, 0, r, K[k][0]) + circ(-r * .3, -r * .35, r * .25, '#fff', { opacity: .7 }); if (p <= 0) inn += mv(bl, sx + sh, sy); else out += mv(bl, mix(sx, tx, ease(p)), p < .5 ? mix(sy, 40, ease(p * 2)) : mix(40, ty, bounce((p - .5) * 2))); });
  h += g(path(`M250 158Q240 180 236 214Q234 250 285 250T334 214Q330 180 320 158Z`, '#6b4a86', 2.5, '#cbb3e6'), `translate(${f(sh)} 0)`) + inn + g(path('M250 158q35 12 70 0', '#4d2f66', 5), `translate(${f(sh)} 0)`) + out;
  if (b >= 1) h += K.map(([col, n], i) => text(X[i], 268, N(n), 19, col === GLD ? '#8a6200' : col)).join('');
  if (c > 0) h += line(214, 84, mix(214, 136, c), 84, INK, 3, { 'stroke-dasharray': '6 6' }) + rect(177, 90, 38, 158, 'none', { rx: 19, stroke: RED, 'stroke-width': 3, opacity: c }) + rect(135, 90, 38, 158, 'none', { rx: 19, stroke: BLU, 'stroke-width': 3, opacity: c });
  return h + pop(pill(0, 0, `${N(6)} = ${N(6)}`, GRN, '#fff', 20, 96), 176, 62, d); } };
// 4-7  range, mean and median of four classes
A.median = { bg: 'mint', h: 280, steps: [['پێدراوەکان ڕیزبکە: {100,125,126,145}', 1900], ['<b>مەودا:</b> {145-100=45}', 1400], ['<b>ناوەند:</b> {(100+125+126+145):4=124}', 2200], ['<b>ناوەڕاستە:</b> {(125+126):2=125.5}', 1700], ['<b>باو:</b> باو نییە', 1000]], draw([a, b, c, d, e]) {
  const V = [100, 125, 126, 145], from = [2, 0, 3, 1], X = i => 290 - i * 70, H = v => (v - 80) * 2.3, y = 226, C = [SKY, VIO, ORG, PNK], lev = ease(seg(c, 0, .55)) * (1 - ease(seg(d, 0, .3))); let h = line(20, y, 324, y, '#35523f', 3);
  V.forEach((v, i) => { const x = mix(X(from[i]), X(i), ease(a)), hh = H(mix(v, 124, lev)), up = Math.sin(Math.PI * a) * (i % 2 ? 14 : -4), on = d > .3 && (i === 1 || i === 2); h += rect(x - 22, y - hh - up, 44, hh, C[i], { rx: 6, opacity: d > .3 && e <= 0 && !on ? .3 : 1 }) + text(x, y - 10 - up, N(v), 18, '#fff'); });
  if (b > 0) { const o = b * (1 - seg(c, 0, .2)); if (o > 0) h += g(line(306, y - H(100), 60, y - H(100), RED, 2, { 'stroke-dasharray': '4 5' }) + line(100, y - H(145), 40, y - H(145), RED, 2, { 'stroke-dasharray': '4 5' }) + arrow(40, y - H(100), 40, mix(y - H(100), y - H(145), b), RED, 3) + pill(40, 38, N(45), RED, '#fff', 18, 52), '', o); }
  if (lev > 0) h += line(310, y - H(124), mix(310, 22, lev), y - H(124), INK, 3, { 'stroke-dasharray': '8 6' }) + pop(pill(0, 0, N(124), INK, '#fff', 19, 62), 170, 96, seg(c, .5, .9) * (1 - seg(d, 0, .2)));
  if (d > .3 && e < .3) h += arrow(X(0), 262, mix(X(0), X(1) + 14, seg(d, .3, .6)), 262, VIO, 3) + arrow(X(3), 262, mix(X(3), X(2) - 14, seg(d, .3, .6)), 262, ORG, 3) + pop(pill(0, 0, N(125.5), VIO, '#fff', 19, 74), 185, 92, seg(d, .6, 1));
  if (e > .3) h += V.map((v, i) => pop(pill(0, 0, `×${N(1)}`, C[i], '#fff', 14, 40), X(i), 252, seg(e, .2 + i * .12, .6 + i * .12))).join('');
  return h; } };
// 4-8  tally marks for finger prints
A.tally = { bg: 'grid', h: 262, steps: [['<b>هەنگاو١:</b> بۆ هەر شێوازێک ستوونێک دیاربکە.', 1300], ['<b>هەنگاو٢:</b> لەهەر ستوونێکی گونجاودا بۆ پەنجە مۆر نیشانەیەک دابنێ.', 9000], ['زیاترین شێواز لە پەنجە مۆری قوتابیەکاندا شێوازی داخراوە.', 1200]], draw([a, b, c]) {
  const names = ['لولپێچی', 'کەوانەیی', 'داخراوە'], X = [278, 170, 62], q = [2, 0, 2, 1, 2, 1, 0, 2, 2, 1, 2, 0, 1, 2], col = [ORG, BLU, VIO], n = [0, 0, 0], t = b * 14, i = Math.min(13, Math.floor(t)), k = t - i; let h = '';
  const fin = (ty, cl) => `<ellipse rx="25" ry="33" fill="#fff" stroke="${cl}" stroke-width="2"/>` + (ty === 0 ? [5, 11, 17].map(r => `<ellipse rx="${r}" ry="${r * 1.25}" fill="none" stroke="${cl}" stroke-width="2"/>`).join('') : ty === 1 ? [-14, -5, 4, 13].map(y => path(`M-19 ${y + 8}Q0 ${y - 16} 19 ${y + 8}`, cl, 2)).join('') : [5, 11, 17].map(r => path(`M${-r} 24V${-r + 2}A${r} ${r} 0 0 1 ${r} ${-r + 2}Q${r} 12 ${r - 26} 26`, cl, 2)).join(''));
  h += g(names.map((s, j) => rect(X[j] - 50, 104, 100, 34, col[j], { rx: 8 }) + text(X[j], 127, s, 16, '#fff') + rect(X[j] - 50, 142, 100, 78, '#fff', { rx: 8, stroke: c > 0 && j === 2 ? GRN : col[j], 'stroke-width': c > 0 && j === 2 ? 2 + 4 * c : 2 })).join(''), '', seg(a, 0, .7));
  for (let m = 0; m < 14; m++) { const ty = q[m], done = b >= 1 || m < i || (m === i && k > .72); if (!done || b <= 0) continue; const z = n[ty]++, x = X[ty] + 36 - (z / 5 | 0) * 42; h += z % 5 === 4 ? line(x + 4, 160, x - 29, 188, INK, 3) : line(x - z % 5 * 8, 156, x - z % 5 * 8, 192, INK, 3); }
  if (b > 0 && b < 1) { const ty = q[i], p = ease(seg(k, .2, .7)); h += mv(g(fin(ty, INK), `scale(${f(mix(1, .3, p))})`), mix(170, X[ty], p), mix(50, 175, p), 1 - seg(k, .62, .74)); if (i < 13) h += mv(g(fin(q[i + 1], '#9a90a8'), 'scale(.6)'), 44, 50); h += text(290, 58, `${N(i + 1)} / ${N(14)}`, 18, INK); }
  if (b >= 1) h += [3, 4, 7].map((v, j) => pop(text(0, 7, N(v), 22, col[j]), X[j], 240, 1)).join(''); if (c > 0) h += pop(mv(fin(2, VIO), 0, 0), 170, 50, c);
  return h; } };
// 4-9  20% of 30 houses
A.pie = { bg: 'sky', h: 300, steps: [['{30}ماڵ', 1600], ['بازنەی ڕوونکردنەوەیی', 2000], ['{20%}ی ئەوانەی ڕاپرسییەکەیان لەسەر کراوە، پشیلە لەماڵەکانیاندا هەیە', 1300], ['{20:100*30=6}', 1800]], draw([a, b, c, d]) {
  const x = 170, y = 160, S = [[VIO, 50, 'بێ گیانەوەر'], [RED, 10, 'باڵندە و پشیلە'], [SKY, 20, 'تەنها پشیلە'], [GLD, 20, 'تەنها باڵندە']]; let h = '', s = 90, m = 0;
  const own = i => { let q = 0; for (let j = 0; j < 4; j++) { q += S[j][1] * .3; if (i < q - .01) return j; } return 3; };
  if (b > 0) for (const [cl, v, nm] of S) { const e = s - v * 3.6, mid = (s + e) / 2, isC = nm === 'تەنها پشیلە', o = isC ? 20 * ease(c) : 0, [ox, oy] = pt(0, 0, o, mid), en = 90 - 360 * b; if (en < s) { h += wedge(x + ox, y + oy, 82, Math.max(e, en), s, cl, { stroke: '#fff', 'stroke-width': 2 }); const [tx, ty] = pt(x + ox, y + oy, 48, mid); h += text(tx, ty + 6, `${N(v)}٪`, v < 15 ? 13 : 18, cl === GLD ? INK : '#fff', { opacity: seg(b, .6, 1) }); } s = e; }
  for (let i = 0; i < 30; i++) { const gx = 48 + i % 6 * 49, gy = 66 + (i / 6 | 0) * 42, [px, py] = pt(x, y, 118, 90 - (i + .5) * 12), k = ease(b), j = own(i), p = seg(a, i / 40, (i + 10) / 40), cat = j === 2, hop = cat && d > 0 ? Math.sin(Math.PI * clamp(d * 6 - (i - 18))) * 9 : 0, col = b > .5 ? S[j][0] : '#7d6a99'; if (p > 0) h += g(`<path d="M-11 1L0 -10L11 1V12H-11Z" fill="${col}" stroke="#fff" stroke-width="1.2"/><rect x="-3" y="4" width="6" height="8" fill="#fff"/>`, `translate(${f(mix(gx, px, k))} ${f(mix(gy, py, k) - hop)}) scale(${f(back(p) * (cat ? 1 + .25 * c : 1))})`, c > 0 && !cat ? 1 - .65 * c : 1); }
  if (d > 0) { const n = Math.min(6, Math.floor(d * 6.6)); h += pill(170, 20, `${N(20)}٪ × ${N(30)} = ${N(n)}`, BLU, '#fff', 18, 160); }
  return h; } };
// 5-1  measuring with the protractor
A.protractor = { bg: 'desk', h: 270, steps: [['گۆشەپێو بەکاربێنە بۆ پێوانی هەر گۆشەیەک.', 1700], ['پێوانەی گۆشەی ج م ب = {45}°', 1700], ['پێوانەی گۆشەی د م ب = {75}°', 1500], ['پێوانەی گۆشەی د م ج = {30}°', 1600], ['پێوانەی گۆشەی ج م ز = {180}°', 1900]], draw([a, b, c, d, e]) {
  const x = 170, y = 186, R = 128, k = ease(a); let h = '', pr = ''; const last = e > 0 ? 4 : d > 0 ? 3 : c > 0 ? 2 : b > 0 ? 1 : 0;
  for (let i = 0; i <= 180; i += 5) { const [p, q] = [pt(0, 0, R, i), pt(0, 0, R - (i % 10 ? 6 : 11), i)]; pr += line(...p, ...q, '#2f6b8d', i % 10 ? 1 : 1.6); if (i % 30 === 0 || i === 45 || i === 75) { const [u, v] = pt(0, 0, R - 21, i); if (![30, 60, 90].includes(i) || i !== 60) pr += text(u, v + 4, N(i), 10.5, '#1d4a63'); } }
  pr = `<path d="M${-R} 0A${R} ${R} 0 0 1 ${R} 0V9H${-R}Z" fill="#bfe6f7" fill-opacity=".72" stroke="#2f6b8d" stroke-width="2"/>` + pr;
  const w = (r, p, q, cl, v) => wedge(x, y, r, p, mix(p, q, ease(v)), cl, { opacity: .5 });
  h += g(pr, `translate(${f(x)} ${f(mix(-10, y, k))}) rotate(${f((1 - k) * -50 - (e > 0 ? -0 : 0))})`, seg(a, 0, .2) * (1 - .75 * seg(e, 0, .3)));
  if (last === 1) h += w(62, 0, 45, ORG, b); if (last === 2) h += w(74, 0, 75, GRN, c); if (last === 3) h += w(74, 0, 75, GRN, 1) + w(62, 0, 45, ORG, 1) + w(86, 45, 75, RED, d); if (last === 4) h += w(58, 45, 225, VIO, e);
  h += arrow(x, y, 328, y) + arrow(x, y, 12, y) + arrow(x, y, ...pt(x, y, 158, 45)) + arrow(x, y, ...pt(x, y, 160, 75)) + arrow(x, y, ...pt(x, y, 104, 225)) + circ(x, y, 4, INK);
  h += [['ب', 316, y + 20], ['هـ', 24, y + 20], ['ج', 296, 74], ['د', 226, 30], ['م', x + 8, y + 21], ['ز', 112, 262]].map(([t, u, v]) => text(u, v, t, 17)).join('');
  const val = [0, 45, 75, 30, 180][last], pp = [0, b, c, d, e][last]; if (last) h += pill(52, 34, `${N(Math.round(val * ease(pp)))}°`, [0, ORG, GRN, RED, VIO][last], '#fff', 22, 76);
  if (last === 3) h += text(52, 72, `${N(75)}° − ${N(45)}°`, 15, INK, { opacity: seg(d, .5, 1) });
  return h; } };
// 5-3  a transversal across two parallels
A.parallel = { bg: 'lilac', h: 280, steps: [['دوو ڕاستەهێڵی ع و ص تەریبن', 1500], ['پێوانەی گۆشە ر = {55}°', 1300], ['پێوانەی گۆشە ک = {55}°', 1900], ['{55}° + پێوانەی گۆشە ل = {180}°', 1500], ['پێوانەی گۆشە ل = {125}°', 1700]], draw([a, b, c, d, e]) {
  const zx = 226, sx = 116, zy = 176, sy = 99, y0 = 24, y1 = 262, t = ease(a); let h = arrow(zx, 143, zx, mix(143, y0, t), BLU, 3.5) + arrow(zx, 143, zx, mix(143, y1, t), BLU, 3.5) + arrow(sx, 143, sx, mix(143, y0, t), BLU, 3.5) + arrow(sx, 143, sx, mix(143, y1, t), BLU, 3.5) + text(zx + 15, 34, 'ع', 18, BLU) + text(sx + 15, 34, 'ص', 18, BLU);
  const th = 145, q = seg(a, .4, 1); h += arrow(171, 137.5, ...pt(171, 137.5, 176 * q, th)) + arrow(171, 137.5, ...pt(171, 137.5, 176 * q, th - 180));
  const W = (x, y, p, cl, o = .75) => wedge(x, y, 38, 90, 90 + 55 * p, cl, { opacity: o });
  if (b > 0) h = W(zx, zy, ease(b), RED) + h + text(zx - 19, zy - 48, `${N(55)}°`, 17, RED, { opacity: b });
  if (c > 0) { const m = ease(c); h = W(mix(zx, sx, m), mix(zy, sy, m), 1, ORG, .85) + h + text(sx - 22, sy - 47, `${N(55)}°`, 17, '#b8560c', { opacity: seg(c, .7, 1) }); }
  if (d > 0) h = wedge(sx, sy, 32, 145, 145 + 125 * ease(d), GRN, { opacity: .7 }) + h + arc(sx, sy, 50, 90, 90 + 180 * ease(d), VIO, 2.5);
  if (e > 0) { const m = ease(e); h = wedge(mix(sx, zx, m), mix(sy, zy, m), 32, 145, 270, GRN, { opacity: .7 }) + h + pop(pill(0, 0, `${N(125)}°`, GRN, '#fff', 20, 74), 48, 176, seg(e, .1, .6)); }
  else if (d > 0) h += pop(pill(0, 0, `${N(180)}°`, VIO, '#fff', 18, 66), 44, 176, d);
  return h + [['ک', sx - 9, sy - 15], ['م', sx + 13, sy - 9], ['ل', sx - 13, sy + 22], ['ن', sx + 13, sy + 32], ['ر', zx - 9, zy - 15], ['د', zx + 13, zy - 9], ['هـ', zx - 14, zy + 22], ['ج', zx + 13, zy + 32]].map(([u, v, w]) => text(v, w, u, 14, INK, { opacity: q })).join(''); } };
// bisector with compasses
A.bisect = { bg: 'grid', h: 270, steps: [['پارچە ڕاستەهێڵێک لەسەر کاغەزێک بکێشە و ناوی بنێ ج ل.', 1200], ['سەری پرگاڵەکە لەسەر خاڵی ج دابنێ و بە دووریەکی زیاتر لەنیوەی ج ل بیکەرەوە.', 2600], ['سەری پرگاڵەکە لەسەر خاڵی ل دابنێ و هەمان کراوە بەکاربێنە', 2600], ['ب د بکێشە.', 1300], ['بە ناوەڕاستی دا دەڕوات.', 1000]], draw([a, b, c, d, e]) {
  const y = 150, J = 286, L = 54, r = 146, hh = Math.sqrt(r * r - 116 * 116), al = Math.asin(hh / r) * 180 / Math.PI + 9; let h = stick(J, y, L, y, ease(a), INK, 4) + circ(J, y, 5, INK) + text(J + 14, y + 22, 'ج', 19) + (a > .8 ? circ(L, y, 5, INK) + text(L - 12, y + 22, 'ل', 19) : '');
  const ang = p => mix(180 - al, 180 + al, ease(seg(p, .3, .92)));
  if (b > .3) h += arc(J, y, r, 180 - al, ang(b), RED, 3); if (c > .3) h += arc(L, y, r, al, 180 - ang(c), BLU, 3);
  if (b > 0 && b < 1) h += compass(J, y, ...pt(J, y, r, ang(b)), Math.min(1, b * 6, (1 - b) * 8)); if (c > 0 && c < 1) h += compass(L, y, ...pt(L, y, r, 180 - ang(c)), Math.min(1, c * 6, (1 - c) * 8));
  if (d > 0) h += stick(170, y - hh - 24, 170, y + hh + 24, ease(d), GRN, 3.5); if (c >= 1) h += circ(170, y - hh, 5.5, VIO) + circ(170, y + hh, 5.5, VIO) + text(152, y - hh - 4, 'ب', 19, VIO) + text(152, y + hh + 16, 'د', 19, VIO);
  if (e > 0) h += path(`M170 ${y - 15}h15v15`, GRN, 2.5, 'none', { opacity: e }) + [112, 228].map(x => line(x - 3, y - 8, x - 3, y + 8, RED, 3, { opacity: e }) + line(x + 4, y - 8, x + 4, y + 8, RED, 3, { opacity: e })).join('');
  return h; } };
// a regular triangle inside a circle
A.inscribed = { bg: 'desk', h: 300, steps: [['بە پرگاڵ بازنەیێک بکێشە', 2200], ['تیرەیەک لە بازنەکەدا بکێشە.', 900], ['سەری پرگاڵەکە لەسەر یەکێک لە کۆتاییەکانی تیرەکە دابنێ.', 2400], ['هەردوو خاڵی یەکتربڕین بە ب وە ج ناوبنێ', 800], ['هەرسێ پارچە ڕاستەهێڵ بکێشە', 2000]], draw([a, b, c, d, e]) {
  const x = 170, y = 140, r = 92, P = q => pt(x, y, r, q), th = 90 + 360 * ease(a), sw = mix(8, 172, ease(seg(c, .15, .9))); let h = a >= 1 ? circ(x, y, r, '#fff8', { stroke: INK, 'stroke-width': 3 }) : arc(x, y, r, 90, th, INK, 3);
  h += circ(x, y, 3, INK) + stick(x, y - r, x, y + r, ease(b), VIO, 3);
  const bt = y + r; if (c > .15) h += arc(x, bt, r, 8, sw, RED, 2.6);
  if (e > 0) { const T = [P(90), P(330), P(210)], k = e * 3; h += [0, 1, 2].map(i => stick(...T[i], ...T[(i + 1) % 3], ease(clamp(k - i)), GRN, 4.5)).join('') + (e >= 1 ? poly(T, GRN, GRN, 4, { 'fill-opacity': .25 }) : ''); }
  if (a > 0 && a < 1) h += compass(x, y, ...pt(x, y, r, th), Math.min(1, a * 6, (1 - a) * 9)); if (c > 0 && c < 1) h += compass(x, bt, ...pt(x, bt, r, sw), Math.min(1, c * 6, (1 - c) * 9));
  if (d > 0) h += [['ج', 330, 16, 8], ['ب', 210, -16, 8]].map(([t, q, u, v]) => { const [X, Y] = P(q); return pop(circ(0, 0, 6, RED) + text(u, v, t, 20, RED), X, Y, d); }).join('') + text(x, y - r - 10, 'د', 20, RED);
  return h; } };
// 5-6  how a quadrilateral earns its names
A.family = { bg: 'sun', h: 280, steps: [['هەردوو لای بەرامبەر تەریبن، کەواتە <b>لاتەریبە</b>.', 1800], ['هەر چوار گۆشەکەی وەستاون، کەواتە <b>لاکێشەیە</b>.', 1800], ['هەر چوار لای جووتن، کەواتە مەعینە.', 1900], ['کەواتە ئەوە <b>چوارگۆشەیە</b>.', 1500]], draw([a, b, c, d]) {
  const S = [[[92, 178], [232, 190], [250, 82], [124, 52]], [[72, 180], [212, 180], [268, 64], [128, 64]], [[72, 180], [268, 180], [268, 64], [72, 64]], [[112, 180], [228, 180], [228, 64], [112, 64]]], L = (p, q, k) => p.map((v, i) => [mix(v[0], q[i][0], k), mix(v[1], q[i][1], k)]);
  let s = L(S[0], S[1], ease(a)); if (b > 0) s = L(S[1], S[2], ease(b)); if (c > 0) s = L(S[2], S[3], ease(c)); if (d > 0) { const t = 45 * ease(d); s = S[3].map(([u, v]) => { const x = u - 170, y = v - 122; return [170 + x * Math.cos(rad(t)) - y * Math.sin(rad(t)), 122 + x * Math.sin(rad(t)) + y * Math.cos(rad(t))]; }); }
  let h = poly(s, d > 0 ? GRN : c > 0 ? ORG : b > 0 ? BLU : VIO, INK, 3, { 'fill-opacity': .55 }); const tick = (i, n, cl) => { const p = s[i], q = s[(i + 1) % 4], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; let t = ''; for (let j = 0; j < n; j++) { const o = (j - (n - 1) / 2) * 6; t += line(mx + u[0] * o - u[1] * 7, my + u[1] * o + u[0] * 7, mx + u[0] * o + u[1] * 7, my + u[1] * o - u[0] * 7, cl, 3); } return t; };
  if (a >= .8 && c <= 0) h += tick(0, 1, RED) + tick(2, 1, RED) + tick(1, 2, RED) + tick(3, 2, RED); if (c > .7) h += [0, 1, 2, 3].map(i => tick(i, 1, RED)).join('');
  if (b > .7) h += s.map((p, i) => { const u = s[(i + 1) % 4], v = s[(i + 3) % 4], n = (q, l = Math.hypot(q[0] - p[0], q[1] - p[1])) => [(q[0] - p[0]) / l * 13, (q[1] - p[1]) / l * 13], A1 = n(u), B1 = n(v); return path(`M${pts([[p[0] + A1[0], p[1] + A1[1]], [p[0] + A1[0] + B1[0], p[1] + A1[1] + B1[1]], [p[0] + B1[0], p[1] + B1[1]]])}`, RED, 2.5); }).join('');
  const nm = [['لاتەریب', a, VIO], ['لاکێشە', b, BLU], ['مەعین', c, '#c65f12'], ['چوارگۆشە', d, GRN]]; return h + nm.map(([t, p, cl], i) => pop(pill(0, 0, t, cl, '#fff', 16, 76), 299 - i * 86, 252, seg(p, .6, 1))).join(''); } };
// 5-7  tearing the corners of a triangle
A.tear = { bg: 'wood', h: 280, steps: [['سێگۆشە', 900], ['ئەگەر دوو گۆشە لە سێگۆشەیەک جیاکرایەوە', 1500], ['و بەجۆرێک دانران کە هاوسێی گۆشەی سێیەم بن', 2300], ['ئەوا ڕاستەگۆشەیەک پێکدێنن.', 1300]], draw([a, b, c, d]) {
  const T = [[196, 70], [70, 240], [286, 240]], an = (p, q, r) => { const u = Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI, v = Math.atan2(-(r[1] - p[1]), r[0] - p[0]) * 180 / Math.PI; return [u, v]; }, aT = an(T[0], T[1], T[2]).map(v => v < 0 ? v + 360 : v), aL = an(T[1], T[2], T[0]), aR = an(T[2], T[0], T[1]).map(v => v < 0 ? v + 360 : v), r = 54;
  const jag = (x, y, r0, p, q) => { const l = [[x, y]]; for (let i = 0; i <= 10; i++) l.push(pt(x, y, r0 + (i % 2 ? 5 : -3), mix(p, q, i / 10))); return l; }; let h = g(poly(T, '#5cb85a', '#2c6e2b', 2.5), '', seg(a, 0, .8));
  const A3 = wedge(...T[0], r, aT[0], aT[1], '#ffd447'); h += g(A3, '', seg(a, .4, 1));
  const cor = (P, ang, turn, cl, out) => { const q = ease(b), m = ease(c), X = mix(P[0] + out * 14 * q, T[0][0], m), Y = mix(P[1] + 8 * q, T[0][1], m); return g(poly(jag(0, 0, r, ang[0], ang[1]), cl, '#2c6e2b', 2), `translate(${f(X)} ${f(Y)}) rotate(${f(-turn * m)})`); };
  if (b > 0) h += poly(jag(...T[1], r, ...aL), BG.wood, BG.wood, 3) + poly(jag(...T[2], r, ...aR), BG.wood, BG.wood, 3);
  h += g(cor(T[1], aL, 180 - aL[0], RED, -1), '', seg(a, .4, 1)) + g(cor(T[2], aR, aT[1] - aR[0], SKY, 1), '', seg(a, .4, 1));
  if (d > 0) h += arrow(T[0][0], T[0][1] - 3, mix(T[0][0], 330, d), T[0][1] - 3, INK, 3.5) + arrow(T[0][0], T[0][1] - 3, mix(T[0][0], 30, d), T[0][1] - 3, INK, 3.5) + pop(pill(0, 0, `${N(180)}°`, VIO, '#fff', 22, 84), T[0][0], 36, seg(d, .3, 1));
  return h; } };
// 5-7  a hexagon cut into triangles
A.fan = { bg: 'night', h: 280, steps: [['شەشلا', 1100], ['بەشبکە بۆ چەند سێگۆشەیەک', 2000], ['{4} سێگۆشەی تێدایە.', 2200], ['{4*180=720}', 1300]], draw([a, b, c, d]) {
  const V = [[238, 210], [176, 210], [44, 138], [102, 70], [166, 70], [300, 148]], C = ['#ff7b7b', '#ffc94d', '#62d391', '#6cb8ff'], tri = [[1, 2], [2, 3], [3, 4], [4, 5]]; let h = '';
  tri.forEach(([i, j], n) => { const p = seg(c, n / 4, (n + 1) / 4); if (p > 0) { const mx = (V[0][0] + V[i][0] + V[j][0]) / 3, my = (V[0][1] + V[i][1] + V[j][1]) / 3, o = 10 * Math.sin(Math.PI * p) + 0, dx = (mx - 176) / 90 * o, dy = (my - 140) / 90 * o; h += mv(poly([V[0], V[i], V[j]], C[n], '#fff', 2, { 'fill-opacity': f(.85 * p) }) + (n ? pop(text(0, 5, `${N(180)}°`, 14, INK), mx, my, p) : pop(text(0, 5, `${N(180)}°`, 13, '#fff'), 128, 214, p)), dx, dy); } });
  h += path(`M${pts([...V, V[0]])}`, '#fff', 3.5, 'none', { 'stroke-dasharray': `${f(700 * ease(a))} 900` }); [2, 3, 4].forEach((k, n) => { const p = ease(seg(b, n / 3, (n + 1) / 3)); if (p > 0) h += line(...V[0], mix(V[0][0], V[k][0], p), mix(V[0][1], V[k][1], p), '#fff', 2.5, { 'stroke-dasharray': '6 6' }); });
  h += circ(...V[0], 5, GLD, { opacity: b > 0 ? 1 : 0 }); if (c > 0) h += text(300, 40, N(Math.min(4, Math.ceil(c * 4))), 30, GLD); return h + pop(pill(0, 0, `${N(4)} × ${N(180)}° = ${N(720)}°`, GLD, INK, 20, 200), 170, 250, d); } };
// two equal circles
A.illusion = { bg: 'rose', h: 250, steps: [['کام لە دوو بازنەکانی ناوەڕاست گەورەتر دێتە بەرچاوت؟', 1300], ['یەکێک لە بازنەکان بخەرە سەر ئەویتریان', 2400], ['هەردوو بازنە جووتن.', 1300]], draw([a, b, c]) {
  const r = 22, ring = (x, y, R, d, n, cl, o) => Array.from({ length: n }, (_, i) => circ(...pt(x, y, d, 360 / n * i + 90), R * back(seg(a, i / (n + 4), (i + 4) / (n + 4))), cl, { opacity: o })).join(''), o = 1 - .85 * seg(c, 0, .6), Y = 118, k = ease(b), x = mix(258, 100, k), y = Y - Math.sin(Math.PI * k) * 60;
  return ring(258, Y, 9, 38, 9, '#7a86b8', o) + ring(100, Y, 26, 62, 6, '#7a86b8', o) + circ(100, Y, r * back(a), ORG) + (b > 0 ? circ(258, Y, r, 'none', { stroke: ORG, 'stroke-width': 1.5, 'stroke-dasharray': '3 4' }) : '') + g(circ(x, y, r * back(a), b > 0 ? '#7d3fc2' : ORG, { opacity: b > 0 ? .75 : 1 })) + (c > 0 ? circ(100, Y, r, 'none', { stroke: GRN, 'stroke-width': 4 * c }) + pop(pill(0, 0, '=', GRN, '#fff', 26, 60), 180, 218, c) : ''); } };
// 5-9  slide, turn and mirror on the grid
A.move = { bg: 'grid', h: 306, steps: [['بەکشانەوەی {6} یەکە بۆ لای ڕاست', 1900], ['و {4} یەکە بۆ خوارەوە.', 1600], ['خوولانەوەی {90}° بەدەوری سەریج دژی ئاراستەی میلی کاتژمێر', 2600], ['وێنەدانەوە بەدەوری تەوەری ص.', 2600]], draw([a, b, c, d]) {
  const u = 21, X = v => 170 + v * u, Y = v => 160 - v * u, P = l => l.map(([p, q]) => [X(p), Y(q)]); let h = ''; for (let i = -7; i <= 7; i++) h += line(X(i), Y(-6), X(i), Y(6), '#a9d3e8', 1) + (Math.abs(i) < 7 ? line(X(-7), Y(i), X(7), Y(i), '#a9d3e8', 1) : ''); h = rect(X(-7), Y(6), 14 * u, 12 * u, '#fff') + h + arrow(X(-7), Y(0), X(7.4), Y(0), INK, 2) + arrow(X(0), Y(-6), X(0), Y(6.5), INK, 2) + text(X(7.3), Y(.35), 'س', 14) + text(X(.6), Y(6.2), 'ص', 14);
  const lab = (l, n, cl, z = '') => l.map(([p, q], i) => { const cx = l.reduce((s, v) => s + v[0], 0) / l.length, cy = l.reduce((s, v) => s + v[1], 0) / l.length, k = Math.hypot(p - cx, q - cy) || 1; return text(X(p + (p - cx) / k * .7), Y(q + (q - cy) / k * .7) + 5, n[i] + z, 15, cl); }).join('');
  const shape = (l, n, cl, z, o = .25) => poly(P(l), cl, cl, 3, { 'fill-opacity': o }) + P(l).map(p => circ(...p, 3.5, cl)).join('') + lab(l, n, cl, z);
  if (c <= 0) { const T = [[-4, 5], [-4, 3], [-1, 3]], n = ['ب', 'ج', 'د'], x = 6 * ease(a), y = -4 * ease(b); h += shape(T, n, RED) + arrow(X(-4), Y(5), X(-4 + x), Y(5), GRN, 3) + (b > 0 ? arrow(X(2), Y(5), X(2), Y(5 + y), GRN, 3) : '') + (a > 0 ? shape(T.map(([p, q]) => [p + x, q + y]), n, BLU, b >= 1 ? 'َ' : '') : '') + (a > .2 ? pill(X(-1), Y(5.6), N(Math.round(x)), GRN, '#fff', 13, 30) : '') + (b > .2 ? pill(X(3), Y(3.6), N(Math.round(-y)), GRN, '#fff', 13, 30) : ''); }
  else if (d <= 0) { const T = [[-3, 1], [-3, -2], [2, -2]], n = ['ج', 'ک', 'ل'], t = 90 * ease(c), R = T.map(([p, q]) => { const x = p + 3, y = q - 1; return [-3 + x * Math.cos(rad(t)) - y * Math.sin(rad(t)), 1 + x * Math.sin(rad(t)) + y * Math.cos(rad(t))]; }); h += shape(T, n, RED) + arc(X(-3), Y(1), 36, -90, -90 + t, GRN, 4) + arc(X(-3), Y(1), 5.83 * u, -31, -31 + t, GRN, 1.5, { 'stroke-dasharray': '4 5' }) + shape(R, c >= 1 ? ['', 'کَ', 'لَ'] : n, BLU) + pill(X(-5.4), Y(-3.6), `${N(Math.round(t))}°`, GRN, '#fff', 17, 58); }
  else { const T = [[-5, -1], [-3, 1], [-3, 0], [-1, 0], [-1, -2], [-3, -2], [-3, -3]], n = ['م', 'ب', 'ج', 'د', 'هـ', 'و', 'ز'], k = Math.cos(Math.PI * ease(d)); h += line(X(0), Y(-6), X(0), Y(6), '#7d3fc2', 5, { opacity: .5 }) + shape(T, n, RED) + shape(T.map(([p, q]) => [p * k, q + Math.sin(Math.PI * ease(d)) * p * -.12]), k < 0 && d >= 1 ? n.map(t => t + 'َ') : n.map(() => ''), BLU, '', .3) + (d >= 1 ? [1, -1].map(q => line(X(-3), Y(q === 1 ? 1 : -3), X(3), Y(q === 1 ? 1 : -3), GRN, 1.5, { 'stroke-dasharray': '4 5' })).join('') : ''); }
  return h; } };
// 6-1  the shortest way from a point to a line
A.distance = { bg: 'sky', h: 260, steps: [['دووریەکانی نێوان م و ژمارەیەک لەو خاڵانەی کەوتوونەتە سەر ڕاستەهێڵەکە دەپێوی', 1200], ['ئەو دوورییانە یەکسان نیین.', 4200], ['کورترینی ئەو دوورییانە بریتییە لە درێژی پارچە ڕاستەهێڵی م ع', 1800], ['کە ئەستوونە لەسەر ڕاستەهێڵەکە', 1000]], draw([a, b, c, d]) {
  const M0 = [150, 76], y = 176, Z = [[300, 'ن'], [220, 'د'], [90, 'ل']]; let x = mix(300, 40, ease(b)); if (c > 0) x = mix(40, 150, ease(c)); const len = Math.hypot(x - M0[0], y - M0[1]), min = Math.abs(x - 150) < 2; let h = rect(0, y, 340, 84, '#a8d69a') + arrow(170, y, 330, y) + arrow(170, y, 10, y);
  Z.forEach(([z, t]) => { const seen = c > 0 || (b > 0 && x <= z); h += seen ? line(...M0, z, y, '#8d86a5', 2, { 'stroke-dasharray': '5 5' }) : ''; h += circ(z, y, 4, INK) + text(z, y + 23, t, 17); }); h += circ(150, y, 4, INK) + text(150, y + 23, 'ع', 17, c >= 1 ? RED : INK);
  if (b > 0) h += line(...M0, x, y, min ? RED : BLU, 4.5) + circ(x, y, 6, min ? RED : BLU); h += pop(circ(0, 0, 6, RED) + text(0, -14, 'م', 20, RED), ...M0, seg(a, 0, .7));
  if (b > 0) h += rect(330 - len * 1.35, 226, len * 1.35, 14, min ? RED : BLU, { rx: 7 }) + line(330 - 135, 218, 330 - 135, 248, RED, 2.5, { opacity: c > 0 ? 1 : .35 });
  if (d > 0) h += path(`M165 ${y}v-15h-15`, RED, 2.8, 'none', { opacity: d }) + arc(...M0, 100, 200, 340, RED, 2, { 'stroke-dasharray': '4 6', opacity: d }); return h; } };
// 6-2  alternate angles come together on the line
A.zigzag = { bg: 'sun', h: 250, steps: [['پێوانەی گۆشە د = {36}° ، پێوانەی گۆشە ج = {52}°', 1500], ['{36}°', 2000], ['{52}°', 2000], ['خاڵەکانی س ، ب ، ص لەسەریەک ڕاستەهێڵن.', 1400], ['کەواتە پێوانەی گۆشە دبج = {92}° .', 1300]], draw([a, b, c, d, e]) {
  const H = 130, B = [128, 60], D0 = [128 + H / Math.tan(rad(36)), 190], J = [128 - H / Math.tan(rad(52)), 190], r = 34; let h = arrow(170, 60, 330, 60, RED, 3.5) + arrow(170, 60, 8, 60, RED, 3.5) + path(`M${pts([B, D0, J, B])}`, SKY, 4);
  const mvw = (P, p, a0, a1, cl) => { const k = ease(p); return g(wedge(0, 0, r, a0, a1, cl), `translate(${f(mix(P[0], B[0], k))} ${f(mix(P[1], B[1], k))}) rotate(${f(180 * k)})`); };
  h = wedge(...D0, r, 144, 180, RED, { opacity: .85 * seg(a, .2, 1) }) + wedge(...J, r, 0, 52, BLU, { opacity: .85 * seg(a, .2, 1) }) + h; if (b > 0) h += mvw(D0, b, 144, 180, RED); if (c > 0) h += mvw(J, c, 0, 52, BLU);
  if (e > 0) h += wedge(...B, r - 4, 232, 232 + 92 * ease(e), GRN, { opacity: .8 }) + pop(pill(0, 0, `${N(92)}°`, GRN, '#fff', 20, 70), 134, 124, e); if (d > 0) h += arc(...B, 44, 180, 180 + 180 * ease(d), VIO, 3) + pop(pill(0, 0, `${N(180)}°`, VIO, '#fff', 18, 68), 84, 24, seg(d, .4, 1));
  h += text(D0[0] - 58, 182, `${N(36)}°`, 17, RED) + text(J[0] + 54, 182, `${N(52)}°`, 17, BLU) + (b >= 1 ? text(B[0] + 62, 82, `${N(36)}°`, 16, RED) : '') + (c >= 1 ? text(B[0] - 58, 86, `${N(52)}°`, 16, BLU) : '');
  return h + [['س', 300, 50], ['ب', 136, 50], ['ص', 34, 50], ['د', D0[0] + 6, 212], ['ج', J[0] - 4, 212]].map(([t, x, y]) => text(x, y, t, 18)).join(''); } };
// a point that walks on the axis
A.axis = { bg: 'lilac', h: 300, steps: [['تەوەری پارچە ڕاستەهێڵ', 1500], ['هەرخاڵێکی سەر تەوەری پارچە ڕاستەهێڵێک بەدووری یەکسان لەهەر دوو سەری پارچەڕاستەهیڵێکەوە دوورە.', 5200], ['ن ب = ن ج', 1100]], draw([a, b, c]) {
  const x = 170, y = 160, w = 104; let py = b <= 0 ? y - 100 : y - 100 * Math.cos(b * Math.PI * 2) * 1; const t = seg(a, .4, 1), l = Math.hypot(w, py - y); let h = stick(x + w, y, x - w, y, seg(a, 0, .4), SKY, 4.5) + (t > 0 ? arrow(x, y, x, mix(y, 14, t), RED, 3.5) + arrow(x, y, x, mix(y, 290, t), RED, 3.5) : '') + circ(x + w, y, 5, INK) + circ(x - w, y, 5, INK) + text(x + w + 14, y + 6, 'ب', 19) + text(x - w - 14, y + 6, 'ج', 19);
  if (t > 0) h += path(`M${x} ${y - 14}h14v14`, RED, 2.5, 'none', { opacity: t }) + [x - 52, x + 52].map(v => line(v - 6, y + 8, v, y - 8, SKY, 3, { opacity: t }) + line(v, y + 8, v + 6, y - 8, SKY, 3, { opacity: t })).join('');
  if (b > 0) { h += poly([[x, py], [x + w, y], [x - w, y]], GRN, 'none', 0, { 'fill-opacity': .12 }) + line(x, py, x + w, y, GRN, 4) + line(x, py, x - w, y, ORG, 4) + circ(x, py, 8, VIO) + text(x + 18, py - 8, 'ن', 19, VIO); h += rect(306 - 3, 296 - l * 1.1, 11, l * 1.1, GRN, { rx: 5 }) + rect(318, 296 - l * 1.1, 11, l * 1.1, ORG, { rx: 5 }) + line(300, 296 - l * 1.1, 333, 296 - l * 1.1, INK, 2); }
  return h + pop(pill(0, 0, 'ن ب = ن ج', GRN, '#fff', 18, 112), 74, 34, c); } };
// 6-4  folding a pentagon on its five axes
A.fold = { bg: 'night', h: 290, steps: [['پێنجلا ڕێکی م ج د و ل', 1300], ['تەوەری لای و د بە سەری م دا دەڕوات ئەمەش تەوەری هاوجێبوونە', 2800], ['{5} تەوەری هاوجێبوون لە پێنجلایەکی ڕێکدا', 5200]], draw([a, b, c]) {
  const x = 170, y = 150, r = 106, V = [0, 1, 2, 3, 4].map(i => pt(x, y, r, 90 + 72 * i)), nm = ['م', 'ج', 'د', 'و', 'ل'], cl = ['#ff8d6b', '#ffd25e', '#6fd49a', '#73b9ff', '#cf95ff']; let h = '';
  const halves = (i, p, col) => { const q = k => V[(i + k + 5) % 5], m = [(q(2)[0] + q(3)[0]) / 2, (q(2)[1] + q(3)[1]) / 2], fixed = [q(0), q(3), q(4)], mov = [q(0), q(1), q(2), m], ax = 90 + 72 * i, k = Math.cos(Math.PI * p); const half = [q(0), q(4), q(3), m]; return poly(half, col, 'none', 0, { 'fill-opacity': .9 }) + g(poly(mov, k < 0 ? '#fff' : col, INK, 1.5, { 'fill-opacity': k < 0 ? .55 : .7 }), `translate(${x} ${y}) rotate(${f(-ax + 90)}) scale(${f(k)} 1) rotate(${f(ax - 90)}) translate(${-x} ${-y})`); };
  const axl = (i, p, col) => stick(...pt(x, y, r + 20, 90 + 72 * i), ...pt(x, y, -(r * .81 + 22), 90 + 72 * i), p, col, 3), idx = c > 0 ? Math.min(4, Math.floor(c * 5)) : 0, k = c > 0 ? clamp(c * 5 - idx) : b, tri = p => p < .5 ? ease(p * 2) : 1 - ease(p * 2 - 1);
  h += a < 1 ? path(`M${pts([...V, V[0]])}`, '#fff', 4, '#ffffff22', { 'stroke-dasharray': `${f(640 * ease(a))} 800` }) : c >= 1 ? poly(V, '#7d57c8', '#fff', 4) : (c > 0 || b > 0 ? halves(idx, tri(seg(k, .2, 1)), cl[idx]) : poly(V, '#7d57c8', '#fff', 4)) + poly(V, 'none', '#fff', 3);
  if (b > 0) h += axl(0, c > 0 ? 1 : seg(b, 0, .2), RED); if (c > 0) for (let i = 1; i < 5; i++) if (i < idx || c >= 1) h += axl(i, 1, cl[i]); else if (i === idx) h += axl(i, seg(k, 0, .2), cl[i]);
  h += V.map((p, i) => { const [u, v] = pt(x, y, r + 17, 90 + 72 * i); return text(u + (i ? 0 : 14), v + 6, nm[i], 18, '#fff', { opacity: seg(a, .5, 1) }); }).join(''); return h + (c > 0 ? pill(300, 262, N(c >= 1 ? 5 : idx + 1), GLD, INK, 22, 52) : ''); } };
// 6-5  two sticks pinned at their middle
A.sticks = { bg: 'wood', h: 270, steps: [['دوو پارچەڕاستەهێڵ', 1300], ['یەکتر لەتبکەن', 1100], ['سەرەکانیان لاتەریب پێکدێنن.', 2000], ['سەرەکانیان لاتەریب پێکدێنن.', 4400]], draw([a, b, c, d]) {
  const x = 170, y = 138, t = 22 + (d > 0 ? 62 * (1 - Math.cos(d * Math.PI * 2)) / 2 : 0), u = -34, k = ease(a), P = pt(x, y, 122, t), Q = pt(x, y, -122, t), R = pt(x, y, 86, u + (d > 0 ? -20 * Math.sin(d * Math.PI * 2) : 0)), S = [2 * x - R[0], 2 * y - R[1]]; let h = '';
  const E = [P, R, Q, S]; if (c > 0) h += (c >= 1 ? poly(E, '#fff', 'none', 0, { 'fill-opacity': .55 }) : '') + E.map((p, i) => stick(...p, ...E[(i + 1) % 4], ease(clamp(c * 4 - i)), i % 2 ? BLU : GRN, 4.5)).join('');
  const rod = (p, q, cl) => line(...p, ...q, '#0003', 13, { transform: 'translate(2 4)' }) + line(...p, ...q, cl, 11) + line(...p, ...q, '#fff5', 3) + circ(...p, 3, '#fff') + circ(...q, 3, '#fff'); h += mv(rod(P, Q, RED), 0, -170 * (1 - bounce(seg(a, 0, .6)))) + (a > .3 ? mv(rod(R, S, VIO), 0, -170 * (1 - bounce(seg(a, .3, 1)))) : '');
  const tick = (p, q, n, cl) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], l = Math.hypot(q[0] - p[0], q[1] - p[1]), v = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; return Array.from({ length: n }, (_, i) => { const o = (i - (n - 1) / 2) * 7; return line(m[0] + v[0] * o - v[1] * 11, m[1] + v[1] * o + v[0] * 11, m[0] + v[0] * o + v[1] * 11, m[1] + v[1] * o - v[0] * 11, cl, 3); }).join(''); };
  if (b > 0) h += g(tick([x, y], P, 2, INK) + tick([x, y], Q, 2, INK) + tick([x, y], R, 1, INK) + tick([x, y], S, 1, INK), '', b) + pop(circ(0, 0, 9, GLD, { stroke: '#7a5410', 'stroke-width': 3 }), x, y, b);
  return h; } };
// 6-7  filling a box with unit cubes, 4 × 2 × 2
A.cubes = { bg: 'mint', h: 290, steps: [['درێژی {4} سم', 1800], ['پانی {2} سم : ڕووبەری بنکە {4*2=8}', 1800], ['بەرزی {2} سم', 2600], ['{4*2*2=16}', 1200]], draw([a, b, c, d]) {
  const u = 38, ox = 118, oy = 214, I = (x, y, z) => [ox + (x - y) * u * .82 + 20, oy + (x + y) * u * .42 - z * u - 42], cube = (x, y, z, k, cl) => { const q = (1 - bounce(k)) * 150, P = l => l.map(([i, j, m]) => { const [X, Y] = I(x + i, y + j, z + m); return [X, Y - q]; }), C = cl; return g(poly(P([[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]), C[0], '#fff', 1.6) + poly(P([[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]]), C[1], '#fff', 1.6) + poly(P([[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]), C[2], '#fff', 1.6), '', seg(k, 0, .2)); };
  const RR = ['#f28b82', '#d9534a', '#b93a32'], BB = ['#8ab4f8', '#4b7fd6', '#325fae'], GG = ['#8fd6a4', '#4aa968', '#2f8149']; let h = '', n = 0;
  for (let z = 0; z < 2; z++) for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) { const p = z ? seg(c, (y * 4 + x) / 11, (y * 4 + x + 4) / 11) : y ? seg(b, x / 7, (x + 4) / 7) : seg(a, x / 7, (x + 4) / 7); if (p > 0) { h += cube(x, y, z, p, z ? GG : y ? BB : RR); n++; } }
  const e1 = [I(0, 2, 0), I(4, 2, 0)], e2 = [I(4, 0, 0), I(4, 2, 0)]; h += g(text((e1[0][0] + e1[1][0]) / 2 - 12, (e1[0][1] + e1[1][1]) / 2 + 28, `${N(4)} سم`, 17, RED), '', seg(a, .6, 1)) + g(text((e2[0][0] + e2[1][0]) / 2 + 24, (e2[0][1] + e2[1][1]) / 2 + 20, `${N(2)} سم`, 17, BLU), '', seg(b, .6, 1)) + g(text(I(4, 0, 1)[0] + 26, I(4, 0, 1)[1] + 6, `${N(2)} سم`, 17, GRN), '', seg(c, .6, 1));
  return h + pill(52, 34, N(n), VIO, '#fff', 22, 60) + pop(pill(0, 0, `${N(4)} × ${N(2)} × ${N(2)} = ${N(16)}`, VIO, '#fff', 18, 180), 216, 34, d); } };
// 6-7  a box opens into its net, 13 × 6 × 5.7
A.net = { bg: 'desk', h: 310, steps: [['درێژیەکەی {13}سم، پانی {6}سم، بەرزی {5.7}سم.', 1300], ['ڕووبەری گشتی', 2800], ['{2*13*6}', 1100], ['{2*6*5.7}', 1100], ['{2*5.7*13}', 1100], ['{2(78+34.2+74.1)=372.6}', 1300]], draw([a, b, c, d, e, z]) {
  const k = 9.6, L = 13 * k, W = 6 * k, H = 5.7 * k, x = 170 - L / 2, y = 30, q = i => ease(seg(b, i * .16, i * .16 + .5)); let h = '';
  const face = (X, Y, w, hh, cl, t, on, o = 1) => rect(X, Y, w, hh, cl, { stroke: '#fff', 'stroke-width': 2, 'fill-opacity': on ? .95 : .45, opacity: o }) + (on && hh > 20 && w > 20 ? text(X + w / 2, Y + hh / 2 + 6, t, 16, '#fff') : '');
  if (b <= 0) { const D = [34, -26], X = 170 - L / 2 - 16, Y = 116, o = seg(a, 0, .5), P = [[X, Y], [X + L, Y], [X + L, Y + H], [X, Y + H]]; return g(poly(P, SKY, INK, 2.5, { 'fill-opacity': .8 }) + poly([P[0], [X + D[0], Y + D[1]], [X + L + D[0], Y + D[1]], P[1]], ORG, INK, 2.5, { 'fill-opacity': .85 }) + poly([P[1], [X + L + D[0], Y + D[1]], [X + L + D[0], Y + H + D[1]], P[2]], GRN, INK, 2.5, { 'fill-opacity': .85 }) + text(X + L / 2, Y + H + 24, `${N(13)} سم`, 17) + text(X + L + 42, Y + H + 4, `${N(6)} سم`, 17) + text(X - 32, Y + H / 2 + 6, `${N(5.7)} سم`, 17), '', o); }
  const y1 = y + W, y2 = y1 + H, y3 = y2 + W; // top 78, front 74.1, bottom 78, back 74.1, sides 34.2
  h += face(x, y1, L, H, BLU, N(74.1), e > 0); h += face(x, y1 - W * q(0), L, W * q(0), ORG, N(78), c > 0); h += face(x, y2, L, W * q(1), ORG, N(78), c > 0); h += face(x + L, y1, W * q(2), H, GRN, N(34.2), d > 0) + face(x - W * q(2), y1, W * q(2), H, GRN, N(34.2), d > 0); if (q(3) > 0) h += face(x, y3, L, H * q(3), BLU, N(74.1), e > 0);
  if (z > 0) h += pop(pill(0, 0, `${N(372.6)} سم²`, VIO, '#fff', 20, 132), 170, 288, z); return h; } };

// ---- a clip for one part of one example: CLIP['1-2|0|1'] = () => scene. A caption may be the number of a step of the book.
const CLIP = {}, KIT = { N, RED, BLU, GRN, VIO, GLD, INK, ORG, SKY, PNK, BG, mix, clamp, seg, ease, back, bounce, f, rad, rect, circ, line, path, pts, poly, text, g, mv, pop, pill, pt, wedge, arc, arrow, stick, compass };
const bare = t => String(t || '').replace(/<img[^>]*>|<table[^]*?<\/table>/g, '').replace(/<i class="nt">|<\/i>/g, ' ').replace(/^(\s|<br>)+|(\s|<br>)+$/g, '');
function make(k, steps) { if (A[k]) return A[k]; const c = CLIP[k](steps); c.steps = c.steps.map(([t, ms, ho]) => { if (typeof t === 'number') { const [e, n] = steps[t] || ['', '']; t = (e ? `<span class="ce">{${e}}</span>` : '') + (n ? bare(n) : ''); } return [t, ms, ho]; }); return A[k] = c; }
const st = new WeakMap(), mm = matchMedia('(prefers-reduced-motion:reduce)');
const ic = { play: '<path d="M7 4.5v15l12-7.5Z"/>', pause: '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>', re: '<path d="M12 5a7 7 0 1 1-6.7 5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M12.5 1v8L7 5Z"/>', next: '<path d="M15.5 5L8 12l7.5 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>', prev: '<path d="M8.5 5L16 12l-7.5 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' };
const svgI = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ic[k]}</svg>`;
const say = t => (ANIM.txt || (s => s))(t);
// a photo of the book under the drawing: it stays still, only what is drawn over it moves
const src = id => window.PICS && PICS[id] ? `data:image/webp;base64,${PICS[id]}` : typeof PICSZ === 'object' && PICSZ[id] ? '' : `img/${id}.webp`;
const photo = c => { if (!c.img || !src(c.img.id)) return ''; const { id, x, y, w, h } = c.img, q = (a, b, t) => t - b < .5 ? 50 : a / (t - b) * 100; return `background:#fff url(${src(id)}) no-repeat ${q(x, w, 340)}% ${q(y, h, c.h)}%/${w / 3.4}% ${h / c.h * 100}%`; };
const under = c => c.img ? '' : back0(c.bg, 340, c.h);
function show(el, S) { const c = A[el.dataset.anim], s = c.steps.map((_, i) => i < S.i ? 1 : i === S.i ? S.p : 0); const st = el.querySelector('.stage'); if (c.img && !st.style.background) st.style.cssText = photo(c); st.innerHTML = under(c) + c.draw(s);
  if (S.cap !== S.i) { S.cap = S.i; el.querySelector('figcaption').innerHTML = say(c.steps[S.i][0]); el.querySelectorAll('.dots i').forEach((d, i) => d.className = i < S.i ? 'd' : i === S.i ? 'on' : ''); }
  const end = S.i === c.steps.length - 1 && S.p >= 1, b = el.querySelector('.ctl [data-an=play]'), k = S.on ? 'pause' : end ? 're' : 'play'; if (S.k !== k) { S.k = k; b.innerHTML = svgI(k); b.setAttribute('aria-label', { pause: 'وەستاندن', re: 'دووبارە', play: 'لێدان' }[k]); el.classList.toggle('off', k !== 'pause' && !S.used); el.classList.toggle('end', k === 're'); } }
const get = el => { let S = st.get(el); if (!S) st.set(el, S = { i: 0, p: 0, on: false, hold: 0 }); return S; };
function tick(el, S, t) { if (!S.on || !el.isConnected) { S.on = false; return; } const c = A[el.dataset.anim], dt = Math.min(60, t - (S.t || t)); S.t = t;
  if (S.p < 1) { S.p = mm.matches ? 1 : Math.min(1, S.p + dt / c.steps[S.i][1]); S.hold = 0; } else if ((S.hold += dt) > 900 + el.querySelector('figcaption').textContent.length * 38) { if (S.i < c.steps.length - 1) { S.i++; S.p = 0; } else S.on = false; } else if (S.i === c.steps.length - 1) S.on = false;
  show(el, S); if (S.on) requestAnimationFrame(t => tick(el, S, t)); }
const go = (el, S) => { S.on = true; S.used = true; S.t = 0; requestAnimationFrame(t => tick(el, S, t)); };
document.addEventListener('click', e => { const o = e.target.closest('[data-clip]');
  if (o) { const k = o.dataset.clip, box = o.nextElementSibling, on = o.getAttribute('aria-expanded') !== 'true'; o.setAttribute('aria-expanded', on); box.innerHTML = '';
    if (on) { make(k, ANIM.stepsOf(k)); box.innerHTML = ANIM.frame(k); const el = box.firstChild; document.querySelectorAll('.anim').forEach(x => { if (x !== el && get(x).on) { get(x).on = false; show(x, get(x)); } }); el.classList.remove('off'); const S = get(el); show(el, S); go(el, S); setTimeout(() => el.scrollIntoView({ block: 'nearest', behavior: mm.matches ? 'auto' : 'smooth' }), 60); } return; }
  const b = e.target.closest('.anim [data-an]'); if (!b) return; const el = b.closest('.anim'), S = get(el), n = A[el.dataset.anim].steps.length - 1, k = b.dataset.an;
  if (k === 'play') { if (S.on) { S.on = false; show(el, S); } else { document.querySelectorAll('.anim').forEach(o => { if (o !== el) get(o).on = false, S !== get(o) && show(o, get(o)); }); if (S.i === n && S.p >= 1) { S.i = 0; S.p = 0; } go(el, S); } }
  else { S.used = true; S.on = false; if (k === 'next') { if (S.p >= 1 && S.i < n) S.i++; S.p = 1; } else if (k === 'prev') { S.i = Math.max(0, S.i - 1); S.p = 1; } else { S.i = 0; S.p = 0; } show(el, S); } });
globalThis.ANIM = { ...A, scenes: A, CLIP, KIT, make, has: k => !!CLIP[k],
  frame(k) { const c = A[k], last = c.steps.map(() => 1); return `<figure class="anim off" data-anim="${k}"><button class="scr0" data-an="play" tabindex="-1" aria-hidden="true"><svg class="stage" viewBox="0 0 340 ${c.h}"${c.img ? ` style="${photo(c)}"` : ''}>${under(c)}${c.draw(last)}</svg><span class="big">${svgI('play')}</span></button><figcaption>${say(c.steps[0][0])}</figcaption><div class="ctl"><button data-an="play" aria-label="لێدان">${svgI('play')}</button><button data-an="prev" aria-label="هەنگاوی پێشوو">${svgI('prev')}</button><button data-an="next" aria-label="هەنگاوی دواتر">${svgI('next')}</button><span class="dots">${c.steps.map(() => '<i></i>').join('')}</span><button data-an="re" aria-label="دووبارە">${svgI('re')}</button></div></figure>`; },
  at(k, i, p) { const c = A[k]; return `<svg viewBox="0 0 340 ${c.h}" width="340" height="${c.h}" direction="rtl">${c.img ? `<image href="${src(c.img.id)}" x="${c.img.x}" y="${c.img.y}" width="${c.img.w}" height="${c.img.h}" preserveAspectRatio="none"/>` : back0(c.bg, 340, c.h)}${c.draw(c.steps.map((_, j) => j < i ? 1 : j === i ? p : 0))}</svg>`; } };
}
