// Tiny WebAudio sound kit: every noise is synthesized, no audio files.
// Card snap, attack thump, coin chime, shield ring, burn crackle, win fanfare.

let ctx = null;
function audioContext() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, slide = 0) {
  try {
    const ac = audioContext();
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ac.currentTime + dur);
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(g).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch { /* sound is decoration; never break the game */ }
}

export const sound = {
  cardPlay() { tone(520, 0.08, "triangle", 0.1, 240); },
  attack() { tone(160, 0.16, "sawtooth", 0.14, -90); },
  burn() { tone(900, 0.12, "square", 0.05, -500); },
  shield() { tone(340, 0.14, "sine", 0.12, 120); },
  coin() { tone(990, 0.07, "square", 0.06); setTimeout(() => tone(1320, 0.09, "square", 0.05), 50); },
  heal() { tone(440, 0.2, "sine", 0.1, 220); },
  freeze() { tone(1200, 0.18, "sine", 0.08, -700); },
  hurt() { tone(110, 0.2, "sawtooth", 0.15, -50); },
  win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, "triangle", 0.12), i * 110)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.25, "triangle", 0.11), i * 130)); },
  click() { tone(700, 0.05, "triangle", 0.07); },
};
