// Emberfall Duels rules engine: pure state transitions, no DOM, so the same code
// runs in the browser, in the headless balance simulator and in the screenshot
// autopilot. The renderer only reads state; every number on screen comes from here.
import { BOSSES, CARDS, REWARD_POOL, RELICS, START_DECK } from './cards.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function shuffled(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function newRun(seed = 1) {
  const rng = makeRng(seed);
  return {
    seed, rng, screen: 'title', bossIndex: 0, turn: 0,
    player: { hp: 46, maxHp: 46, block: 0, poison: 0, thorns: 0 },
    deck: shuffled(START_DECK, rng), hand: [], discard: [], played: [],
    energy: 3, maxEnergy: 3, drawPerTurn: 5, resonanceNeed: 3, poisonBonus: 0, startBlock: 0,
    relics: [], boss: null, intent: null, moveIndex: 0, strength: 0,
    suitCounts: {}, chain: 0, lastCost: -1, lastCardId: null, resonated: {},
    log: [], stats: { cardsPlayed: 0, damageDealt: 0, resonances: 0, biggestHit: 0, turnsTaken: 0 },
    events: [], rewardChoices: [], relicChoices: [],
  };
}

function say(state, text) { state.log.unshift(text); state.log = state.log.slice(0, 4); }
function emit(state, ev) { state.events.push(ev); }

export function startDuel(state) {
  const spec = BOSSES[state.bossIndex];
  state.boss = { ...spec, hp: spec.hp, maxHp: spec.hp, block: 0, poison: 0, weak: 0, vuln: 0 };
  state.deck = shuffled([...state.deck, ...state.hand, ...state.discard, ...state.played.map(p => p.id)], state.rng);
  state.hand = []; state.discard = []; state.played = [];
  state.player.block = state.startBlock; state.player.poison = 0; state.player.thorns = 0;
  state.strength = 0; state.moveIndex = Math.floor(state.rng() * spec.moves.length);
  state.turn = 0; state.screen = 'battle';
  say(state, `${spec.name} — ${spec.title}. Watch the intent bubble!`);
  beginPlayerTurn(state);
}

export function intentOf(state) {
  const move = state.boss.moves[state.moveIndex % state.boss.moves.length];
  const amount = (move.kind === 'attack' || move.kind === 'heavy')
    ? Math.max(0, Math.round((move.amount + state.strength) * (state.boss.weak > 0 ? 0.6 : 1)))
    : move.amount;
  return { ...move, amount };
}

function drawCards(state, n) {
  for (let i = 0; i < n; i++) {
    if (state.hand.length >= 8) return;
    if (!state.deck.length) {
      if (!state.discard.length) return;
      state.deck = shuffled(state.discard, state.rng); state.discard = [];
      say(state, 'Discard pile reshuffled into the deck.');
    }
    state.hand.push(state.deck.pop());
  }
}

function beginPlayerTurn(state) {
  state.turn += 1; state.stats.turnsTaken += 1;
  state.energy = state.maxEnergy;
  state.suitCounts = {}; state.chain = 0; state.lastCost = -1; state.resonated = {};
  state.played = [];
  drawCards(state, state.drawPerTurn);
  state.intent = intentOf(state);
  emit(state, { type: 'turn', turn: state.turn });
}

function hurtBoss(state, raw, source) {
  let dmg = raw;
  if (state.boss.vuln > 0) dmg = Math.round(dmg * 1.5);
  const blocked = Math.min(state.boss.block, dmg);
  state.boss.block -= blocked; dmg -= blocked;
  state.boss.hp = Math.max(0, state.boss.hp - dmg);
  state.stats.damageDealt += dmg;
  state.stats.biggestHit = Math.max(state.stats.biggestHit, dmg);
  emit(state, { type: 'bossHit', dmg, blocked, source });
  if (state.boss.hp <= 0) winDuel(state);
  return dmg;
}

function hurtPlayer(state, raw, source) {
  const blocked = Math.min(state.player.block, raw);
  state.player.block -= blocked;
  const dmg = raw - blocked;
  state.player.hp = Math.max(0, state.player.hp - dmg);
  emit(state, { type: 'playerHit', dmg, blocked, source });
  if (state.player.hp <= 0) { state.screen = 'defeat'; emit(state, { type: 'defeat' }); }
  return dmg;
}

function applyFx(state, fx, cardName) {
  if (fx.strip) { state.boss.block = 0; emit(state, { type: 'strip' }); }
  if (fx.dmg) hurtBoss(state, fx.dmg + state.chain * 2, cardName);
  if (state.screen !== 'battle') return;
  if (fx.block) { state.player.block += fx.block; emit(state, { type: 'block', amount: fx.block }); }
  if (fx.poison) { state.boss.poison += fx.poison; emit(state, { type: 'poison', amount: fx.poison }); }
  if (fx.weak) state.boss.weak += fx.weak;
  if (fx.vuln) state.boss.vuln += fx.vuln;
  if (fx.thorns) state.player.thorns += fx.thorns;
  if (fx.heal) { state.player.hp = Math.min(state.player.maxHp, state.player.hp + fx.heal); emit(state, { type: 'heal', amount: fx.heal }); }
  if (fx.energy) state.energy += fx.energy;
  if (fx.draw) drawCards(state, fx.draw);
}

function fireResonance(state, suit) {
  state.resonated[suit] = true; state.stats.resonances += 1;
  emit(state, { type: 'resonance', suit });
  say(state, `${suit.toUpperCase()} RESONANCE!`);
  if (suit === 'ember') hurtBoss(state, 7, 'Resonance');
  else if (suit === 'stone') { state.player.block += 9; emit(state, { type: 'block', amount: 9 }); }
  else if (suit === 'tide') { state.energy += 2; drawCards(state, 2); }
  else if (suit === 'thorn') { state.boss.poison *= 2; emit(state, { type: 'poison', amount: state.boss.poison }); }
  else if (suit === 'star') { state.player.hp = Math.min(state.player.maxHp, state.player.hp + 6); drawCards(state, 1); emit(state, { type: 'heal', amount: 6 }); }
}

export function canPlay(state, handIndex) {
  const id = state.hand[handIndex];
  return state.screen === 'battle' && id && CARDS[id].cost <= state.energy;
}

export function playCard(state, handIndex) {
  if (!canPlay(state, handIndex)) return false;
  const id = state.hand.splice(handIndex, 1)[0];
  const card = CARDS[id];
  state.energy -= card.cost;
  state.chain = card.cost > state.lastCost ? state.chain + 1 : 0;
  state.lastCost = card.cost;
  state.stats.cardsPlayed += 1;
  state.played.push({ id, chain: state.chain });
  emit(state, { type: 'play', id, chain: state.chain });
  say(state, `You play ${card.name}${state.chain > 0 ? ` (Chain x${state.chain}, +${state.chain * 2} dmg)` : ''}.`);
  if (card.fx.echo) {
    if (state.lastCardId) { say(state, `Echo replays ${CARDS[state.lastCardId].name}!`); applyFx(state, CARDS[state.lastCardId].fx, 'Echo'); }
    else say(state, 'Echo fizzles — nothing to replay yet.');
  } else applyFx(state, card.fx, card.name);
  if (state.screen !== 'battle') { state.discard.push(id); return true; }
  // Star is wild: it feeds every suit counter, its own included.
  const suits = card.suit === 'star' ? ['ember', 'stone', 'tide', 'thorn', 'star'] : [card.suit];
  for (const suit of suits) {
    state.suitCounts[suit] = (state.suitCounts[suit] || 0) + 1;
    if (state.suitCounts[suit] >= state.resonanceNeed && !state.resonated[suit]) fireResonance(state, suit);
    if (state.screen !== 'battle') break;
  }
  if (!card.fx.echo) state.lastCardId = id;
  state.discard.push(id);
  return true;
}

export function endTurn(state) {
  if (state.screen !== 'battle') return;
  state.discard.push(...state.hand); state.hand = [];
  // Boss poison ticks before it acts; thorns punish contact attacks.
  if (state.boss.poison > 0) {
    const tick = state.boss.poison + state.poisonBonus;
    say(state, `Poison ticks for ${tick} on ${state.boss.name}.`);
    state.boss.poison = Math.max(0, state.boss.poison - 1);
    hurtBoss(state, tick, 'Poison');
    if (state.screen !== 'battle') return;
  }
  const move = intentOf(state);
  say(state, `${state.boss.name} uses ${move.label}!`);
  emit(state, { type: 'bossMove', move });
  if (move.kind === 'attack' || move.kind === 'heavy') {
    hurtPlayer(state, move.amount, move.label);
    if (state.player.thorns > 0 && state.boss.hp > 0) hurtBoss(state, state.player.thorns, 'Thorns');
  } else if (move.kind === 'shield') state.boss.block += move.amount;
  else if (move.kind === 'poison') { state.player.poison += move.amount; emit(state, { type: 'playerPoison', amount: move.amount }); }
  else if (move.kind === 'heal') { state.boss.hp = Math.min(state.boss.maxHp, state.boss.hp + move.amount); emit(state, { type: 'bossHeal', amount: move.amount }); }
  else if (move.kind === 'buff') { state.strength += move.amount; say(state, `${state.boss.name} grows stronger (+${state.strength} attack).`); }
  if (state.screen !== 'battle') return;
  if (state.player.poison > 0) {
    say(state, `Your poison ticks for ${state.player.poison}.`);
    hurtPlayer(state, state.player.poison, 'Poison');
    state.player.poison = Math.max(0, state.player.poison - 1);
    if (state.screen !== 'battle') return;
  }
  state.boss.weak = Math.max(0, state.boss.weak - 1);
  state.boss.vuln = Math.max(0, state.boss.vuln - 1);
  state.player.block = 0; state.player.thorns = 0;
  state.moveIndex += 1;
  beginPlayerTurn(state);
}

function winDuel(state) {
  emit(state, { type: 'bossDown', bossIndex: state.bossIndex });
  if (state.bossIndex >= BOSSES.length - 1) { state.screen = 'victory'; return; }
  state.screen = 'reward';
  state.relicChoices = shuffled(RELICS.filter(r => !state.relics.includes(r.id)), state.rng).slice(0, 3);
  state.rewardChoices = shuffled(REWARD_POOL, state.rng).slice(0, 3);
  state.player.hp = Math.min(state.player.maxHp, state.player.hp + 8);
  say(state, `${state.boss.name} falls! +8 HP. Draft a relic and a card.`);
}

export function chooseReward(state, relicId, cardId) {
  if (state.screen !== 'reward') return;
  state.relics.push(relicId);
  if (relicId === 'heart') { state.player.maxHp += 12; state.player.hp = Math.min(state.player.maxHp, state.player.hp + 12); }
  if (relicId === 'lens') state.drawPerTurn = 6;
  if (relicId === 'coil') state.maxEnergy = 4;
  if (relicId === 'fang') state.poisonBonus = 3;
  if (relicId === 'plate') state.startBlock = 14;
  if (relicId === 'bell') state.resonanceNeed = 2;
  if (cardId) state.discard.push(cardId);
  state.bossIndex += 1;
  startDuel(state);
}
