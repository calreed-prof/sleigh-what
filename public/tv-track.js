// The six tracks: their shapes, spaces and scenery.
// One shape per track, in the same order as TRACKS in engine.js. Each has 31 spots: GO, 1-29, FINISH.
// Spreads the 31 spots evenly along a line through these corners.
const along = c => {
  const len = c.slice(1).map((p, i) => Math.hypot(p[0] - c[i][0], p[1] - c[i][1])), all = len.reduce((a, b) => a + b);
  return Array.from({ length: 31 }, (_, n) => { let d = all * n / 30, i = 0; while (i < len.length - 1 && d > len[i]) d -= len[i++]; const f = Math.min(1, d / len[i]); return [0, 1].map(k => Math.round(c[i][k] + (c[i + 1][k] - c[i][k]) * f)); });
};
const SHAPES = [
  () => { const a = []; for (let i = 0; i < 10; i++) a.push([112 + i * 144, 236]); a.push([1512, 324]); for (let i = 0; i < 9; i++) a.push([1404 - i * 148, 412]); a.push([92, 500]); for (let i = 0; i < 10; i++) a.push([206 + i * 143, 592]); return a.map(([x, y], i) => [x, y + (i % 10 === 0 ? 0 : (i % 2 ? 9 : -9))]); },
  // Around the outside, then into the middle.
  () => { const a = []; for (let i = 0; i < 11; i++) a.push([100 + i * 140, 226 + (i && i < 10 ? (i % 2 ? 8 : -8) : 0)]); a.push([1512, 353], [1512, 480]); for (let i = 0; i < 11; i++) a.push([1500 - i * 140, 607 + (i && i < 10 ? (i % 2 ? 8 : -8) : 0)]); a.push([96, 480]); for (let i = 0; i < 6; i++) a.push([200 + i * 160, i % 2 ? 408 : 426]); return a; },
  // Up and down the mountain.
  () => { const a = []; for (let i = 0; i < 31; i++) { const c = Math.floor(i / 4), k = i % 4; a.push([104 + c * 199 + (k === 1 || k === 2 ? 16 : 0), 224 + (c % 2 ? 3 - k : k) * 124]); } return a; },
  // Three rippling ribbons of light.
  () => { const a = [], w = (x, y) => [x, y + 40 * Math.sin((x - 100) / 700 * 2 * Math.PI)]; for (let x = 100; x <= 1420; x += 20) a.push(w(x, 270)); a.push([1512, 340]); for (let x = 1420; x >= 180; x -= 20) a.push(w(x, 416)); a.push([88, 488]); for (let x = 180; x <= 1500; x += 20) a.push(w(x, 562)); return along(a); },
  // A toy train through three tunnels, one inside the other.
  () => { const a = [], to = (c, r) => a.push([100 + Math.round(c * 1400 / 9), 607 - r * 127]); for (let r = 0; r < 3; r++) to(0, r); for (let c = 0; c < 10; c++) to(c, 3); for (let r = 2; r >= 0; r--) to(9, r); to(8, 0); to(8, 1); for (let c = 8; c > 0; c--) to(c, 2); to(1, 1); to(1, 0); to(2, 0); to(2, 1); to(3, 1); return a; },
  // Out of one swirl and into the other, like skate marks.
  () => along([[330, 415], [620, 415], [620, 602], [100, 602], [100, 230], [740, 230], [860, 602], [1500, 602], [1500, 230], [980, 230], [980, 415], [1270, 415]]),
];
const ALL = SHAPES.map(f => f());
let pts = ALL[0];
// ---------- scenery: one flat drawing per track, painted well past the 1600 x 900 stage because screens come in odd shapes
const SCENES = (() => {
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const box = (x, y, w, h, f, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
  const dot = (x, y, r, f, ry = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${f}"/>`;
  const shape = (d, f) => `<path d="${d}" fill="${f}"/>`;
  const line = (d, s, w, x = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const at = (x, y, s, html) => `<g transform="translate(${x} ${y}) scale(${s})">${html}</g>`;
  const sky = f => box(-900, -900, 3400, 2700, f);
  // Rolling ground from this height down.
  const hill = (y, amp, seed, f) => { let d = `M-900 1800V${y}`; for (let x = -900; x < 2500; x += 20) d += `L${x} ${Math.round(y + amp * Math.sin(x / 210 + seed) + amp * .5 * Math.sin(x / 90 + seed * 3))}`; return shape(d + 'V1800Z', f); };
  // Stands at x, y and is 100 tall at size 1.
  const pine = (x, y, s, f, snow) => at(x, y, s, box(-5, -14, 10, 16, f) + shape('M0 -100L22 -66H12L32 -38H18L40 -10H-40L-18 -38H-32L-12 -66H-22Z', f) + (snow ? shape('M0 -100L22 -66Q10 -72 2 -64Q-8 -74 -22 -66Z', snow) : ''));
  const pines = (list, f, snow) => list.map(([x, y, s]) => pine(x, y, s, f, snow)).join('');
  const cane = (x, y, s, flip = 1) => `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">${line('M0 0V-74A20 20 0 0 1 40 -74V-66', '#f3fafd', 13)}${line('M0 0V-74A20 20 0 0 1 40 -74V-66', '#dc7482', 13, 'stroke-dasharray="9 11" style="stroke-linecap:butt"')}</g>`;
  const house = (x, y, s, wall, roof, lit) => at(x, y, s, box(-60, -80, 120, 84, wall) + box(28, -142, 20, 44, wall) + shape('M-78 -74L0 -146L78 -74Z', roof) + shape('M-78 -74L0 -146L78 -74L60 -76L0 -128L-60 -76Z', '#eaf6fb') + box(-42, -56, 28, 26, lit, 3) + box(14, -56, 28, 26, lit, 3) + box(-11, -36, 22, 40, roof, 3));
  const gable = (x, y, w, h, wall, snow, lit) => shape(`M${x - w} 1800V${y}L${x} ${y - h}L${x + w} ${y}V1800Z`, wall) + line(`M${x - w - 12} ${y + 9}L${x} ${y - h}L${x + w + 12} ${y + 9}`, snow, 11) + (lit ? box(x - 17, y - h + lit, 34, 30, '#d9a95c', 4) + box(x - 2, y - h + lit, 4, 30, wall) : '');
  const chimney = (x, y, h, f, snow) => box(x - 22, y - h, 44, h + 60, f) + box(x - 29, y - h - 4, 58, 16, f) + box(x - 31, y - h - 15, 62, 14, snow, 7);
  const block = (x, y, s, f, edge, letter, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${box(-40, -80, 80, 80, edge, 8)}${box(-31, -71, 62, 62, f, 4)}<text x="0" y="-22" text-anchor="middle" font-family="Lilita" font-size="54" fill="${edge}">${letter}</text></g>`;
  const wave = (x, y) => y + 40 * Math.sin((x - 100) / 700 * 2 * Math.PI);
  return [
    // Candy Cane Lane: a village street on three snowy steps
    () => sky('#9ed0e6') + [-420, -250, -90, 70, 235, 400, 570, 740, 910, 1080, 1250, 1410, 1570, 1730, 1900].map((x, i) => house(x, 196, 1 + (i * 7 % 4) * .1, i % 2 ? '#86c0da' : '#8dc5de', '#74b0cc', '#d5ecf5')).join('')
      + hill(188, 7, 1, '#b3dcec') + [-330, 1700].map(x => pine(x, 400, 1.7, '#8fc4da', '#e4f4fa')).join('') + pines([[400, 366, .72], [462, 372, .55], [1010, 368, .7]], '#93c8dc', '#e4f4fa') + cane(250, 368, .78) + cane(720, 368, .78) + cane(1240, 368, .78, -1)
      + hill(372, 7, 4, '#c5e5f2') + pines([[300, 546, .74], [845, 546, .7], [908, 550, .52], [1290, 546, .74]], '#a2d0e2', '#eef9fd') + cane(560, 546, .78) + cane(1080, 546, .78, -1) + cane(-120, 640, 2.4) + cane(1720, 640, 2.4, -1)
      + hill(552, 7, 2, '#d5edf7') + hill(676, 9, 5, '#e6f5fb') + hill(800, 12, 3, '#f1fafd'),
    // Rooftop Rumble: gables under a big moon
    () => { const r = rnd(77); return sky('#1d2a52') + Array.from({ length: 60 }, () => dot(Math.round(r() * 2600 - 500), Math.round(r() * 700 - 400), 2 + Math.round(r() * 2), '#6f80b5')).join('')
      + dot(1262, 392, 104, '#f0e6c4') + dot(1226, 360, 17, '#ddd2ab') + dot(1296, 344, 11, '#ddd2ab') + dot(1300, 408, 20, '#ddd2ab')
      + [[-400, 400, 190, 130], [-90, 390, 170, 120], [230, 400, 190, 115, 38], [580, 400, 180, 118], [900, 400, 170, 110, 38], [1700, 390, 190, 130], [2020, 400, 190, 120]].map(g => gable(...g.slice(0, 4), '#243363', '#3d5088', g[4])).join('')
      + chimney(330, 330, 40, '#2f4176', '#7f93c6') + chimney(690, 335, 42, '#2f4176', '#7f93c6')
      + chimney(1165, 500, 52, '#3a4c84', '#93a6d4') + chimney(1400, 500, 78, '#3a4c84', '#93a6d4')
      + [[-280, 560, 210, 130, 50], [90, 580, 210, 84], [470, 580, 200, 92, 36], [860, 580, 210, 92, 36], [1270, 575, 210, 92, 36], [1690, 560, 210, 120, 50]].map(g => gable(...g.slice(0, 4), '#2b3c70', '#5468a3', g[4])).join('')
      + [-460, -60, 350, 770, 1190, 1610, 2010].map(x => gable(x, 765, 220, 84, '#35487f', '#8397c9')).join(''); },
    // Avalanche Alley: one huge steep peak, with snow tumbling down it
    () => sky('#a5c9e1') + shape('M-900 700L-420 130L-160 420L120 60L420 480L700 1800H-900Z', '#93bcd7') + shape('M900 1800L1180 420L1500 40L1760 380L2040 120L2500 640V1800Z', '#93bcd7')
      + shape('M-300 1300L560 60L800 -260L1040 60L1960 1300Z', '#bcd9ea') + shape('M800 -260L1040 60L1960 1300H1130L960 860L1040 620L880 380L930 140Z', '#9cc3dc') + shape('M800 -260L1040 60L985 130L930 70L880 150L800 60L735 140L670 78L600 120L560 60Z', '#d8e9f3')
      + ['M250 640L430 380', 'M660 690L700 520', 'M1080 380L1190 540', 'M1300 560L1400 700', 'M-60 660L110 420', 'M860 560L900 660'].map(d => line(d, '#d3e7f2', 12)).join('')
      + pines([[214, 330, .62], [214, 420, .78], [612, 340, .78], [612, 445, .64], [1010, 325, .64], [1010, 430, .78], [1408, 350, .78], [1408, 450, .62], [413, 520, .7], [811, 540, .78], [1209, 520, .68], [-90, 560, 2], [-240, 680, 2.6], [1690, 560, 2], [1850, 690, 2.6]], '#6d9dbd', '#e6f2f9')
      + hill(680, 16, 2, '#d3e7f2') + [[-60, 690, 60], [180, 704, 34], [420, 690, 22], [560, 708, 46], [830, 700, 28], [1060, 706, 50], [1320, 698, 26], [1490, 700, 48], [1680, 690, 66]].map(([x, y, r]) => dot(x, y, r, '#e6f2f9') + dot(x - r * .2, y - r * .22, r * .72, '#f5fafd')).join('') + hill(730, 12, 6, '#eef6fb'),
    // Northern Lights: each ribbon of the track runs along its own ribbon of light
    () => { const r = rnd(41); const band = (y, up, down, f) => { let d = ''; const back = []; for (let x = -900; x <= 2500; x += 25) { const j = Math.round(14 * Math.sin(x / 57) + 9 * Math.sin(x / 23 + y)); d += (d ? 'L' : 'M') + x + ' ' + Math.round(wave(x, y) - up + j); back.unshift(`L${x} ${Math.round(wave(x, y) + down + j * .3)}`); } return shape(d + back.join('') + 'Z', f); };
      return sky('#0d1b33') + Array.from({ length: 90 }, () => dot(Math.round(r() * 2600 - 500), Math.round(r() * 1050 - 400), 2 + Math.round(r() * 2), '#4f6a9c')).join('')
        + band(270, 98, 48, '#123d49') + band(270, 58, 36, '#17574f') + band(416, 82, 48, '#262a5c') + band(416, 52, 36, '#373577') + band(562, 82, 52, '#123a5a') + band(562, 52, 38, '#175274')
        + hill(690, 14, 1, '#17305a') + pines([[-300, 720, 1.5], [-190, 726, 1.1], [-60, 716, 1.3], [60, 716, .7], [330, 722, .6], [382, 726, .8], [770, 716, .6], [1130, 722, .8], [1186, 726, .6], [1540, 720, .75], [1660, 716, 1.3], [1790, 726, 1.6]], '#10244a') + hill(728, 10, 4, '#1f3d6d') + hill(810, 12, 2, '#294a7d'); },
    // Toy Shop Shuffle: the shop floor, with a shelf along the wall
    () => { let f = sky('#d39a5e'); for (let y = 160, i = 0; y < 1400; y += 74, i++) { f += box(-900, y, 3400, 3, '#c0874b'); for (let x = -880 + (i * 233) % 420; x < 2500; x += 420) f += box(x, y, 3, 74, '#c0874b'); }
      const toy = (x, s) => at(x, 146, s, dot(0, -34, 30, '#b27a42') + dot(0, -78, 24, '#b27a42') + dot(-20, -98, 10, '#b27a42') + dot(20, -98, 10, '#b27a42') + dot(0, -72, 10, '#cb9358'));
      return f + box(-900, -900, 3400, 1050, '#c58c50') + box(-900, -120, 3400, 14, '#a9713a') + [-420, 1900].map(x => toy(x, 1)).join('') + [-260, -160, 1720, 1810].map((x, i) => block(x, 146, .9, '#c58c50', '#b27a42', 'ABCDE'[i])).join('') + box(-900, 144, 3400, 16, '#a9713a') + box(-900, 160, 3400, 8, '#bd8246')
        + dot(965, 566, 335, '#bf7a55', 118) + dot(965, 566, 300, '#cf9468', 102) + dot(965, 566, 262, '#bf7a55', 86)
        + block(820, 610, .95, '#e6bd84', '#a8583f', 'T') + block(905, 616, .95, '#e6bd84', '#4f7f86', 'O') + block(862, 534, .95, '#e6bd84', '#6f8a4c', 'Y', -4)
        + at(1050, 610, 1, box(-54, -70, 108, 70, '#a8583f', 6) + dot(0, -70, 54, '#ecd0a0', 15) + dot(0, 0, 54, '#a8583f', 13) + line('M-54 -56L-27 -6L0 -52L27 -6L54 -56', '#ecd0a0', 6)) + dot(1156, 594, 34, '#4f7f86') + line('M1124 586Q1156 606 1188 586', '#e6bd84', 9)
        + block(720, 660, .55, '#e6bd84', '#a8583f', 'S', 12) + block(-150, 560, 2, '#e0b173', '#a8583f', 'A', -5) + block(1750, 560, 2, '#e0b173', '#4f7f86', 'Z', 5) + block(-180, 760, 2, '#e0b173', '#6f8a4c', 'B') + block(1780, 760, 2, '#e0b173', '#a8583f', 'X'); },
    // Slippery Pond: seen from above, with snow piled around the ice
    () => { const pond = g => `M${190} ${148 - g}C420 ${126 - g} 620 ${162 - g} 830 ${148 - g}S1240 ${130 - g} 1420 ${148 - g}C${1570 + g} ${156 - g} ${1610 + g} 230 ${1592 + g} 350S${1622 + g} 560 ${1586 + g} 620C${1560 + g} ${694 + g} 1440 ${694 + g} 1330 ${684 + g}S980 ${704 + g} 800 ${682 + g}S420 ${700 + g} 230 ${688 + g}C${70 - g} ${690 + g} ${0 - g} 660 ${10 - g} 530S${-26 - g} 370 ${8 - g} 270C${16 - g} ${180 - g} 90 ${154 - g} 190 ${148 - g}Z`;
      const eight = (x, y, s, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${line('M0 0C40 -50 110 -40 110 0S40 50 0 0S-110 -50 -110 0S-40 50 0 0', '#d3edf6', 4)}</g>`;
      return sky('#e9f5fa') + hill(-80, 20, 1, '#dceef6') + shape(pond(34), '#d3e8f2') + shape(pond(14), '#f8fcfe') + shape(pond(0), '#94c8dc') + `<g transform="translate(0 12)">${shape(pond(-6), '#b5dcea')}</g>`
        + ['M250 330L420 296', 'M300 344L380 328', 'M1130 520L1330 480', 'M1190 534L1290 514', 'M240 520L400 488', 'M1180 330L1330 300', 'M760 640L820 628'].map(d => line(d, '#c9e8f2', 13)).join('')
        + eight(800, 418, .8, 74) + eight(470, 508, .7, -6) + eight(1400, 340, .42, 20) + eight(210, 330, .42, -20) + line('M560 330Q640 290 700 340', '#d3edf6', 4) + line('M900 330Q1010 300 1090 335', '#d3edf6', 4) + line('M1010 520Q1110 480 1180 530', '#d3edf6', 4)
        + pines([[-90, 330, 1.9], [-230, 420, 2.3], [-120, 600, 2.1], [-330, 660, 2.6], [1700, 330, 1.9], [1850, 440, 2.3], [1730, 610, 2.1], [1930, 680, 2.6]], '#8fbccd', '#f8fcfe')
        + [[30, 706], [70, 716], [1540, 706], [1580, 716], [620, 716], [656, 722]].map(([x, y]) => line(`M${x} ${y}V${y - 46}`, '#9fb9ae', 5) + box(x - 6, y - 62, 12, 30, '#8a7a66', 6)).join('') + hill(724, 8, 3, '#f8fcfe'); },
  ];
})();
// ---------- the road
// A smooth line through the middle of every gap between spaces.
const roadLine = p => { const mid = (a, b) => `${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`; return 'M' + p[0].join(' ') + 'L' + mid(p[0], p[1]) + p.slice(1, -1).map((q, i) => `Q${q.join(' ')} ${mid(q, p[i + 2])}`).join('') + 'L' + p[30].join(' '); };
// What each road is made of: [color, width, dashes], from the bottom up.
const ROADS = [
  [['#9cc6d8', 66], ['#fff', 56], ['#d62a42', 56, '20 20'], ['#fff', 32]], // striped candy kerbs
  [['#8397c9', 66], ['#7d4436', 52], ['#9c5a47', 52, '17 4'], ['#7d4436', 3]], // ridge tiles with snow at the edges
  [['#7fabc9', 70], ['#fff', 60], ['#9dc0d8', 46], ['#fff', 36]], // packed snow with sled tracks
  [['#2f9f86', 62], ['#5fd3ad', 46], ['#a5f2d3', 24]], // light
  [['#a9713a', 70], ['#6b4226', 62, '13 13'], ['#dfe5ea', 42], ['#b9834c', 28], ['#6b4226', 28, '13 13']], // rails and sleepers
  [['#f8fcfe', 72], ['#67aeca', 54], ['#bfe3f0', 30], ['#67aeca', 24]], // cleared ice with skate marks
];
const ARROWS = ['#c8102e', '#ffe2b8', '#3d7ba4', '#0d1b33', '#fff3d6', '#fff'];
const kind = t => t[0] === '+' ? 'g' : t[0] === '-' ? 'bk' : { STAR: 'st', ROLL: 'ro', SWAP: 'sw' }[t] || 'r';
const heading = (a, b) => Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI);
function road(m, wide = 1) {
  const p = ALL[m.no], d = roadLine(p), half = i => i === 0 || i === 30 ? 62 : m.tiles[i] ? 48 : 36;
  const arrows = p.slice(1).map((b, i) => { const a = p[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]), f = (half(i) + len - half(i + 1)) / 2 / len; return `<path transform="translate(${Math.round(a[0] + (b[0] - a[0]) * f)} ${Math.round(a[1] + (b[1] - a[1]) * f)}) rotate(${heading(a, b)})" d="M-6 -10L5 0L-6 10"/>`; }).join('');
  return `<g fill="none" stroke-linejoin="round">${ROADS[m.no].map(([c, w, dash]) => `<path d="${d}" stroke="${c}" stroke-width="${w * wide}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`).join('')}${wide === 1 ? `<g stroke="${ARROWS[m.no]}" stroke-width="7" stroke-linecap="round">${arrows}</g>` : ''}</g>`;
}
// ---------- the spaces
// Each special space has its own outline, picture and word, so nobody has to tell them apart by color.
const FACES = {
  g: ['#4cc47a', 'M18 9H60Q66 9 70 13L98 43Q105 50 98 57L70 87Q66 91 60 91H18Q5 91 5 78V22Q5 9 18 9Z'], // an arrow, turned to face the way it sends you
  bk: ['#ff8a3c', 'M18 9H60Q66 9 70 13L98 43Q105 50 98 57L70 87Q66 91 60 91H18Q5 91 5 78V22Q5 9 18 9Z'],
  st: ['#2b3f94', 'M50 4A46 46 0 0 1 50 96A46 46 0 0 1 50 4Z'],
  ro: ['#7d4bd1', 'M20 5H80Q95 5 95 20V80Q95 95 80 95H20Q5 95 5 80V20Q5 5 20 5Z'],
  sw: ['#ff8fc7', 'M42 -5Q50 -12 58 -5L105 42Q112 50 105 58L58 105Q50 112 42 105L-5 58Q-12 50 -5 42Z'],
  r: ['#c8102e', 'M31 5H69L95 31V69L69 95H31L5 69V31Z'],
};
const PICTURES = {
  ro: `<g transform="rotate(-10 50 35)"><rect x="33" y="18" width="34" height="34" rx="8" fill="#fff" stroke="#111" stroke-width="5"/><g fill="#111"><circle cx="42" cy="27" r="3.6"/><circle cx="58" cy="27" r="3.6"/><circle cx="50" cy="35" r="3.6"/><circle cx="42" cy="43" r="3.6"/><circle cx="58" cy="43" r="3.6"/></g></g>`,
  sw: `<path d="M34 23H62M54 14L63 23L54 32M66 77H38M46 68L37 77L46 86" fill="none" stroke="#111" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  r: `<path d="M41 21V42M59 21V42" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`,
};
function tileFace(t, way = 0) {
  const k = kind(t), [fill, d] = FACES[k], text = (s, y, size, c = '#111') => `<text x="50" y="${y}" text-anchor="middle" font-family="Lilita" font-size="${size}" fill="${c}">${s}</text>`;
  const arrow = k === 'g' || k === 'bk', a = k === 'bk' ? way + 180 : way, rad = a * Math.PI / 180;
  const inside = arrow ? `<g transform="translate(${-Math.round(5 * Math.cos(rad))} ${-Math.round(5 * Math.sin(rad))})">${text(t, 67, 50)}</g>` : k === 'st' ? '' : PICTURES[k] + text(t + '!', k === 'sw' ? 60 : k === 'r' ? 74 : 81, k === 'sw' ? 28 : 29, k === 'sw' ? '#111' : '#fff');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${d}" fill="${fill}" stroke="#111" stroke-width="7" stroke-linejoin="round"${arrow ? ` transform="rotate(${a} 50 50)"` : ''}/>${inside}</svg>${k === 'st' ? star() : ''}`;
}
// Two posts and a banner. The banner stays above the racers' heads.
const checks = (x, y, cols, rows, s) => Array.from({ length: cols * rows }, (_, i) => { const c = i % cols, r = Math.floor(i / cols); return (c + r) % 2 ? '' : `M${x + c * s} ${y + r * s}h${s}v${s}h${-s}Z`; }).join('');
const gate = (end, way) => `<svg viewBox="-70 -90 140 160" aria-hidden="true"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><rect x="-55" y="-32" width="110" height="86" rx="16" fill="${end ? '#fff' : '#4cc47a'}"/></g>${end ? `<path d="${checks(-52, -29, 8, 6, 13.3)}" fill="#111"/>` : `<path d="M-24 6L0 -16L24 6M-24 32L0 10L24 32" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${way + 90} 0 10)"/>`}<g stroke="#111" stroke-width="5" stroke-linejoin="round"><rect x="-67" y="-56" width="13" height="114" rx="5" fill="${end ? '#ffc93c' : '#fff'}"/><rect x="54" y="-56" width="13" height="114" rx="5" fill="${end ? '#ffc93c' : '#fff'}"/><rect x="-67" y="-74" width="134" height="36" rx="9" fill="${end ? '#ffc93c' : '#1f7d49'}"/></g><text x="0" y="-45" text-anchor="middle" font-family="Lilita" font-size="${end ? 31 : 34}" fill="${end ? '#111' : '#fff'}">${end ? 'FINISH' : 'GO!'}</text></svg>`;
function board() {
  const m = S.track; pts = ALL[m.no];
  const tile = ([x, y], i) => {
    const t = m.tiles[i], end = i === S.fin, c = i === 0 ? 's' : end ? 'f' : t ? kind(t) : 'w';
    return `<div class="tile ${c}" data-i="${i}" style="left:${x}px;top:${y}px">${i === 0 || end ? gate(end, heading(pts[0], pts[1])) : t ? tileFace(t, heading(pts[i - 1], pts[i + 1])) : ''}</div>`;
  };
  return `<div class="track k${m.no}"><svg class="mapScene" viewBox="0 0 1600 900" aria-hidden="true">${SCENES[m.no]()}${road(m)}</svg>${pts.map(tile).join('')}</div>`;
}
// The vote card's picture: the same place, with bigger spaces and no words, so it reads when small.
const mini = m => {
  const p = ALL[m.no], big = ([x, y], s, html) => `<g transform="translate(${x} ${y}) scale(${s}) translate(-50 -50)">${html}</g>`;
  const mark = (xy, i) => {
    if (i === 0) return big(xy, 1.35, '<circle cx="50" cy="50" r="45" fill="#4cc47a" stroke="#111" stroke-width="9"/><path d="M38 28L70 50L38 72Z" fill="#111"/>');
    if (i === S.fin) return big(xy, 1.35, `<rect x="6" y="6" width="88" height="88" rx="10" fill="#fff" stroke="#111" stroke-width="9"/><path d="${checks(11, 11, 4, 4, 19.5)}" fill="#111"/>`);
    if (!m.tiles[i]) return '';
    const k = kind(m.tiles[i]), [fill, d] = FACES[k], sign = { g: 'M26 50H70M48 28V72', bk: 'M30 50H74' }[k], turn = sign ? ` transform="rotate(${heading(p[i - 1], p[i + 1]) + (k === 'bk' ? 180 : 0)} 50 50)"` : '';
    return big(xy, 1.05, `<path d="${d}" fill="${fill}" stroke="#111" stroke-width="10" stroke-linejoin="round"${turn}/>${sign ? `<path d="${sign}" stroke="#111" stroke-width="15" stroke-linecap="round"/>` : k === 'st' ? '<path d="M50 14L60 39L87 41L66 58L73 84L50 70L27 84L34 58L13 41L40 39Z" fill="#ffc93c"/>' : k === 'sw' ? PICTURES.sw : `<g transform="translate(50 50) scale(1.45) translate(-50 ${k === 'r' ? -31.5 : -35})">${PICTURES[k]}</g>`}`);
  };
  return `<svg class="mini" viewBox="0 140 1600 560" aria-hidden="true">${SCENES[m.no]()}${road(m, 1.25)}${p.map(mark).join('')}</svg>`;
};
const LEGEND = { st: '1 point', g: 'Zoom ahead', bk: 'Slide back', ro: 'Move again', sw: 'Trade places', r: 'Skip&nbsp;a turn' };
const trackTag = () => { const tiles = Object.values(S.track.tiles); return `<div class="trackTag card"><b class="big">${esc(S.track.name).replace(/ (?=\S+ )/, '&nbsp;')}</b>${Object.entries(LEGEND).map(([k, d]) => [k, d, tiles.find(t => kind(t) === k)]).filter(x => x[2]).map(([k, d, t]) => `<span><i class="tile ${k}">${tileFace(t)}</i>${d}</span>`).join('')}</div>`; };
