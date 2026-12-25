// The TV during a race: racers on the track, whose turn it is, the strip of players and the pop-ups.
// Up to two racers on a space both show their names, one above and one below. In a bigger crowd each
// racer stands on a disc in their player's color, and only the one whose turn it is shows a name.
function place() {
  const g = {}; for (const r of S.race.racers) (g[pos[r.pid]] ||= []).push(r.pid);
  for (const [p, all] of Object.entries(g)) {
    const [x, y] = pts[p], n = all.length, ids = [...all.filter(id => id !== cur), ...all.filter(id => id === cur)], here = all.includes(cur);
    const rest = n > 2 && here ? n - 1 : n, cols = rest <= 1 ? 1 : rest <= 4 ? 2 : rest <= 6 ? 3 : 4, rows = Math.ceil(rest / cols), sc = n === 1 ? 1 : n === 2 ? .8 : rest <= 4 ? .66 : .56, dx = n === 2 ? 66 : rest <= 4 ? 56 : 46, dy = 46;
    ids.forEach((id, i) => {
      const el = document.getElementById('t' + id); if (!el) return; const mine = id === cur, front = mine && n > 2, row = Math.floor(i / cols), inRow = Math.min(cols, rest - row * cols);
      el.style.left = x + (front ? 0 : (i % cols - (inRow - 1) / 2) * dx) + 'px';
      el.style.top = y - 4 + (front ? 38 : (row - (rows - 1) / 2) * dy - (n > 2 && here ? 22 : 0) + (n === 2 ? Math.max(0, 232 - y) : 0)) + 'px';
      el.style.setProperty('--s', mine ? (n > 2 ? .85 : 1) : sc); el.style.zIndex = mine ? 12 : n === 2 ? 13 : 5 + row;
      el.classList.toggle('cur', mine); el.classList.toggle('crowd', n > 2 && !mine); el.classList.toggle('up', n === 2 && i === 0);
    });
  }
}
let shownTurn = '';
function nowPanel() {
  const r = RC(cur), box = $('.now'); if (!r || !box) return; const p = P(cur), text = r.info.text, turn = S.raceNo + cur;
  box.className = 'now card' + (turn !== shownTurn ? ' new' : ''); shownTurn = turn;
  box.innerHTML = art(r.card, r.key) + `<div class="say"><h2>${tag(p)}<span class="big">${r.card !== r.key ? esc(r.cardName) + ' as ' : ''}${esc(r.info.name)}</span></h2><p class="${text.length < 62 ? 'short' : ''}">${esc(text)}</p></div><div class="fuse"><div id="timer"></div></div>`;
  document.querySelectorAll('.pc').forEach(e => e.classList.toggle('cur', e.dataset.p === cur));
}
const status = r => { const i = S.race.places.indexOf(r.pid); return i >= 0 ? ord(i + 1) + '!' : r.skip ? 'Skips next' : r.pos ? 'Space ' + pos[r.pid] : 'At start'; };
const starTag = n => n ? `<u>${star()}<b>${n}</b></u>` : '';
const FLAG = `<svg class="flag" viewBox="0 0 60 100" aria-hidden="true"><path d="M8 6V98" stroke="#111" stroke-width="7" stroke-linecap="round"/><path d="M8 8H56V44H8Z" fill="#fff" stroke="#111" stroke-width="5" stroke-linejoin="round"/><path d="M10 10h15v11H10zM40 10h14v11H40zM25 21h15v11H25zM10 32h15v10H10zM40 32h14v10H40z" fill="#111"/></svg>`;
function strip() {
  const n = S.race.order.length;
  $('.strip').innerHTML = `<div class="ground">${drift(2)}</div><div class="line ${n <= 4 ? 'few' : n <= 8 ? 'some' : 'many'}">${S.race.order.map(id => { const r = RC(id), done = S.race.places.includes(id); return `<div class="pc ${done ? 'done' : r.skip ? 'skips' : ''}" data-p="${id}">${done ? FLAG : ''}${art(r.card, r.key)}<div class="post"><i class="name">${tag(P(id))}</i><span class="racer">${esc(r.cardName)}</span><em>${status(r)}</em></div>${starTag(r.stars)}</div>`; }).join('')}</div>`;
  // A full house of very long names gets slightly smaller tags, so none are cut off.
  const line = $('.line'), wide = () => [...line.children].reduce((w, c) => w + c.offsetWidth, 0) > line.clientWidth;
  for (let f = 19; f > 15 && wide(); f--) line.style.setProperty('--tag', f + 'px');
}
const raceScreen = s => `<div class="top"><div class="now card"></div><div class="dieBox"></div><div class="raceNo"><b class="big">Race ${s.raceNo} of ${s.races}</b><small>${esc(s.track.name)}</small><div class="pay">${s.race.pay.map((n, i) => `<span>${ord(i + 1)}<b>${n} pt${n === 1 ? '' : 's'}</b></span>`).join('')}</div></div></div>${board()}${s.race.racers.map(r => `<div class="tok" id="t${r.pid}">${starburst(P(r.pid).color)}<s style="background:${P(r.pid).color}"></s>${art(r.card)}<i class="name">${tag(P(r.pid))}</i></div>`).join('')}<div class="strip"></div>`;
// ---------- pop-ups. Each returns one element.
// A stripe across the screen. Good news has soft scalloped edges, bad news has jagged ones.
const stripe = (h, bad, fill, shade) => {
  const W = 3200, step = bad ? 64 : 128, n = W / step, e = i => bad ? [0, 34, 8, 44, 14, 30][i % 6] : 0; let d = `M0 ${20 + e(0)}`;
  for (let i = 1; i <= n; i++) d += bad ? `L${i * step} ${20 + e(i)}` : `q${step / 2} -34 ${step} 0`;
  d += `V${h - 20}`; for (let i = n - 1; i >= 0; i--) d += bad ? `L${i * step} ${h - 20 - e(i + 3)}` : `q${-step / 2} 34 ${-step} 0`;
  return `<svg class="stripe" viewBox="0 -20 ${W} ${h + 40}" style="height:${h + 40}px" aria-hidden="true"><path d="${d}Z" fill="${fill}" stroke="#fff" stroke-width="26" stroke-linejoin="round"/><path d="${d}Z" fill="${shade}"/><path d="${d}Z" fill="${fill}" transform="translate(0 ${h * .06}) scale(1 .88)"/></svg>`;
};
// Where a pop-up of this height goes so the racer it's about stays in view.
const clear = (id, h) => { const y = pts[pos[id]]?.[1] ?? 236; return Math.round(y <= 440 ? Math.min(y + 92, 885 - h) : Math.max(15, Math.min(190, y - 85 - h))); };
const sentence = t => { t = String(t).toLowerCase(); return esc(t[0].toUpperCase() + t.slice(1)); };
const fitTo = (t, width, max) => Math.round(Math.min(max, width / (String(t).length * .53)));
const hit = (id, bad, fall, title, inner) => `<div class="boom hit ${bad ? 'bad' : 'good'} ${fall ? 'fall' : ''}" style="top:${clear(id, 340)}px">${bad ? stripe(340, true, '#c8102e', '#8a0b1c') : stripe(340, false, '#0f6b45', '#0a4f33')}<div class="hero">${art(face(id))}${tag(P(id))}</div><div class="say"><h1 class="big" style="font-size:${fitTo(title, 1010, 168)}px">${sentence(title)}</h1>${inner}</div></div>`;
const bank = (cls, top, title, small) => `<div class="boom bankUp ${cls}">${drift(5)}<div class="onSnow">${top}</div><p class="big">Race ${S.raceNo}</p><h1 class="big" style="font-size:${fitTo(title, 1350, 150)}px">${esc(title)}</h1>${small ? `<p>${small}</p>` : ''}</div>`;
const RAYS = `<svg class="rays" viewBox="-100 -100 200 200" aria-hidden="true"><path d="${[...Array(12)].map((_, i) => { const p = a => `${(150 * Math.cos(a * Math.PI / 12)).toFixed(1)} ${(150 * Math.sin(a * Math.PI / 12)).toFixed(1)}`; return `M0 0L${p(i * 2)}L${p(i * 2 + 1)}Z`; }).join('')}"/></svg>`;
const POP = {
  burst: (e, bad) => hit(e.pid, bad, /TRIP|DENSE|SPLAT|TRAP|PUDDING|RICOCHET|CRUMBLED/.test(e.title), e.title, `<p>${esc(e.sub)}</p>`),
  intro: e => bank('popIntro', S.race.order.map(id => art(face(id))).join(''), e.name + '!', ''),
  map: why => bank('popMap', mini(S.track), S.track.name + '!', why),
  finish: e => { const pay = S.race.pay[e.place - 1]; return `<div class="boom finish p${e.place}">${RAYS}<h1 class="big">${ord(e.place)} place!</h1>${drift(1)}${art(face(e.pid))}<p>${tag(P(e.pid))}${pay ? `<b class="big">+${pay} point${pay > 1 ? 's' : ''}</b>` : ''}</p></div>`; },
  duel: e => {
    const side = (id, d) => `<div class="side ${e.win === id ? 'won' : 'lost'}">${art(face(id))}<div>${die(d, 'roll')}${tag(P(id))}</div></div>`;
    return `<div class="boom duel" style="top:${clear(e.a, 440)}px"><i style="background:${P(e.a).color}"></i><i style="background:${P(e.b).color}"></i><h1 class="big">Snowball duel!</h1><div class="duo">${side(e.a, e.da)}${side(e.b, e.db)}</div><p>${esc(P(e.win).name)} wins and moves 2</p></div>`;
  },
  luther: (e, win) => hit(e.pid, !win, false, `Finish ${ord(e.place)}?`, `<p>${win ? `A 6! ${esc(P(e.pid).name)} finishes ${ord(e.place)}!` : `${esc(P(e.pid).name)} needed a 6`}</p>`).replace(/<\/div>$/, die(e.face, 'roll') + '</div>'),
};
// A speech bubble by a racer, above them, or below when they're near the top of the track.
function float(id, text) {
  const k = document.getElementById('t' + id); if (!k) return; view.querySelectorAll(`.float[data-p="${id}"]`).forEach(f => f.remove());
  const f = document.createElement('div'), x = parseFloat(k.style.left), y = parseFloat(k.style.top), under = y < 300, at = Math.max(170, Math.min(1430, x)); text = String(text);
  f.className = 'float' + (under ? ' under' : ''); f.dataset.p = id; f.textContent = text[0].toUpperCase() + text.slice(1);
  f.style.left = at + 'px'; f.style.top = y + (under ? 84 : -62) + 'px'; f.style.setProperty('--x', x - at + 'px'); view.append(f); setTimeout(() => f.remove(), 1700);
}
