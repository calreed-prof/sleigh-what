// TV screens before a race. Each takes the game state and returns HTML.
// The crowd on the title screen: racer, width, and how far it's sunk into the snow.
const CAST = [['yeti', 200, 34], ['elf', 164, 20], ['candycane', 158, 26], ['santa', 196, 26], ['ginger', 166, 14], ['leglamp', 160, 10], ['grinch', 188, 22], ['frosty', 186, 18], ['sugarplum', 164, 18], ['nutcracker', 178, 14], ['rudolph', 186, 22], ['treestar', 160, 14], ['polarbear', 196, 22]];
SCREENS.lobby = s => {
  const n = s.players.length;
  const qrs = `<svg viewBox="0 0 ${s.qr.length} ${s.qr.length}" shape-rendering="crispEdges"><path fill="#111" d="${s.qr.map((r, y) => [...r].map((v, x) => v === '1' ? `M${x} ${y}h1v1h-1z` : '').join('')).join('')}"/></svg>`;
  // Names are pegged to one or two sagging strings tied to the QR code, and get smaller as the strings fill up.
  const rows = n > 4 ? 2 : 1, cols = n > 8 ? 6 : 4, size = n > 8 ? 24 : 35, W = 1190, sag = 22;
  // Each string runs from the left edge of the screen up to the side of the QR code, which hides its end.
  const ends = r => rows > 1 ? [[404, 326], [480, 392]][r] : [432, 380], yAt = (r, u) => { const [a, b] = ends(r); return a + (b - a) * u + sag * 4 * u * (1 - u); };
  // The short rows fill from the middle, so two names don't hang off to one side.
  const spot = i => { const c = i % cols, t = ((cols === 4 ? [1, 2, 0, 3][c] : c) + .5) / cols; const x = 20 + t * (W - 40); return `left:${Math.round(x)}px;top:${Math.round(yAt(Math.floor(i / cols), x / W))}px;width:${Math.floor((W - 40) / cols) - 4}px`; };
  const string = r => { const [a, b] = ends(r); return `M0 ${a}Q${W / 2} ${(a + b) / 2 + sag * 2} ${W} ${b}`; };
  return `<svg class="string" viewBox="0 0 1600 900" aria-hidden="true"><path d="${string(0)}"/><path d="${rows > 1 ? string(1) : ''}"/></svg>
<div class="lobbyL">${logo()}</div>
<div class="join"><div class="qr">${qrs}</div><h2 class="big">Scan to play</h2><p><b>${s.url.replace('http://', '')}</b> on the same Wi-Fi as this computer</p></div>
<div class="names" style="font-size:${size}px">${s.players.map((p, i) => `<div class="hang" style="${spot(i)}">${tag(p)}<button data-h="kick" data-t="${p.id}" aria-label="Remove ${esc(p.name)}">×</button></div>`).join('')}</div>
<p class="nobody big">${n ? '' : 'Join, and your name goes up here'}</p>
<div class="cast">${CAST.map(([k, w, sink]) => `<div style="width:${w}px;margin-bottom:${-sink}px">${art(k)}</div>`).join('')}</div>
<div class="bank">${drift(2)}</div>
<div class="modes" role="group" aria-label="How to choose racers">${[['random', 'Random racers', `${s.teamSize} each, new ones every race`], ['draft', 'Snake draft', `Take turns choosing ${s.teamSize} each`]].map(([m, t, d]) => `<button class="mode" data-h="mode" data-m="${m}" aria-pressed="${s.mode === m}"><i></i><span><b class="big">${t}</b>${d}</span></button>`).join('')}</div>
<div class="go"><span>${n >= 2 ? `${n < 12 ? `Room for ${12 - n} more.` : 'The race is full.'}` : n ? 'One more player and you can start.' : 'You need at least 2 players.'}</span>${n >= 2 ? '<button class="btn red" data-h="advance">Start the game</button>' : ''}</div>`;
};
SCREENS.draft = s => {
  const d = s.draft, who = P(d.current), next = d.next.slice(1);
  return `<div class="dhead"><h1 class="big">${tag(who)} pick a racer!</h1><p><b class="big">Round ${d.round} of ${d.rounds}</b>Read the powers on your phone</p><div class="tbar"><div id="timer"></div></div></div>
<div class="shelves">${[0, 1, 2, 3].map(i => `<div>${drift(i * 2 + 1)}</div>`).join('')}</div>
<div class="pool">${d.pool.map(c => `<div class="dc ${c.owner ? 'taken' : ''}">${art(c.key)}<h3 class="big">${esc(c.name)}</h3>${c.owner ? tag(P(c.owner), 'own') : ''}</div>`).join('')}</div>
<div class="upnext"><b class="big">${next.length ? 'Next' : 'Last pick, then we race!'}</b><div>${next.map(id => tag(P(id))).join('')}</div><button class="btn" data-h="advance">Pick for them</button></div>`;
};
SCREENS.vote = s => {
  const n = s.players.length, by = m => s.players.filter(p => s.votes[p.id] === m.no), most = Math.max(1, ...s.maps.map(m => by(m).length)), tied = s.maps.filter(m => by(m).length === most).length > 1;
  return `<div class="head"><h1 class="big">Race ${s.raceNo + 1}: vote for a map!</h1></div>
<div class="maps">${s.maps.map(m => { const v = by(m), lead = v.length === most; return `<div class="mc card ${lead ? 'lead' : ''}"><div class="pic">${mini(m)}</div><div class="mt"><h2 class="big">${esc(m.name)}</h2><b class="big">${v.length ? `${v.length} vote${v.length > 1 ? 's' : ''}` : ''}</b></div><p>${esc(m.about)}</p><div class="vs">${v.map(p => tag(p)).join('')}</div><strong class="big">${lead ? tied ? 'Tied for the lead' : 'In the lead' : ''}</strong></div>`; }).join('')}</div>
<div class="foot"><span>${s.ready.length} of ${n} voted. A tie is settled at random.</span><button class="btn" data-h="advance">Count the votes</button></div>`;
};
// An open box while someone is choosing, and a wrapped present once they have. Every present is
// the same shape, so it gives nothing away about the racer inside.
const present = `<svg viewBox="0 0 120 112" preserveAspectRatio="xMidYMax" aria-hidden="true"><g class="open"><path d="M22 46H98V62H22Z" fill="#7a4a24"/><path d="M22 46L4 34L16 24L36 40ZM98 46L116 34L104 24L84 40Z" fill="#e0b27c"/><path d="M18 52H102V110H18Z" fill="#cf9a5f"/><path d="M80 52H102V110H80Z" fill="#b98449"/><path d="M52 52H68V74H52Z" fill="#e9c797"/></g>
<g class="shut"><path d="M18 50H102V110H18Z" fill="var(--c)"/><path d="M82 50H102V110H82Z" fill="#111" opacity=".16"/><path d="M52 50H68V110H52Z" fill="var(--rib)"/><path d="M12 36H108V56H12Z" fill="var(--c)"/><path d="M12 51H108V56H12Z" fill="#111" opacity=".22"/><path d="M52 36H68V56H52Z" fill="var(--rib)"/><g class="bow" fill="var(--rib)"><path d="M60 36C44 40 24 34 28 18C31 4 54 14 60 36ZM60 36C76 40 96 34 92 18C89 4 66 14 60 36Z"/><path d="M58 32C48 33 37 30 38 22C39 15 52 22 58 32ZM62 32C72 33 83 30 82 22C81 15 68 22 62 32Z" fill="#111" opacity=".3"/><circle cx="60" cy="32" r="8"/></g></g></svg>`;
SCREENS.pick = s => {
  const n = s.players.length, rows = n > 4 ? 2 : 1, cols = Math.ceil(n / rows);
  return `<div class="head"><h1 class="big">Race ${s.raceNo}: pick your racer!</h1><p>Choose on your phone. Keep it secret.</p></div>
<div class="ledges r${rows}"><div>${drift(5)}</div><div>${drift(1)}</div></div>
<div class="gifts r${rows}" style="--cols:${cols}">${s.players.map(p => `<div class="gift ${s.ready.includes(p.id) ? 'ready' : ''}" style="--c:${p.color};--rib:${p.color === '#f3f3f3' ? 'var(--red)' : 'var(--cream)'}">${present}${tag(p)}</div>`).join('')}</div>
${trackTag()}<div class="foot"><button class="btn" data-h="advance">Pick for the rest</button><span>${s.ready.length === n ? 'Everyone is ready' : `${s.ready.length} of ${n} ready`}</span></div>`;
};
