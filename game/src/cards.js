// Card catalogue for Warung Kartu: Duel Rempah.
// Four spice suits, each with its own colour, shape and job:
//   Cabai  (red flame)   — direct attack and burn that ticks each turn
//   Kunyit (gold coin)   — coins, bonus energy and combo fuel
//   Daun   (green leaf)  — block (shield) and healing
//   Asam   (blue drop)   — draw cards and freeze the opponent's intent
// Every card prints its energy cost, attack, shield and effect text on its face.

export const SUITS = {
  cabai:  { name: "Cabai",  color: "#e23b2e", dark: "#8f1d14", shape: "flame", role: "Serangan + bakar" },
  kunyit: { name: "Kunyit", color: "#e8a812", dark: "#8a5f04", shape: "coin",  role: "Koin + energi" },
  daun:   { name: "Daun",   color: "#3d9b4f", dark: "#1e5c2c", shape: "leaf",  role: "Perisai + sembuh" },
  asam:   { name: "Asam",   color: "#2f7fd0", dark: "#174a7d", shape: "drop",  role: "Tarik + beku" },
};

// id, name, suit, cost (energy), attack, shield, effect code + amount, printed text
const RAW = [
  ["c1", "Cabai Rawit", "cabai", 1, 4, 0, "burn:1", "Serang 4. Bakar 1."],
  ["c2", "Sambal Ulek", "cabai", 1, 3, 0, "burn:2", "Serang 3. Bakar 2."],
  ["c3", "Cabai Keriting", "cabai", 2, 7, 0, "burn:1", "Serang 7. Bakar 1."],
  ["c4", "Sambal Terasi", "cabai", 2, 6, 0, "burn:3", "Serang 6. Bakar 3."],
  ["c5", "Mercon Cabai", "cabai", 3, 11, 0, "burn:2", "Serang 11. Bakar 2."],
  ["c6", "Api Tungku", "cabai", 2, 5, 0, "burnall:2", "Serang 5. Bakar +2."],
  ["c7", "Lada Hitam", "cabai", 0, 2, 0, "burn:1", "Serang 2. Bakar 1."],
  ["c8", "Sambal Bawang", "cabai", 1, 5, 0, "", "Serang 5."],
  ["c9", "Cabai Setan", "cabai", 3, 9, 0, "burn:4", "Serang 9. Bakar 4."],
  ["c10", "Bara Arang", "cabai", 2, 4, 3, "burn:2", "Serang 4. Perisai 3. Bakar 2."],
  ["c11", "Sambal Matah", "cabai", 1, 4, 0, "draw:1", "Serang 4. Tarik 1."],
  ["k1", "Kunyit Bubuk", "kunyit", 1, 2, 0, "coins:3", "Serang 2. +3 koin."],
  ["k2", "Emas Kunyit", "kunyit", 1, 0, 2, "coins:4", "Perisai 2. +4 koin."],
  ["k3", "Rempah Pasar", "kunyit", 2, 4, 0, "coins:5", "Serang 4. +5 koin."],
  ["k4", "Koin Warung", "kunyit", 0, 0, 0, "coins:2", "+2 koin."],
  ["k5", "Jahe Hangat", "kunyit", 1, 3, 0, "energy:1", "Serang 3. +1 energi."],
  ["k6", "Kencur Segar", "kunyit", 2, 3, 3, "coins:3", "Serang 3. Perisai 3. +3 koin."],
  ["k7", "Sereh Wangi", "kunyit", 1, 0, 0, "energy:1,draw:1", "+1 energi. Tarik 1."],
  ["k8", "Lengkuas Tua", "kunyit", 3, 8, 0, "coins:6", "Serang 8. +6 koin."],
  ["k9", "Kapulaga", "kunyit", 2, 2, 0, "coins:4,draw:1", "Serang 2. +4 koin. Tarik 1."],
  ["k10", "Pala Banda", "kunyit", 3, 6, 4, "coins:5", "Serang 6. Perisai 4. +5 koin."],
  ["k11", "Cengkeh Kering", "kunyit", 1, 5, 0, "coins:2", "Serang 5. +2 koin."],
  ["d1", "Daun Pisang", "daun", 1, 0, 6, "", "Perisai 6."],
  ["d2", "Daun Salam", "daun", 1, 2, 4, "", "Serang 2. Perisai 4."],
  ["d3", "Daun Kemangi", "daun", 2, 0, 5, "heal:3", "Perisai 5. Sembuh 3."],
  ["d4", "Daun Pandan", "daun", 2, 0, 9, "", "Perisai 9."],
  ["d5", "Daun Jeruk", "daun", 1, 3, 3, "heal:2", "Serang 3. Perisai 3. Sembuh 2."],
  ["d6", "Daun Singkong", "daun", 3, 0, 12, "heal:2", "Perisai 12. Sembuh 2."],
  ["d7", "Daun Mint", "daun", 0, 0, 3, "heal:1", "Perisai 3. Sembuh 1."],
  ["d8", "Daun Sirih", "daun", 2, 5, 5, "", "Serang 5. Perisai 5."],
  ["d9", "Daun Kelor", "daun", 2, 0, 4, "heal:5", "Perisai 4. Sembuh 5."],
  ["d10", "Daun Bawang", "daun", 1, 4, 2, "draw:1", "Serang 4. Perisai 2. Tarik 1."],
  ["d11", "Daun Ketumbar", "daun", 3, 7, 7, "heal:3", "Serang 7. Perisai 7. Sembuh 3."],
  ["a1", "Asam Jawa", "asam", 1, 3, 0, "draw:1", "Serang 3. Tarik 1."],
  ["a2", "Jeruk Nipis", "asam", 1, 2, 0, "freeze:1", "Serang 2. Beku 1."],
  ["a3", "Belimbing Wuluh", "asam", 2, 4, 0, "draw:2", "Serang 4. Tarik 2."],
  ["a4", "Asam Kandis", "asam", 2, 0, 4, "freeze:1", "Perisai 4. Beku 1."],
  ["a5", "Cuka Aren", "asam", 2, 6, 0, "freeze:2", "Serang 6. Beku 2."],
  ["a6", "Jeruk Purut", "asam", 0, 0, 0, "draw:1", "Tarik 1 kartu."],
  ["a7", "Asam Sunti", "asam", 3, 8, 0, "draw:2", "Serang 8. Tarik 2."],
  ["a8", "Belimbing Bintang", "asam", 1, 0, 3, "draw:1", "Perisai 3. Tarik 1."],
  ["a9", "Asam Gelugur", "asam", 3, 5, 0, "freeze:2,draw:1", "Serang 5. Beku 2. Tarik 1."],
  ["a10", "Jeruk Bali", "asam", 2, 3, 3, "draw:2", "Serang 3. Perisai 3. Tarik 2."],
  ["a11", "Asam Keranji", "asam", 1, 5, 0, "freeze:1", "Serang 5. Beku 1."],
];

export const CARDS = RAW.map(([id, name, suit, cost, attack, shield, effect, text]) => ({
  id, name, suit, cost, attack, shield, effect, text,
}));
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function parseCardEffects(card) {
  if (!card.effect) return [];
  return card.effect.split(",").map((part) => {
    const [kind, n] = part.split(":");
    return { kind, amount: Number(n) };
  });
}

export function starterDeckIds() {
  return ["c1", "c1", "c8", "c2", "c7", "k4", "k1", "k5", "d1", "d1", "d2", "d7", "a1", "a6", "a2", "c3"];
}

export function rewardPoolIds() {
  return CARDS.filter((c) => !starterDeckIds().includes(c.id)).map((c) => c.id);
}
