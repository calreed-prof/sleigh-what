// Every racer and the numbers behind their power. Change a number here and the
// card text changes with it.
const P = {
  reindeer: 5, santa: 2, frostyUp: 3, frostyDown: 2, frostyMelt: 22,
  sleigh: [0, -1, 1, 3, 5, 7, 8], nutMin: 5, nutRange: 3, nutBack: 2, nutMarch: 2,
  krampusBack: 2, krampusSelf: 1, duelRange: 2, duelMove: 2, ginger: 2, stackFall: 1, yetiStep: 1, yetiTax: 1,
  cakeSlide: 1, caroler: 1, mistletoe: 1, timLast: 2, timSelf: 1, trainBase: 1, trainPer: 2,
  clausBonus: 1, gold: 1, swapRange: 3, elf: 5, kevinRun: 1, grandmaBonus: 1, grandmaPts: 3,
};
const rudolphPer = n => (n >= 9 ? 3 : n >= 6 ? 2 : 1);
const kissTax = n => (n >= 7 ? 2 : 1);
const grandmaPts = n => (n >= 9 ? P.grandmaPts : 2);
const R = {
  reindeer:  { name: 'Reindeer Team', bg: 'gold', text: () => `Each turn, I can roll, or skip the roll and move ${P.reindeer}.` },
  santa:     { name: 'Mall Santa', bg: 'red', text: () => `+${P.santa} to every roll. But if I start my turn in first, even tied, I stop for cookies and miss that turn.` },
  frosty:    { name: 'Frosty-ish', bg: 'white', text: () => `+${P.frostyUp} to every roll. Once I reach the last ${30 - P.frostyMelt} spaces I melt, and it's -${P.frostyDown} instead.` },
  rudolph:   { name: 'Rudolph', bg: 'green', text: n => `+1 to my roll for every ${rudolphPer(n) > 1 ? rudolphPer(n) + ' racers' : 'racer'} ahead of me. The further behind, the brighter I glow!` },
  mrsclaus:  { name: 'Mrs. Claus', bg: 'red', text: () => `+${P.clausBonus} to every roll. I can reroll as often as I like, but each reroll costs me 1.` },
  sugarplum: { name: 'Sugar Plum Fairy', bg: 'white', text: () => `I fly! Spaces with racers on them don't count when I move, no matter how many there are.` },
  shopper:   { name: 'Last-Minute Shopper', bg: 'gold', text: () => `After I roll, I can double it! But then I skip my next turn.` },
  stacker:   { name: 'Cookie Stacker', bg: 'green', text: () => `I can keep rolling and add them up. But if a roll isn't higher than my last one, I go back ${P.stackFall} instead.` },
  sleigh:    { name: 'Runaway Sleigh', bg: 'red', text: () => `If I roll a 1, I go back ${-P.sleigh[1]}. Rolls of 2, 3, 4, 5 and 6 move me ${P.sleigh.slice(2, 6).join(', ')} and ${P.sleigh[6]}.` },
  grinch:    { name: 'The Grinch', bg: 'green', text: () => `For every racer I pass, they go back 1 and I move 1 extra.` },
  nutcracker:{ name: 'Nutcracker', bg: 'white', text: () => `When I roll a ${P.nutMin === 5 ? '5 or 6' : '6'}, everyone within ${P.nutRange} spaces of me goes back ${P.nutBack}, and I move ${P.nutMarch} extra.` },
  krampus:   { name: 'Krampus', bg: 'red', text: () => `Every turn before I roll, I can send any racer back ${P.krampusBack}${P.krampusSelf ? ` and move ahead ${P.krampusSelf}` : ''}.` },
  fruitcake: { name: 'Fruitcake', bg: 'red', text: () => `If I land on a racer, or they land on me, they skip their next turn and I move ${P.cakeSlide}.` },
  lights:    { name: 'Tangled Lights', bg: 'green', text: () => `Nobody gets past me! Anyone who tries to pass gets tangled and stops on my space.` },
  yeti:      { name: 'Yeti', bg: 'white', text: () => `-${P.yetiTax} to my rolls. But nobody can share my space! Every time, I bump them back 1 and stomp ahead ${P.yetiStep}.` },
  snowball:  { name: 'Snowball Kid', bg: 'gold', text: () => `Before I roll, I can duel a racer within ${P.duelRange} spaces. High roll moves ${P.duelMove}. I win ties and go until I lose!` },
  ginger:    { name: 'Ginger Snap', bg: 'gold', text: () => `Every time a racer lands on my space, I run ahead ${P.ginger}.` },
  caroler:   { name: 'Caroler', bg: 'white', text: () => `Every time anyone rolls a 1, even me, I move ${P.caroler}.` },
  mistletoe: { name: 'Mistletoe', bg: 'green', text: n => `-${kissTax(n)} to my rolls. But every time a racer lands on a space with just one other racer, I move ${P.mistletoe}.` },
  tinytim:   { name: 'Tiny Tim', bg: 'gold', text: () => `Before I roll, I can move everyone in last place ahead ${P.timLast}. Then I move ${P.timSelf} and still get to roll.` },
  train:     { name: 'Christmas Train', bg: 'red', text: () => `+${P.trainBase} to every roll. Racers on my space ride along with me, and each one adds +${P.trainPer}.` },
  scrooge:   { name: 'Ebenezer Scrooge', bg: 'green', text: () => `A ghost helps me every other turn, and each one is stronger: +1, +3, +5, +7 and so on.` },
  wisemen:   { name: 'Three Wise Men', bg: 'gold', text: () => `Every roll, I choose a gift: Gold (+${P.gold}) or Frankincense (reroll). Myrrh blocks every attack on me.` },
  regifter:  { name: 'Regifter', bg: 'red', text: () => `Every turn before I roll, I can swap places with a racer up to ${P.swapRange} spaces ahead.` },
  elf:       { name: 'Elf on the Shelf', bg: 'red', text: () => `If nobody else is on my space, I can sneak ahead ${P.elf} instead of rolling.` },
  mystery:   { name: 'Mystery Present', bg: 'gold', text: () => `Surprise! I get a new random racer's power every turn.` },
  grandma:   { name: 'Grandma', bg: 'white', text: n => `I pick a favorite racer. They get +${P.grandmaBonus} to every roll, and if they win, I get ${grandmaPts(n)} points.` },
  coal:      { name: 'Lump of Coal', bg: 'white', text: () => `Every time I start my turn alone in last place, I get 1 point.` },
  kevin:     { name: 'Kevin McCallister', bg: 'red', text: () => `I set booby traps! Anyone who passes me skips their next turn, and I move ${P.kevinRun}.` },
  bandits:   { name: 'Wet Bandits', bg: 'green', text: () => `We copy the power of whoever's in first. When we're in first, we have no power.` },
  luther:    { name: 'Luther Krank', bg: 'gold', text: () => `Every time another racer finishes, I roll the die. On a 6, I finish right behind them!` },
};
module.exports = { P, R, rudolphPer, grandmaPts, kissTax };
