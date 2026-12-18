// Emberfall Duels renderer: turns engine state into the duelling table.
// Boss and hero portraits are hand-drawn inline SVG; cards are DOM so their
// cost, value, suit shape and rules text stay crisp at any size.
import { BOSSES, CARDS, RELICS, SUITS } from './cards.js';
import { intentOf } from './engine.js';

export const suitIcon = (suit, color) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SUITS[suit].icon}" fill="${color || SUITS[suit].color}"/></svg>`;

const ICONS = {
  sword: 'M4 20l2.5.5L19 8l1-4-4 1L4.5 17.5 4 20zm13.5-13.5l2 2M14 4l6 6-2.5 2.5-6-6z',
  shield: 'M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z',
  heart: 'M12 21s-8-5.3-8-11a4.6 4.6 0 0 1 8-3.2A4.6 4.6 0 0 1 20 10c0 5.7-8 11-8 11z',
  drop: 'M12 2s7 8.2 7 13a7 7 0 0 1-14 0c0-4.8 7-13 7-13z',
  up: 'M12 3l7 9h-4v9h-6v-9H5z',
  star: SUITS.star.icon,
};
export const icon = (name, color) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}" fill="${color}"/></svg>`;

// Three boss portraits, one silhouette language: big eyes, readable at 60px.
export function bossFace(boss) {
  const [main, dark, accent] = boss.palette;
  if (boss.face === 'imp') return `<svg viewBox="0 0 120 120">
    <path d="M18 44 Q2 30 8 12 Q26 18 34 34Z" fill="${dark}"/><path d="M102 44 Q118 30 112 12 Q94 18 86 34Z" fill="${dark}"/>
    <ellipse cx="60" cy="66" rx="42" ry="40" fill="${main}"/>
    <path d="M34 34 Q44 12 60 26 Q76 12 86 34 Q72 26 60 34 Q48 26 34 34Z" fill="${accent}"/>
    <circle cx="44" cy="60" r="10" fill="#fff"/><circle cx="76" cy="60" r="10" fill="#fff"/>
    <circle cx="46" cy="62" r="5" fill="#101408"/><circle cx="74" cy="62" r="5" fill="#101408"/>
    <path d="M40 88 Q60 102 80 88 L74 96 L66 90 L60 97 L53 90 L46 96Z" fill="#fff"/>
    <circle cx="30" cy="78" r="6" fill="${accent}" opacity=".55"/><circle cx="90" cy="78" r="6" fill="${accent}" opacity=".55"/></svg>`;
  if (boss.face === 'witch') return `<svg viewBox="0 0 120 120">
    <path d="M60 4 L96 58 Q60 44 24 58Z" fill="${dark}"/><ellipse cx="60" cy="58" rx="46" ry="10" fill="${main}"/>
    <path d="M34 58 Q30 104 48 112 L72 112 Q90 104 86 58 Q60 48 34 58Z" fill="#bfe9e2"/>
    <path d="M34 58 Q26 92 34 110 L46 104 Q38 80 42 60Z" fill="${main}"/><path d="M86 58 Q94 92 86 110 L74 104 Q82 80 78 60Z" fill="${main}"/>
    <circle cx="48" cy="74" r="6.5" fill="#06222e"/><circle cx="72" cy="74" r="6.5" fill="#06222e"/>
    <circle cx="50" cy="72" r="2.2" fill="${accent}"/><circle cx="74" cy="72" r="2.2" fill="${accent}"/>
    <path d="M50 94 Q60 100 70 94" stroke="#0e5a66" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="40" r="7" fill="${accent}"/><path d="M60 20v13M52 27h16" stroke="${accent}" stroke-width="3"/></svg>`;
  return `<svg viewBox="0 0 120 120">
    <path d="M30 30 Q14 8 30 2 Q40 16 44 28Z" fill="#ffd98a"/><path d="M90 30 Q106 8 90 2 Q80 16 76 28Z" fill="#ffd98a"/>
    <path d="M24 52 Q24 18 60 16 Q96 18 96 52 Q96 84 78 96 L42 96 Q24 84 24 52Z" fill="${main}"/>
    <path d="M42 96 Q60 112 78 96 L72 104 L64 97 L60 106 L55 97 L47 104Z" fill="#fff"/>
    <path d="M34 50 Q44 40 54 48" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M86 50 Q76 40 66 48" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="44" cy="58" rx="7" ry="9" fill="#ffe9a8"/><ellipse cx="76" cy="58" rx="7" ry="9" fill="#ffe9a8"/>
    <ellipse cx="44" cy="58" rx="2.6" ry="7" fill="#200a02"/><ellipse cx="76" cy="58" rx="2.6" ry="7" fill="#200a02"/>
    <circle cx="52" cy="82" r="3.4" fill="${dark}"/><circle cx="68" cy="82" r="3.4" fill="${dark}"/>
    <path d="M60 66 q6 8 0 14 q-6-6 0-14" fill="${accent}"/></svg>`;
}

export const heroFace = () => `<svg viewBox="0 0 120 120">
  <path d="M60 8 Q96 22 94 62 Q92 100 60 112 Q28 100 26 62 Q24 22 60 8Z" fill="#0e4a5a"/>
  <ellipse cx="60" cy="64" rx="27" ry="31" fill="#f2c79b"/>
  <path d="M33 58 Q38 28 60 27 Q82 28 87 58 Q74 40 60 42 Q46 40 33 58Z" fill="#123a4a"/>
  <circle cx="49" cy="64" r="4" fill="#1a2430"/><circle cx="71" cy="64" r="4" fill="#1a2430"/>
  <path d="M51 82 Q60 88 69 82" stroke="#a85f3a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <circle cx="60" cy="34" r="6" fill="#2fd4c4"/><path d="M60 18v10" stroke="#2fd4c4" stroke-width="3"/></svg>`;

export function cardHtml(id, opts = {}) {
  const card = CARDS[id]; const suit = SUITS[card.suit];
  const style = `--c:${suit.color};--deep:${suit.deep};--glow:${suit.glow};${opts.styleExtra || ''}`;
  return `<div class="card ${opts.cls || ''}" style="${style}" ${opts.attrs || ''} role="button"
      aria-label="${card.name}, cost ${card.cost}. ${card.text}">
    <div class="cost">${card.cost}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
    <div class="art">${suitIcon(card.suit)}<div class="value">${card.value || ''}</div></div>
    <div class="name">${card.name}</div>
    <div class="text">${card.text}</div>
    <div class="suit">${suit.name.toUpperCase()}</div></div>`;
}

const hpBar = (hp, max, cls = '') =>
  `<div class="hpbar ${cls}"><i style="width:${Math.max(0, hp / max * 100)}%"></i><b>${hp} / ${max} HP</b></div>`;

function intentHtml(state) {
  const move = intentOf(state);
  const faces = {
    attack: [icon('sword', '#ffb59a'), `ATTACK ${move.amount}`],
    heavy: [icon('sword', '#ff6a4a'), `HEAVY ${move.amount}`],
    shield: [icon('shield', '#bcd6f2'), `SHIELD +${move.amount}`],
    poison: [icon('drop', '#a8ff7a'), `POISON ${move.amount}`],
    heal: [icon('heart', '#ff9ab0'), `HEAL +${move.amount}`],
    buff: [icon('up', '#ffd98a'), `POWER +${move.amount}`],
  };
  const [ic, label] = faces[move.kind];
  return `<div id="intent"><div class="k">BOSS INTENT — NEXT MOVE</div>
    <div class="v">${ic} ${label}</div><div class="n">“${move.label}” — block it, weaken it, or race it</div></div>`;
}

export function battleHtml(state, dealtTurn) {
  const boss = state.boss; const p = state.player;
  const bossChips = [
    boss.block ? `<span class="chip">${icon('shield', '#bcd6f2')} Block ${boss.block}</span>` : '',
    boss.poison ? `<span class="chip">${icon('drop', '#a8ff7a')} Poison ${boss.poison}</span>` : '',
    boss.weak ? `<span class="chip">Weak ${boss.weak}</span>` : '',
    boss.vuln ? `<span class="chip">Vulnerable</span>` : '',
    state.strength ? `<span class="chip">${icon('up', '#ffd98a')} +${state.strength} atk</span>` : '',
  ].join('');
  const playerChips = [
    p.block ? `<span class="chip">${icon('shield', '#bcd6f2')} Block ${p.block}</span>` : '',
    p.poison ? `<span class="chip">${icon('drop', '#a8ff7a')} Poison ${p.poison}</span>` : '',
    p.thorns ? `<span class="chip">Reflect ${p.thorns}</span>` : '',
  ].join('');
  const ladder = BOSSES.map((b, i) =>
    `<span class="${i < state.bossIndex ? 'done' : i === state.bossIndex ? 'now' : ''}">${i < state.bossIndex ? '✓ ' : ''}${b.name}</span>`).join('');
  const backs = Array.from({ length: 5 }, () => `<div class="back">${suitIcon('star')}</div>`).join('');
  const played = state.played.length
    ? state.played.map(pl => cardHtml(pl.id)).join('')
    : `<div class="empty">Your played cards land here.<br>3 of one suit = <b>Resonance</b> · ascending costs = <b>Chain</b></div>`;
  const suitPips = Object.keys(SUITS).map(suit => {
    const n = Math.min(state.suitCounts[suit] || 0, state.resonanceNeed);
    const dots = Array.from({ length: state.resonanceNeed }, (_, i) =>
      `<i style="${i < n ? `background:${SUITS[suit].color};border-color:${SUITS[suit].color}` : ''}"></i>`).join('');
    return `<div class="suitpip ${state.resonated[suit] ? 'fired' : ''}" title="${SUITS[suit].resonance}">${suitIcon(suit)}<div class="dots">${dots}</div></div>`;
  }).join('');
  const n = state.hand.length;
  const hand = state.hand.map((id, i) => {
    const rot = (i - (n - 1) / 2) * 4.5; const lift = Math.abs(i - (n - 1) / 2) * 5;
    const afford = CARDS[id].cost <= state.energy;
    const completes = afford && !state.resonated[CARDS[id].suit]
      && (state.suitCounts[CARDS[id].suit] || 0) === state.resonanceNeed - 1;
    return cardHtml(id, { key: i + 1, cls: `${afford ? '' : 'unaffordable'} ${completes ? 'resonant-next' : ''}`,
      attrs: `data-hand="${i}"`, styleExtra: `transform:rotate(${rot}deg) translateY(${lift}px);animation-delay:${i * 0.06}s` });
  }).join('');
  const gems = Array.from({ length: Math.max(state.maxEnergy, state.energy) }, (_, i) =>
    `<div class="gem ${i < state.energy ? '' : 'off'}"></div>`).join('');
  const relics = state.relics.map(id => {
    const r = RELICS.find(x => x.id === id);
    return `<span class="chip" title="${r.text}">${suitIcon(r.icon)} ${r.name}</span>`;
  }).join('');
  return `<div id="battle">
    <div id="bossRow">
      <div id="bossCard"><div id="bossFace">${bossFace(boss)}</div>
        <div id="bossMeta"><div id="bossName">${boss.name}</div><div id="bossTitle">${boss.title}</div>
        ${hpBar(boss.hp, boss.maxHp)}<div id="bossChips">${bossChips}</div></div></div>
      ${intentHtml(state)}
      <div id="oppHand"><div class="lbl">OPPONENT'S HAND</div><div class="backs">${backs}</div>
        <div id="ladder">${ladder}</div></div>
    </div>
    <div id="arena">
      <div id="log">${state.log.map(l => `<div>${l}</div>`).join('')}</div>
      <div id="played">${played}</div>
      <div id="meters"><div id="chain">${state.chain > 0 ? `CHAIN x${state.chain} · +${state.chain * 2} DMG` : ''}</div>
        <div id="suits">${suitPips}</div><div id="turnLbl">TURN ${state.turn} · DUEL ${state.bossIndex + 1} OF 3</div></div>
    </div>
    <div id="playerRow">
      <div><div id="playerCard"><div id="playerFace">${heroFace()}</div>
        <div id="playerMeta"><div id="playerName">YOU · THE DUELIST</div>${hpBar(p.hp, p.maxHp, 'player')}
        <div id="playerChips">${playerChips}</div>
        <div id="energy">${gems}<b>${state.energy} ENERGY</b></div></div></div>
        <div id="relicRow">${relics}</div></div>
      <div id="hand" class="${dealtTurn === state.turn && state.played.length === 0 ? 'dealt' : ''}">${hand}</div>
      <div id="sideBtns"><button id="endTurn">END TURN<small>SPACE · BOSS ACTS NEXT</small></button>
        <div id="piles">
          <div class="pileWrap"><div class="pile">${state.deck.length}</div>DRAW</div>
          <div class="pileWrap"><div class="pile discard">${state.discard.length}</div>DISCARD</div>
        </div></div>
    </div></div>`;
}

export function titleHtml() {
  const tiles = Object.entries(SUITS).map(([id, s]) => `<div class="suitTile"
    style="--c:${s.color};--deep:${s.deep};--glow:${s.glow}">${suitIcon(id)}
    <h3>${s.name.toUpperCase()}</h3><p>${{ ember: 'Direct damage. Resonance: +7 more.', stone: 'Block the telegraphed hit.', tide: 'Draw, energy and healing.', thorn: 'Poison ticks every boss turn.', star: 'Wild suit. Bends every rule.' }[id]}</p></div>`).join('');
  const ladder = BOSSES.map((b, i) => `${i ? '<span class="arrow">→</span>' : ''}
    <div class="rung">${bossFace(b)}<span><b>${b.name}</b><br>${b.hp} HP</span></div>`).join('');
  return `<div class="screen">
    <div class="gameTitle">EMBERFALL DUELS</div>
    <div class="subtitle"><b>36 cards</b> · <b>5 suits</b> · <b>3 bosses</b> · <b>6 relics</b> — a deck-building card duel</div>
    <div class="suitRow">${tiles}</div>
    <div class="howRow"><span>⚔ The boss <b>telegraphs</b> every move — block it or race it</span>
      <span>✦ <b>3 of a suit</b> in one turn = Resonance bonus</span>
      <span>↗ Ascending costs build a <b>Chain</b> for +2 damage a step</span></div>
    <div class="bossLadder">${ladder}</div>
    <button class="bigbtn" id="startBtn">▶ &nbsp;START THE DUEL</button>
    <div class="keys">Click a card or press 1–8 to play it · Space ends your turn · Draft a relic + a card after each boss</div>
  </div>`;
}

export function rewardHtml(state, chosenRelic, chosenCard) {
  const relics = state.relicChoices.map(r => `<div class="relicPick ${chosenRelic === r.id ? 'chosen' : ''}"
    data-relic="${r.id}" role="button">${suitIcon(r.icon)}<h3>${r.name}</h3><p>${r.text}</p></div>`).join('');
  const cards = state.rewardChoices.map(id => cardHtml(id, { cls: chosenCard === id ? 'chosen' : '', attrs: `data-reward="${id}"` })).join('');
  return `<div class="screen">
    <div class="screenTitle">${state.boss.name} FALLS!</div>
    <div class="subtitle">+8 HP restored · You stand at <b>${state.player.hp} / ${state.player.maxHp} HP</b> · Next: <b>${BOSSES[state.bossIndex + 1].name}</b> (${BOSSES[state.bossIndex + 1].hp} HP)</div>
    <div class="subtitle">Choose <b>1 relic</b></div><div class="pickRow">${relics}</div>
    <div class="subtitle">Add <b>1 card</b> to your deck</div><div class="pickRow">${cards}</div>
    <button class="bigbtn" id="continueBtn" ${chosenRelic && chosenCard ? '' : 'disabled'}>CONTINUE →</button>
  </div>`;
}

export function endHtml(state) {
  const won = state.screen === 'victory';
  const s = state.stats;
  const ladder = BOSSES.map((b, i) => `${i ? '<span class="arrow">→</span>' : ''}
    <div class="rung">${bossFace(b)}<span><b>${b.name}</b><br>${won || i < state.bossIndex ? '✓ defeated' : i === state.bossIndex ? '✗ you fell here' : 'not reached'}</span></div>`).join('');
  return `<div class="screen">
    <div class="screenTitle ${won ? '' : 'defeat'}">${won ? '🏆 CHAMPION OF EMBERFALL' : '💀 THE DUEL IS LOST'}</div>
    <div class="subtitle">${won
      ? `All <b>3 bosses</b> defeated with <b>${state.player.hp} HP</b> to spare. The Ember Wyrm's hoard is yours.`
      : `${state.boss.name} still stands at <b>${state.boss.hp} HP</b>. Shuffle up and duel again.`}</div>
    <div class="bossLadder">${ladder}</div>
    <div class="statsGrid">
      <div class="statBox"><b>${s.cardsPlayed}</b><span>CARDS PLAYED</span></div>
      <div class="statBox"><b>${s.damageDealt}</b><span>DAMAGE DEALT</span></div>
      <div class="statBox"><b>${s.biggestHit}</b><span>BIGGEST HIT</span></div>
      <div class="statBox"><b>${s.resonances}</b><span>RESONANCES</span></div>
      <div class="statBox"><b>${s.turnsTaken}</b><span>TURNS TAKEN</span></div>
    </div>
    <button class="bigbtn" id="againBtn">↻ &nbsp;DUEL AGAIN</button>
    <div class="keys">Every run shuffles a fresh 36-card deck — new relics, new chains, new resonances.</div>
  </div>`;
}
