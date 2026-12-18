// Campaign: twelve market stalls (lapak) in a row. Every fourth stall is a
// boss with a shield phase that flips below half life. Difficulty climbs in
// three bands: stalls 1-4 gentle, 5-8 tricky, 9-12 ruthless.

export const STALLS = [
  { name: "Warung Bu Sari", owner: "Bu Sari", life: 22, attack: 4, reward: 14, boss: false, face: "#f2c14e", hat: "kerudung" },
  { name: "Lapak Pak Dedi", owner: "Pak Dedi", life: 24, attack: 5, reward: 16, boss: false, face: "#e08a4c", hat: "peci" },
  { name: "Kedai Mbak Rina", owner: "Mbak Rina", life: 26, attack: 5, reward: 18, boss: false, face: "#c97b9a", hat: "sanggul" },
  { name: "BOSS: Sultan Rempah", owner: "Sultan Rempah", life: 34, attack: 6, reward: 30, boss: true, face: "#9b59d0", hat: "mahkota" },
  { name: "Warung Mas Joko", owner: "Mas Joko", life: 28, attack: 6, reward: 20, boss: false, face: "#7fb069", hat: "topi" },
  { name: "Lapak Bu Tini", owner: "Bu Tini", life: 30, attack: 7, reward: 22, boss: false, face: "#e07a5f", hat: "kerudung" },
  { name: "Kedai Bang Udin", owner: "Bang Udin", life: 32, attack: 7, reward: 24, boss: false, face: "#5f8dd3", hat: "peci" },
  { name: "BOSS: Ratu Cabai", owner: "Ratu Cabai", life: 42, attack: 8, reward: 40, boss: true, face: "#e23b2e", hat: "mahkota" },
  { name: "Warung Nenek Lastri", owner: "Nenek Lastri", life: 34, attack: 8, reward: 26, boss: false, face: "#b8a9c9", hat: "sanggul" },
  { name: "Lapak Pak Haji", owner: "Pak Haji", life: 36, attack: 9, reward: 28, boss: false, face: "#8ecae6", hat: "peci" },
  { name: "Kedai Mbak Dewi", owner: "Mbak Dewi", life: 38, attack: 9, reward: 30, boss: false, face: "#ffb703", hat: "sanggul" },
  { name: "BOSS FINAL: Raja Pasar Malam", owner: "Raja Pasar Malam", life: 52, attack: 9, reward: 60, boss: true, face: "#ffd60a", hat: "mahkota" },
];

export function difficultyForStall(index) {
  if (index < 4) return "Mudah";
  if (index < 8) return "Sedang";
  return "Sulit";
}

export function bossPhaseFor(stall, life, maxLife) {
  if (!stall.boss) return null;
  return life * 2 <= maxLife ? "Fase 2: Amarah Rempah (+serangan, perisai tiap giliran)" : "Fase 1: Perisai Sultan";
}
