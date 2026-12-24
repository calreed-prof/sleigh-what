// Every racer and the numbers behind their power. Change a number here and the
// card text changes with it.
const P = {
  reindeer: 5, santa: 2, frostyUp: 3, frostyDown: 2, frostyMelt: 22, rudolphMax: 3,
  sleigh: [0, -1, 1, 3, 5, 7, 8], grinchMax: 2, nutMin: 5, nutRange: 3, nutBack: 2,
  krampusUses: 2, krampusBack: 3, duelRange: 2, duelMove: 2, ginger: 2, plumMax: 2, stackFall: 1, yetiStep: 1, trainPer: 2, pullAhead: 2, nutMarch: 2, krampusSelf: 3, cakeSlide: 1, caroler: 2,
  mistletoe: 1, timLast: 2, timSelf: 1, trainMax: 6, trainBase: 1, clausBonus: 1, scrooge: { 2: 1, 4: 3, 6: 5 },
  gold: 3, swapRange: 6, elf: 4, grandmaBonus: 1, grandmaPts: 3, coalMax: 3,
};
const rudolphPer = n => (n >= 9 ? 3 : n >= 6 ? 2 : 1);
const grandmaPts = n => (n >= 9 ? P.grandmaPts : 2);
const coalMax = n => (n >= 9 ? P.coalMax : 2);
const rudolphMax = n => (n >= 6 ? P.rudolphMax : 2);
const R = {
  reindeer:  { name: 'Reindeer Team', bg: 'gold',  text: () => `Roll, or skip rolling and move ${P.reindeer}.` },
  santa:     { name: 'Mall Santa', bg: 'red',      text: () => `+${P.santa} to every roll. But in first, even tied? Cookie break! Skip your turn.` },
  frosty:    { name: 'Frosty-ish', bg: 'white',    text: () => `+${P.frostyUp} to every roll until the last ${30 - P.frostyMelt} spaces. Then I melt: -${P.frostyDown}.` },
  rudolph:   { name: 'Rudolph', bg: 'green',       text: n => `+1 for every ${rudolphPer(n) > 1 ? rudolphPer(n) + ' racers' : 'racer'} ahead of me, up to +${rudolphMax(n)}.` },
  mrsclaus:  { name: 'Mrs. Claus', bg: 'red',      text: () => `Don't like your roll? Reroll once per turn and keep the better one, +${P.clausBonus}.` },
  sugarplum: { name: 'Sugar Plum Fairy', bg: 'white', text: () => `Leap over spaces with racers on them. Up to ${P.plumMax} a turn don't count!` },
  shopper:   { name: 'Last-Minute Shopper', bg: 'gold', text: () => `Double any roll! Then skip your next turn to recover.` },
  stacker:   { name: 'Cookie Stacker', bg: 'green', text: () => `Keep rolling and adding. If a roll isn't higher than the last, it all falls: back ${P.stackFall}.` },
  sleigh:    { name: 'Runaway Sleigh', bg: 'red',  text: () => `Rolls 1-6 become: ${P.sleigh.slice(1).map(v => v < 0 ? 'back ' + -v : v).join(', ')}.` },
  grinch:    { name: 'The Grinch', bg: 'green',    text: () => `Pass a racer, steal 1 space from them. Up to ${P.grinchMax} per turn.` },
  nutcracker:{ name: 'Nutcracker', bg: 'white',    text: () => `Roll a ${P.nutMin === 5 ? '5 or 6' : '6'}: CRACK! Everyone within ${P.nutRange} goes back ${P.nutBack}, and I get +${P.nutMarch}.` },
  krampus:   { name: 'Krampus', bg: 'red',         text: () => `${P.krampusUses === 2 ? 'Twice' : P.krampusUses + ' times'} per race, send a racer back ${P.krampusBack} and move ${P.krampusSelf}.` },
  fruitcake: { name: 'Fruitcake', bg: 'red',       text: () => `Land on me, or I land on you, and you skip a turn. Then I slide ${P.cakeSlide}.` },
  lights:    { name: 'Tangled Lights', bg: 'green', text: () => `The first racer to pass me each round skips a turn, and I get pulled ahead ${P.pullAhead}.` },
  yeti:      { name: 'Yeti', bg: 'white',          text: () => `Nobody fits on my space! They get bumped back 1 and I stomp ahead ${P.yetiStep} (twice a round, max).` },
  snowball:  { name: 'Snowball Kid', bg: 'gold',   text: () => `Once per turn, duel a racer within ${P.duelRange} spaces. Higher roll moves ${P.duelMove}. I win ties.` },
  ginger:    { name: 'Ginger Snap', bg: 'gold',    text: () => `When someone lands on me, I run ${P.ginger}! (Once a round.)` },
  caroler:   { name: 'Caroler', bg: 'white',       text: () => `When anyone rolls a 1, I move ${P.caroler}. (Once a round.)` },
  mistletoe: { name: 'Mistletoe', bg: 'green',     text: () => `When exactly two racers end up on a space together, I move ${P.mistletoe}. (Once a round.)` },
  tinytim:   { name: 'Tiny Tim', bg: 'gold',       text: () => `Before rolling, move everyone in last place ${P.timLast}. Then I move ${P.timSelf}.` },
  train:     { name: 'Christmas Train', bg: 'red', text: () => `+${P.trainBase} to every roll. Racers on my space ride along: +${P.trainPer} each, up to +${P.trainMax}.` },
  scrooge:   { name: 'Ebenezer Scrooge', bg: 'green', text: () => `Ghosts visit on turns 2, 4 and 6: +${P.scrooge[2]}, +${P.scrooge[4]}, +${P.scrooge[6]}.` },
  wisemen:   { name: 'Three Wise Men', bg: 'gold', text: () => `One use each. Gold: +${P.gold}. Frankincense: reroll. Myrrh: blocks an attack.` },
  regifter:  { name: 'Regifter', bg: 'red',        text: () => `Once per race, swap places with a racer up to ${P.swapRange} ahead.` },
  elf:       { name: 'Elf on the Shelf', bg: 'red', text: () => `Nobody else on my space? Nobody's watching! Move ${P.elf} instead of rolling.` },
  mystery:   { name: 'Mystery Present', bg: 'gold', text: () => `Start with a random power. Once per race, shake me for a new one.` },
  grandma:   { name: 'Grandma', bg: 'white',       text: n => `Pick a favorite: they get +${P.grandmaBonus} to every roll. If they win, I get ${grandmaPts(n)} points.` },
  coal:      { name: 'Lump of Coal', bg: 'white',  text: n => `Start a turn alone in last? Get 1 point. Up to ${coalMax(n)} per race.` },
  kevin:     { name: 'Kevin McCallister', bg: 'red', text: () => `I set booby traps! Anyone who passes me trips and skips a turn.` },
  bandits:   { name: 'Wet Bandits', bg: 'green',   text: () => `We steal the power of whoever's in first. If that's us, there's nobody to rob!` },
  luther:    { name: 'Luther Krank', bg: 'gold',   text: () => `When someone else wins, I roll. On a 6, I skip straight to 2nd place!` },
};
module.exports = { P, R, rudolphPer, rudolphMax, grandmaPts, coalMax };
