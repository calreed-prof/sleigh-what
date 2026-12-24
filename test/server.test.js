// Plays full games over HTTP with simulated phones.
const test = require('node:test'), assert = require('node:assert/strict');
const { spawn } = require('child_process'), path = require('path');
const pick = a => a[Math.floor(Math.random() * a.length)];

async function start(port) {
  const p = spawn(process.execPath, [path.join(__dirname, '../server.js')], { env: { ...process.env, PORT: port, SPEED: '0.005', NO_OPEN: '1' }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, no) => { p.stdout.once('data', ok); p.once('exit', () => no(Error('server did not start'))); });
  const post = (a, b) => fetch(`http://127.0.0.1:${port}/api/${a}`, { method: 'POST', body: JSON.stringify(b) }).then(r => r.json());
  return { p, post, base: `http://127.0.0.1:${port}` };
}
async function phone(s, name, errors) {
  const { token } = await s.post('join', { name }); const res = await fetch(`${s.base}/events?token=${token}`);
  const send = async (a, b) => { const r = await s.post(a, { token, ...b }); if (r.error) errors.push(`${a}: ${r.error}`); };
  return (async () => {
    const dec = new TextDecoder(); let buf = '', done = '';
    for await (const c of res.body) {
      buf += dec.decode(c, { stream: true }); let i;
      while ((i = buf.indexOf('\n\n')) >= 0) {
        const line = buf.slice(0, i); buf = buf.slice(i + 2); if (!line.startsWith('data: ')) continue;
        const m = JSON.parse(line.slice(6)); if (m.type !== 'state') continue;
        if (m.phase === 'final') return m;
        const step = m.phase + m.raceNo;
        if (m.phase === 'draft' && m.draft.current === m.me) send('draft', { key: pick(m.draft.pool.filter(c => !c.owner)).key });
        if (m.phase === 'pick' && !m.picked && done !== step) { done = step; send('pick', { key: pick(m.hand).key }); }
        if (m.phase === 'reveal' && done !== step) { done = step; send('predict', { target: pick(m.lineup.filter(l => l.pid !== m.me)).pid }); }
        if (m.phase === 'results' && m.isVip && done !== step) { done = step; send('advance'); }
        if (m.options.length) { const o = pick(m.options); send('act', { id: o.id, target: o.targets && pick(o.targets) }); }
      }
    }
  })();
}
for (const [n, port, mode] of [[2, 3951, 'random'], [12, 3952, 'random'], [5, 3954, 'draft'], [12, 3955, 'draft']]) test(`${n} phones play a full ${mode} game`, { timeout: 60000 }, async () => {
  const s = await start(port), errors = [];
  try {
    const games = []; for (let i = 0; i < n; i++) games.push(phone(s, 'Player ' + i, errors).then(g => g));
    assert.equal((await s.post('mode', { tv: true, mode })).error, null);
    await new Promise(r => setTimeout(r, 400)); assert.equal((await s.post('advance', { tv: true })).error, null);
    const end = await Promise.all(games); assert.equal(end[0].phase, 'final'); assert.deepEqual(errors, []);
  } finally { s.p.kill(); }
});
test('bad input is refused', { timeout: 20000 }, async () => {
  const s = await start(3953);
  try {
    assert.ok((await s.post('join', { name: ' ' })).error);
    const { token } = await s.post('join', { name: 'A' }); await s.post('join', { name: 'B' });
    assert.ok((await s.post('pause', { token })).error); assert.ok((await s.post('act', { token: 'nope', id: 'roll' })).error);
    assert.equal((await fetch(s.base + '/server.js')).status, 404);
  } finally { s.p.kill(); }
});
