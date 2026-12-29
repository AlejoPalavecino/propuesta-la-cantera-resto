// Genera las ilustraciones de assets/. Uso: node tools/ilustraciones.mjs
import { writeFileSync } from 'node:fs';
let s = 7;
const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const r = (a, b) => a + rnd() * (b - a);
const n = (x) => Math.round(x * 10) / 10;
const pts = (a) => a.map(([x, y]) => `${n(x)},${n(y)}`).join(' ');
const poly = (a, f, x = '') => `<polygon points="${pts(a)}" fill="${f}" ${x}/>`;
const out = (f, w, h, b, extra = '') =>
  writeFileSync(new URL(`../assets/${f}`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${extra}>${b}</svg>\n`);

// Linea quebrada entre dos puntos
const jag = (a, b, k, amp) => {
  const o = [];
  for (let i = 1; i < k; i++) {
    const t = i / k;
    o.push([a[0] + (b[0] - a[0]) * t + r(-amp, amp), a[1] + (b[1] - a[1]) * t + r(-amp, amp) * 0.5]);
  }
  return o;
};

function cordon(ridge, base, luz, sombra, nieve) {
  let g = '';
  const line = [ridge[0]];
  const segs = [];
  for (let i = 1; i < ridge.length; i++) {
    const j = jag(ridge[i - 1], ridge[i], 5, 9);
    segs.push([ridge[i - 1], ...j, ridge[i]]);
    line.push(...j, ridge[i]);
  }
  g += poly([...line, [ridge.at(-1)[0], base], [ridge[0][0], base]], luz);
  for (let i = 1; i < ridge.length - 1; i += 2) {
    const p = ridge[i], v = ridge[i + 1], right = segs[i];
    const h = base - p[1];
    const foot = [p[0] + r(-40, 10), base];
    const spine = [p, ...jag(p, foot, 7, 20), foot];
    const pie = [v[0] + r(50, 110), base];
    g += poly([...spine, pie, ...jag(pie, v, 6, 16), ...[...right].reverse()], sombra);
    // contrafuertes
    for (let k = 0; k < 3; k++) {
      const q = spine[2 + k], L = r(0.12, 0.26) * h;
      g += poly([q, [q[0] - L * 0.55, q[1] + L * 1.1], [q[0] - L * 0.2, q[1] + L * 1.25], [q[0] + 4, q[1] + L * 0.5]], sombra, 'opacity=".55"');
    }
    if (nieve && p[1] < nieve) {
      const d = (nieve - p[1]);
      const left = segs[i - 1];
      const cut = (seg, t) => { const k = Math.min(seg.length - 1, Math.max(1, Math.round((seg.length - 1) * t))); return seg.slice(0, k + 1); };
      const t = Math.min(0.75, d / (h * 0.55) * 0.6);
      const L = cut([...left].reverse(), t), R = cut(right, t);
      const zig = (a, b, k) => { const o = []; for (let m = 1; m < k; m++) { const u = m / k; o.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + (m % 2 ? r(18, 46) : r(-26, -6))]); } return o; };
      const mid = spine[2];
      const c = [mid[0], Math.max(mid[1], L.at(-1)[1] * .5 + R.at(-1)[1] * .5)];
      g += poly([...L, ...zig(L.at(-1), c, 5), c, spine[1]], '#F7F9FA');
      g += poly([...R, ...zig(R.at(-1), c, 5), c, spine[1]], '#C9CBDD');
    }
  }
  return g;
}
const alamo = (x, y, h, a, b) => {
  const w = h * 0.115;
  return `<path d="M${n(x)} ${n(y - h)}C${n(x + w)} ${n(y - h * .72)} ${n(x + w * 1.25)} ${n(y - h * .3)} ${n(x + w * .5)} ${n(y - 6)}L${n(x - w * .5)} ${n(y - 6)}C${n(x - w * 1.25)} ${n(y - h * .3)} ${n(x - w)} ${n(y - h * .72)} ${n(x)} ${n(y - h)}Z" fill="${a}"/><path d="M${n(x)} ${n(y - h)}C${n(x + w)} ${n(y - h * .72)} ${n(x + w * 1.25)} ${n(y - h * .3)} ${n(x + w * .5)} ${n(y - 6)}L${n(x + w * .1)} ${n(y - 6)}C${n(x + w * .5)} ${n(y - h * .4)} ${n(x - w * .1)} ${n(y - h * .6)} ${n(x)} ${n(y - h)}Z" fill="${b}"/><rect x="${n(x - 2)}" y="${n(y - 8)}" width="4" height="10" fill="#4A3440"/>`;
};
{
  const W = 2000, H = 1000;
  let g = '';
  g += cordon([[-40, 650], [120, 565], [250, 640], [400, 530], [560, 610], [730, 450], [880, 545], [1010, 360], [1130, 455], [1330, 165], [1520, 385], [1640, 280], [1790, 400], [1900, 300], [2040, 420]], 820, '#A9A6BC', '#7F7A97', 560);
  g += cordon([[-40, 690], [90, 610], [260, 690], [430, 590], [640, 700], [840, 600], [1010, 690], [1180, 590], [1420, 690], [1600, 580], [1800, 690], [1930, 610], [2040, 680]], 860, '#85829B', '#645E7C', 0);
  g += `<path d="M-10 770C200 720 420 760 640 742S1080 700 1300 742 1760 720 2010 752V1000H-10Z" fill="#8C9350"/>`;
  g += `<path d="M-10 822C300 782 520 832 860 806S1500 780 2010 822V1000H-10Z" fill="#A9A552"/>`;
  // viñedo
  for (let i = 0; i < 9; i++) g += `<path d="M${40 + i * 74} ${900}L${330 + i * 30} 812" stroke="#6E7A3C" stroke-width="${7 - i * .3}" stroke-dasharray="13 5"/>`;
  // alameda
  [[905, 178], [934, 205], [962, 190], [992, 222], [1020, 196], [1048, 210]].forEach(([x, h]) => (g += alamo(x, 822, h, '#7B8A45', '#55643A')));
  [[1545, 230], [1580, 262], [1614, 240], [1650, 275], [1688, 236]].forEach(([x, h]) => (g += alamo(x, 836, h, '#7B8A45', '#55643A')));
  // casa
  g += `<g><path class="h" d="M1187 690c-14-22 16-30 2-54s14-34 4-60" fill="none" stroke="#F7F9FA" stroke-width="9" stroke-linecap="round" opacity=".75"/>
  <rect x="1176" y="694" width="24" height="50" fill="#6C6078"/><polygon points="1120,770 1160,716 1420,716 1470,770" fill="#A33C28"/><polygon points="1120,770 1160,716 1200,716 1168,770" fill="#8A2F20"/>
  <rect x="1140" y="770" width="310" height="70" fill="#D9D4DC"/><rect x="1140" y="770" width="52" height="70" fill="#B3AABA"/>`;
  for (let i = 0; i < 26; i++) { const x = r(1196, 1425), y = 776 + Math.floor(r(0, 5)) * 13; g += `<rect x="${n(x)}" y="${y}" width="${n(r(12, 24))}" height="8" rx="2" fill="#BDB4C4"/>`; }
  g += `<rect x="1286" y="786" width="34" height="54" fill="#35182F"/><rect x="1222" y="788" width="38" height="28" fill="#E9B824"/><path d="M1241 788v28M1222 802h38" stroke="#35182F" stroke-width="3"/><rect x="1350" y="788" width="38" height="28" fill="#E9B824"/><path d="M1369 788v28M1350 802h38" stroke="#35182F" stroke-width="3"/>
  <path d="M1450 772h88v8h-88zM1530 780h6v62h-6z" fill="#4A3440"/>
  <path d="M1060 842v-14c0-30 20-44 42-44s42 14 42 44v14z" fill="#C98A5B"/><path d="M1108 784c20 3 36 17 36 44v14h-22c4-24 2-42-14-58z" fill="#A66A42"/><path d="M1086 842v-10c0-12 8-18 16-18s16 6 16 18v10z" fill="#35182F"/><path d="M1093 842c0-10 6-9 8-17 5 6 9 9 9 17z" fill="#E9B824"/></g>`;
  g += `<path d="M-10 852C420 826 900 862 1300 842S1800 836 2010 850V1000H-10Z" fill="#C2B75E"/>`;
  out('cordillera.svg', W, H, g, 'preserveAspectRatio="xMidYMax slice"');
}

// ---- Platos vistos desde arriba ----
const plato = (R, a = '#EDEFF1', b = '#D5D9DE', borde = '#fff') => `<ellipse cx="8" cy="16" rx="${R}" ry="${R}" fill="#1D0B19" opacity=".45"/><circle r="${R}" fill="${a}"/><circle r="${R * .97}" fill="none" stroke="${borde}" stroke-width="3"/><circle r="${R * .76}" fill="${b}"/><circle r="${R * .74}" fill="${a}"/>`;
const blob = (R, k, v, f, x = '') => {
  const p = Array.from({ length: k }, (_, i) => { const a = i / k * 6.2832, q = R * r(1 - v, 1 + v); return [Math.cos(a) * q, Math.sin(a) * q]; });
  let d = ''; for (let i = 0; i < k; i++) { const a = p[i], b = p[(i + 1) % k], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += i ? `Q${n(a[0])} ${n(a[1])} ${n(m[0])} ${n(m[1])}` : `M${n((p[k - 1][0] + a[0]) / 2)} ${n((p[k - 1][1] + a[1]) / 2)}Q${n(a[0])} ${n(a[1])} ${n(m[0])} ${n(m[1])}`; }
  return `<path d="${d}Z" fill="${f}" ${x}/>`;
};
const at = (x, y, rot, b, sc = 1) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${sc})">${b}</g>`;
const hoja = (l, f = '#66793A') => `<path d="M0 0C${l * .3} ${-l * .35} ${l * .8} ${-l * .25} ${l} 0C${l * .8} ${l * .25} ${l * .3} ${l * .35} 0 0Z" fill="${f}"/><path d="M0 0H${l * .85}" stroke="#4A5A2A" stroke-width="1.5"/>`;
const tomillo = () => { let g = '<path d="M0 0C20-6 44 4 66-4" stroke="#4A5A2A" stroke-width="2.5" fill="none"/>'; for (let i = 0; i < 6; i++) g += at(6 + i * 11, -1, -55, hoja(12)) + at(9 + i * 11, 0, 55, hoja(12, '#7C9147')); return g; };

const raviol = () => {
  const L = 41, k = 6, st = (2 * L) / k; let d = `M${-L} ${-L}`;
  for (let i = 0; i < k; i++) d += `q${n(st / 2)} -9 ${n(st)} 0`;
  for (let i = 0; i < k; i++) d += `q9 ${n(st / 2)} 0 ${n(st)}`;
  for (let i = 0; i < k; i++) d += `q${n(-st / 2)} 9 ${n(-st)} 0`;
  for (let i = 0; i < k; i++) d += `q-9 ${n(-st / 2)} 0 ${n(-st)}`;
  return `<path d="${d}Z" fill="#3A1410" opacity=".35" transform="translate(4 7)"/><path d="${d}Z" fill="#EDCB7C"/><rect x="-29" y="-29" width="58" height="58" rx="19" fill="#DDB25C"/><rect x="-28" y="-30" width="54" height="54" rx="19" fill="#F4DA97"/><path d="M-17 -14C-10 -22 2 -23 10 -20" stroke="#FFF3CC" stroke-width="5" stroke-linecap="round" fill="none"/>`;
};
{
  let g = plato(250, '#5D5872', '#4B4660', '#77728C') + blob(172, 14, .07, '#7E2A1B') + blob(150, 12, .1, '#983722');
  [[-98, -78], [2, -104], [96, -66], [-122, 26], [-22, -8], [78, 34], [-66, 112], [36, 122]].forEach(([x, y]) => (g += at(x + r(-5, 5), y + r(-5, 5), r(-32, 32), raviol())));
  for (let c = 0; c < 4; c++) { const [cx, cy] = [[-20, -34], [40, 66], [-86, 66], [48, -70]][c]; g += at(cx, cy, 0, blob(c ? 27 : 46, 9, .2, '#8A3020'));
    for (let i = 0; i < (c ? 7 : 16); i++) { const R = c ? 17 : 32, x = cx + r(-R, R), y = cy + r(-R, R) * .8, a = r(0, 3.14), l = r(13, 25); g += `<path d="M${n(x)} ${n(y)}q${n(Math.cos(a) * l * .5 + 4)} ${n(Math.sin(a) * l * .5 - 5)} ${n(Math.cos(a) * l)} ${n(Math.sin(a) * l)}" stroke="${['#5A2016', '#B5593A', '#6E2B1C'][i % 3]}" stroke-width="${n(r(5, 8))}" stroke-linecap="round" fill="none"/>`; } }
  for (let i = 0; i < 34; i++) { const a = r(0, 6.28), q = r(10, 160); g += `<rect x="${n(Math.cos(a) * q)}" y="${n(Math.sin(a) * q)}" width="${n(r(5, 11))}" height="3" rx="1" fill="#FFF6DC" transform="rotate(${n(r(0, 180))} ${n(Math.cos(a) * q)} ${n(Math.sin(a) * q)})"/>`; }
  g += at(-38, -48, -24, tomillo(), 1.15);
  out('ravioles.svg', 540, 550, `<g transform="translate(266 264)">${g}</g>`);
}
const empanada = () => {
  let g = '<path d="M-92 24C-96 -52 -48 -84 0 -84S96 -52 92 24C60 40 -60 40 -92 24Z" fill="#1D0B19" opacity=".4" transform="translate(5 11)"/><path d="M-92 24C-96 -52 -48 -84 0 -84S96 -52 92 24C60 40 -60 40 -92 24Z" fill="#D99A45"/><path d="M-70 18C-72 -36 -38 -60 0 -60S72 -36 70 18C44 30 -44 30 -70 18Z" fill="#EBB768"/><path d="M-44 -14C-36 -36 -14 -45 10 -43" stroke="#F8D598" stroke-width="9" stroke-linecap="round" fill="none"/>';
  for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI, x = Math.cos(a) * 85, y = Math.sin(a) * 88 + 12; g += at(x, y, a * 57.3 + 118, '<path d="M-14 -6C-5 -14 11 -11 15 1C10 9 -8 9 -14 -6Z" fill="#E2A650"/><path d="M-12 4C-3 10 9 9 15 1" stroke="#A8672A" stroke-width="3.5" fill="none" stroke-linecap="round"/>'); }
  for (let i = 0; i < 6; i++) g += at(r(-46, 46), r(-34, 14), 0, blob(r(4, 11), 7, .25, '#B06E2C', 'opacity=".55"'));
  return g;
};
{
  let g = `<rect x="-232" y="-142" width="480" height="312" rx="26" fill="#1D0B19" opacity=".45"/><rect x="-240" y="-156" width="480" height="312" rx="26" fill="#9A6540"/><path d="M-240 -70C-80 -86 60 -52 240 -74M-240 20C-60 2 100 36 240 12M-240 98C-90 84 80 116 240 92" stroke="#82502F" stroke-width="4" fill="none"/>`;
  g += at(-112, 30, -14, empanada(), 1.08) + at(100, 28, 11, empanada(), 1.12);
  g += at(6, -96, 0, `<circle r="46" cx="3" cy="7" fill="#1D0B19" opacity=".4"/><circle r="46" fill="#5D5872"/><circle r="36" fill="#A33C28"/>` + Array.from({ length: 16 }, () => { const a = r(0, 6.28), q = r(0, 28); return `<circle cx="${n(Math.cos(a) * q)}" cy="${n(Math.sin(a) * q)}" r="${n(r(2.5, 5))}" fill="${rnd() > .5 ? '#66793A' : '#D9614A'}"/>`; }).join(''));
  out('empanadas.svg', 500, 340, `<g transform="translate(246 162)">${g}</g>`);
}
const rebanada = () => `<path d="M-64 40C-70 10 -84 -4 -76 -30C-66 -60 66 -60 76 -30C84 -4 70 10 64 40C40 50 -40 50 -64 40Z" fill="#1D0B19" opacity=".4" transform="translate(4 8)"/><path d="M-64 40C-70 10 -84 -4 -76 -30C-66 -60 66 -60 76 -30C84 -4 70 10 64 40C40 50 -40 50 -64 40Z" fill="#A8652D"/><path d="M-54 33C-58 8 -72 -6 -65 -27C-56 -50 56 -50 65 -27C72 -6 58 8 54 33C34 41 -34 41 -54 33Z" fill="#F2DDB0"/>` + Array.from({ length: 17 }, () => `<ellipse cx="${n(r(-48, 48))}" cy="${n(r(-34, 28))}" rx="${n(r(3, 8))}" ry="${n(r(2, 5))}" fill="#DDBE85"/>`).join('');
{
  let g = `<path d="M-270 -130C-280 -168 -240 -176 -200 -172L210 -178C262 -178 272 -150 266 -110L272 120C272 164 240 172 200 168L-210 176C-262 176 -276 150 -268 110Z" fill="#1D0B19" opacity=".45" transform="translate(8 15)"/><path d="M-270 -130C-280 -168 -240 -176 -200 -172L210 -178C262 -178 272 -150 266 -110L272 120C272 164 240 172 200 168L-210 176C-262 176 -276 150 -268 110Z" fill="#77728C"/><path d="M-262 -60L-120 -172M40 172L268 -30M-268 90L-190 174" stroke="#8D88A1" stroke-width="5"/>`;
  g += at(-168, -78, -12, rebanada()) + at(-150, 14, 7, rebanada()) + at(-164, 100, -5, rebanada());
  const bowl = (c) => `<circle r="80" cx="5" cy="11" fill="#1D0B19" opacity=".4"/><circle r="80" fill="#E6E9EC"/><circle r="67" fill="#C6CBD1"/><circle r="65" fill="${c}"/>`;
  let ajo = bowl('#F3E6BE') + '<path d="M-38 6C-34 -34 32 -40 38 -2C42 30 -12 38 -16 10C-18 -8 10 -12 14 2" stroke="#DFCB92" stroke-width="9" fill="none" stroke-linecap="round"/>';
  for (let i = 0; i < 18; i++) { const a = r(0, 6.28), q = r(6, 54); ajo += `<ellipse cx="${n(Math.cos(a) * q)}" cy="${n(Math.sin(a) * q)}" rx="4" ry="2.2" fill="#66793A" transform="rotate(${n(r(0, 180))} ${n(Math.cos(a) * q)} ${n(Math.sin(a) * q)})"/>`; }
  let ber = bowl('#B98A2E');
  for (let i = 0; i < 11; i++) { const a = i * 2.4, q = 6 + i * 3.4; ber += at(Math.cos(a) * q, Math.sin(a) * q, r(0, 180), '<path d="M-30 -8C-10 -18 14 -14 30 -5L28 8C8 2 -12 0 -29 6Z" fill="#E3CFA0"/><path d="M-30 -8C-10 -18 14 -14 30 -5L29.500 0C12 -8 -12 -12 -29.500 -2Z" fill="#54264B"/>'); }
  for (let i = 0; i < 12; i++) ber += `<circle cx="${n(r(-40, 40))}" cy="${n(r(-40, 40))}" r="3.4" fill="#B9402A"/>`;
  g += at(24, -72, 0, ajo) + at(58, 88, 0, ber);
  g += at(196, -20, 0, `<circle r="50" cx="6" cy="12" fill="#1D0B19" opacity=".4"/><circle r="50" fill="#DDE6EA"/><circle r="43" fill="#8E1F1C"/><circle r="43" fill="none" stroke="#C5483C" stroke-width="4"/>` + at(-6, 2, 20, '<rect x="-17" y="-17" width="30" height="30" rx="6" fill="#D98A7E" opacity=".8"/>') + at(14, -12, 0, '<circle r="21" fill="#E8902A"/><circle r="17" fill="#F6BC5A"/><path d="M0 -17V17M-15 -8L15 8M-15 8L15 -8" stroke="#E8902A" stroke-width="2.500"/>'));
  out('pan.svg', 560, 380, `<g transform="translate(276 184)">${g}</g>`);
}
{
  let g = plato(168) + blob(100, 13, .09, '#A8551A') + `<circle r="76" cx="4" cy="8" fill="#6E3210" opacity=".5"/><circle r="76" fill="#F0C765"/><circle r="66" fill="#B9641F"/><circle r="66" fill="none" stroke="#D98B3A" stroke-width="5"/><path d="M-46 -20C-36 -44 -10 -52 14 -48" stroke="#E9AE62" stroke-width="7" stroke-linecap="round" fill="none"/><circle r="19" fill="#8A4312"/>`;
  g += at(86, 60, 0, blob(35, 10, .1, '#8B4A20')) + at(82, 55, 0, blob(28, 9, .1, '#A65E2C') + '<path d="M-14 4C-12 -14 12 -14 12 2C10 12 -4 10 -2 2" stroke="#C98148" stroke-width="5" stroke-linecap="round" fill="none"/>');
  g += at(-82, 76, 30, hoja(38) + at(4, 4, 70, hoja(30, '#7C9147')));
  out('flan.svg', 360, 370, `<g transform="translate(174 172)">${g}</g>`);
}
