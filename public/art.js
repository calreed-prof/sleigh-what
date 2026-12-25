// Sticker art for every racer. Each drawing lives in a 100 x 100 box, lit from the top left.
// Outlines are 5 thick and details 3.5, so they still read at 48 pixels on a phone.
(() => {
  const K = '#111', RED = '#d7192d', RED2 = '#a30f24', GOLD = '#ffc93c', GOLD2 = '#e8962e', GRN = '#4cc47a', PINE = '#0f7a4a', CREAM = '#fff6e0', SNOW2 = '#d3e2f0', BLUE = '#4aa8ff', BLUE2 = '#2b74c9', STEEL = '#59627e', COAL = '#34343c', PINK = '#ff8fa0';
  const SKIN = '#f9cfa6', SKIN2 = '#a9693f', TAN = '#e0a06a', GING = '#dd8a3c', BROWN = '#9a5a30', BROWN2 = '#6b3a22', FUR = '#e3b07c';
  // Shapes: D path, C circle, E oval, B box. Each has a fill and a black outline.
  const D = (d, f = 'none', w = 5, s = K) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const E = (x, y, rx, ry, f = '#fff', w = 5) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${K}" stroke-width="${w}"/>`;
  const C = (x, y, r, f, w) => E(x, y, r, r, f, w);
  const B = (x, y, w, h, f, r = 4, sw = 5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${K}" stroke-width="${sw}"/>`;
  // Flat patches with no outline, for shadows, highlights, stripes and cheeks.
  const fill = (d, f) => `<path d="${d}" fill="${f}" stroke="none"/>`;
  const spot = (x, y, rx, ry = rx, f = K) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="none"/>`;
  const line = (d, w = 3.5, s = K) => D(d, 'none', w, s);
  // A limb or strap: a colored line with a black outline.
  const tube = (d, f, w = 8) => line(d, w + 8) + line(d, w, f);
  // An oval with a crescent of shadow at the lower right.
  const ball = (x, y, rx, ry, f, shade) => spot(x, y, rx, ry, shade) + spot(x - rx * .1, y - ry * .1, rx * .9, ry * .9, f) + E(x, y, rx, ry, 'none');
  const turn = (deg, x, y, s) => `<g transform="rotate(${deg} ${x} ${y})">${s}</g>`;
  // Faces. Every racer has the same eyes: tall ovals, big pupils and a white glint.
  const eye = (x, y, r = 9, px = 0, py = 0, f = '#fff') => E(x, y, r * .88, r, f, 3.5) + spot(x + px, y + py, r * .5, r * .56) + spot(x + px - r * .18, y + py - r * .22, r * .18, r * .18, '#fff');
  const eyes = (x, y, gap = 12, r = 9, px = 0, py = 0, f) => eye(x - gap, y, r, px, py, f) + eye(x + gap, y, r, px, py, f);
  const shut = (x, y, gap = 12, w = 7) => line(`M${x - gap - w} ${y}q${w} ${-w * 1.3} ${w * 2} 0M${x + gap - w} ${y}q${w} ${-w * 1.3} ${w * 2} 0`, 4.5);
  const angry = (x, y, gap = 12, l = 13, s = K) => line(`M${x - gap - l / 2} ${y - 3}l${l} 6M${x + gap + l / 2} ${y - 3}l${-l} 6`, 5, s);
  const worry = (x, y, gap = 12, l = 13, s = K) => line(`M${x - gap - l / 2} ${y + 3}l${l} -6M${x + gap + l / 2} ${y + 3}l${-l} -6`, 5, s);
  const cheeks = (x, y, gap = 20, r = 4.5, f = PINK) => spot(x - gap, y, r, r * .8, f) + spot(x + gap, y, r, r * .8, f);
  const smile = (x, y, w = 10, h = 6, s = K) => line(`M${x - w} ${y}Q${x} ${y + h * 2} ${x + w} ${y}`, 4.5, s);
  const frown = (x, y, w = 9, h = 5, s = K) => line(`M${x - w} ${y + h}Q${x} ${y - h} ${x + w} ${y + h}`, 4.5, s);
  // Open mouths: laugh has a tongue, grin has teeth, scream is round.
  const laugh = (x, y, w = 13, h = 14) => D(`M${x - w} ${y}Q${x} ${y + h * .25} ${x + w} ${y}Q${x + w} ${y + h} ${x} ${y + h}Q${x - w} ${y + h} ${x - w} ${y}Z`, K, 4) + spot(x, y + h * .75, w * .5, h * .2, '#ff5a5f');
  const grin = (x, y, w = 14, h = 11) => D(`M${x - w} ${y}H${x + w}Q${x + w - 1} ${y + h} ${x} ${y + h}Q${x - w + 1} ${y + h} ${x - w} ${y}Z`, '#fff', 4);
  const scream = (x, y, rx = 10, ry = 10) => E(x, y, rx, ry, K, 3) + spot(x, y + ry * .5, rx * .6, ry * .35, '#ff5a5f');
  // Costume pieces.
  const hat = (x, y, w, f = RED) => D(`M${x - w} ${y}Q${x - w * .6} ${y - w * 1.25} ${x + w * .55} ${y - w * 1.05}Q${x + w * 1.45} ${y - w * .75} ${x + w * 1.3} ${y - w * .1}L${x + w} ${y}Z`, f) + C(x + w * 1.26, y - 1, w * .27) + B(x - w * 1.12, y - 6, w * 2.24, 12, '#fff', 6);
  const crown = (x, y, w, f = GOLD) => D(`M${x - w} ${y}V${y - w}L${x - w * .5} ${y - w * .45}L${x} ${y - w * 1.25}L${x + w * .5} ${y - w * .45}L${x + w} ${y - w}V${y}Z`, f, 4);
  const holly = (x, y, s = 1) => D(`M${x} ${y}q${-8 * s} ${-13 * s} ${-20 * s} ${-9 * s}q${2 * s} ${13 * s} ${20 * s} ${9 * s}q${8 * s} ${-13 * s} ${20 * s} ${-9 * s}q${-2 * s} ${13 * s} ${-20 * s} ${9 * s}Z`, GRN, 4) + C(x, y, 5.5 * s, RED, 3.5);

  const A = {
    santa: () => D('M14 46Q5 94.5 50 94.5Q95 94.5 86 46Z', '#fff') + fill('M83 60Q87 90 56 92Q74 84 75 62Z', SNOW2) + D('M20 40H80V54Q78 70 50 70Q22 70 20 54Z', SKIN) + hat(47, 36, 28) + eyes(50, 51, 13, 10, 1, 1) + D('M50 68Q34 58 20 74Q35 87 50 75Q65 87 80 74Q66 58 50 68Z', '#fff', 4) + ball(50, 64, 8, 7, '#f58a7c', '#d9604f') + line('M42 85Q50 91 58 85', 4.5),
    mrsclaus: () => D('M12 94Q14 78 34 76H66Q86 78 88 94Z', RED) + ball(50, 18.5, 15, 13, '#fff', SNOW2) + ball(50, 52, 37, 33, '#fff', SNOW2) + ball(50, 58, 27, 27, SKIN, TAN) + D('M23 54Q24 32 50 31Q76 32 77 54Q66 50 50 38Q34 50 23 54Z', '#fff', 4) + [36, 64].map(x => C(x, 60, 11.5, '#fff', 4.5) + spot(x, 60, 5, 5.5) + spot(x - 2, 58, 1.8, 1.8, '#fff')).join('') + line('M47.5 60H52.5', 4.5) + cheeks(50, 74, 18, 4.5) + smile(50, 75, 8, 4) + D('M28 80Q50 92 72 80L77 87Q50 99 23 87Z', '#fff', 4) + holly(50, 29, .8),
    elf: () => D('M30 50Q18 36 6 38Q8 66 32 74ZM70 50Q82 36 94 38Q92 66 68 74Z', SKIN) + fill('M26 55Q19 47 12 46Q16 58 27 64ZM74 55Q81 47 88 46Q84 58 73 64Z', TAN) + ball(50, 66, 28, 28, SKIN, TAN) + D('M19 48Q24 10 66 6Q88 6 86 26Q74 20 70 26Q80 36 81 48Q50 34 19 48Z', GRN) + fill('M58 11Q66 28 74 41L78 43Q76 34 66 26Q70 16 80 17Q74 8 58 11Z', PINE) + C(86, 27, 7, GOLD, 4) + D('M17 49Q50 32 83 49L74 58L62 48L50 57L38 48L26 58Z', RED, 4) + eyes(50, 66, 12, 10, 4, 0) + line('M37 81Q53 91 65 77M62 75l6 3', 4.5) + cheeks(50, 78, 21, 4),
    grinch: () => D('M20 44Q14 56 5 57Q12 63 10 72Q18 72 21 81Q28 95 50 96Q72 95 79 81Q82 72 90 72Q88 63 95 57Q86 56 80 44Z', '#7ccf3b') + fill('M78 47Q82 57 89 59Q84 64 85 69Q78 71 75 80Q69 91 54 93Q74 78 72 47Z', '#56a02a') + hat(46, 38, 29) + eyes(50, 56, 13, 10, 4, 1, '#fff27a') + angry(50, 46, 13, 18) + D('M27 72Q52 82 77 66Q74 87 52 88Q34 88 27 72Z', '#fff', 4) + line('M42 77V86M56 78V87M67 74V83', 3),
    scrooge: () => D('M20 52Q4 62 12 82Q22 86 30 78ZM76 52Q92 62 86 80Q76 86 68 78Z', '#dcdce4') + ball(48, 63.5, 28, 30.5, SKIN, TAN) + D('M18 44Q18 8 52 6Q90 6 92 58L82 60Q80 40 74 44Z', BLUE) + fill('M54 9Q84 12 88 55L83 56Q80 34 66 28Q64 14 54 9Z', BLUE2) + ball(85.5, 67, 9, 9, GOLD, GOLD2) + B(13, 37, 68, 13, '#fff', 6) + eyes(47, 62, 13, 9, 0, 2) + angry(47, 53, 13, 16) + D('M44 60Q30 76 38 84Q44 86 45 79Q56 80 53 68', SKIN, 4) + frown(54, 87, 9, 3),
    grandma: () => D('M10 94Q12 80 32 78H68Q88 80 90 94Z', '#ff8fa0') + [[20, 62], [80, 62], [18.5, 44], [81.5, 44], [27, 27], [73, 27], [41, 18.5], [59, 18.5]].map(p => C(...p, 13, '#cdbfe6')).join('') + spot(50, 45, 34, 30, '#cdbfe6') + ball(50, 57, 28, 29, SKIN, TAN) + [[30, 36], [70, 36], [50, 31]].map(p => C(...p, 11, '#cdbfe6', 4)).join('') + [36, 64].map(x => C(x, 58, 11.5, '#fff', 4.5) + spot(x, 58, 5, 5.5) + spot(x - 2, 56, 1.8, 1.8, '#fff')).join('') + line('M47.5 58H52.5', 4.5) + cheeks(50, 73, 19, 4.5) + laugh(50, 73, 9, 9) + [30, 40, 50, 60, 70].map((x, i) => C(x, 84 + [0, 3, 4, 3, 0][i], 5, '#fff', 3)).join(''),
    tinytim: () => tube('M82 36V89', FUR, 6) + tube('M72 32H89', FUR, 8) + tube('M79 62H88', FUR, 5) + D('M10 94Q12 80 28 78H62Q76 80 78 94Z', PINE) + ball(43, 55, 30, 29, SKIN, TAN) + D('M14 52Q10 40 20 36L24 50ZM72 52Q76 40 68 36L64 50Z', BROWN, 4) + D('M8 36Q8 8 44 7Q76 8 76 34Q80 42 70 42Q40 34 14 44Q6 44 8 36Z', '#8a9aa8') + fill('M50 10Q72 14 73 34L70 38Q62 36 58 35Q62 20 50 10Z', '#66757f') + C(43, 8, 4, '#8a9aa8', 4) + eyes(43, 55, 12, 11, 1, -3) + cheeks(43, 69, 21, 4.5) + smile(43, 70, 10, 5) + D('M14 78Q43 92 72 78L74 88Q43 101 12 88Z', RED),
    caroler: () => ball(50, 44, 33, 35, SKIN, TAN) + D('M16 44Q12 6 50 6Q88 6 84 44Q74 36 70 24Q50 34 32 24Q26 36 16 44Z', BROWN2) + ball(16, 47, 10, 13, RED, RED2) + ball(84, 47, 10, 13, RED, RED2) + shut(50, 42, 16, 7) + laugh(50, 50, 16, 22) + D('M50 76Q32 66 8 72V92Q32 87 50 94Q68 87 92 92V72Q68 66 50 76Z', CREAM) + line('M50 76V93M18 80Q30 78 40 82M60 82Q70 78 82 80', 3.5),
    mariah: () => D('M48 5Q14 2 14 34Q2 46 9 60Q0 76 12 88Q26 98 40 88H62Q76 98 88 88Q100 76 91 60Q98 46 86 34Q84 2 48 5Z', '#f0b84e') + fill('M84 40Q92 48 87 60Q95 76 85 86Q76 92 70 88Q84 72 78 40Z', GOLD2) + D('M20 94Q24 82 50 82Q76 82 80 94Z', RED) + ball(50, 52, 25, 30, SKIN, TAN) + D('M24 56Q18 20 48 18Q80 18 76 56Q72 36 52 28Q44 46 24 56Z', '#f0b84e', 4) + eyes(51, 50, 11, 9, 0, -2) + line('M32 46l-6 -4M70 46l6 -4', 4) + laugh(46, 62, 10, 15) + D('M70 84L78 77L93 90L87 95Z', STEEL) + ball(69, 75, 10.5, 10.5, '#8d93a8', STEEL) + line('M63.5 69.5L74.5 80.5M74.5 69.5L63.5 80.5', 3) + line('M73 86L82 77', 9) + line('M74 85L81 78', 4, GOLD),
    nutcracker: () => D('M8 94Q8 84 28 82H72Q92 84 92 94Z', RED) + D('M24 40H14V74H28M76 40H86V74H72', '#fff') + B(24, 34, 52, 56, SKIN, 6) + fill('M67 38H73.5V87H67Z', TAN) + D('M22 38L18 8Q50 3 82 8L78 38Z', COAL) + fill('M70 9L79 10L76 30H68Z', '#1f1f26') + B(20, 28, 60, 11, GOLD, 4) + cheeks(50, 60, 21, 4) + C(50, 17, 7, RED, 4) + eyes(50, 50, 12, 9) + B(29, 70, 42, 19, '#fff', 3) + line('M29 79.5H71M40 70V89M50 70V89M60 70V89', 3) + D('M50 62Q36 56 26 68Q40 74 50 68Q60 74 74 68Q64 56 50 62Z', BROWN2, 4),
    reindeer: () => [[70, 47, TAN, BROWN, -1], [31, 59, BROWN, BROWN2, 1]].map(([x, y, f, s, m]) => tube(`M${x - 9} ${y - 20}Q${x - 20} ${y - 25} ${x - 21} ${y - 38}M${x - 18} ${y - 28}L${x - 8} ${y - 38}M${x + 9} ${y - 20}Q${x + 20} ${y - 25} ${x + 21} ${y - 38}M${x + 18} ${y - 28}L${x + 8} ${y - 38}`, '#f3d3a4', 4) +
      D(`M${x - 14 * m} ${y - 10}Q${x - 26 * m} ${y - 17} ${x - 25.5 * m} ${y - 5}Q${x - 24 * m} ${y + 5} ${x - 14 * m} ${y + 3}Z`, s, 4) + tube(`M${x - 12} ${y + 27}Q${x} ${y + 34} ${x + 12} ${y + 27}`, RED, 4) + ball(x, y + 3, 19, 26, f, s) + spot(x, y + 16, 13, 10, '#f3d3a4') + eyes(x, y - 5, 8.5, 8, m, 1) + spot(x, y + 9, 7.5, 5.5) + smile(x, y + 18, 6, 3) + C(x, y + 33, 5, GOLD, 4)).join(''),
    rudolph: () => tube('M39 34Q20 32 14 11M23 25L36 12M61 34Q80 32 86 11M77 25L64 12', FUR, 6) +
      D('M26 47Q6 34 5 47Q9 62 28 60Z', BROWN2) + D('M74 47Q94 34 95 47Q91 62 72 60Z', BROWN2) +
      ball(50, 61, 32, 33, '#b06a38', BROWN2) + fill('M' + [...Array(24)].map((_, i) => `${(50 + Math.sin(i * Math.PI / 12) * (i % 2 ? 14 : 20)).toFixed(1)} ${(65 - Math.cos(i * Math.PI / 12) * (i % 2 ? 13 : 18.5)).toFixed(1)}`).join('L') + 'Z', GOLD) + eyes(50, 43, 13, 10, 0, 2) + ball(50, 65, 10.5, 10, '#ff2b3d', RED2) + spot(46, 61, 3, 2.5, '#fff') + smile(50, 84, 8, 3),
    krampus: () => D('M38 34Q14 36 7 6Q26 4 30 16Q36 24 46 26Z', '#e9d9b8') + D('M62 34Q86 36 93 6Q74 4 70 16Q64 24 54 26Z', '#e9d9b8') + line('M15 20L25 13M22 30L32 20M85 20L75 13M78 30L68 20', 3.5) +
      D('M50 24L40 27L30 32L22 42L8 42L18 53L10 64L22 68L24 80L36 80L50 92L64 80L76 80L78 68L90 64L82 53L92 42L78 42L70 32L60 27Z', '#5b4766') + fill('M80 42H92L82 53L90 64L78 68L76 80L64 80L50 92L42 86Q74 78 80 42Z', '#3c2e46') + D('M50 24L40 27L30 32L22 42L8 42L18 53L10 64L22 68L24 80L36 80L50 92L64 80L76 80L78 68L90 64L82 53L92 42L78 42L70 32L60 27Z') +
      eyes(50, 48, 13, 10, 0, 1, GOLD) + angry(50, 36, 14, 16) + D('M28 62Q50 70 72 62Q70 80 50 80Q30 80 28 62Z', K, 4) + D('M34 65L38 74L43 67ZM66 65L62 74L57 67Z', '#fff', 3) + D('M43 73Q41 97 50 94.500Q59 97 57 73Q50 69 43 73Z', RED, 4) + line('M50 76V85', 3, RED2),
    yeti: () => D('M53 5Q51 11 46 14Q43 8 35 7Q37 13 33 17Q26 15 20 18Q23 23 20 30Q14 31 10 36Q15 40 14 47Q8 51 6 59Q12 60 14 65Q8 72 8 81Q15 79 20 82Q19 89 23 95Q29 88 35 87Q38 92 43 96Q46 89 51 88Q55 92 60 95Q63 89 67 87Q73 89 78 95Q82 89 80 82Q86 79 92 81Q92 72 86 65Q89 60 94 59Q92 51 86 47Q86 40 90 36Q86 31 80 30Q78 23 80 18Q73 15 66 17Q63 12 65 7Q57 8 53 5Z', '#a5dcf8') + fill('M80 30Q86 31 90 36Q86 40 86 47Q92 51 94 59Q89 60 86 65Q92 72 92 81Q86 79 80 82Q82 89 78 95Q73 89 67 87Q63 89 60 95Q55 92 51 88L46 84Q82 78 80 30Z', '#6fb4e0') + D('M53 5Q51 11 46 14Q43 8 35 7Q37 13 33 17Q26 15 20 18Q23 23 20 30Q14 31 10 36Q15 40 14 47Q8 51 6 59Q12 60 14 65Q8 72 8 81Q15 79 20 82Q19 89 23 95Q29 88 35 87Q38 92 43 96Q46 89 51 88Q55 92 60 95Q63 89 67 87Q73 89 78 95Q82 89 80 82Q86 79 92 81Q92 72 86 65Q89 60 94 59Q92 51 86 47Q86 40 90 36Q86 31 80 30Q78 23 80 18Q73 15 66 17Q63 12 65 7Q57 8 53 5Z') +
      D('M50 36Q36 24 26 37Q19 48 25 62Q31 79 50 79Q69 79 75 62Q81 48 74 37Q64 24 50 36Z', '#4b8fcb') + eyes(50, 45, 12, 10, 0, 1) + angry(50, 31, 13, 16) + D('M29 60Q50 55 71 60Q70 77 50 77Q30 77 29 60Z', K, 4) + D('M34 74L39 62L45 75ZM55 75L61 62L66 74Z', '#fff', 3) + spot(50, 72, 5, 3, '#ff5a5f'),
    polarbear: () => C(18, 21, 12.5) + C(72, 21, 12.5) + spot(16.5, 19.5, 6, 6, PINK) + spot(73.5, 19.5, 6, 6, PINK) + D('M14 74Q45 90 78 74L82 94H10Z', RED) + ball(45, 47, 36, 34, '#fff', SNOW2) + eyes(45, 39, 13, 9, 2, 2) + E(45, 60, 17, 14, '#fff', 4) + spot(45, 53, 8, 5.5) + smile(45, 62, 8, 4) +
      D('M76 35H88V48Q95 55 95 64V94H69V64Q69 55 76 48Z', '#6b2f1c') + B(74, 28, 16, 9, RED, 3, 4) + fill('M71.500 62H92.500V76H71.500Z', RED) + line('M75 70q4 -5 7 -1t7 -1', 3.5, '#fff') + ball(68, 84, 14, 10, '#fff', SNOW2),
    max: () => tube('M57 38Q60 28 72 24Q84 19 84 10M66 26Q62 18 64 10M76 22Q73 16 74 10', FUR, 4.5) +
      ball(47, 59, 29, 29, '#c98d55', BROWN) + D('M31 35Q6 29 5 57Q4 80 16 82Q28 80 28 60Q28 47 36 40Z', BROWN2) + D('M63 35Q88 29 89 57Q90 80 78 82Q66 80 66 60Q66 47 58 40Z', BROWN2) +
      eyes(47, 52, 10, 9, 1, -1) + D('M40 81Q39 96.500 48 96.500Q57 96.500 55 81Z', PINK, 4) + ball(47, 75, 18, 12, '#f0cd9c', '#d3a066') + spot(47, 67, 9, 6.5) + line('M47 70V75M37 77Q42 84 47 76Q52 84 57 77', 4) + tube('M35 37Q47 31 59 37', RED, 4),
    frosty: () => ball(50, 58, 34, 30, '#fff', SNOW2) + tube('M23 84Q50 97 77 84', PINE, 7) + D('M66 84L82 79L89 92L74 95Z', PINE) + D('M28 32L24 8Q50 2 76 8L72 32Z', COAL) + fill('M26.500 20Q50 26 73.500 20L71.500 31H28.500Z', RED) + D('M12 32Q50 43 88 32', 'none', 13) + D('M14 32Q50 42 86 32', 'none', 4.5, '#5a5a68') + eyes(48, 49, 13, 9.5, 1, 1) + D('M45 56L90 63L45 69Q40 62 45 56Z', '#ff8a24', 4) + [[25, 62], [30, 70], [39, 75.5], [50, 77.5], [61, 75.5]].map(([x, y]) => spot(x, y, 3.5)).join(''),
    sugarplum: () => D('M44 54Q28 14 7 22Q-1 40 13 54Q3 72 15 84Q35 88 44 60Z', '#f7b9e6') + D('M50 54Q66 14 87 22Q95 40 81 54Q91 72 79 84Q59 88 50 60Z', '#f7b9e6') + C(47, 16, 10.5, '#8a3fc0') +
      ball(47, 57, 29, 32, '#a457dc', '#7a34ac') + ball(47, 65, 23, 24, SKIN, TAN) + D('M23 60Q27 40 47 42Q67 40 71 60Q57 58 49 48Q39 58 23 60Z', '#a457dc', 4) + eyes(47, 63, 9.5, 8.5, 0, 0) + cheeks(47, 75, 14, 4) + laugh(47, 74, 7, 8) + crown(47, 36, 16) +
      tube('M81 72L74 92', '#fff', 3) + D('M82 45L87 56L97 58L89 66L91 78L81 72L71 77L73 66L66 57L77 55Z', GOLD, 4),
    kevin: () => ball(50, 52, 30, 36, SKIN, TAN) + D('M18 50Q12 18 38 14Q44 4 56 10Q86 10 82 50Q76 42 74 32Q62 36 56 28Q44 38 28 32Q24 42 18 50Z', '#f7d451') + eyes(50, 46, 12, 10, 0, 0) + line('M32 34L42 31M68 34L58 31', 4) + scream(50, 72, 9, 13) +
      D('M7 95L10 76H30L33 95Z', RED) + D('M93 95L90 76H70L67 95Z', RED) + D('M10 78Q6 66 11 56Q13 50 17 54Q19 47 24 52Q28 48 31 54Q33 60 32 68L36 74Q36 80 30 80H12Z', SKIN, 4) + D('M90 78Q94 66 89 56Q87 50 83 54Q81 47 76 52Q72 48 69 54Q67 60 68 68L64 74Q64 80 70 80H88Z', SKIN, 4) + line('M17 55V65M24 53V65M83 55V65M76 53V65', 3),
    snowball: () => ball(39, 63, 30, 30, SKIN2, '#87502c') + D('M10 51Q10 21 39 21Q68 21 68 51Z', BLUE) + fill('M54 26Q65 34 65 48H55Q59 36 54 26Z', BLUE2) + B(5, 43, 67, 13, GOLD, 6) + ball(39, 15, 9, 9, RED, RED2) + eyes(37, 67, 11, 9, 2, -1) + grin(38, 80, 12, 9) +
      D('M68 95L70 80H88L91 95Z', BLUE) + ball(78, 41, 17, 17, '#fff', SNOW2) + D('M69 80Q58 66 60 53Q66 46 70 56Q80 62 91 52Q98 54 95 64Q92 74 89 80Z', RED) + B(65, 77, 28, 9, '#fff', 4, 4),
    fruitcake: () => C(26, 23, 11, RED) + C(50, 19, 11, GRN) + C(74, 23, 11, RED) + D('M6 46Q6 26 26 26H74Q94 26 94 46V80Q94 91 84 91H16Q6 91 6 80Z', '#b8703a') + fill('M91.5 50V80Q91.5 88.5 84 88.5H48Q80 86 82 50Z', BROWN) + D('M6 46Q6 26 26 26H74Q94 26 94 46Q92 52 85 46Q78 38 70 42Q63 45 57 40Q50 35 43 40Q37 45 30 42Q22 38 15 46Q8 52 6 46Z', GOLD2, 4) + turn(-20, 17, 60, B(11, 54, 12, 12, BLUE, 3, 3.5)) + C(82, 61, 6, GOLD, 3.5) + C(19, 79, 6.5, GRN, 3.5) + turn(25, 81, 79, B(75, 73, 12, 12, RED, 3, 3.5)) + eyes(50, 63, 13, 12, 0, 1) + angry(50, 49, 14, 16) + frown(50, 80, 10, 3),
    stacker: () => B(14, 70, 74, 24, '#c67c3b', 12) + fill('M85.5 80Q86 91.5 74 91.5H40Q72 90 74 73H78Q85.5 74 85.5 80Z', BROWN) + spot(28, 83, 5, 4, BROWN2) + spot(52, 86, 5, 4, BROWN2) + spot(76, 82, 4, 3.5, BROWN2) + B(8, 50, 74, 24, '#e6ab66', 12) + fill('M79.5 62Q79.5 71.5 68 71.5H36Q66 70 68 53H72Q79.5 54 79.5 62Z', '#c67c3b') + spot(20, 63, 5, 4, BROWN2) + spot(46, 67, 5, 4, BROWN2) + spot(71, 63, 4, 3.5, BROWN2) + ball(53, 32, 40, 26, GING, '#b9682a') + spot(24, 25, 5, 4, BROWN2) + spot(53, 11, 6, 3.5, BROWN2) + spot(82, 28, 5, 4, BROWN2) + spot(30, 45, 5, 4, BROWN2) + spot(76, 45, 5, 4, BROWN2) + eyes(53, 27, 13, 11, 0, -2) + laugh(53, 41, 11, 12),
    ginger: () => {
      // Limbs and body are one cookie: every piece in black first, then every piece in dough on top.
      const limbs = 'M50 60L17 52M50 60L83 52M46 69L31 84M54 69L69 84', cookie = (grow, f) => line(limbs, 17 + grow, f) + line('M50 60V68', 27 + grow, f) + spot(50, 32, 27, 24, f);
      return cookie(10, K) + E(50, 32, 29.5, 26.5, K) + cookie(0, GING) + fill('M72 17Q80 37 62 53Q84 47 77 28Q76 21 72 17Z', '#b9682a') + line('M16 46l5 12M84 46l-5 12M25 79l11 9M75 79l-11 9', 4, '#fff')
        + line('M34 14q5 -6 9 0t9 0t9 0t6 1', 4, '#fff') + eyes(50, 30, 11, 9.5, 2, 0) + cheeks(50, 42, 20, 4) + laugh(50, 41, 9, 11) + C(50, 63, 4, RED, 3) + C(50, 75, 4, GRN, 3);
    },
    figgy: () => E(50, 86, 44.5, 8.5, '#fff') + D('M10 82Q6 24 50 24Q94 24 90 82Q50 96 10 82Z', BROWN2) + fill('M87.5 80Q74 86 58 87Q82 72 78 40Q89 54 87.5 80Z', '#4a2616') + D('M12 54Q16 23 50 23Q84 23 88 54Q88 70 81 70Q75 70 74 60Q72 52 64 54Q57 60 50 53Q43 60 36 54Q28 52 27 62Q26 75 19 74Q12 73 12 54Z', '#fff') + fill('M85.5 55Q85 67 81 67.5Q77 67 76 58Q80 44 72 31Q84 38 85.5 55Z', SNOW2) + holly(50, 19, 1.35) + eyes(50, 56, 13, 12, 0, 1) + angry(50, 41, 14, 16) + grin(50, 74, 13, 10),
    suet: () => tube('M24 27q-10 -5 -3 -9t0 -8M50 25q-10 -4 -3 -8t0 -7M76 27q-10 -5 -3 -9t0 -8', '#a5cf3f', 5) + D('M16 32L84 28Q93 28 93 38L95 76Q96 86 88 86Q83 86 82 90Q80 96 74 94Q69 93 68 88H32Q31 94 25 94Q19 94 18 89Q6 90 6 78L8 42Q8 33 16 32Z', '#e4dd9c') + fill('M90.5 40L92.5 76Q93 83.5 87 83.5Q81 84 79.5 89Q77 94 74 92Q71 90 70 85.5H46Q78 82 80 58L82 31Q90 30 90.5 40Z', '#c2b866') + [[20, 44, 4], [82, 46, 4.5], [18, 74, 4.5], [84, 72, 3.5], [51, 38, 3.5], [30, 82, 3]].map(([x, y, r], i) => spot(x, y, r, r * .8, i % 2 ? BROWN : '#6f7d2a')).join('') + eyes(50, 55, 14, 12, 0, 4) + fill('M22 52Q26 41 36 41Q46 41 50 52ZM50 52Q54 41 64 41Q74 41 78 52Z', '#a5cf3f') + line('M25 52H47M53 52H75', 4) + D('M34 76q8 -8 16 0t16 0', 'none', 4.5) + D('M52 79Q51 92 58 92Q65 92 64 77Z', PINK, 3.5),
    candycane: () => D('M6 50A44 44 0 0 1 94 50A18 18 0 0 1 58 50A8 8 0 0 0 42 50V94H6Z', '#fff') + [196, 238, 280, 322].map(a => { const p = (r, t) => `${50 + r * Math.cos(t * Math.PI / 180)} ${50 + r * Math.sin(t * Math.PI / 180)}`; return fill(`M${p(41.5, a)}A41.5 41.5 0 0 1 ${p(41.5, a + 19)}L${p(10.5, a + 38)}A10.5 10.5 0 0 0 ${p(10.5, a + 12)}Z`, RED); }).join('') + fill('M62 57H90A15.5 15.5 0 0 1 62 57ZM8.5 88L39.5 81V91.5H8.5Z', RED) + eyes(24, 58, 9, 10, 2, 0) + angry(24, 45, 9, 11) + grin(24, 71, 9, 8),
    treestar: () => D('M50 60L22 91Q30 97 37 91Q43 98 50 92Q57 98 63 91Q70 98 78 92Z', PINE) + D('M50 6L63 32L94 36L71 57L77 88L50 73L23 88L29 57L6 36L37 32Z', GOLD) + fill('M88 37.5L68.5 56L73.5 83L50 70Q68 62 63 35Z', GOLD2) + eyes(50, 44, 11, 11, 0, 0) + laugh(50, 58, 9, 10) + cheeks(50, 58, 17, 4),
    coal: () => D('M9 60L18 30L40 11L70 14L90 38L93 68L74 92L30 93Z', COAL) + fill('M20 31L41 14L68 17L48 33Z', '#6a6a78') + fill('M90 42L90 67L73 89L56 90Q80 76 84 36Z', '#1f1f26') + eyes(49, 50, 14, 12, 0, 3) + worry(49, 32, 15, 14, '#fff') + frown(49, 74, 10, 6, '#fff') + D('M27 65q-8 13 1 14q9 -1 -1 -14Z', BLUE, 3.5),
    mistletoe: () => tube('M50 14V40', PINE, 5) + [-1, 1].map(s => D(`M50 40Q${50 + s * 20} 12 ${50 + s * 44} 30Q${50 + s * 38} 56 50 48Z`, GRN) + D(`M50 46Q${50 + s * 46} 40 ${50 + s * 44} 80Q${50 + s * 22} 100 50 66Z`, PINE)).join('') + ball(25, 82, 11, 11, '#fff', SNOW2) + ball(83, 72, 11, 11, '#fff', SNOW2) + ball(67, 84, 10, 10, '#fff', SNOW2) + D('M50 14L28 6V25ZM50 14L72 6V25Z', RED) + C(50, 15, 6, RED) + ball(49, 62, 27, 27, '#fff', SNOW2) + shut(49, 57, 12, 7) + cheeks(49, 66, 18, 5) + D('M49 69Q42 63 39 72Q43 81 49 81Q55 81 59 72Q56 63 49 69Z', RED, 3.5),
    lights: () => tube('M40 17C18 6 4 26 12 44S20 62 16 68M40 17C60 7 85 7 84 28', GRN, 6) + B(28, 7, 26, 20, STEEL) + line('M30 17H52', 4) + D('M29 26H53Q70 34 69 53Q67 78 49 92Q41 97 33 92Q15 78 13 53Q12 34 29 26Z', BLUE) + fill('M66.5 53Q64 77 47 90Q41 94 35 90Q59 76 59 33Q67 42 66.5 53Z', BLUE2) + eyes(41, 45, 12, 11, 2, 2) + grin(41, 60, 11, 8) + tube('M13 66Q38 88 66 76', GRN, 6) + [[82.5, 48, 172, RED], [76, 80, 114, GOLD], [18.5, 79.5, 205, PINK]].map(([x, y, a, f]) => turn(a, x, y, B(x - 7, y + 6, 14, 10, STEEL, 2, 4) + D(`M${x} ${y - 17}Q${x + 14} ${y - 8} ${x + 12} ${y + 3}Q${x + 9} ${y + 9} ${x} ${y + 9}Q${x - 9} ${y + 9} ${x - 12} ${y + 3}Q${x - 14} ${y - 8} ${x} ${y - 17}Z`, f, 4.5))).join(''),
    shopper: () => turn(-10, 24, 24, B(11, 15, 30, 30, GRN, 3) + fill('M22 17.5h8v25h-8Z', RED)) + turn(12, 76, 24, B(67, 6, 17, 40, '#fff', 3) + fill('M69.5 14L81.5 8.5V17L69.5 23ZM69.5 31L81.5 25V34L69.5 40Z', RED)) + C(50, 29, 13, RED, 4) + spot(45, 23, 3, 3, '#fff') + tube('M34 38V22Q34 9 50 9Q66 9 66 22V38', CREAM, 4)
      + D('M13 36H87L93 94H7Z', BLUE) + fill('M75 38.5H84.5L90 91.5H72Z', BLUE2) + eye(33, 57, 14, 2, 1) + eye(66, 57, 12, -2, 1) + scream(50, 81, 16, 8.5) + D('M86 46q-9 14 0 15q9 -1 0 -15Z', '#bfe6ff', 3.5),
    sleigh: () => turn(-7, 50, 50, tube('M29 74V86M60 74V86', GOLD, 4) + tube('M9 86H71Q89 86 88 71', GOLD, 5)
      + D('M7 35Q19 26 24 40Q27 48 39 48H52Q64 46 64 31Q65 9 82 10Q95 12 93 24Q89 34 81 29Q78 27 81 23Q88 34 87 49Q85 79 58 79H35Q10 79 11 53Q11 44 7 35Z', RED) + fill('M78 42Q80 75 58 76.5H37Q68 71 71 38Z', RED2) + eye(34, 48, 13, 3, 0) + eye(60, 46, 13, 3, 0) + scream(47, 68, 13, 8)),
    train: () => D('M64 19Q59 8 71 8Q79 3 86 8Q97 9 94 19Q89 26 80 22Q69 27 64 19Z', '#fff', 4) + D('M38 28L34 10H60L56 28Z', '#2b3350') + B(30, 6, 34, 9, GOLD, 3, 4)
      + D('M24 80H76L94 95H6Z', RED) + line('M37 84L30 93M50 84V93M63 84L70 93', 4) + ball(50, 53, 36, 33, '#3d4a78', '#2b3350') + E(50, 55, 28, 25.5, GOLD, 4) + spot(50, 55, 22.5, 20, CREAM) + eyes(50, 50, 10, 10, 0, 1) + laugh(50, 62, 11, 10) + C(50, 25, 7, '#fff27a', 4),
    wisemen: () => D('M50 6L54 15L63 16L56 22.5L58 32L50 27L42 32L44 22.5L37 16L46 15Z', GOLD, 4)
      + D('M6 48Q5 84 24 84Q42 84 41 48Z', COAL) + ball(23, 48, 17, 17, SKIN2, BROWN) + D('M6 41Q3 19 23 19Q44 19 41 41Q23 33 6 41Z', BLUE) + line('M13 36Q16 25 28 22', 3.5) + C(21, 32, 5, RED, 3.5) + eyes(18.5, 48, 6.5, 7, 0, -1.5)
      + D('M59 48Q58 84 76 84Q95 84 94 48Z', GING) + ball(77, 48, 17, 17, TAN, GING) + D('M59 41L62 19H91L94 41Q77 34 59 41Z', PINE) + line('M62 31Q77 25 91 31', 4, GOLD) + eyes(81.5, 48, 6.5, 7, 0, -1.5)
      + ball(50, 67, 18, 18, SKIN, TAN) + D('M32 69Q40 77 50 73Q60 77 68 69Q70 95 50 95Q30 95 32 69Z', '#fff', 4) + crown(50, 58, 17) + eyes(50, 66, 7.5, 7.5, 0, -2) + laugh(50, 80, 6, 7),
    regifter: () => D('M30 28Q8 32 8 18Q10 6 30 28ZM30 28Q32 2 46 7Q56 16 30 28Z', GOLD) + B(10, 40, 80, 53, GRN) + fill('M79 44H87.5V90.5H50Q78 86 79 44Z', PINE) + fill('M24 42H36V90.5H24Z', GOLD) + B(5, 27, 90, 17, GRN) + fill('M24 29.5H36V41.5H24Z', GOLD) + C(30, 27, 6, GOLD)
      + eyes(56, 60, 14, 11, 5, 1) + D('M31 59Q30 47 42 47Q54 47 53 59ZM59 59Q58 47 70 47Q82 47 81 59Z', GRN, 3.5) + line('M39 77Q48 83 57 76', 4.5)
      + turn(-12, 78, 82, D('M65 84L71 75H93V93H71Z', CREAM, 4) + line('M76 80L87 88M87 80L76 88', 4, RED)),
    mystery: () => B(20, 26, 60, 40, K) + eyes(50, 43, 13, 11, 0, -2) + B(17, 53, 66, 42, '#7d4bd1') + fill('M72 55.5H80.5V92.5H60Q72 84 72 55.5Z', '#5a2fa8')
      + line('M41 68Q41 60 50 60Q60 60 59 68Q58 73 50 75V79', 13) + line('M41 68Q41 60 50 60Q60 60 59 68Q58 73 50 75V79', 5.5, GOLD) + C(50, 88, 4, GOLD, 3.5)
      + turn(-9, 50, 24, D('M50 20Q28 21 29 9Q42 4 50 20Q58 4 69 10Q71 21 50 20Z', RED) + B(11, 18, 78, 14, '#a57bf5')),
    bandits: () => D('M50 50Q41 38 50 32Q47 17 60 18Q66 5 76 12Q89 8 90 23Q97 29 94 42Q96 52 93 58Z', BROWN2) + ball(72, 52, 22, 27, SKIN, TAN) + D('M52 44Q73 36 94 44V56Q84 62 73 55Q62 62 52 56Z', COAL, 4) + eyes(76, 50, 8.5, 7.5, -2, 1) + grin(76, 66, 9, 8)
      + ball(29, 68, 24, 25, SKIN, TAN) + D('M6 57Q5 30 29 30Q53 30 52 57Z', STEEL) + B(5.5, 48, 49, 12, COAL, 6) + D('M7 61H52V72Q41 78 29 71Q17 78 7 72Z', COAL, 4) + eyes(29, 67, 9, 8, 2, 0) + grin(29, 80, 11, 8) + fill('M31 82h5v4h-5Z', GOLD),
    luther: () => D('M7 95Q6 68 32 68H68Q94 68 93 95Z', '#35c0d6') + D('M34 70L50 92L66 70Z', '#e8935a', 4) + [20, 80].map(x => [[0, -6], [5.7, -2], [3.5, 5], [-3.5, 5], [-5.7, -2]].map(([a, b]) => spot(x + a, 83 + b, 4, 4, '#fff')).join('') + spot(x, 83, 3, 3, RED)).join('') + ball(50, 44, 31, 35, '#ee9a5c', '#c96f37') + D('M19 42Q10 5 50 5Q90 5 81 42Q75 34 74 22Q50 15 26 22Q25 34 19 42Z', '#c4c8d2')
      + D('M20 38H46L45 47Q43 56 33 56Q21 56 20 38ZM54 38H80Q79 56 67 56Q57 56 55 47Z', COAL) + line('M45 40H55', 5) + line('M27 46l6 -4M62 46l6 -4', 4, '#fff') + line('M29 28L43 31M71 28L57 31', 5, '#777c8c') + ball(50, 56, 6, 7, '#f0574a', '#c93a30') + frown(50, 67, 11, 3),
    leglamp: () => D('M37 40H65Q67 62 58 80L43 80Q35 58 37 40Z', '#f2c288') + line('M39 50L60 67M39 61L55 76M63 50L41 67M62 61L45 76', 3, BROWN) + D('M41 77Q51 82 59 75Q66 86 81 88Q86 94 77 95H64Q56 93 50 87L48 95H40Z', COAL)
      + D('M30 5H70L92 40H8Z', '#ffd75e') + fill('M65 7.5H68.6L87 37.5H72Z', GOLD2) + D('M8 40H92V45Q87 54 81 46Q75 55 69 46Q63 55 56.5 46Q50 55 43.5 46Q37 55 31 46Q25 55 19 46Q13 54 8 45Z', RED, 4) + eyes(50, 19, 11, 9, 0, 1) + smile(50, 30, 8, 2.5),
    brickle: () => D('M12 96Q10 76 50 76Q90 76 88 96Z', GRN) + ball(50, 56, 33, 33, SKIN2, BROWN) + hat(46, 37, 29) + eyes(50, 51, 12, 10, 0, 0) + ball(50, 61, 7, 6, '#c47f4f', BROWN2) + grin(50, 69, 16, 12) + D('M50 65Q38 59 25 69Q36 76 50 71Q64 76 75 69Q62 59 50 65Z', '#2a1c17', 3),
    bbgun: () => turn(-40, 50, 50,
      line('M36 58Q38 77 52 74Q62 71 57 58', 5) + B(58, 50, 32, 10, BROWN, 4) + B(56, 40, 48, 11, STEEL, 3) + B(101, 39, 10, 13, '#ff8a24', 3) + line('M94 39V33', 5)
      + D('M0 36Q16 40 38 39V58Q28 60 20 64L3 71Q-3 54 0 36Z', GING) + fill('M35 51V56Q26 58 18 62L5 68L4 63Q16 59 22 54Z', BROWN) + B(35, 38, 24, 21, STEEL, 4) + fill('M39 42H55V46H39Z', '#8f98b5'))
      + eyes(27, 69, 9.5, 9, 2, -2) + smile(28, 81, 5, 2.5),
  };
  // An unknown racer shows a question mark, never another racer's face.
  const draw = key => A[key] ? A[key]() : C(50, 50, 40, CREAM) + `<text x="50" y="69" text-anchor="middle" font-size="56" font-family="Lilita" fill="${K}">?</text>`;
  // The white edge of the sticker: the same drawing, all white and a little fatter. It keeps red racers readable on red cards.
  const edge = s => s.replace(/(fill|stroke)="(?!none)[^"]*"/g, '$1="#fff"').replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${+w + 7}"`);
  const sticker = key => { const s = draw(key); return `<g>${edge(s)}</g>${s}`; };
  // Pass power when a racer is using someone else's power, to add that racer as a badge in the corner.
  window.art = (key, power = key) => `<svg class="art" viewBox="-4 -4 108 108" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${sticker(key)}${power === key ? '' : `<g transform="translate(56 56) scale(.46)">${C(50, 50, 58, CREAM, 8)}${draw(power)}</g>`}</svg>`;
  window.star = () => `<svg class="starspot" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6L62 37L95 39L69 60L78 93L50 74L22 93L31 60L5 39L38 37Z" fill="${GOLD}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/></svg>`;
  // Redraws a screen by changing only what differs, so nothing already showing pops in again.
  const patch = (a, b) => {
    if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; }
    for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
    for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
    patchChildren(a, b);
  };
  const patchChildren = (a, b) => {
    const old = [...a.childNodes], now = [...b.childNodes];
    now.forEach((n, i) => { const o = old[i]; if (!o) a.append(n); else if (o.nodeName !== n.nodeName) o.replaceWith(n); else patch(o, n); });
    old.slice(now.length).forEach(o => o.remove());
  };
  window.redraw = (el, html) => { const t = document.createElement('template'); t.innerHTML = html; patchChildren(el, t.content); };
  // Title: every letter bounces, and the S wears a Santa hat.
  window.logo = () => {
    const word = (w, o) => `<span>${[...w].map((c, i) => `<b class="${'?!'.includes(c) ? 'pop' : ''}" style="--y:${[0, -.07, .05, -.04, .06, -.03][(i + o) % 6]}em;--r:${[-7, 5, -4, 7, -6, 4][(i + o) % 6]}deg;--d:${(i + o) * .12}s">${c}${o + i === 0 ? `<svg viewBox="0 0 100 70" class="hat" stroke-linejoin="round">${hat(42, 60, 34)}</svg>` : ''}</b>`).join('')}</span>`;
    return `<div class="logo" role="img" aria-label="Sleigh What?!">${word('SLEIGH', 0)}${word('WHAT?!', 2)}</div>`;
  };
  // A player's name on a gift tag, in their color.
  window.tag = (p, cls = '') => `<b class="tag ${cls}" style="--c:${p.color}"><span>${esc(p.name)}</span></b>`;
  // Shrinks names that are too wide for their space, down to 65%. Only past that do they end in "…".
  window.fitTags = () => {
    for (const t of document.querySelectorAll('.tag')) {
      const s = t.firstElementChild; t.style.fontSize = ''; const full = parseFloat(getComputedStyle(t).fontSize);
      for (let k = .95; k > .64 && s.scrollWidth > s.clientWidth; k -= .05) t.style.fontSize = (full * k).toFixed(1) + 'px';
    }
  };
  window.document?.fonts.ready.then(() => window.fitTags());
  // A snowdrift to stand things on. The seed changes its shape. Stretch it with CSS.
  window.drift = (seed = 0, fill = 'var(--snow)', shade = 'var(--ice)') => {
    const at = (i, o) => 34 + 16 * Math.sin(i * 1.3 + seed) + 9 * Math.sin(i * 2.9 + seed * 2) + o;
    const d = o => { let s = `M0 100V${at(0, o).toFixed(1)}`; for (let i = 0; i < 8; i++) s += `C${i * 125 + 50} ${at(i, o).toFixed(1)} ${i * 125 + 75} ${at(i + 1, o).toFixed(1)} ${(i + 1) * 125} ${at(i + 1, o).toFixed(1)}`; return s + 'V100Z'; };
    return `<svg class="drift" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d(0)}" fill="${shade}"/><path d="${d(14)}" fill="${fill}"/></svg>`;
  };
  window.artKeys = Object.keys(A);
  window.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.die = (n, cls = '') => { const p = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n]; return `<svg class="die ${cls}" viewBox="0 0 100 100"><rect x="5" y="5" width="90" height="90" rx="20" fill="#fff" stroke="#111" stroke-width="8"/>${p.map(i => `<circle cx="${26 + (i % 3) * 24}" cy="${26 + Math.floor(i / 3) * 24}" r="9.5" fill="#111"/>`).join('')}</svg>`; };
  // A spiky starburst behind big moments.
  window.starburst = (fill = '#d7192d') => { let d = ''; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 31 : 45 + (i * 7 % 5); d += `${i ? 'L' : 'M'}${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`; } return `<svg class="starburst" viewBox="0 0 100 100"><path d="${d}Z" fill="${fill}" stroke="#111" stroke-width="2" stroke-linejoin="round"/></svg>`; };
})();
