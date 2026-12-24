// Fast checks on the rules engine. Run everything with: npm test
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { Game, bot, FIN, TRACKS, payout } = require('../engine');
const { R } = require('../racers');

function race(keys, positions = []) {
  const g = new Game();
  keys.forEach((k, i) => { g.addPlayer('p' + i, 'P' + i); g.picks['p' + i] = k; });
  g.shuffle = a => a.slice();
  g.raceNo = 1; g.phase = 'reveal'; g.startRace();
  positions.forEach((p, i) => { g.race.racers['p' + i].pos = p; });
  return g;
}
const at = (g, i) => g.race.racers['p' + i];

test('every racer has a name, card color, text and drawing', () => {
  global.window = {};
  new Function('window', fs.readFileSync(path.join(__dirname, '../public/art.js'), 'utf8'))(global.window);
  assert.deepEqual([...global.window.artKeys].sort(), Object.keys(R).sort());
  for (const [k, r] of Object.entries(R)) {
    assert.ok(r.name && ['gold', 'red', 'green', 'white'].includes(r.bg), k);
    for (const n of [2, 6, 12]) assert.ok(!/undefined|NaN/.test(r.text(n)) && r.text(n).length <= 110, `${k}: ${r.text(n)}`);
  }
});
test('there are enough racers to deal two each to 12 players', () => assert.ok(Object.keys(R).length >= 24));
test('random full games always finish with legal positions', () => {
  for (let i = 0; i < 400; i++) {
    const n = 2 + (i % 11), g = new Game();
    for (let k = 0; k < n; k++) g.addPlayer('p' + k, 'P' + k);
    while (g.phase !== 'final') {
      g.deal(); g.reveal(); g.startRace();
      for (let a = 0; g.phase === 'race'; a++) {
        assert.ok(a < 3000, 'race never ends');
        const id = g.current().pid; assert.ok(g.act(id, ...bot(g, id)));
        for (const r of Object.values(g.race.racers)) assert.ok(Number.isInteger(r.pos) && r.pos >= 0 && r.pos <= FIN);
      }
      assert.equal(g.race.places.length, payout(n, g.raceNo).length);
    }
  }
});
test('Fruitcake makes whoever lands on it skip a turn', () => {
  const g = race(['santa', 'fruitcake'], [1, 4]); g.mainMove(at(g, 0), 3);
  assert.equal(at(g, 0).skip, true);
});
test('myrrh blocks every attack', () => {
  const g = race(['krampus', 'wisemen'], [2, 10]);
  for (let i = 0; i < 3; i++) { g.race.idx = 0; g.race.turnUsed = {}; g.race.step = 'start'; assert.equal(g.act('p0', 'push', 'p1'), true); assert.equal(at(g, 1).pos, 10); }
});
test('nobody shares a space with the Yeti', () => {
  const g = race(['santa', 'yeti'], [1, 4]); g.mainMove(at(g, 0), 3); g.settleYeti();
  assert.notEqual(at(g, 0).pos, at(g, 1).pos);
});
test('players can only act on their own turn', () => {
  const g = race(['santa', 'yeti']); assert.equal(g.act('p1', 'roll'), false);
});
const lobby = (n, mode) => { const g = new Game(); g.mode = mode; for (let k = 0; k < n; k++) g.addPlayer('p' + k, 'P' + k); return g; };
const playRace = g => { if (g.phase === 'pick') g.reveal(); g.startRace(); while (g.phase === 'race') { const id = g.current().pid; g.act(id, ...bot(g, id)); } };

test('teams are unique and the right size in both modes', () => {
  for (const mode of ['random', 'draft']) for (let n = 2; n <= 12; n++) {
    const g = lobby(n, mode); g.begin(); while (g.phase === 'draft') g.autoDraft();
    const all = g.players.flatMap(p => p.team);
    assert.equal(new Set(all).size, all.length); assert.ok(g.players.every(p => p.team.length === (n <= 10 ? 3 : 2)), `${mode} ${n}`);
  }
});
test('the draft order snakes', () => {
  const g = lobby(4, 'draft'); g.begin(); const o = g.draft.order;
  assert.deepEqual(o.slice(4, 8), o.slice(0, 4).reverse()); assert.deepEqual(o.slice(8), o.slice(0, 4));
});
test('drafting out of turn, or a taken or made-up racer, is refused', () => {
  const g = lobby(3, 'draft'); g.begin(); const [a, b] = g.draft.order;
  assert.equal(g.draftPick(b, 'yeti'), false); assert.equal(g.draftPick(a, 'constructor'), false);
  assert.equal(g.draftPick(a, 'yeti'), true); assert.equal(g.draftPick(b, 'yeti'), false);
});
test('each teammate races before anyone repeats', () => {
  for (const n of [4, 12]) {
    const g = lobby(n, 'draft'); g.begin(); while (g.phase === 'draft') g.autoDraft();
    playRace(g); g.deal(); playRace(g); g.deal(); playRace(g); assert.equal(g.phase, 'final');
    for (const p of g.players) assert.equal(new Set(p.raced).size, p.team.length);
  }
});
test('someone joining mid-draft never takes racers the draft needs', () => {
  for (let n = 2; n <= 11; n++) {
    const g = lobby(n, 'draft'); g.begin(); g.autoDraft(); const err = g.addPlayer('late', 'Late');
    while (g.phase === 'draft') assert.ok(g.autoDraft());
    assert.ok(g.players.filter(p => p.id !== 'late').every(p => p.team.length === g.draft.size));
    if (!err) { assert.ok(g.player('late').team.length > 0); assert.ok(g.hands.late.length > 0); }
  }
});
const roll = (g, ...faces) => { g.d6 = () => faces.shift() ?? 3; };

test('tiles count however a racer lands on them', () => {
  let g = race(['krampus', 'santa'], [4, 7]); g.act('p0', 'push', 'p1'); // back 2 onto the +2 at 5; Krampus also reaches 5
  assert.equal(at(g, 1).pos, 7); assert.equal(at(g, 0).pos, 7);
  g = race(['krampus', 'santa'], [2, 11]); g.act('p0', 'push', 'p1'); assert.equal(at(g, 1).skip, true); // back 2 onto TRIP at 9
  g = race(['regifter', 'santa'], [7, 9]); g.act('p0', 'swap', 'p1'); assert.equal(at(g, 0).skip, true);
  g = race(['santa', 'yeti'], [1, 10]); g.mainMove(at(g, 0), 9); g.settleYeti(); assert.equal(at(g, 0).skip, true); // bumped back onto TRIP
});
test('a TRIP tile works even right after skipping a turn', () => {
  const g = race(['santa', 'coal'], [6, 1]); at(g, 0).grace = true; g.mainMove(at(g, 0), 3); assert.equal(at(g, 0).skip, true);
});
test('a tile fires once per racer per action, so it cannot loop', () => {
  const g = race(['santa', 'coal'], [4, 1]); let n = 0; const old = g.landOnTiles;
  g.landOnTiles = function (l) { assert.ok(++n < 50); old.call(this, l); if (at(this, 0).pos === 7) this.relocate([[at(this, 0), 5]]); };
  g.relocate([[at(g, 0), 5]]); assert.equal(at(g, 0).pos, 5);
});
test('Kevin trips everyone who passes him, every time', () => {
  const g = race(['santa', 'kevin', 'coal'], [1, 3, 2]); g.mainMove(at(g, 0), 5); g.mainMove(at(g, 2), 6);
  assert.equal(at(g, 0).skip, true); assert.equal(at(g, 2).skip, true); assert.equal(at(g, 1).skip, false);
});
test('the Wet Bandits hold the power of the leader', () => {
  const g = race(['bandits', 'reindeer', 'yeti'], [1, 8, 3]); g.stealPower(); assert.equal(at(g, 0).key, 'reindeer');
  assert.ok(g.options('p0').some(o => o.id === 'steady'));
  at(g, 2).pos = 12; g.stealPower(); assert.equal(at(g, 0).key, 'yeti');
  at(g, 0).pos = 20; g.stealPower(); assert.equal(at(g, 0).key, 'bandits');
});
test('Luther rolls every time someone else finishes, and needs a 6', () => {
  const g = race(['santa', 'luther', 'coal', 'yeti', 'ginger'], [28, 4, 28, 12, 1]); roll(g, 5, 6);
  g.mainMove(at(g, 0), 4); assert.deepEqual(g.race.places, ['p0']);
  g.mainMove(at(g, 2), 4); assert.deepEqual(g.race.places, ['p0', 'p2', 'p1']);
});
test('Luther gets no roll when he wins himself', () => {
  const g = race(['luther', 'santa', 'coal'], [28, 4, 10]); g.mainMove(at(g, 0), 4); assert.ok(!g.race.events.some(e => e.t === 'luther'));
});
test('random mode deals everyone new racers for every race', () => {
  for (let n = 2; n <= 12; n++) for (let i = 0; i < 60; i++) {
    const g = lobby(n, 'random'); g.begin();
    for (let r = 1; r <= 3; r++) {
      const all = g.players.flatMap(p => g.hands[p.id]); assert.equal(new Set(all).size, all.length);
      assert.ok(g.players.every(p => g.hands[p.id].length === (n <= 10 ? 3 : 2)));
      playRace(g); if (r < 3) g.deal();
    }
    for (const p of g.players) assert.equal(new Set(p.seen).size, p.seen.length, `${n} players: repeat`);
  }
});
test('someone joining a random game mid-race gets racers for the next one', () => {
  const g = lobby(10, 'random'); g.begin(); assert.equal(g.addPlayer('late', 'Late'), null); playRace(g); g.deal();
  assert.equal(g.hands.late.length, 2); assert.equal(new Set(g.players.flatMap(p => p.team)).size, 22);
});
test('each race has its own track, and only the new ones have stars', () => {
  assert.equal(TRACKS.length, 3); const stars = TRACKS.map(t => Object.values(t.tiles).filter(x => x === 'STAR').length);
  assert.equal(stars[0], 0); assert.ok(stars[1] && stars[2]);
  for (const t of TRACKS) for (const [k, v] of Object.entries(t.tiles)) assert.ok(k > 0 && k < FIN && /^([+-]\d|TRIP|STAR|ROLL|SWAP)$/.test(v));
});
test('landing on a star scores 1 point, by roll or by push, and passing one does not', () => {
  const g = race(['santa', 'krampus'], [1, 3]); g.raceNo = 2; // stars at 4, 10, 19, 25
  at(g, 1).pos = 0; g.mainMove(at(g, 0), 3); assert.equal(g.player('p0').score, 1);
  g.race.tiles.clear(); g.mainMove(at(g, 0), 9); assert.equal(g.player('p0').score, 1);
  g.race.tiles.clear(); g.relocate([[at(g, 0), 10]]); assert.equal(g.player('p0').score, 2);
  assert.deepEqual(g.race.extras.p0, [{ pts: 2, why: 'Star spots' }]); assert.equal(at(g, 0).stars, 2);
});
test('Santa and Bandits copying him cannot both sit out forever', () => {
  const g = race(['santa', 'bandits'], [9, 9]); g.race.idx = 1; g.nextTurn();
  assert.equal(at(g, 1).key, 'santa'); assert.ok(g.options('p0').some(o => o.id === 'roll'));
});
test('Tangled Lights stop anyone who tries to pass, every time, without costing a turn', () => {
  const g = race(['santa', 'lights', 'coal', 'wisemen'], [1, 3, 2, 1]);
  g.mainMove(at(g, 0), 6); assert.equal(at(g, 0).pos, 3); assert.equal(at(g, 0).skip, false);
  g.mainMove(at(g, 2), 6); assert.equal(at(g, 2).pos, 3);
  g.mainMove(at(g, 0), 3); assert.equal(at(g, 0).pos, 6); // free to leave next time
  g.mainMove(at(g, 3), 6); assert.equal(at(g, 3).pos, 7); assert.ok(g.race.events.some(e => e.title === 'MYRRH!')); // myrrh gets through
});
test('Tangled Lights can hold a racer back from the finish, but not when landed on exactly', () => {
  const g = race(['santa', 'lights'], [27, 28]); g.mainMove(at(g, 0), 6); assert.equal(at(g, 0).finished, false); assert.equal(at(g, 0).pos, 28);
  const h = race(['santa', 'lights'], [20, 23]); h.mainMove(at(h, 0), 3); assert.ok(!h.race.events.some(e => e.title === 'TANGLED!'));
});
test('+ and - spots never send a racer in a circle', () => {
  for (const t of TRACKS) for (let p = 1; p < FIN; p++) { const seen = new Set(); let q = p; while (/^[+-]/.test(t.tiles[q] || '')) { assert.ok(!seen.has(q), `${t.name} ${p}`); seen.add(q); q += +t.tiles[q]; assert.ok(q > 0 && q < FIN); } }
});
test('ROLL moves a racer again and SWAP trades places once', () => {
  let g = race(['santa', 'coal'], [1, 0]); g.raceNo = 2; roll(g, 3); g.relocate([[at(g, 0), 8]]); assert.equal(at(g, 0).pos, 11);
  g = race(['santa', 'coal'], [1, 20]); g.raceNo = 2; g.relocate([[at(g, 0), 15]]);
  assert.equal(at(g, 0).pos, 20); assert.equal(at(g, 1).pos, 15); assert.equal(g.race.events.filter(e => e.title === 'SWITCHEROO!').length, 1);
});
test('powers have no limits', () => {
  let g = race(['ginger', 'santa', 'coal', 'frosty'], [6, 3, 1, 1]); g.mainMove(at(g, 1), 3); g.mainMove(at(g, 2), 7); assert.equal(at(g, 0).pos, 10); // runs twice
  g = race(['sugarplum', 'santa', 'coal', 'frosty', 'yeti'], [1, 2, 3, 4, 6]); g.mainMove(at(g, 0), 2); assert.equal(at(g, 0).pos, 7); // flies over all four
  g = race(['grinch', 'santa', 'coal', 'frosty'], [1, 2, 3, 4]); g.mainMove(at(g, 0), 9); assert.equal(at(g, 0).pos, 15); // steals 3, then +2 at 13
  g = race(['snowball', 'santa'], [14, 14]); roll(g, 6, 1, 1, 6); g.act('p0', 'duel', 'p1'); assert.equal(at(g, 0).pos, 16);
  assert.ok(g.options('p0').some(o => o.id === 'duel')); g.act('p0', 'duel', 'p1'); assert.ok(!g.options('p0').some(o => o.id === 'duel'));
});
test('the Mystery Present gets a new power every turn', () => {
  const g = race(['mystery', 'santa'], [0, 0]); const keys = new Set();
  for (let i = 0; i < 12; i++) { g.race.idx = 1; at(g, 0).skip = false; g.nextTurn(); keys.add(at(g, 0).key); }
  assert.ok(keys.size > 3 && !keys.has('mystery') && !keys.has('bandits'));
});
test('Mrs. Claus pays 1 for each reroll, and never moves less than 1', () => {
  const g = race(['mrsclaus', 'coal'], [0, 0]); roll(g, 1, 4, 1); g.act('p0', 'roll'); g.act('p0', 'reroll');
  assert.equal(g.claus(), 4); g.act('p0', 'reroll'); assert.equal(g.claus(), 1); g.act('p0', 'keep'); assert.equal(at(g, 0).pos, 1);
});
