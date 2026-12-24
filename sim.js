// Balance check: node sim.js [races]
const { Game, bot, TRACKS } = require('./engine'); const { R } = require('./racers');
const N = +process.argv[2] || 6000, out = {}, info = [];
for (const n of [12, 8, 5]) {
  const s = Object.fromEntries(Object.keys(R).map(k => [k, { pts: 0, win: 0, c: 0 }])); let ms = 0, turns = 0, stuck = 0, choices = 0;
  for (let i = 0; i < N; i++) {
    const g = new Game(); for (let k = 0; k < n; k++) g.addPlayer('p' + k, 'P' + k);
    g.raceNo = i % 3; g.map = Math.floor(i / 3) % TRACKS.length; g.deal(); for (const p of g.players) g.pick(p.id, g.hands[p.id][g.rand(g.hands[p.id].length)]);
    g.reveal(); g.startRace(); let a = 0;
    while (g.phase === 'race' && a++ < 3000) { const c = g.current().pid; const m = bot(g, c); if (!g.act(c, ...m)) throw Error('illegal ' + m + ' ' + JSON.stringify(g.race.racers[c])); choices++; for (const r of Object.values(g.race.racers)) if (!Number.isInteger(r.pos) || r.pos < 0 || r.pos > 30) throw Error('bad pos'); }
    if (g.phase === 'race' || g.race.places.length < g.race.pay.length) stuck++;
    ms += g.race.events.reduce((t, e) => t + e.ms, 0); turns += g.race.turnNo;
    for (const p of g.players) { const k = g.picks[p.id]; s[k].pts += p.score; s[k].c++; if (g.race.places[0] === p.id) s[k].win++; }
  }
  const mean = Object.values(s).reduce((t, x) => t + x.pts, 0) / Object.values(s).reduce((t, x) => t + x.c, 0);
  for (const k in s) (out[k] ||= {})[n] = (s[k].pts / s[k].c / mean).toFixed(2), out[k]['win' + n] = (100 * s[k].win / s[k].c).toFixed(1) + '%';
  info.push(`${n} players: stuck ${stuck}, turns ${(turns / N).toFixed(0)}, animation ${(ms / N / 60000).toFixed(1)} min, taps ${(choices / N).toFixed(0)}`);
}
console.log(info.join('\n')); console.table(Object.fromEntries(Object.entries(out).sort((a, b) => b[1][12] - a[1][12])));
