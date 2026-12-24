// Fast checks on the rules engine. Run everything with: npm test
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { Game, bot, FIN, payout } = require('../engine');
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
test('myrrh blocks one attack only', () => {
  const g = race(['krampus', 'wisemen'], [2, 10]);
  g.act('p0', 'push', 'p1'); assert.equal(at(g, 1).pos, 10);
  g.act('p0', 'push', 'p1'); assert.equal(at(g, 1).pos, 7);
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
    assert.equal(new Set(all).size, all.length); assert.ok(g.players.every(p => p.team.length === (n <= 9 ? 3 : 2)), `${mode} ${n}`);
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
