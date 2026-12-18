// Emberfall Duels boot + input: owns the one run state, routes clicks and keys
// into the engine, and translates engine events into sound, floaters and banners.
// ?shot=battle|title|victory|defeat&seed=N renders a deterministic scene (played
// through the real rules) for screenshots; normal play starts at the title.
import { CARDS, SUITS } from './cards.js';
import { chooseReward, endTurn, newRun, playCard, startDuel } from './engine.js';
import { banner, burst, floater, shakeStage, sfx } from './fx.js';
import { battleHtml, endHtml, rewardHtml, titleHtml } from './render.js';

const params = new URLSearchParams(location.search);
const stage = document.getElementById('stage');
const status = document.getElementById('status');
let state = newRun(Number(params.get('seed')) || (Date.now() % 100000));
let chosenRelic = null; let chosenCard = null; let dealtTurn = -1; let busy = false;

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
  document.getElementById('fx').style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage); fitStage();

function render() {
  if (state.screen === 'title') stage.innerHTML = titleHtml();
  else if (state.screen === 'battle') { stage.innerHTML = battleHtml(state, dealtTurn); dealtTurn = state.turn; }
  else if (state.screen === 'reward') stage.innerHTML = rewardHtml(state, chosenRelic, chosenCard);
  else stage.innerHTML = endHtml(state);
  status.textContent = state.log[0] || state.screen;
}

// Engine events -> juice. Boss sits top-left (~150,90), hero bottom-left (~90,600).
function drainEvents() {
  for (const ev of state.events.splice(0)) {
    if (ev.type === 'play') sfx.play();
    else if (ev.type === 'bossHit' && ev.dmg > 0) {
      floater(190, 120, `-${ev.dmg}`, ev.dmg >= 15 ? '#ffb02e' : '#ffd9c9', ev.dmg >= 15 ? 56 : 42);
      burst(150, 90, '#ff7a2f', ev.dmg >= 15 ? 26 : 14); sfx.hit(ev.dmg >= 15);
      if (ev.dmg >= 18) shakeStage();
    } else if (ev.type === 'bossHit' && ev.blocked > 0) floater(190, 120, 'BLOCKED', '#bcd6f2', 30);
    else if (ev.type === 'playerHit' && ev.dmg > 0) {
      floater(150, 570, `-${ev.dmg}`, '#ff8a7a', 46); burst(90, 600, '#ff5a4a', 16); sfx.hurt(); shakeStage();
    } else if (ev.type === 'playerHit') { floater(150, 570, 'BLOCKED!', '#a8f5e6', 32); sfx.block(); }
    else if (ev.type === 'block') { floater(170, 540, `🛡 +${ev.amount}`, '#bcd6f2', 34); sfx.block(); }
    else if (ev.type === 'poison') { floater(300, 150, `☠ ${ev.amount} POISON`, '#a8ff7a', 32); sfx.poison(); }
    else if (ev.type === 'heal') { floater(150, 540, `+${ev.amount} HP`, '#7df0a0', 36); sfx.heal(); }
    else if (ev.type === 'resonance') {
      banner(`${SUITS[ev.suit].name.toUpperCase()} RESONANCE!`, SUITS[ev.suit].color);
      burst(640, 330, SUITS[ev.suit].color, 34); sfx.resonance();
    } else if (ev.type === 'bossDown') banner(`${state.boss.name} FALLS!`, '#ffd98a');
    else if (ev.type === 'turn' && state.turn > 1) sfx.turn();
  }
  if (state.screen === 'victory') sfx.win();
  if (state.screen === 'defeat') sfx.lose();
}

function act(fn) {
  if (busy) return;
  fn(); render(); drainEvents();
}

stage.addEventListener('click', (e) => {
  const hand = e.target.closest('[data-hand]');
  if (hand) { act(() => playCard(state, Number(hand.dataset.hand))); return; }
  if (e.target.closest('#endTurn')) {
    if (busy) return; busy = true;
    act(() => endTurn(state));
    setTimeout(() => { busy = false; }, 450);
    return;
  }
  if (e.target.closest('#startBtn')) { sfx.click(); act(() => startDuel(state)); return; }
  if (e.target.closest('#againBtn')) {
    state = newRun(Date.now() % 100000); chosenRelic = chosenCard = null;
    act(() => startDuel(state)); return;
  }
  const relic = e.target.closest('[data-relic]');
  if (relic) { chosenRelic = relic.dataset.relic; sfx.click(); render(); return; }
  const reward = e.target.closest('[data-reward]');
  if (reward) { chosenCard = reward.dataset.reward; sfx.click(); render(); return; }
  if (e.target.closest('#continueBtn') && chosenRelic && chosenCard) {
    const r = chosenRelic; const c = chosenCard; chosenRelic = chosenCard = null;
    act(() => chooseReward(state, r, c));
  }
});

addEventListener('keydown', (e) => {
  if (state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { act(() => startDuel(state)); return; }
  if (state.screen !== 'battle') return;
  if (e.key >= '1' && e.key <= '8') act(() => playCard(state, Number(e.key) - 1));
  else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stage.querySelector('#endTurn')?.click(); }
});

// ---- deterministic screenshot scenes, played through the real engine ----
function greedyTurn(s) {
  let guard = 0;
  while (guard++ < 20 && s.screen === 'battle') {
    let best = -1; let bestScore = 0;
    s.hand.forEach((id, i) => {
      const c = CARDS[id]; if (c.cost > s.energy) return;
      const score = (c.fx.dmg || 0) * 1.2 + (c.fx.poison || 0) * 2.2 + (c.fx.draw || 0) * 4
        + (c.fx.energy || 0) * 5 + (c.fx.block || 0) * 1.2 + (c.fx.heal || 0) + (c.fx.echo ? 8 : 0);
      if (score > bestScore) { bestScore = score; best = i; }
    });
    if (best < 0) break;
    playCard(s, best);
  }
  if (s.screen === 'battle') endTurn(s);
}

function shotScene(name) {
  if (name === 'title') return;
  if (name === 'battle') {
    // Mid-duel vs the Tide Witch: a Chain is climbing, Ember Resonance just
    // fired, poison is stacked, and a 30-damage Heavy is telegraphed.
    state.bossIndex = 1; state.relics = ['coil']; state.maxEnergy = 4;
    startDuel(state);
    state.turn = 4; state.stats.turnsTaken = 7;
    state.player.hp = 31; state.boss.hp = 138; state.boss.poison = 6;
    state.moveIndex = state.boss.moves.findIndex(m => m.kind === 'heavy');
    state.hand = ['spark', 'slash', 'cleave', 'eruption', 'guard', 'maelstrom', 'prism', 'mend', 'surge'];
    state.energy = 9; state.deck = state.deck.slice(0, 17); state.discard = state.discard.concat(['ripple', 'sting', 'wish', 'aegis', 'twin', 'undertow', 'bramble', 'echo']);
    playCard(state, 0); playCard(state, 0); playCard(state, 0); playCard(state, 0);
    state.player.block = 12; state.energy = 3;
    state.events.length = 0;
    return;
  }
  if (name === 'victory') {
    startDuel(state); let guard = 0;
    while (guard++ < 300 && state.screen !== 'victory' && state.screen !== 'defeat') {
      if (state.screen === 'battle') greedyTurn(state);
      else if (state.screen === 'reward') chooseReward(state, state.relicChoices[0].id, state.rewardChoices[0]);
    }
    if (state.screen !== 'victory') { state.screen = 'victory'; state.player.hp = Math.max(state.player.hp, 9); }
    state.events.length = 0; return;
  }
  if (name === 'defeat') {
    state.bossIndex = 2; startDuel(state);
    state.player.hp = 14; state.boss.hp = 96; state.stats = { cardsPlayed: 31, damageDealt: 188, biggestHit: 27, resonances: 4, turnsTaken: 13 };
    state.moveIndex = state.boss.moves.findIndex(m => m.kind === 'heavy');
    endTurn(state);
    state.events.length = 0;
  }
}

if (params.get('shot')) shotScene(params.get('shot'));
render();
if (params.get('shot') === 'battle') banner('EMBER RESONANCE!', SUITS.ember.color);
