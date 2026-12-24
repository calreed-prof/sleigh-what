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
