// Emberfall Duels card catalogue: 5 suits, 24 distinct cards, 3 bosses, 6 relics.
// Every suit owns one job and one colour + shape, so a card reads at thumbnail size:
//   Ember (orange flame)  — direct damage
//   Stone (slate hexagon) — block that blunts the boss intent you can see coming
//   Tide  (teal droplet)  — draw, energy and healing
//   Thorn (green spike)   — poison that ticks every boss turn and doubles on resonance
//   Star  (violet star)   — wild: counts as every suit for resonance, bends the rules
// Playing three cards of one suit in a turn fires that suit's Resonance bonus.
// Playing costs in strictly ascending order builds a Chain: +2 damage per chain step.

export const SUITS = {
  ember: { name: 'Ember', color: '#ff7a2f', deep: '#8a2c08', glow: 'rgba(255,122,47,.55)',
    icon: 'M12 2c1 4-3 5-3 8a3 3 0 0 0 6 0c0-1-.5-2-1-3 3 1.5 5 4.4 5 7.5A7 7 0 0 1 5 14.5C5 8 11 6 12 2z',
    resonance: 'RESONANCE: +7 damage' },
  stone: { name: 'Stone', color: '#9fb4c7', deep: '#33475c', glow: 'rgba(159,180,199,.5)',
    icon: 'M12 2l8 5v10l-8 5-8-5V7z',
    resonance: 'RESONANCE: +9 block' },
  tide: { name: 'Tide', color: '#2fd4c4', deep: '#0a4f4a', glow: 'rgba(47,212,196,.5)',
    icon: 'M12 2s7 8.2 7 13a7 7 0 0 1-14 0c0-4.8 7-13 7-13z',
    resonance: 'RESONANCE: +2 energy, draw 2' },
  thorn: { name: 'Thorn', color: '#7ee24a', deep: '#2c5a10', glow: 'rgba(126,226,74,.5)',
    icon: 'M12 2l3 9 7-3-5 7 4 7-9-4-9 4 4-7-5-7 7 3z',
    resonance: 'RESONANCE: poison doubles' },
  star: { name: 'Star', color: '#c792ff', deep: '#4a1e7a', glow: 'rgba(199,146,255,.55)',
    icon: 'M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z',
    resonance: 'RESONANCE: heal 6, draw 1' },
};

// fx keys the engine understands: dmg, block, poison, draw, energy, heal, weak, vuln,
// strip (remove boss block), echo (play a copy of the last card), thorns (reflect).
export const CARDS = {
  spark:      { suit: 'ember', cost: 0, name: 'Spark Jab',      value: 4,  fx: { dmg: 4 },            text: 'Deal 4 damage.' },
  slash:      { suit: 'ember', cost: 1, name: 'Ember Slash',    value: 8,  fx: { dmg: 8 },            text: 'Deal 8 damage.' },
  twin:       { suit: 'ember', cost: 1, name: 'Twin Cinders',   value: 6,  fx: { dmg: 6, draw: 1 },   text: 'Deal 6 damage. Draw 1.' },
  cleave:     { suit: 'ember', cost: 2, name: 'Magma Cleave',   value: 15, fx: { dmg: 15 },           text: 'Deal 15 damage.' },
  eruption:   { suit: 'ember', cost: 3, name: 'Eruption',       value: 24, fx: { dmg: 24 },           text: 'Deal 24 damage.' },
  guard:      { suit: 'stone', cost: 1, name: 'Stone Guard',    value: 9,  fx: { block: 9 },          text: 'Gain 9 block.' },
  bulwark:    { suit: 'stone', cost: 2, name: 'Bulwark',        value: 16, fx: { block: 16 },         text: 'Gain 16 block.' },
  aegis:      { suit: 'stone', cost: 1, name: 'Aegis Shard',    value: 6,  fx: { block: 6, thorns: 4 }, text: 'Gain 6 block. Reflect 4.' },
  quake:      { suit: 'stone', cost: 2, name: 'Quake Slam',     value: 10, fx: { dmg: 10, block: 8 }, text: 'Deal 10. Gain 8 block.' },
  ripple:     { suit: 'tide',  cost: 0, name: 'Ripple',         value: 1,  fx: { draw: 2 },           text: 'Draw 2 cards.' },
  surge:      { suit: 'tide',  cost: 1, name: 'Surge',          value: 2,  fx: { energy: 2, draw: 1 }, text: 'Gain 2 energy. Draw 1.' },
  mend:       { suit: 'tide',  cost: 1, name: 'Mending Rain',   value: 7,  fx: { heal: 7 },           text: 'Heal 7 HP.' },
  undertow:   { suit: 'tide',  cost: 1, name: 'Undertow',       value: 6,  fx: { dmg: 6, weak: 1 },   text: 'Deal 6. Boss Weak 1 turn.' },
  maelstrom:  { suit: 'tide',  cost: 2, name: 'Maelstrom',      value: 12, fx: { dmg: 12, draw: 2 },  text: 'Deal 12. Draw 2.' },
  sting:      { suit: 'thorn', cost: 0, name: 'Thorn Sting',    value: 3,  fx: { poison: 3 },         text: 'Apply 3 poison.' },
  venom:      { suit: 'thorn', cost: 1, name: 'Venom Bite',     value: 5,  fx: { dmg: 5, poison: 4 }, text: 'Deal 5. Apply 4 poison.' },
  bramble:    { suit: 'thorn', cost: 1, name: 'Bramble Wall',   value: 7,  fx: { block: 7, poison: 3 }, text: 'Gain 7 block. 3 poison.' },
  nightshade: { suit: 'thorn', cost: 2, name: 'Nightshade',     value: 9,  fx: { poison: 9, vuln: 1 }, text: 'Apply 9 poison. Vulnerable.' },
  wish:       { suit: 'star',  cost: 0, name: 'Small Wish',     value: 1,  fx: { energy: 1, draw: 1 }, text: 'Gain 1 energy. Draw 1.' },
  comet:      { suit: 'star',  cost: 2, name: 'Comet Fall',     value: 16, fx: { dmg: 16, strip: 1 }, text: 'Deal 16. Shatter boss block.' },
  eclipse:    { suit: 'star',  cost: 2, name: 'Eclipse',        value: 8,  fx: { dmg: 8, weak: 2, block: 8 }, text: 'Deal 8, 8 block, Weak 2.' },
  supernova:  { suit: 'star',  cost: 3, name: 'Supernova',      value: 20, fx: { dmg: 20, heal: 6 },  text: 'Deal 20. Heal 6.' },
  echo:       { suit: 'star',  cost: 1, name: 'Echo Star',      value: 0,  fx: { echo: 1 },           text: 'Replay your last card free.' },
  prism:      { suit: 'star',  cost: 1, name: 'Prism Guard',    value: 8,  fx: { block: 8, draw: 1 }, text: 'Gain 8 block. Draw 1.' },
};

// The 36-card starting deck: every suit represented, curve weighted to 1-cost plays
// so a first hand can already chase a resonance or an ascending chain.
export const START_DECK = [
  'spark', 'spark', 'slash', 'slash', 'slash', 'twin', 'cleave', 'eruption',
  'guard', 'guard', 'guard', 'bulwark', 'aegis', 'quake',
  'ripple', 'ripple', 'surge', 'mend', 'undertow', 'maelstrom',
  'sting', 'sting', 'venom', 'venom', 'bramble', 'nightshade',
  'wish', 'wish', 'comet', 'eclipse', 'supernova', 'echo', 'prism',
  'slash', 'guard', 'venom',
];

// Bosses telegraph every move one turn ahead (the intent bubble), so Stone and
// Weak are decisions, not guesses. move kinds: attack, heavy (charge then hit),
// shield, poison (poisons the player), heal, buff (attack grows).
export const BOSSES = [
  { id: 'mossimp', name: 'MOSS IMP', title: 'Keeper of the Sunken Gate', hp: 96,
    palette: ['#3f7a2e', '#16280f', '#b8ff7a'], face: 'imp',
    moves: [
      { kind: 'attack', amount: 11, label: 'Claw Swipe' },
      { kind: 'attack', amount: 15, label: 'Root Slam' },
      { kind: 'shield', amount: 12, label: 'Bark Skin' },
      { kind: 'poison', amount: 4,  label: 'Spore Cloud' },
      { kind: 'attack', amount: 13, label: 'Thorn Flurry' },
    ] },
  { id: 'tidewitch', name: 'TIDE WITCH', title: 'Drowned Oracle of the Deep', hp: 138,
    palette: ['#0e5a66', '#06222e', '#5ff2e0'], face: 'witch',
    moves: [
      { kind: 'attack', amount: 16, label: 'Wave Lash' },
      { kind: 'poison', amount: 5,  label: 'Brine Curse' },
      { kind: 'heavy',  amount: 30, label: 'Tidal Crush' },
      { kind: 'shield', amount: 16, label: 'Pearl Ward' },
      { kind: 'attack', amount: 19, label: 'Riptide' },
      { kind: 'heal',   amount: 10, label: 'Deep Renewal' },
    ] },
  { id: 'emberwyrm', name: 'EMBER WYRM', title: 'The Last Dragon of Emberfall', hp: 218,
    palette: ['#8a2c08', '#2a0d04', '#ffb02e'], face: 'wyrm',
    moves: [
      { kind: 'attack', amount: 20, label: 'Tail Sweep' },
      { kind: 'heavy',  amount: 38, label: 'Dragon Breath' },
      { kind: 'buff',   amount: 3,  label: 'Stoke the Furnace' },
      { kind: 'attack', amount: 23, label: 'Molten Bite' },
      { kind: 'shield', amount: 20, label: 'Obsidian Scales' },
      { kind: 'poison', amount: 6,  label: 'Ash Venom' },
    ] },
];

// One relic is drafted after each of the first two bosses (choose 1 of 3).
export const RELICS = [
  { id: 'heart',   name: 'Ember Heart',   icon: 'ember', text: '+12 max HP, heal 12 now.' },
  { id: 'lens',    name: 'Tide Lens',     icon: 'tide',  text: 'Draw 6 cards each turn.' },
  { id: 'coil',    name: 'Star Coil',     icon: 'star',  text: '+1 energy every turn.' },
  { id: 'fang',    name: 'Thorn Fang',    icon: 'thorn', text: 'Poison ticks for +3.' },
  { id: 'plate',   name: 'Stone Plate',   icon: 'stone', text: 'Start each duel with 14 block.' },
  { id: 'bell',    name: 'Resonance Bell', icon: 'star', text: 'Resonance needs only 2 of a suit.' },
];

export const REWARD_POOL = ['eruption', 'bulwark', 'maelstrom', 'nightshade', 'supernova', 'comet', 'quake', 'eclipse', 'surge', 'bramble'];
