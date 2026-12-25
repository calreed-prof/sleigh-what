# Contributing

These rules apply to everyone, people and AI agents alike.

## Rules

1. **Add no dependencies.** The game must run with `node server.js` and nothing else. No npm packages, build step or framework.
2. **Work offline.** Don't load anything from the internet while the game runs. Fonts, art and sounds live in this repository.
3. **Keep the rules on the server.** `engine.js` decides everything that happens. The TV and phones only display it and send choices.
4. **Never trust a phone.** Check every request on the server, and pass player names through `esc()` before putting them in HTML.
5. **Don't spoil results.** Phones must not learn an outcome before the TV has shown it.
6. **Keep it family-friendly.** No alcohol, smoking, crude jokes or gore.
7. **Keep it readable from a couch.** Card text is 110 characters or fewer, in plain words. "I" and "me" always mean the racer on the card. Say "skip their next turn" and "every time", so every card uses the same words.
8. **Commit no personal information.** No real names, addresses, passwords or keys, including in tests.
9. **Run `npm test` before every commit.** Run `npm run balance` too if you touched a power, the track or the scoring.

## Where things are

| File | What it does |
|---|---|
| `racers.js` | Racer names, card text, and every power's numbers (`P`) |
| `engine.js` | Teams, the snake draft, the map vote, turns, movement, powers, scoring, and the `bot` used for testing |
| `server.js` | Web server, joining, timers, and what each screen is sent |
| `qr.js` | Makes the QR code |
| `sim.js` | Simulates thousands of races to check balance |
| `public/tv.html` | TV page: connection, event playback, timing and sound |
| `public/tv-track.js`, `.css` | The six tracks: shapes, spaces and scenery |
| `public/tv-race.js`, `.css` | The rest of the race screen, and the pop-ups |
| `public/tv-setup.js`, `.css` | Lobby, draft, map vote and racer pick |
| `public/tv-results.js`, `.css` | Racer reveal, results and final scores |
| `public/phone.html` | Phone controller |
| `public/art.js` | Racer drawings, dice, gift tags, snowdrifts, starbursts and the title |
| `public/style.css` | Shared fonts, cards, buttons and gift tags, and the background color of each screen |
| `test/` | Rules tests, and full games played by simulated phones |

## How a turn works

1. A phone sends a choice to `/api/act`.
2. `engine.js` applies it and adds events such as `roll`, `move` and `burst` to a list. Each event says how many milliseconds it takes to show.
3. The server sends the events to the TV and tells the phones to wait.
4. When that time has passed, the server sends every phone the new state.

`PACE` and `STEP_MS` at the top of `engine.js` set how slowly pop-ups and pieces move. Give any new event a realistic `ms`, and handle it in `play()` in `tv.html`. Otherwise the TV and phones drift apart.

## Pages from an older version

People leave the TV and phone pages open between versions. An old page has old drawings and can't show new screens. Every page sends its version (`v`) with each request, and the server turns away any that don't match. Send `v` with any new request, or the server will refuse it.

## Game rules to preserve

- Tiles always count. Any landing on a special space takes effect, whether the racer rolled, was pushed, swapped or used a power. `relocate()` handles this.
- Nothing can loop. Each racer can set off each tile once per action (`race.tiles`). Keep that guard.
- Powers don't set off other powers. Only a racer's main move triggers passing and landing effects.
- The Wet Bandits copy the leader at the start of every turn, so two racers can hold the same power. Use `holders(key)`, which returns a list, and never assume there's only one.
- Powers have no limits per turn, round or race. If one is too strong, give it a smaller number or a cost instead of a cap.
- A racer who has just skipped a turn can't be tripped by another racer until they finish their next one (`grace`). TRIP! tiles ignore this.
- Use `trip()` and `relocate()` instead of setting `skip` or `pos` directly. Check `blocked()` before attacking someone, so myrrh works.
- In random mode, everyone gets new racers every race and never the same one twice in a game (`seen`).
- In draft mode, everyone on a team races once before anyone on it races again (`raced`).
- Roll dice with `rollFor(racer)`, not `d6()`, so the Leg Lamp works.
- An extra turn must need real progress, like the Polar Bear's. Otherwise a race may never end.
- After moving someone, check whether they finished or the race ended (`race.over`) before doing more.

## Add or change a track

Tracks are in `TRACKS` in `engine.js`. Players vote for one before each race, and a track can't come up twice in a game. Each has 30 spaces, a short `about` line for the vote, and tiles are `'+N'`, `'-N'`, `'TRIP'`, `'STAR'`, `'ROLL'` or `'SWAP'`. Moves of + and - must never lead back to where they started. At most a quarter of them on each track may lead onto another special space, and never onto another + or -. There are tests for both. The matching shape is in `SHAPES` in `public/tv-track.js`, in the same order, with 31 spots at least 100 apart. `along()` spreads them evenly along a line. Run `npm run balance` afterward. It plays all the tracks.

## Add or change a racer

1. Add it to `R` in `racers.js`, with its numbers in `P`. Build the card text from those numbers so they always match.
2. Add its behavior to `engine.js`. If it gives the player a choice, add that to `options()`, `act()` and `bot()`.
3. Draw it in `public/art.js` under the same key, in a 100 x 100 box with thick black outlines and a big expression. Use the shared colors, `eyes()`, mouths and other helpers at the top of that file so it matches the rest. The white sticker edge is added for you. Check that it's still clear at 48 pixels.
4. Add a test to `test/rules.test.js`.
5. Run `npm run balance`. The first three columns show points earned compared with the average racer for 5, 8 and 12 players. Aim for **0.5 to 1.6** in all three.

Racers are never shared, so the number of racers sets the team size (`teamSize()`). The current 41 cover three each for a full game of 12, with a few to spare. Never go below 36.

## Look and feel

Every screen is a snowy place, not a stack of boxes, and the racer drawings are the stars.

- Thick black outlines are only for toys: racers, spaces, dice and the title. Panels, buttons and scenery have none, so the toys stand out.
- Panels and buttons (`.card`, `.btn`) are flat color with a thick lower edge. Use few of them.
- A player is always a gift tag in their color: `tag(player)`. Snow comes from `drift()`.
- The background changes with each step of the game, and matches on the TV and phones. Use `--ground`, `--on` and `--head` from `style.css` instead of fixed colors.
- Chango is only for the title, Lilita One is for headings, names and buttons, and Fredoka is for everything else.

TV and phone screens are updated with `redraw()`, which changes only what's different, so names and cards don't pop in again. When a racer is using someone else's power, always show their own name and drawing, with the power as a badge: `art(card, power)`.

If you change a screen, look at it in a browser with 2 players and with 12. Check the TV at 1600 x 900 and the phone at 375 pixels wide. You can open `http://localhost:3000/play` to see the phone screen on the computer running the game.

## Submitting a change

1. Make a branch. Don't commit straight to `main`.
2. Keep each pull request to one change.
3. Say what changed for players, how you tested it, and what you couldn't test. Include a screenshot for visual changes and the balance table for power changes.
4. Never say something was tested on real phones or a TV unless it was.
