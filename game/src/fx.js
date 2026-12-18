// Emberfall Duels feel layer: synthesized WebAudio sounds (no audio files),
// floating damage numbers, spark bursts and the big resonance banner.
// Everything here is decoration over engine events; it never touches state.

let audio = null;
function tone(freq, dur, type = 'triangle', gain = 0.12, slideTo = null, delay = 0) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime + delay;
    const osc = audio.createOscillator(); const g = audio.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audio.destination); osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* sound is optional */ }
}

export const sfx = {
  play: () => { tone(520, 0.09, 'triangle', 0.08, 880); },
  hit: (big) => { tone(big ? 160 : 220, 0.16, 'sawtooth', 0.1, 60); tone(90, 0.2, 'sine', 0.16, 45); },
  hurt: () => { tone(300, 0.2, 'sawtooth', 0.1, 110); },
  block: () => { tone(340, 0.12, 'square', 0.05, 240); },
  heal: () => { tone(660, 0.16, 'sine', 0.09); tone(990, 0.22, 'sine', 0.08, null, 0.09); },
  poison: () => { tone(880, 0.25, 'sine', 0.07, 320); },
  resonance: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, null, i * 0.07)); },
  turn: () => { tone(440, 0.1, 'triangle', 0.06, 587); },
  win: () => { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.4, 'triangle', 0.12, null, i * 0.11)); },
  lose: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'triangle', 0.11, null, i * 0.16)); },
  click: () => { tone(700, 0.06, 'triangle', 0.06); },
};

const layer = () => document.getElementById('fx');

export function floater(x, y, text, color, size = 44) {
  const el = document.createElement('div');
  el.className = 'floater'; el.textContent = text;
  el.style.left = x + 'px'; el.style.top = y + 'px';
  el.style.color = color; el.style.fontSize = size + 'px';
  layer().appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

export function burst(x, y, color, count = 16) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'spark';
    const angle = Math.random() * Math.PI * 2; const dist = 46 + Math.random() * 96;
    el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.background = color;
    el.style.boxShadow = `0 0 10px ${color}`;
    el.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    el.style.setProperty('--dy', Math.sin(angle) * dist - 34 + 'px');
    layer().appendChild(el);
    setTimeout(() => el.remove(), 850);
  }
}

export function banner(text, color) {
  document.getElementById('banner')?.remove();
  const el = document.createElement('div');
  el.id = 'banner'; el.textContent = text; el.style.color = color;
  layer().appendChild(el);
  setTimeout(() => el.remove(), 1550);
}

export function shakeStage() {
  const stage = document.getElementById('stage');
  stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
}
