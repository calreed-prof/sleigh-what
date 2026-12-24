# Sleigh What?!

A Christmas party racing game for 2-12 people. One computer runs the game and shows the race on the TV. Everyone else plays from their phone's browser, with nothing to install.

Each game is three races. Before each race everyone votes for a map. Then you secretly choose a racer with a rule-bending power, then predict who will win.

There are six maps. The one with the most votes wins, ties are picked at random, and no map comes up twice in a game:

| Map | What it's like |
|---|---|
| Candy Cane Lane | The calm one. A few zooms and trips. |
| Rooftop Rumble | A bit of everything. |
| Avalanche Alley | A wild ride, right up to the finish. |
| Northern Lights | The most stars to collect. |
| Toy Shop Shuffle | Bonus rolls and surprise swaps. |
| Slippery Pond | Zoom ahead or slide back. No stars. |

These are the special spots:

| Spot | What happens |
|---|---|
| Star | Score 1 point |
| +2, +4 | Zoom ahead |
| -4 | Slide back |
| ROLL! | Roll again and move that far |
| SWAP! | Trade places with a random racer |
| TRIP! | Skip your next turn |

Spots chain: if one drops you on another, that one counts too.

There are 41 racers to discover. The host chooses how you get them, on the TV or on the first player's phone:

- **Random racers:** everyone is dealt three new racers for every race, and never sees the same one twice in a game.
- **Snake draft:** players take turns choosing a team for the whole game. The order reverses each round, so whoever picks last in one round picks first in the next.

In a draft, everyone gets three racers and races each one once.

## Play

1. Install the LTS version of [Node.js](https://nodejs.org) on the computer that will run the game. You need version 20 or newer.
2. Download this repository and unzip it.
3. Open **Start Sleigh What (Mac).command** or **Start Sleigh What (Windows).bat**, or run `node server.js` in this folder.
4. If the computer asks about incoming connections, choose **Allow**. Phones can't join without it.
5. Show the page that opens on your TV, and click it once to turn on sound.
6. Connect everyone to the same Wi-Fi and scan the QR code.

## If something goes wrong

| Problem | Try this |
|---|---|
| Phones can't open the page | Check that they're on the same Wi-Fi, not a guest network, and that the firewall allows Node. Work computers often block this. |
| The Mac file won't open | Open Terminal, type `node ` with a space, drag `server.js` into the window, and press Return. |
| The QR code shows the wrong address | Start with `HOST_IP=192.168.x.x node server.js`. |
| Port 3000 is in use | Start with `PORT=3001 node server.js`. |
| Phones keep going to sleep | On iPhone: Settings > Display & Brightness > Auto-Lock > Never. A phone that locks rejoins when you wake it. |
| Turns feel rushed | Start with `TURN_SECONDS=25 node server.js`. The default is 15. For draft picks, use `DRAFT_SECONDS`. The default is 30. |

Move the mouse on the TV screen to see **Pause**, **Full screen** and **Start over**.

Settings written as `NAME=value` work in Mac and Linux terminals. In Windows PowerShell, use `$env:PORT=3001; node server.js`.

## Change the game

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

Inspired by the board game [Magical Athlete](https://www.cmyk.games/products/magical-athlete). This is an unofficial fan project, not affiliated with its publisher. The fonts, Chango, Lilita One and Fredoka, come from Google Fonts under the SIL Open Font License. Their license files are in `licenses/`.
