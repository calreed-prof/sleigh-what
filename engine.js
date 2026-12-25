const { P, R, rudolphPer, grandmaPts, kissTax } = require('./racers');
const FIN = 30, RACES = 3;
// Players vote for one of these before each race. '+2' and '-4' move you, STAR scores a point, TRIP skips your next turn,
// ROLL rolls the die and moves you again, and SWAP trades places with a random racer. Each track's shape is drawn by the function of the same number in tv-track.js.
const TRACKS = [
  { name: 'Candy Cane Lane', about: 'The calm one. A few zooms and trips.', tiles: { 5: '+2', 9: 'TRIP', 13: '+2', 18: 'TRIP', 22: '+2', 26: 'TRIP' } },
  { name: 'Rooftop Rumble', about: 'A bit of everything.', tiles: { 4: 'STAR', 6: '-4', 8: 'ROLL', 10: 'STAR', 12: '+4', 14: 'TRIP', 15: 'SWAP', 17: '-4', 19: 'STAR', 21: '+2', 26: '-4' } },
  { name: 'Avalanche Alley', about: 'A wild ride, right up to the finish.', tiles: { 3: '+2', 6: '-4', 8: 'STAR', 10: 'SWAP', 13: 'ROLL', 16: '+4', 18: '-4', 19: 'TRIP', 22: 'SWAP', 25: 'STAR', 27: '-4', 29: '-4' } },
  { name: 'Northern Lights', about: 'The most stars to collect.', tiles: { 4: 'STAR', 8: 'STAR', 11: '-4', 13: 'STAR', 16: '+2', 19: 'STAR', 21: 'TRIP', 24: 'STAR', 27: '-4' } },
  { name: 'Toy Shop Shuffle', about: 'Bonus rolls and surprise swaps.', tiles: { 3: 'ROLL', 6: 'SWAP', 9: '+2', 12: 'SWAP', 14: 'ROLL', 17: 'SWAP', 20: '-4', 22: 'ROLL', 24: 'SWAP', 27: 'TRIP' } },
  { name: 'Slippery Pond', about: 'Zoom ahead or slide back. No stars.', tiles: { 2: '+4', 5: '-4', 8: '+2', 11: '-4', 14: '+4', 16: 'TRIP', 19: '-4', 21: '+4', 24: '-4', 27: '-4' } },
];
// How long things stay on screen. Raise PACE for slower pop-ups, STEP_MS for slower pieces.
const PACE = 1.6, STEP_MS = 240;
const COLORS = ['#ff5a5f', '#ffc93c', '#4cc47a', '#4aa8ff', '#ff8fc7', '#ff9340', '#a98bff', '#35d6d0', '#c6e84a', '#f3f3f3', '#c98a5a', '#9fb4c7'];
function payout(n, race) {
  const t = n >= 9 ? [[5, 3, 2, 1], [6, 4, 3, 2], [8, 5, 3, 2]] : n >= 5 ? [[4, 2, 1], [5, 3, 2], [7, 4, 2]] : [[3, 1], [4, 2], [6, 3]];
  const row = t[Math.min(race, RACES) - 1];
  return n === 2 ? row.slice(0, 1) : row;
}
class Game {
  constructor(rng = Math.random) { this.rng = rng; this.phase = 'lobby'; this.players = []; this.raceNo = 0; this.hands = {}; this.picks = {}; this.predictions = {}; this.race = null; this.results = null; this.mode = 'random'; this.draft = null; this.map = 0; this.played = []; this.votes = {}; this.voted = null; }
  // ---------- helpers
  rand(n) { return Math.floor(this.rng() * n); }
  shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = this.rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  player(id) { return this.players.find(p => p.id === id); }
  name(id) { return this.player(id)?.name ?? '?'; }
  ev(t, ms, o = {}) { this.race.events.push({ t, ms, ...o }); }
  burst(pid, title, sub, ms = 1500) { this.ev('burst', Math.round(ms * PACE), { pid, title, sub }); }
  note(pid, text, ms = 700) { this.ev('note', Math.round(ms * PACE), { pid, text }); }
  live() { return this.race.order.map(id => this.race.racers[id]).filter(r => !r.finished); }
  // Two racers can hold one power, because the Wet Bandits copy the leader.
  holders(key) { return this.live().filter(r => r.key === key); }
  d6() { return 1 + this.rand(6); }
  // Every die a racer rolls comes through here, because the Leg Lamp turns them all into 1s.
  rollFor(r) {
    // The bulb burns out after 20 rounds, far longer than a normal race, so nobody can be stuck on 1s for good.
    const lamp = this.race.turnNo <= 20 * this.race.n && r.pos > 0 && !r.finished && !['wisemen', 'leglamp'].includes(r.key) && this.holders('leglamp').some(l => l !== r && l.pos > 0 && Math.abs(l.pos - r.pos) <= P.glow);
    if (lamp) this.note(r.pid, 'Dazzled by the lamp!', 500);
    return lamp ? 1 : this.d6();
  }
  get track() { return TRACKS[this.map]; }
  inFirst(r) { return r.pos > 0 && !this.race.places.length && this.live().every(o => o.pos <= r.pos); }
  aloneLast(r) { return this.live().length > 1 && this.live().every(o => o === r || o.pos > r.pos); }

  // ---------- lobby and race setup
  addPlayer(id, name) {
    if (this.players.length >= 12) return 'The game is full (12 players).';
    if (this.phase !== 'lobby' && this.mode === 'draft' && this.free().length - (this.phase === 'draft' ? this.draft.order.length - this.draft.at : 0) < 1) return 'Every racer is taken. Join the next game!';
    const used = this.players.map(p => p.color);
    this.players.push({ id, name, color: COLORS.find(c => !used.includes(c)), score: 0, team: [], raced: [] });
    if (this.phase !== 'lobby' && this.mode === 'draft') this.fillTeams(); // random mode deals them in at the next race
    return null;
  }
  removePlayer(id) { this.players = this.players.filter(p => p.id !== id); delete this.votes[id]; }
  // Random mode: everyone is dealt new racers for every race.
  // Draft mode: everyone owns racers for the whole game and races each of them once.
  // 36 or more racers cover three each for a full game of 12. With fewer, big groups get
  // two each, and choose either one again for the last race.
  teamSize(n = this.players.length) { return Math.min(RACES, Math.floor(Object.keys(R).length / Math.max(1, n))); }
  owner(key) { return this.players.find(p => p.team?.includes(key))?.id || null; }
  free() { return Object.keys(R).filter(k => !this.owner(k)); }
  begin() {
    this.players.forEach(p => { p.team = []; p.raced = []; p.seen = []; });
    this.played = [];
    if (this.mode !== 'draft') return this.openVote();
    const base = this.shuffle(this.players.map(p => p.id)), rounds = this.teamSize(), order = [];
    for (let r = 0; r < rounds; r++) order.push(...(r % 2 ? base.slice().reverse() : base)); // snake: 1-2-3, 3-2-1, 1-2-3
    this.draft = { order, at: 0, rounds, n: base.length, size: rounds }; this.phase = 'draft';
  }
  drafter() { return this.phase === 'draft' ? this.draft.order[this.draft.at] : null; }
  draftPick(id, key) {
    if (this.drafter() !== id || !Object.hasOwn(R, key) || this.owner(key)) return false;
    this.player(id).team.push(key); this.draft.at++;
    if (this.draft.at >= this.draft.order.length) this.openVote();
    return true;
  }
  autoDraft() { const f = this.free(); return this.draftPick(this.drafter(), f[this.rand(f.length)]); }
  // New racers for everybody, never one the same player has already been dealt this game.
  dealRandom() {
    const size = this.teamSize(), deck = this.shuffle(Object.keys(R)), who = this.players.flatMap(p => Array(size).fill(p));
    const ok = (i, k) => i >= who.length || !who[i].seen?.includes(k);
    for (let i = 0; i < who.length; i++) {
      if (ok(i, deck[i])) continue;
      const swaps = deck.map((_, j) => j).filter(j => ok(i, deck[j]) && ok(j, deck[i])); // trade with someone, or with the leftovers
      if (swaps.length) { const j = swaps[this.rand(swaps.length)]; [deck[i], deck[j]] = [deck[j], deck[i]]; }
    }
    this.players.forEach((p, i) => { p.team = deck.slice(i * size, (i + 1) * size); p.raced ||= []; (p.seen ||= []).push(...p.team); });
  }
  // Draft mode: gives racers to someone who joined late.
  fillTeams() {
    const drafting = this.phase === 'draft' ? this.draft.order : [];
    const without = this.players.filter(p => !p.team?.length && !drafting.includes(p.id)), size = this.draft?.size || this.teamSize();
    let deck = this.shuffle(this.free());
    if (this.phase === 'draft') deck = deck.slice(this.draft.order.length - this.draft.at); // leave enough for the draft
    for (let k = 0; k < size; k++) for (const p of without) if (deck.length) (p.team ||= []).push(deck.pop());
    for (const p of without) p.raced ||= [];
  }
  // Before each race, everyone votes for a track that hasn't been raced this game. A tie is settled at random.
  openVote() { this.phase = 'vote'; this.votes = {}; this.voted = null; this.picks = {}; this.predictions = {}; this.hands = {}; this.race = null; }
  maps() { return TRACKS.map((_, i) => i).filter(i => !this.played.includes(i)); }
  vote(id, map) { if (this.phase === 'vote' && this.player(id) && this.maps().includes(map)) { this.votes[id] = map; return true; } return false; }
  closeVote() {
    if (this.phase !== 'vote') return;
    const cast = Object.values(this.votes), tally = i => cast.filter(v => v === i).length, most = Math.max(...this.maps().map(tally)), top = this.maps().filter(i => tally(i) === most);
    this.map = top[this.rand(top.length)]; this.played.push(this.map);
    this.voted = { votes: most, of: cast.length, tie: top.length > 1 };
    this.deal();
  }
  deal() {
    this.raceNo++; this.phase = 'pick'; this.picks = {}; this.predictions = {}; this.hands = {}; this.race = null;
    if (this.mode === 'draft') this.fillTeams(); else this.dealRandom();
    for (const p of this.players) {
      const fresh = this.mode === 'draft' ? p.team.filter(k => !p.raced.includes(k)) : p.team;
      this.hands[p.id] = fresh.length ? fresh : p.team.slice();
      if (this.hands[p.id].length === 1) this.picks[p.id] = this.hands[p.id][0];
    }
    if (Object.keys(this.picks).length === this.players.length) this.reveal(); // nobody has a choice left
  }
  pick(id, key) { if (this.phase === 'pick' && this.hands[id]?.includes(key)) { this.picks[id] = key; return true; } return false; }
  reveal() {
    for (const p of this.players) if (this.hands[p.id] && !this.picks[p.id]) this.picks[p.id] = this.hands[p.id][this.rand(this.hands[p.id].length)];
    this.phase = 'reveal';
  }
  predict(id, target) { if (this.phase === 'reveal' && id !== target && this.picks[id] && this.picks[target]) { this.predictions[id] = target; return true; } return false; }
  startRace() {
    const drawn = this.shuffle(Object.keys(this.picks).filter(id => this.player(id)));
    const ids = [...drawn.filter(id => this.picks[id] === 'grinch'), ...drawn.filter(id => this.picks[id] !== 'grinch')]; // the Grinch picks before anyone has moved
    this.race = { order: ids, n: ids.length, idx: -1, racers: {}, step: null, places: [], events: [], over: false, pay: payout(ids.length, this.raceNo), extras: {}, turnNo: 0, tiles: new Set() };
    for (const id of ids) this.race.racers[id] = { pid: id, card: this.picks[id], key: this.picks[id], pos: 0, skip: false, grace: false, finished: false, turns: 0, stars: 0 };
    for (const id of ids) (this.player(id).raced ||= []).push(this.picks[id]);
    this.phase = 'race';
    this.ev('intro', 3600, { name: this.track.name });
    this.nextTurn();
  }
  newMystery(r) {
    const inUse = this.race.order.map(id => this.race.racers[id].key);
    const pool = Object.keys(R).filter(k => !['mystery', 'bandits', 'grinch'].includes(k) && !inUse.includes(k));
    r.key = pool[this.rand(pool.length)];
    r.favorite = null;
    this.burst(r.pid, 'SURPRISE!', `This turn, I'm ${R[r.key].name}`, 1300);
  }

  // ---------- movement primitives
  finish(r) {
    if (r.finished) return;
    r.finished = true; r.pos = FIN; this.race.places.push(r.pid);
    const p = this.race.places.length;
    this.ev('finish', 2500, { pid: r.pid, place: p });
    if (p >= this.race.pay.length || this.live().length === 0) this.race.over = true;
    for (const l of this.holders('luther')) { // a try every time someone else finishes
      if (this.race.over || l.finished) break;
      const face = this.rollFor(l);
      this.ev('luther', 3600, { pid: l.pid, face, place: this.race.places.length + 1 });
      if (face === 6 && !this.race.over) this.relocate([[l, FIN]], false);
    }
  }
  // Every landing counts, however the racer got there. Each racer can set off each tile
  // once per action, so tiles and powers can never loop forever.
  landOnTiles(racers) {
    for (const r of racers) {
      if (this.race.over) return;
      const tile = this.track.tiles[r.pos], id = r.pid + ':' + r.pos;
      if (r.finished || !tile || this.race.tiles.has(id)) continue;
      this.race.tiles.add(id);
      if (/^[+-]/.test(tile)) { this.note(r.pid, tile[0] === '-' ? `Slide back ${-tile}!` : tile + '!', 250); this.relocate([[r, r.pos + +tile]]); }
      else if (tile === 'ROLL') { this.note(r.pid, 'Bonus roll!', 250); const f = this.rollFor(r); this.ev('roll', 1300, { pid: r.pid, face: f }); this.relocate([[r, r.pos + f]]); }
      else if (tile === 'SWAP') {
        const others = this.live().filter(o => o !== r && o.pos !== r.pos), o = others[this.rand(others.length)];
        if (!o) continue;
        this.race.tiles.add(o.pid + ':' + r.pos); // the other racer lands here too, but one swap is enough
        this.burst(r.pid, 'SWITCHEROO!', `${this.name(r.pid)} trades places with ${this.name(o.pid)}`, 1400);
        this.relocate([[r, o.pos], [o, r.pos]], false);
      }
      else if (tile === 'STAR') { r.stars++; this.player(r.pid).score++; this.addExtra(r.pid, 1, 'Star spots'); this.ev('star', 1100, { pid: r.pid, at: r.pos, stars: r.stars }); }
      else { r.grace = false; this.trip(r, 'TRIP!', `${this.name(r.pid)} skips a turn`, false); }
    }
  }
  // moves: [[racer, newPos]] shown at the same moment
  relocate(moves, hop = true) {
    const list = [];
    for (const [r, to] of moves) {
      if (r.finished) continue;
      const t = Math.max(0, Math.min(FIN, to));
      if (t === r.pos) continue;
      list.push({ pid: r.pid, from: r.pos, to: t }); r.pos = t;
    }
    if (!list.length) return;
    const far = Math.max(...list.map(m => Math.abs(m.to - m.from)));
    this.ev('move', hop ? 300 + far * STEP_MS : 1100, { list, hop, step: STEP_MS });
    for (const m of list) if (m.to >= FIN && !this.race.over) this.finish(this.race.racers[m.pid]);
    this.landOnTiles(list.map(m => this.race.racers[m.pid]));
  }
  blocked(r) { // Three Wise Men's myrrh
    if (r.key === 'wisemen') { this.burst(r.pid, 'MYRRH!', `${this.name(r.pid)} blocks the attack`, 1300); return true; }
    return false;
  }
  trip(r, title, sub, attack) {
    if (r.finished || r.skip || r.grace) return false;
    if (attack && this.blocked(r)) return false;
    r.skip = true; this.burst(r.pid, title, sub, 1500); return true;
  }
  settleYeti() {
    const on = y => this.live().filter(o => o.key !== 'yeti' && o.pos === y.pos);
    for (let guard = 0; guard < 20 && !this.race.over; guard++) {
      const y = this.holders('yeti').find(y => y.pos > 0 && on(y).length); if (!y) return;
      this.burst(y.pid, 'BONK!', `No room next to the Yeti`, 1100); this.relocate([...on(y).map(o => [o, y.pos - 1]), [y, y.pos + P.yetiStep]]); }
  }
  // Suet's smell. Racers ahead of it run forward and everyone else runs back, once each per action.
  // Nobody runs over the finish line, and the start is far enough away for anyone.
  settleSuet() {
    const ran = new Set();
    for (const s of this.holders('suet')) {
      if (this.race.over || s.finished || !s.pos) continue;
      const near = this.live().filter(o => !['suet', 'wisemen'].includes(o.key) && !ran.has(o) && o.pos > 0 && Math.abs(o.pos - s.pos) < P.stink);
      const moves = near.map(o => [o, o.pos > s.pos ? Math.min(FIN - 1, s.pos + P.stink) : Math.max(0, s.pos - P.stink)]).filter(([o, to]) => to !== o.pos);
      if (!moves.length) continue;
      moves.forEach(([o]) => ran.add(o));
      this.burst(s.pid, 'PEE-YEW!', moves.length > 1 ? `${moves.length} racers run from the Suet` : `${this.name(moves[0][0].pid)} runs from the Suet`, 1200);
      this.relocate(moves);
    }
  }
  settle() { this.settleYeti(); this.settleSuet(); this.settleYeti(); }
  target(n, r) { // where n spaces lands, leaping if Sugar Plum
    if (n <= 0 || r.key !== 'sugarplum') return r.pos + n;
    let p = r.pos;
    while (n > 0 && p < FIN) { p++; if (p >= FIN || !this.live().some(o => o !== r && o.pos === p)) n--; }
    return p;
  }
  mainMove(r, n) {
    if (this.race.over || r.finished) return;
    const from = r.pos;
    const riders = r.key === 'train' && from > 0 && n > 0 ? this.live().filter(o => o !== r && o.pos === from) : [];
    let to = Math.max(0, Math.min(FIN, this.target(n, r)));
    // Tangled Lights: whoever tries to pass is caught and stops on that space.
    const net = this.holders('lights').filter(o => o !== r && o.pos > from && o.pos < to).sort((a, b) => a.pos - b.pos).find(() => !this.blocked(r));
    if (net) { to = net.pos; this.burst(net.pid, 'TANGLED!', `${this.name(r.pid)} gets caught in the lights`, 1300); }
    if (to === from) { this.note(r.pid, 'Goes nowhere!'); return; }
    const passed = n > 0 ? this.live().filter(o => o !== r && !riders.includes(o) && o.pos > from && o.pos < to).sort((a, b) => b.pos - a.pos) : [];
    if (riders.length) this.burst(r.pid, 'ALL ABOARD!', `${riders.length} riding along`, 1200);
    this.relocate([[r, to], ...riders.map(o => [o, Math.min(to, FIN - 1)])]);
    if (this.race.over) return;
    if (r.key === 'treestar' && passed.length) {
      this.award(r, P.treePts, 'Passing racers');
      this.burst(r.pid, `+${P.treePts} POINT`, `${this.name(r.pid)} shines right past`, 1200);
    }
    for (const L of passed) {
      if (r.finished || this.race.over) break;
      if (L.key === 'kevin' && this.trip(r, 'BOOBY TRAP!', `${this.name(L.pid)} got ${this.name(r.pid)}`, true)) this.relocate([[L, L.pos + P.kevinRun]]);
    }
    if (r.finished || this.race.over || r.pos === 0) return;
    const here = this.live().filter(o => o !== r && o.pos === r.pos);
    if (r.key === 'fruitcake') { if (here.filter(o => this.trip(o, 'SPLAT!', `Fruitcake lands on ${this.name(o.pid)}`, true)).length) this.relocate([[r, r.pos + P.cakeSlide]]); }
    else { const c = here.find(o => o.key === 'fruitcake'); if (c && this.trip(r, 'SO DENSE!', `${this.name(r.pid)} is stuck in fruitcake`, true)) this.relocate([[c, c.pos + P.cakeSlide]]); }
    for (const f of here.filter(o => o.key === 'figgy')) {
      if (this.blocked(r)) break;
      const pay = Math.min(P.pudding, this.player(r.pid)?.score || 0);
      if (!pay) { this.trip(r, 'NO PUDDING!', `${this.name(r.pid)} can't pay, so they skip a turn`, false); continue; }
      this.award(r, -pay, 'Paid for pudding'); this.award(f, pay, 'Figgy pudding');
      this.burst(f.pid, 'BRING US SOME!', `${this.name(r.pid)} pays ${this.name(f.pid)} ${pay} point`, 1300);
    }
    if (r.finished || this.race.over) return;
    for (const m of here.length === 1 ? this.holders('mistletoe') : []) { this.burst(m.pid, 'SMOOCH!', `Mistletoe moves ${P.mistletoe}`, 1200); this.relocate([[m, m.pos + P.mistletoe]]); if (this.race.over) return; }
    for (const g of here.filter(o => o.key === 'ginger' && !o.finished)) { this.burst(g.pid, "CAN'T CATCH ME!", `Ginger Snap runs ${P.ginger}`, 1200); this.relocate([[g, g.pos + P.ginger]]); if (this.race.over) return; }
  }

  // ---------- turns
  nextTurn() {
    const g = this.race;
    if (g.over) return this.endRace();
    for (let guard = 0; guard < 200; guard++) {
      g.idx = (g.idx + 1) % g.order.length;
      const r = g.racers[g.order[g.idx]];
      if (r.finished) continue;
      g.turnNo++; g.tiles.clear(); this.stealPower();
      this.ev('turn', 350, { pid: r.pid });
      if (r.skip) { r.skip = false; r.grace = true; this.ev('skip', 1700, { pid: r.pid, text: 'skips this turn' }); continue; }
      r.turns++;
      if (r.card === 'mystery') this.newMystery(r);
      if (r.key === 'coal' && this.aloneLast(r)) {
        this.player(r.pid).score++; this.addExtra(r.pid, 1, 'Coal in last');
        this.burst(r.pid, '+1 POINT', `Last place pays off for ${this.name(r.pid)}`, 1300);
      }
      if (r.key === 'santa' && this.inFirst(r) && this.live().some(o => o.key !== 'santa')) { // if Bandits copy Santa in a 2-player tie, someone has to keep going
        r.grace = false; this.burst(r.pid, 'COOKIE BREAK!', 'Mall Santa is in first, so he sits down', 1500); continue; }
      if (r.card === 'bandits') this.note(r.pid, r.key === 'bandits' ? 'Nobody to rob!' : `Stole ${R[r.key].name}!`, 900);
      g.step = (r.key === 'grandma' && !r.favorite) || (r.key === 'grinch' && !r.mark) ? 'favorite' : 'start';
      g.pending = null; g.turnUsed = {}; g.from = r.pos;
      return;
    }
    g.over = true; this.endRace();
  }
  // The Wet Bandits hold the leader's power, checked at the start of every turn.
  stealPower() {
    for (const b of this.race.order.map(id => this.race.racers[id]).filter(r => r.card === 'bandits' && !r.finished)) {
      const top = Math.max(...this.live().map(o => o.pos)), lead = top > 0 ? this.live().filter(o => o !== b && o.pos === top) : [];
      if (!lead.some(o => o.key === b.key)) b.key = lead[0]?.key || 'bandits';
    }
  }
  award(r, pts, why) { const p = this.player(r.pid); if (p) { p.score += pts; this.addExtra(r.pid, pts, why); } }
  addExtra(pid, pts, why) { const list = this.race.extras[pid] ||= [], same = list.find(e => e.why === why); if (same) same.pts += pts; else list.push({ pts, why }); }
  current() { return this.race && !this.race.over ? this.race.racers[this.race.order[this.race.idx]] : null; }
  others(r, f = () => true) { return this.live().filter(o => o !== r && f(o)).sort((a, b) => b.pos - a.pos).map(o => o.pid); }
  options(pid) {
    const r = this.phase === 'race' && this.current();
    if (!r || r.pid !== pid) return [];
    const g = this.race, o = [];
    // must: the phone goes straight to the choice, with no way back
    if (g.step === 'favorite') return [r.key === 'grinch' ? { id: 'heist', label: 'Who will you rob?', must: true, targets: this.others(r) } : { id: 'favorite', label: 'Pick your favorite', must: true, targets: this.others(r) }];
    if (g.step === 'rolled') {
      const d = g.pending;
      if (r.key === 'mrsclaus') { o.push({ id: 'keep', label: `Move ${this.claus()}`, main: true }); if (6 + P.clausBonus - d.rerolls - 1 > this.claus()) o.push({ id: 'reroll', label: `Reroll (now -${d.rerolls + 1})` }); }
      if (r.key === 'shopper') o.push({ id: 'keep', label: `Move ${d.face}`, main: true }, { id: 'double', label: `Double to ${d.face * 2}, then rest` });
      if (r.key === 'stacker') o.push({ id: 'keep', label: `Move ${d.sum}`, main: true }, { id: 'reroll', label: `Stack! Need over ${d.face}` });
      if (r.key === 'wisemen') o.push({ id: 'keep', label: `Gold: move ${d.face + P.gold}`, main: true }, { id: 'frank', label: 'Frankincense: reroll' });
      return o;
    }
    o.push({ id: 'roll', label: 'ROLL!', main: true });
    if (r.key === 'reindeer') o.push({ id: 'steady', label: `Move ${P.reindeer} instead` });
    if (r.key === 'elf' && this.live().every(x => x === r || r.pos === 0 || x.pos !== r.pos)) o.push({ id: 'sneak', label: `Sneak ${P.elf} instead` });
    if (r.key === 'tinytim' && !g.turnUsed.tim) o.push({ id: 'bless', label: `Help last place, move ${P.timSelf}` });
    if (r.key === 'krampus' && !g.turnUsed.push) { const t = this.others(r, x => x.pos > 0); if (t.length) o.push({ id: 'push', label: `Send someone back ${P.krampusBack}`, targets: t }); }
    if (r.key === 'regifter' && !g.turnUsed.swap) { const t = this.others(r, x => x.pos > r.pos && x.pos - r.pos <= P.swapRange); if (t.length) o.push({ id: 'swap', label: 'Swap places', targets: t }); }
    if (r.key === 'snowball' && !g.turnUsed.duel && r.pos > 0) { const t = this.others(r, x => Math.abs(x.pos - r.pos) <= P.duelRange); if (t.length) o.push({ id: 'duel', label: 'Snowball duel!', targets: t }); }
    if (r.key === 'max' && !g.turnUsed.chase && this.chaseTo(r) > r.pos) o.push({ id: 'chase', label: `Run to space ${this.chaseTo(r)}` });
    if (r.key === 'candycane' && !g.turnUsed.hook && r.pos > 0) { const t = this.others(r, x => x.pos > r.pos && x.pos - r.pos <= P.hookRange); if (t.length) o.push({ id: 'hook', label: 'Hook someone', targets: t }); }
    if (r.key === 'bbgun' && !g.turnUsed.shoot) { const t = this.others(r, x => x.pos > 0 && Math.abs(x.pos - r.pos) >= P.shotMin); if (t.length) o.push({ id: 'shoot', label: 'Take a shot', targets: t }); }
    return o;
  }
  // The space behind the next racer ahead, or Max's own space if he's in front.
  chaseTo(r) { const ahead = this.live().filter(o => o.pos > r.pos).map(o => o.pos); return ahead.length ? Math.min(...ahead) - 1 : r.pos; }
  act(pid, id, target) {
    const opt = this.options(pid).find(o => o.id === id);
    if (!opt || (opt.targets && !opt.targets.includes(target))) return false;
    this.race.tiles.clear();
    const g = this.race, r = g.racers[pid], T = target && g.racers[target];
    const done = () => {
      this.settle(); r.grace = false; g.step = null;
      // He has to have moved ahead, or a run of 1s and -4 spots could keep him going forever.
      if (r.key === 'polarbear' && r.pos > g.from && !g.over && !r.finished && !r.skip && this.live().some(o => o.pos === r.pos + 1)) {
        this.burst(pid, 'SUGAR RUSH!', `${this.name(pid)} goes again`, 1200); g.step = 'start'; g.pending = null; g.turnUsed = {}; g.from = r.pos; return true;
      }
      this.nextTurn(); return true;
    };
    const stay = () => { this.settle(); if (g.over) this.endRace(); else if (r.finished) this.nextTurn(); return true; };
    switch (id) {
      case 'favorite': r.favorite = target; g.step = 'start'; this.burst(pid, 'MY FAVORITE!', `Grandma dotes on ${this.name(target)}`, 1400); return true;
      // Everyone else sees that the Grinch chose, but not who.
      case 'heist': r.mark = target; g.step = 'start'; this.burst(pid, 'A WICKED IDEA!', 'The Grinch secretly picks who to rob', 1400); return true;
      case 'chase': g.turnUsed.chase = true; this.burst(pid, 'WOOF!', 'Max runs to catch up', 1100); this.relocate([[r, this.chaseTo(r)]]); return stay();
      case 'hook': g.turnUsed.hook = true; if (!this.blocked(T)) { this.burst(pid, 'HOOKED!', `${this.name(pid)} reels in ${this.name(target)}`, 1400); this.relocate([[T, r.pos]], false); if (!g.over && !r.finished) this.relocate([[r, r.pos + P.hookSelf]]); } return stay();
      case 'shoot': {
        g.turnUsed.shoot = true; const f = this.rollFor(r); this.ev('roll', 1300, { pid, face: f });
        if (f === 1) { r.grace = false; this.trip(r, 'RICOCHET!', `It bounces back! ${this.name(pid)} skips their next turn`, false); }
        else if (f < P.shotHit) this.note(pid, 'Missed!');
        else if (!this.blocked(T)) { this.burst(pid, 'BULLSEYE!', `${this.name(target)} goes back ${P.shotBack}`, 1300); this.relocate([[T, T.pos - P.shotBack]]); }
        return stay();
      }
      case 'roll':
        if (r.key === 'mariah') { this.gatherFans(r); if (g.over || r.finished) return done(); }
        return this.roll(r) ? done() : true;
      case 'steady': this.mainMove(r, P.reindeer + this.bonusFor(r)); return done();
      case 'sneak': this.burst(pid, 'SNEAKY!', "Nobody's watching the Elf", 1200); this.mainMove(r, P.elf + this.bonusFor(r)); return done();
      case 'bless': {
        g.turnUsed.tim = true; const low = Math.min(...this.live().map(o => o.pos));
        this.burst(pid, 'BLESS US ALL!', 'Tiny Tim helps last place', 1200);
        const mv = new Map(this.live().filter(o => o.pos === low).map(o => [o, o.pos + P.timLast]));
        mv.set(r, (mv.get(r) ?? r.pos) + P.timSelf); this.relocate([...mv]); return stay();
      }
      case 'push': g.turnUsed.push = true; if (!this.blocked(T)) { this.burst(pid, 'NAUGHTY!', `Krampus drags ${this.name(target)} back ${P.krampusBack}`, 1500); this.relocate([[T, T.pos - P.krampusBack], [r, r.pos + P.krampusSelf]]); } return stay();
      case 'swap': g.turnUsed.swap = true; if (!this.blocked(T)) { this.burst(pid, 'REGIFTED!', `${this.name(pid)} swaps with ${this.name(target)}`, 1500); this.relocate([[r, T.pos], [T, r.pos]], false); } return stay();
      case 'duel': {
        const a = this.rollFor(r), b = this.rollFor(T), w = a >= b ? r : T; if (w === T) g.turnUsed.duel = true; // keep going until I lose
        this.ev('duel', 3400, { a: pid, b: target, da: a, db: b, win: w.pid }); this.relocate([[w, w.pos + P.duelMove]]); return stay();
      }
      case 'keep': this.resolve(r, r.key === 'stacker' ? g.pending.sum : r.key === 'mrsclaus' ? this.claus() : g.pending.face + (r.key === 'wisemen' ? P.gold : 0), g.pending.face); return done();
      case 'double': r.rest = true; this.burst(pid, 'SHOPPING SPREE!', `Doubled to ${g.pending.face * 2}`, 1200); this.resolve(r, g.pending.face * 2, g.pending.face); if (!r.finished) r.skip = true; r.rest = false; return done();
      case 'frank': g.turnUsed.frank = true; return this.roll(r) ? done() : true;
      case 'reroll': {
        const prev = g.pending;
        if (r.key === 'mrsclaus') { const f = this.rollFor(r); this.ev('roll', 1300, { pid, face: f }); g.pending = { face: f, sum: f, rerolls: prev.rerolls + 1 }; return true; }
        const f = this.rollFor(r); this.ev('roll', 1300, { pid, face: f });
        if (f <= prev.face) { this.burst(pid, 'CRUMBLED!', 'The cookie stack falls over', 1500); this.reactOne(f); this.relocate([[r, r.pos - P.stackFall]]); return done(); }
        g.pending = { face: f, sum: prev.sum + f };
        if (f === 6) { this.resolve(r, g.pending.sum, 6); return done(); }
        return true;
      }
    }
    return false;
  }
  gatherFans(r) {
    const fans = this.live().filter(o => o !== r && o.pos !== r.pos && !(o.pos > r.pos && this.blocked(o)));
    if (!fans.length) return;
    this.burst(r.pid, "IT'S TIME!", 'Everyone runs toward Mariah', 1200);
    this.relocate(fans.map(o => [o, o.pos + Math.sign(r.pos - o.pos) * Math.min(P.fanPull, Math.abs(r.pos - o.pos))]));
  }
  // Rolls. Returns true if the turn is finished, false if the player has a choice to make.
  roll(r) {
    const g = this.race, f = this.rollFor(r);
    this.ev('roll', 1300, { pid: r.pid, face: f });
    g.pending = { face: f, sum: f, rerolls: 0 };
    const choice = r.key === 'mrsclaus' || r.key === 'shopper' || (r.key === 'stacker' && f < 6) || (r.key === 'wisemen' && !g.turnUsed.frank);
    if (choice) { g.step = 'rolled'; return false; }
    this.resolve(r, f, f); return true;
  }
  claus() { return Math.max(1, this.race.pending.face + P.clausBonus - this.race.pending.rerolls); }
  bonusFor(r) {
    const gm = this.live().find(o => o.key === 'grandma' && o.favorite === r.pid);
    return gm ? P.grandmaBonus : 0;
  }
  reactOne(face) {
    for (const c of face === 1 ? this.holders('caroler') : []) { if (this.race.over) return; this.burst(c.pid, 'FA LA LA!', `Someone rolled a 1. Caroler moves ${P.caroler}`, 1200); this.relocate([[c, c.pos + P.caroler]]); }
  }
  resolve(r, n, face) {
    const base = n, parts = [];
    const add = (v, why) => { if (v) { n += v; parts.push(`${v > 0 ? '+' : ''}${v} ${why}`); } };
    this.reactOne(face); if (this.race.over || r.finished) return;
    if (r.key === 'sleigh') { n = P.sleigh[face]; parts.push(n < 0 ? `back ${-n}` : `becomes ${n}`); }
    if (r.key === 'santa') add(P.santa, 'Santa');
    if (r.key === 'mistletoe') add(-kissTax(this.race.n), 'lovestruck');
    if (r.key === 'grinch') add(-P.sack, 'heavy sack');
    if (r.key === 'yeti') add(-P.yetiTax, 'big feet');
    if (r.key === 'frosty') { if (r.pos < P.frostyMelt) add(P.frostyUp, 'frosty'); else { const was = n; n = Math.max(1, n - P.frostyDown); if (n !== was) parts.push(`${n - was} melting`); } }
    if (r.key === 'rudolph') add(Math.floor(this.live().filter(o => o.pos > r.pos).length / rudolphPer(this.race.n)), 'nose glow');
    if (r.key === 'scrooge' && r.turns % 2 === 0) { const v = r.turns - 1; add(v, 'ghost'); this.burst(r.pid, 'BOO!', `Ghost of Christmas ${{ 2: 'Past', 4: 'Present', 6: 'Future' }[r.turns] || 'Way Future'}: +${v}`, 1300); }
    if (r.key === 'train') add(P.trainBase, 'steam');
    if (r.key === 'train' && r.pos > 0) add(P.trainPer * this.live().filter(o => o !== r && o.pos === r.pos).length, 'passengers');
    if (r.key === 'mariah' && r.pos > 0) add(P.fanBonus * this.live().filter(o => o !== r && o.pos === r.pos).length, 'fans');
    add(P.cheer * this.holders('brickle').filter(b => b === r || (r.pos > 0 && b.pos === r.pos)).length, 'Christmas cheer');
    add(this.bonusFor(r), "Grandma's favorite");
    if (r.key === 'nutcracker' && face >= P.nutMin) {
      add(P.nutMarch, 'march');
      const hit = this.live().filter(o => o !== r && o.pos > 0 && Math.abs(o.pos - r.pos) <= P.nutRange).filter(o => !this.blocked(o));
      if (hit.length) { this.burst(r.pid, 'CRACK!', `${hit.length} racer${hit.length > 1 ? 's' : ''} knocked back ${P.nutBack}`, 1400); this.relocate(hit.map(o => [o, o.pos - P.nutBack])); }
    }
    if (r.key !== 'sleigh') n = Math.max(0, n); // a penalty can stop you, but never send you backward
    if (parts.length) this.note(r.pid, parts.join(', '));
    this.mainMove(r, n);
  }
  endRace() {
    if (this.phase !== 'race') return;
    const g = this.race, rows = [];
    g.step = null;
    g.places.forEach((pid, i) => { const pts = g.pay[i] || 0; if (pts) { this.player(pid) && (this.player(pid).score += pts); this.addExtra(pid, pts, ['1st', '2nd', '3rd', '4th'][i] + ' place'); } });
    const win = g.places[0];
    for (const r of Object.values(g.racers)) if (r.key === 'grandma' && r.favorite === win && win) { this.player(r.pid).score += grandmaPts(g.n); this.addExtra(r.pid, grandmaPts(g.n), "Grandma's favorite won"); }
    // The Grinch takes what a racer earned in this race, but never the points for a good prediction.
    const loot = Object.fromEntries(g.order.map(id => [id, Math.max(0, (g.extras[id] || []).reduce((t, e) => t + e.pts, 0))]));
    for (const r of Object.values(g.racers)) if (r.key === 'grinch' && r.mark && this.player(r.mark)) {
      const pts = loot[r.mark]; loot[r.mark] = 0;
      this.burst(r.pid, 'HEIST!', pts ? `${this.name(r.pid)} steals ${pts} point${pts > 1 ? 's' : ''} from ${this.name(r.mark)}` : `${this.name(r.pid)} robbed ${this.name(r.mark)}, who got nothing`, 2200);
      if (pts) { this.award(g.racers[r.mark], -pts, 'Robbed by the Grinch'); this.award(r, pts, 'Heist'); }
    }
    for (const [pid, t] of Object.entries(this.predictions)) if (t === win && this.player(pid)) { this.player(pid).score += 2; this.addExtra(pid, 2, 'Good prediction'); }
    for (const p of this.players) rows.push({ pid: p.id, gained: g.extras[p.id] || [] });
    this.results = rows; this.phase = this.raceNo >= RACES ? 'final' : 'results';
  }
  resetForNewGame() { this.players.forEach(p => { p.score = 0; p.team = []; p.raced = []; p.seen = []; }); this.picks = {}; this.hands = {}; this.predictions = {}; this.draft = null; this.raceNo = 0; this.phase = 'lobby'; this.race = null; this.results = null; this.map = 0; this.played = []; this.votes = {}; this.voted = null; }
}
// A sensible player, used for balance testing.
function bot(g, pid) {
  const o = g.options(pid), r = g.race.racers[pid], has = id => o.find(x => x.id === id), rnd = a => a[g.rand(a.length)];
  if (o[0]?.must) return [o[0].id, o[0].targets[0]];
  if (g.race.step === 'rolled') {
    const f = g.race.pending.face, need = FIN - r.pos;
    if (r.key === 'mrsclaus') return [has('reroll') && g.claus() <= 3 && g.claus() < need ? 'reroll' : 'keep'];
    if (r.key === 'shopper') return [f >= 4 && f < need ? 'double' : 'keep'];
    if (r.key === 'stacker') return [f <= 3 && g.race.pending.sum < need ? 'reroll' : 'keep'];
    if (f <= 2 && has('frank')) return ['frank'];
    return ['keep'];
  }
  if (has('bless')) return ['bless'];
  if (has('push')) return ['push', has('push').targets[0]];
  if (has('swap') && g.race.racers[has('swap').targets[0]].pos - r.pos >= Math.min(3, P.swapRange)) return ['swap', has('swap').targets[0]];
  if (has('chase') && g.track.tiles[g.chaseTo(r)] !== 'TRIP') return ['chase'];
  if (has('hook')) return ['hook', has('hook').targets[0]];
  if (has('shoot')) return ['shoot', has('shoot').targets[0]];
  if (has('duel')) return ['duel', rnd(has('duel').targets)];
  if (has('sneak')) return ['sneak'];
  const next = g.track.tiles[r.pos + P.reindeer];
  if (has('steady') && next !== 'TRIP' && next?.[0] !== '-' && (next || r.pos + P.reindeer >= FIN || g.rng() < .7)) return ['steady'];
  return ['roll'];
}
module.exports = { Game, bot, FIN, RACES, TRACKS, payout };
