// TV screens for the racer reveal, race results and final scores.
{ // a block, so these names can't clash with the other screens' files
// Scenery is drawn in stage coordinates and runs past the edges, so it still fills a TV that isn't 16:9.
const hill = (y, seed, amp = 12, fill = 'var(--snow)', shade = 'var(--ice)') => {
  const at = x => y + amp * Math.sin(x / 190 + seed) + amp * .5 * Math.sin(x / 83 + seed * 2);
  const d = o => { let s = `M-1000 2000V${(at(-1000) + o).toFixed(1)}`; for (let x = -960; x <= 2600; x += 40) s += `L${x} ${(at(x) + o).toFixed(1)}`; return s + 'V2000Z'; };
  return `<path d="${d(0)}" fill="${shade}"/><path d="${d(12)}" fill="${fill}"/>`;
};
const firs = list => list.map(([x, y, h]) => `<path fill="var(--ground2)" d="M${x} ${y - h}l${h * .2} ${h * .36}h${-h * .09}l${h * .19} ${h * .32}h${-h * .1}l${h * .2} ${h * .34}h${-h * .8}l${h * .2} ${-h * .34}h${-h * .1}l${h * .19} ${-h * .32}h${-h * .09}Z"/>`).join('');
const scene = inner => `<svg class="res-scene" viewBox="0 0 1600 900" aria-hidden="true">${inner}</svg>`;
const label = p => `<span class="rtag">${tag(p)}</span>`; // the wrapper gives a tag its lower edge, which shows on snow and gold

// How big everything is for each number of racers: a = drawing, y = top of the first row, g = tag, n = racer name, t = power, w = column.
const LINEUP = [
  [2, { a: 460, y: 126, g: 48, n: 64, t: 37, w: 700 }], [3, { a: 440, y: 134, g: 42, n: 54, t: 33, w: 480 }],
  [4, { a: 360, y: 180, g: 37, n: 44, t: 30, w: 360 }], [5, { a: 300, y: 214, g: 33, n: 38, t: 28, w: 290 }],
  [6, { a: 212, y: 108, g: 28, n: 36, t: 25, w: 480 }], [8, { a: 208, y: 110, g: 26, n: 32, t: 23, w: 362 }],
  [10, { a: 196, y: 110, g: 25, n: 28, t: 21.5, w: 290 }], [12, { a: 190, y: 108, g: 23, n: 25, t: 20.5, w: 246 }],
];
SCREENS.reveal = s => {
  const m = s.lineup.length, z = (LINEUP.find(([most]) => m <= most) || LINEUP.at(-1))[1], two = m > 5, back = two ? Math.floor(m / 2) : m, pitch = 394;
  const one = (l, i) => `<div class="rv" style="animation-delay:${(i * Math.min(.16, .9 / m)).toFixed(2)}s"><i></i>${art(l.key)}${label(P(l.pid))}<h3 class="big">${esc(l.name)}</h3><p>${esc(l.text)}</p></div>`;
  const row = (list, r) => `<div class="rvrow" style="top:${z.y + r * pitch}px">${list.map((l, i) => one(l, i + r * back)).join('')}</div>`;
  const line = z.y + z.a - 34;
  return scene(firs([[-240, line + 30, 420], [40, line + 30, 330], [330, line + 30, 230], [800, line + 30, 270], [1270, line + 30, 240], [1530, line + 30, 350], [1820, line + 30, 430]]) + (two ? hill(line, 1, 9, '#dfebf3', '#c3d8e6') + hill(line + pitch, 3, 9) : hill(line, 1, 12)))
    + `<div class="rvs" style="--a:${z.a}px;--g:${z.g}px;--n:${z.n}px;--t:${z.t}px;--w:${z.w}px">${row(s.lineup.slice(0, back), 0)}${two ? row(s.lineup.slice(back), 1) : ''}</div>`
    + `<div class="head"><h1 class="big">Who's going to win?</h1><p>Predict on your phone.<br>2 points if you're right.</p></div><div class="foot"><span>${s.ready.length} of ${m} predictions in</span><button class="btn" data-h="advance">Start the race</button></div>`;
};

const scores = s => [...s.players].sort((a, b) => b.score - a.score);
// Everyone's overall score, best first, with what the last race added. Equal scores share a rank.
const scoreTable = (s, title) => {
  const n = s.players.length, size = n <= 3 ? 'big3' : n <= 6 ? 'mid' : n <= 9 ? 'small' : 'tiny';
  const gained = id => s.results?.find(r => r.pid === id)?.gained || [];
  return `<div class="table ${size}"><h2 class="big">${title}</h2>${scores(s).map(p => `<div class="tr"><span class="rk">${1 + s.players.filter(o => o.score > p.score).length}</span><div class="mn"><span class="nm2">${label(p)}</span><span class="why">${gained(p.id).map(g => `<span class="${g.pts < 0 ? 'lost' : ''}"><b>${g.pts < 0 ? '−' : '+'}${Math.abs(g.pts)}</b> ${esc(g.why)}</span>`).join(' ')}</span></div><span class="sc">${p.score}</span></div>`).join('')}</div>`;
};
SCREENS.results = s => {
  const ids = s.race.places.slice(0, s.race.pay.length), n = s.race.pay.length, left = s.races - s.raceNo;
  const step = i => { const id = ids[i]; return id === undefined ? '' : `<div class="step s${i + 1}" style="animation-delay:${((ids.length - 1 - i) * .22).toFixed(2)}s">${art(face(id))}<div class="block"><span class="big rank">${ord(i + 1)}</span>${label(P(id))}<small>${esc(RC(id)?.cardName || '')}</small><span class="big pts">+${s.race.pay[i]} point${s.race.pay[i] === 1 ? '' : 's'}</span></div></div>`; };
  return scene(firs([[-200, 800, 480], [70, 790, 400], [860, 860, 330], [1130, 880, 230], [1420, 890, 300], [1720, 900, 400]]) + `<path fill="var(--ice)" d="M-1000 2000V750C-300 700 200 742 480 738S760 790 860 856S1100 884 2600 884V2000Z"/><path fill="var(--snow)" d="M-1000 2000V766C-300 714 200 756 480 752S750 804 850 868S1100 896 2600 896V2000Z"/>`)
    + `<div class="podium p${n}">${(n > 2 ? [1, 0, 2, 3] : n === 2 ? [0, 1] : [0]).map(step).join('')}</div>`
    + `<div class="head"><h1 class="big">Race ${s.raceNo} results</h1></div>${scoreTable(s, 'Overall score')}<div class="foot"><button class="btn" data-h="advance">Next race</button><span>${left} race${left === 1 ? '' : 's'} to go</span></div>`;
};

// How big the champions are for each number of them: a = drawing, g = tag, w = column, per = how many fit in a row.
const CHAMPS = [[1, { a: 570, g: 84, w: 860, per: 1 }], [2, { a: 410, g: 50, w: 420, per: 2 }], [4, { a: 285, g: 40, w: 400, per: 2 }], [6, { a: 245, g: 34, w: 275, per: 3 }], [9, { a: 165, g: 30, w: 275, per: 3 }], [12, { a: 168, g: 25, w: 205, per: 4 }]];
const rays = () => { let d = ''; for (let i = 0; i < 16; i++) { const p = o => `${Math.round(500 + 2600 * Math.cos((i + o) * Math.PI / 8))} ${Math.round(500 + 2600 * Math.sin((i + o) * Math.PI / 8))}`; d += `M500 500L${p(0)}L${p(.5)}Z`; } return `<path fill="var(--ground2)" d="${d}"/>`; };
SCREENS.final = s => {
  const rank = scores(s), top = rank.filter(p => p.score === rank[0].score), n = top.length, z = (CHAMPS.find(([most]) => n <= most) || CHAMPS.at(-1))[1], rows = Math.ceil(n / z.per);
  const feet = r => 796 - z.g * 1.1 - 26 - r * (z.a + z.g * 1.1 + 6), back = Array.from({ length: Math.max(0, rows - 1) }, (_, i) => hill(feet(rows - 1 - i), 4 + i, 9, '#dfebf3', '#c3d8e6')).join('');
  // Someone who joined after the last race started has no racer, so they get a star.
  return scene(rays() + back + hill(feet(0), 2, 12)) + `<div class="champs" style="--a:${z.a}px;--g:${z.g}px;--w:${z.w}px"><h1 class="big" style="font-size:${n > 1 ? 74 : 90}px">${n > 1 ? 'Christmas co-champions!' : 'Christmas champion!'}</h1><div class="in">${top.map((p, i) => `<div class="ch" style="animation-delay:${(i * Math.min(.18, .9 / n)).toFixed(2)}s">${face(p.id) ? art(face(p.id)) : star()}${label(p)}</div>`).join('')}</div></div>${scoreTable(s, 'Final scores')}<div class="foot"><button class="btn" data-h="advance">Play again</button></div>`;
};
}
