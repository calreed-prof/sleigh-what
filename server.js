// Sleigh What?!  Run: node server.js
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const { spawn } = require('child_process');
const { Game, FIN, RACES, TRACKS } = require('./engine'); const { R } = require('./racers'); const qr = require('./qr');
const PORT = +process.env.PORT || 3000, SPEED = +process.env.SPEED || 1, TURN_MS = (+process.env.TURN_SECONDS || 15) * 1000, DRAFT_MS = (+process.env.DRAFT_SECONDS || 30) * 1000;

function lanIP() {
  if (process.env.HOST_IP) return process.env.HOST_IP;
  const c = [];
  for (const [n, list] of Object.entries(os.networkInterfaces())) for (const a of list) if (a.family === 'IPv4' && !a.internal && !/^169\.254/.test(a.address)) c.push({ n, ip: a.address, s: (/^en\d/.test(n) ? 0 : 10) + (/^192\.168|^10\.|^172\.(1[6-9]|2\d|3[01])\./.test(a.address) ? 0 : 5) });
  c.sort((a, b) => a.s - b.s || a.n.localeCompare(b.n, 'en', { numeric: true })); return c[0]?.ip || 'localhost';
}
// The screens are read once, so a running game never mixes old and new files. Every page carries
// this fingerprint of them and sends it back, so a page from another version is never let in.
const PUBLIC = Object.fromEntries(fs.readdirSync(path.join(__dirname, 'public')).sort().map(f => [f, fs.readFileSync(path.join(__dirname, 'public', f))]));
const VERSION = crypto.createHash('sha1').update(Object.values(PUBLIC).map(d => d.toString('base64')).join()).digest('hex').slice(0, 10);
for (const f of ['tv.html', 'phone.html']) PUBLIC[f] = PUBLIC[f].toString().replaceAll('%V%', VERSION);
const OLD_PAGE = { error: 'This page is from an older version. Refresh it to play.', old: true };
// An old TV page can only draw screens it knows, so it gets a lobby that says to refresh.
const oldTV = () => ({ type: 'state', v: VERSION, phase: 'lobby', raceNo: 0, races: RACES, players: [], ready: [], mode: 'random', teamSize: RACES, url: 'nothing yet! REFRESH THIS PAGE FIRST. Then use the new address', qr: [], tiles: {}, fin: FIN, lineup: [], deadline: 0 });
let game = new Game();
const secrets = new Map();       // token -> player id
const phones = new Map();        // player id -> Set of open streams
const tvs = new Set();
let busyUntil = 0, busyTimer = null, turnTimer = null, deadline = 0, paused = false, sent = 0;

const GONE = { type: 'gone', v: VERSION };
const online = id => (phones.get(id)?.size || 0) > 0;
const goneAt = new Map();
const longGone = id => !online(id) && Date.now() - (goneAt.get(id) || 0) > 120000;
const vip = () => (game.players.find(p => online(p.id)) || game.players[0])?.id;
const write = (res, o) => { try { res.write(`data: ${JSON.stringify(o)}\n\n`); } catch { /* closed */ } };
const count = () => game.race ? game.race.n : game.phase === 'pick' ? Object.keys(game.hands).length : Object.keys(game.picks).length || game.players.length;
const card = k => ({ key: k, name: R[k].name, bg: R[k].bg, text: R[k].text(Math.max(2, count())) });

function raceView() {
  const g = game.race; if (!g) return null;
  return { order: g.order, current: game.phase === 'race' ? g.order[g.idx] : null, places: g.places, pay: g.pay,
    racers: Object.values(g.racers).map(r => ({ pid: r.pid, card: r.card, cardName: R[r.card].name, key: r.key, pos: r.pos, skip: r.skip, stars: r.stars, finished: r.finished, info: card(r.key) })) };
}
function draftView() {
  if (game.phase !== 'draft') return null; const d = game.draft;
  return { current: game.drafter(), next: d.order.slice(d.at, d.at + 9), round: Math.floor(d.at / d.n) + 1, rounds: d.rounds, pool: Object.keys(R).map(k => ({ ...card(k), owner: game.owner(k) })) };
}
// Only the TV shows who voted for what. Phones just get the choices.
const mapView = () => game.phase === 'vote' ? game.maps().map(no => ({ no, ...TRACKS[no] })) : [];
const ready = () => game.phase === 'vote' ? Object.keys(game.votes) : game.phase === 'pick' ? Object.keys(game.picks) : game.phase === 'reveal' ? Object.keys(game.predictions) : [];
function common() {
  return { v: VERSION, phase: game.phase, track: { no: TRACKS.indexOf(game.track), ...game.track }, maps: mapView(), raceNo: game.raceNo, races: RACES, paused, mode: game.mode, teamSize: game.teamSize(), draft: draftView(), ready: ready(), players: game.players.map(p => ({ id: p.id, name: p.name, color: p.color, score: p.score, online: online(p.id) })), race: raceView(), results: game.results, vip: vip() };
}
function tvState() {
  const url = `http://${lanIP()}:${PORT}`;
  return { type: 'state', ...common(), votes: game.votes, voted: game.voted, url, qr: qr(url), fin: FIN, deadline: deadline ? deadline - Date.now() : 0,
    lineup: ['reveal', 'race'].includes(game.phase) ? Object.entries(game.picks).filter(([id]) => game.player(id)).map(([pid, k]) => ({ pid, ...card(k) })) : [] };
}
function phoneState(id) {
  const p = game.player(id); if (!p) return GONE;
  const busy = Date.now() < busyUntil;
  return { type: 'state', ...common(), me: id, busy, isVip: vip() === id, team: p.team.map(k => ({ ...card(k), raced: p.raced.includes(k) })), hand: game.phase === 'pick' ? (game.hands[id] || []).map(card) : [], picked: game.picks[id] || null, vote: game.votes[id] ?? null,
    prediction: game.predictions[id] || null, lineup: ['reveal', 'race'].includes(game.phase) ? Object.entries(game.picks).filter(([i]) => game.player(i)).map(([pid, k]) => ({ pid, ...card(k) })) : [],
    options: busy || paused ? [] : game.options(id), rolled: game.race?.step === 'rolled' ? game.race.pending : null };
}
function pushPhones() { for (const [id, set] of phones) for (const r of set) write(r, phoneState(id)); }
function sync() {
  clearTimeout(turnTimer); deadline = 0;
  const evs = game.race ? game.race.events.slice(sent) : []; if (game.race) sent = game.race.events.length;
  if (evs.length) {
    if (sent === evs.length) for (const t of tvs) write(t, tvState()); // draw the track before the first event
    const ms = evs.reduce((t, e) => t + e.ms, 0) * SPEED;
    busyUntil = Math.max(Date.now(), busyUntil) + ms + 120 * SPEED;
    for (const t of tvs) write(t, { type: 'events', list: evs, speed: SPEED });
    for (const set of phones.values()) for (const r of set) write(r, { type: 'busy' });
  }
  for (const t of tvs) write(t, tvState());
  clearTimeout(busyTimer);
  const wait = busyUntil - Date.now();
  if (wait > 0) busyTimer = setTimeout(settled, wait); else settled();
}
function settled() { busyUntil = 0; armTurn(); pushPhones(); }
function armTurn() {
  clearTimeout(turnTimer); deadline = 0;
  if (paused) return;
  const who = game.phase === 'draft' ? game.drafter() : game.phase === 'race' ? game.current()?.pid : null; if (!who) return;
  const full = game.phase === 'draft' ? DRAFT_MS : TURN_MS, ms = longGone(who) ? Math.min(3000, full) : full;
  deadline = Date.now() + ms;
  for (const t of tvs) write(t, { type: 'timer', ms });
  turnTimer = setTimeout(autoTurn, ms);
}
function autoTurn() {
  if (paused) return;
  if (game.phase === 'draft') { game.autoDraft(); return sync(); }
  const cur = game.current(); if (!cur) return;
  const step = game.race.step, o = game.options(cur.pid);
  if (step === 'favorite') { const t = o[0].targets; game.act(cur.pid, o[0].id, t[Math.floor(Math.random() * t.length)]); }
  else game.act(cur.pid, step === 'rolled' ? 'keep' : 'roll');
  sync();
}
// Moves the game along: used by the TV buttons and the first player's phone.
function advance(fromTV) {
  if (Date.now() < busyUntil) return 'Wait for the TV to catch up.';
  if (game.phase === 'lobby') { if (game.players.length < 2) return 'You need at least 2 players.'; game.begin(); }
  else if (game.phase === 'draft') { if (!fromTV) return 'Let them choose!'; game.autoDraft(); }
  else if (game.phase === 'vote') game.closeVote();
  else if (game.phase === 'pick') game.reveal();
  else if (game.phase === 'reveal') { sent = 0; game.startRace(); }
  else if (game.phase === 'results') game.openVote();
  else if (game.phase === 'final') game.resetForNewGame();
  else return 'Not right now.';
  sync(); return null;
}
function checkReady() {
  const need = (game.phase === 'vote' ? game.players.map(p => p.id) : Object.keys(game.phase === 'pick' ? game.hands : game.picks)).filter(id => game.player(id) && online(id));
  if (need.length && need.every(id => ready().includes(id))) { const ph = game.phase, no = game.raceNo; setTimeout(() => { if (game.phase === ph && game.raceNo === no) advance(); }, 1200 * SPEED); }
}
const mine = () => Object.values(os.networkInterfaces()).flat().map(a => a.address);
const isLocal = req => { const ip = (req.socket.remoteAddress || '').replace('::ffff:', ''); return ip === '::1' || ip.startsWith('127.') || mine().includes(ip); };

const api = {
  join(b) {
    if (secrets.has(b.token) && game.player(secrets.get(b.token))) return { ok: true, token: b.token };
    let name = String(b.name || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 12); if (!name) return { error: 'Type your name first.' };
    let base = name, i = 2; while (game.players.some(p => p.name.toLowerCase() === name.toLowerCase())) name = base.slice(0, 10) + ' ' + i++;
    const token = crypto.randomUUID(), id = crypto.randomBytes(4).toString('hex'), err = game.addPlayer(id, name); if (err) return { error: err };
    secrets.set(token, id); sync2(); return { ok: true, token };
  },
  draft(b, id) { if (paused) return { error: 'The game is paused.' }; if (!game.draftPick(id, String(b.key))) return { error: game.drafter() === id ? 'That racer is taken.' : "It's not your pick yet." }; sync(); return { ok: true }; },
  vote(b, id) { if (!game.vote(id, b.map)) return { error: "You can't vote for that map." }; sync2(); checkReady(); return { ok: true }; },
  pick(b, id) { if (!game.pick(id, b.key)) return { error: 'Too late!' }; sync2(); checkReady(); return { ok: true }; },
  predict(b, id) { if (!game.predict(id, b.target)) return { error: "You can't pick that racer." }; sync2(); checkReady(); return { ok: true }; },
  act(b, id) { if (paused || Date.now() < busyUntil) return { error: 'Hang on a second!' }; if (!game.act(id, b.id, b.target)) return { error: "It's not time for that." }; sync(); return { ok: true }; },
};
// Refresh screens without touching the turn clock.
function sync2() { if (Date.now() < busyUntil) return; for (const t of tvs) write(t, tvState()); pushPhones(); }
const host = {
  advance: b => advance(!!b.tv),
  mode: b => { if (game.phase !== 'lobby') return 'Change this before the game starts.'; if (!['random', 'draft'].includes(b.mode)) return 'Pick random or draft.'; game.mode = b.mode; sync2(); return null; },
  pause: () => { paused = !paused; if (!busyUntil) armTurn(); for (const t of tvs) write(t, { type: 'paused', paused }); if (!busyUntil) pushPhones(); return null; },
  kick: b => { if (game.phase === 'race' || game.phase === 'reveal' || game.phase === 'pick' || game.phase === 'draft') return 'Remove players between races.'; game.removePlayer(b.target); for (const r of phones.get(b.target) || []) write(r, GONE); sync2(); return null; },
  newgame: () => { clearTimeout(turnTimer); clearTimeout(busyTimer); busyUntil = 0; sent = 0; paused = false; game.resetForNewGame(); for (const t of tvs) write(t, { type: 'reset' }); sync(); return null; },
};
const FILES = { '/tv': 'tv.html', '/art.js': 'art.js', '/LilitaOne.woff2': 'LilitaOne.woff2', '/Chango.woff2': 'Chango.woff2', '/Fredoka.woff2': 'Fredoka.woff2', '/style.css': 'style.css', ...Object.fromEntries(['track', 'race', 'setup', 'results'].flatMap(n => [`tv-${n}.js`, `tv-${n}.css`]).map(f => ['/' + f, f])) };
const TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', woff2: 'font/woff2' };

const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'GET' && u.pathname === '/events') {
    const tv = u.searchParams.get('tv'), id = secrets.get(u.searchParams.get('token'));
    if (tv ? !isLocal(req) : false) { res.writeHead(403); return res.end(); }
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    const old = u.searchParams.get('v') !== VERSION;
    if (tv && old) return write(res, oldTV());
    if (tv) { tvs.add(res); write(res, tvState()); req.on('close', () => tvs.delete(res)); return; }
    if (old || !id || !game.player(id)) { write(res, GONE); return res.end(); }
    if (!phones.has(id)) phones.set(id, new Set());
    phones.get(id).add(res); write(res, phoneState(id)); sync2();
    req.on('close', () => { phones.get(id)?.delete(res); goneAt.set(id, Date.now()); sync2(); }); return;
  }
  if (req.method === 'POST' && u.pathname.startsWith('/api/')) {
    let body = ''; req.on('data', d => { body += d; if (body.length > 4000) req.destroy(); });
    return req.on('end', () => {
      let b, out; try { b = JSON.parse(body || '{}'); } catch { b = {}; }
      if (!b || typeof b !== 'object') b = {};
      const name = u.pathname.slice(5), id = secrets.get(b.token);
      try {
        if (b.v !== VERSION) out = OLD_PAGE;
        else if (Object.hasOwn(host, name)) out = isLocal(req) && b.tv || (id && id === vip() && (name === 'advance' || name === 'mode')) ? { error: host[name](b) } : { error: 'Only the host can do that.' };
        else if (name === 'join') out = api.join(b);
        else if (Object.hasOwn(api, name) && id && game.player(id)) out = api[name](b, id);
        else out = { error: 'Please rejoin the game.' };
      } catch (e) { console.error(e); out = { error: 'Something went wrong.' }; }
      res.writeHead(200, { 'Content-Type': TYPE.js.replace('text/javascript', 'application/json') }); res.end(JSON.stringify(out));
    });
  }
  // The computer running the game gets the TV screen; phones get the controller.
  let f = FILES[u.pathname];
  if (u.pathname === '/') f = isLocal(req) && /^(localhost|127\.)/.test(req.headers.host || '') ? 'tv.html' : 'phone.html';
  if (u.pathname === '/play') f = 'phone.html';
  if (!f) { res.writeHead(404); return res.end('Not found'); }
  res.writeHead(200, { 'Content-Type': TYPE[f.split('.').pop()], 'Cache-Control': f.endsWith('woff2') ? 'max-age=86400' : 'no-store' }); res.end(PUBLIC[f]);
});
setInterval(() => { for (const r of [...tvs, ...[...phones.values()].flatMap(s => [...s])]) try { r.write(': hi\n\n'); } catch { /* closed */ } }, 15000).unref();
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `\n  Port ${PORT} is already in use. The game may already be running: http://localhost:${PORT}\n  Or start it on another port: PORT=3001 node server.js\n` : e); process.exit(1); });
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  SLEIGH WHAT?!\n\n  TV screen:  http://localhost:${PORT}\n  Phones:     http://${lanIP()}:${PORT}  (or scan the QR code)\n\n  Keep this window open while you play. Press Control-C to stop.\n`);
  if (process.platform === 'win32' && !process.env.NO_OPEN) spawn('cmd', ['/c', 'start', '', `http://localhost:${PORT}`]);
  if (process.platform === 'darwin' && !process.env.NO_OPEN) { spawn('open', [`http://localhost:${PORT}`]); spawn('caffeinate', ['-di', '-w', String(process.pid)], { stdio: 'ignore' }); }
});
