// Opponent brain. Fully deterministic: every duel runs on a seeded RNG, so
// the same stall with the same seed always telegraphs the same intents.
// The intent shown above the opponent is the exact move it will make, which
// is what lets the player plan a counter (block, freeze, or race it down).

export function makeSeededRng(seed) {
  let s = (seed >>> 0) || 1;
  return function nextRandom() {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function shuffleWithRng(items, rng) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Intent kinds: attack (hit the player), shield (gain block), burn (stack
// burn on the player), charge (skip now, hit harder next turn), heal.
export function chooseOpponentIntent(duel, rng) {
  const stall = duel.stall;
  const phase2 = stall.boss && duel.oppLife * 2 <= duel.oppMaxLife;
  const lowLife = duel.oppLife <= duel.oppMaxLife * 0.3;
  const roll = rng();
  const base = stall.attack + (phase2 ? 3 : 0) + Math.floor(duel.turn / 4);
  if (duel.oppCharged) return { kind: "attack", amount: base + 5, label: `Serang ${base + 5}!` };
  if (lowLife && roll < 0.35) return { kind: "heal", amount: 4, label: "Sembuh 4" };
  if (phase2 && roll < 0.3) return { kind: "shield", amount: 6, label: "Perisai 6" };
  if (roll < 0.55) return { kind: "attack", amount: base, label: `Serang ${base}` };
  if (roll < 0.7) return { kind: "shield", amount: 4 + Math.floor(rng() * 3), label: "Perisai" };
  if (roll < 0.85) return { kind: "burn", amount: 2, label: "Bakar 2" };
  return { kind: "charge", amount: 0, label: "Mengisi tenaga…" };
}

export function describeIntent(intent) {
  if (!intent) return "...";
  if (intent.kind === "attack") return `SERANG ${intent.amount}`;
  if (intent.kind === "shield") return `PERISAI ${intent.amount}`;
  if (intent.kind === "burn") return `BAKAR ${intent.amount}`;
  if (intent.kind === "heal") return `SEMBUH ${intent.amount}`;
  return "MENGISI TENAGA";
}
