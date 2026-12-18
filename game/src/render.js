// Canvas rendering for Warung Kartu: Duel Rempah (1280x480 table).
// Draws the night-market table, both hands, readable spice cards, life bars,
// the opponent's telegraphed intent, combo meter, floating damage numbers,
// the 12-stall campaign map, and the win / loss / champion screens.

import { CARD_BY_ID, SUITS } from "./cards.js";
import { STALLS, bossPhaseFor, difficultyForStall } from "./campaign.js";
import { describeIntent } from "./ai.js";
import { nextStallIndex } from "./state.js";

export const VIEW_W = 1280;
export const VIEW_H = 480;

const INK = "#fff7e6";
const DIM = "#cdbfa3";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color = INK, align = "left", bold = false) {
  ctx.font = `${bold ? "800 " : "600 "}${size}px system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

export function drawTableBackground(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, "#241038");
  g.addColorStop(0.55, "#3a1450");
  g.addColorStop(1, "#1c0b2e");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Lantern strings across the top of the night market.
  for (let i = 0; i < 16; i++) {
    const x = 40 + i * 80;
    const sway = Math.sin(t / 900 + i) * 3;
    const y = 14 + (i % 2) * 8 + sway;
    ctx.strokeStyle = "rgba(255,214,120,0.35)";
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = ["#ffb703", "#ff7b54", "#ffd60a", "#ff9e6d"][i % 4];
    ctx.beginPath(); ctx.ellipse(x, y + 7, 7, 9, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Wooden table band in the middle.
  ctx.fillStyle = "#5a3418";
  ctx.fillRect(0, 196, VIEW_W, 108);
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  for (let i = 0; i < 8; i++) ctx.fillRect(0, 196 + i * 14, VIEW_W, 2);
}

function drawSuitShape(ctx, suit, x, y, s) {
  const info = SUITS[suit];
  ctx.fillStyle = info.color;
  ctx.strokeStyle = info.dark;
  ctx.lineWidth = 1.5;
  if (info.shape === "flame") {
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.quadraticCurveTo(x + s * 0.9, y, x + s * 0.4, y + s);
    ctx.quadraticCurveTo(x, y + s * 0.55, x - s * 0.4, y + s);
    ctx.quadraticCurveTo(x - s * 0.9, y, x, y - s);
    ctx.fill(); ctx.stroke();
  } else if (info.shape === "coin") {
    ctx.beginPath(); ctx.arc(x, y, s * 0.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, s * 0.45, 0, Math.PI * 2); ctx.stroke();
  } else if (info.shape === "leaf") {
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.quadraticCurveTo(x + s, y, x, y + s);
    ctx.quadraticCurveTo(x - s, y, x, y - s);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.7); ctx.lineTo(x, y + s * 0.7); ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.quadraticCurveTo(x + s * 0.8, y + s * 0.2, x + s * 0.45, y + s * 0.7);
    ctx.quadraticCurveTo(x, y + s * 1.1, x - s * 0.45, y + s * 0.7);
    ctx.quadraticCurveTo(x - s * 0.8, y + s * 0.2, x, y - s);
    ctx.fill(); ctx.stroke();
  }
}

export function drawCardFace(ctx, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  ctx.save();
  if (opts.lift) { ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; }
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = opts.dimmed ? "#d8cfc0" : "#fff6e0";
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.shadowColor = "transparent";
  ctx.lineWidth = opts.selected ? 4 : 2;
  ctx.strokeStyle = opts.selected ? "#ffd60a" : suit.dark;
  ctx.stroke();
  // Suit band with shape + suit name.
  roundRect(ctx, x + 3, y + 3, w - 6, 26, 7);
  ctx.fillStyle = suit.color;
  ctx.fill();
  drawSuitShape(ctx, card.suit, x + 16, y + 16, 8);
  text(ctx, suit.name.toUpperCase(), x + 28, y + 16, 11, "#fff", "left", true);
  // Cost coin (energy).
  ctx.beginPath(); ctx.arc(x + w - 16, y + 16, 11, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd60a"; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = "#8a5f04"; ctx.stroke();
  text(ctx, String(card.cost), x + w - 16, y + 16, 13, "#5a3d00", "center", true);
  // Card name.
  text(ctx, card.name, x + w / 2, y + 42, w > 120 ? 13 : 11, "#2b1a08", "center", true);
  // Big suit emblem in the art window.
  roundRect(ctx, x + 8, y + 52, w - 16, h * 0.34, 7);
  ctx.fillStyle = suit.color + "33";
  ctx.fill();
  drawSuitShape(ctx, card.suit, x + w / 2, y + 52 + h * 0.17, Math.min(20, w * 0.16));
  // Attack / shield badges.
  const by = y + 58 + h * 0.34;
  if (card.attack > 0) {
    ctx.fillStyle = "#e23b2e";
    roundRect(ctx, x + 8, by, 52, 20, 6); ctx.fill();
    text(ctx, `ATK ${card.attack}`, x + 34, by + 10, 11, "#fff", "center", true);
  }
  if (card.shield > 0) {
    ctx.fillStyle = "#2f7fd0";
    roundRect(ctx, x + w - 60, by, 52, 20, 6); ctx.fill();
    text(ctx, `DEF ${card.shield}`, x + w - 34, by + 10, 11, "#fff", "center", true);
  }
  // Effect text (wrapped to two lines).
  ctx.font = "600 10.5px system-ui, sans-serif";
  ctx.fillStyle = "#4a3418";
  ctx.textAlign = "center";
  const words = card.text.split(" ");
  let line = "", lines = [];
  for (const word of words) {
    if ((line + " " + word).trim().length > 22 && line) { lines.push(line); line = word; }
    else line = (line + " " + word).trim();
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((l, i) => ctx.fillText(l, x + w / 2, by + 34 + i * 13));
  if (opts.keyHint) text(ctx, opts.keyHint, x + w / 2, y + h - 10, 10, "#8a6d3b", "center", true);
  ctx.restore();
}

function drawCardBack(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = "#7a1f3d";
  ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = "#ffd60a"; ctx.stroke();
  drawSuitShape(ctx, "cabai", x + w / 2, y + h / 2 - 6, 11);
  text(ctx, "REMPAH", x + w / 2, y + h / 2 + 16, 8, "#ffd60a", "center", true);
}

function drawLifeBar(ctx, x, y, w, life, maxLife, label, color) {
  text(ctx, label, x, y - 12, 13, INK, "left", true);
  roundRect(ctx, x, y, w, 18, 8);
  ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fill();
  const frac = Math.max(0, life / maxLife);
  roundRect(ctx, x + 2, y + 2, Math.max(0, (w - 4) * frac), 14, 6);
  ctx.fillStyle = frac > 0.35 ? color : "#e23b2e"; ctx.fill();
  text(ctx, `${life} / ${maxLife}`, x + w / 2, y + 9, 12, "#fff", "center", true);
}

function drawStatusChips(ctx, x, y, block, burn, frozen = 0) {
  let cx = x;
  const chip = (label, bg) => {
    const w = 12 + label.length * 7.5;
    roundRect(ctx, cx, y, w, 20, 9);
    ctx.fillStyle = bg; ctx.fill();
    text(ctx, label, cx + w / 2, y + 10, 11, "#fff", "center", true);
    cx += w + 6;
  };
  if (block > 0) chip(`PERISAI ${block}`, "#2f7fd0");
  if (burn > 0) chip(`BAKAR ${burn}`, "#e25822");
  if (frozen > 0) chip(`BEKU ${frozen}`, "#56b8e8");
  if (block === 0 && burn === 0 && frozen === 0) chip("AMAN", "rgba(255,255,255,0.18)");
}

function drawPortrait(ctx, stall, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = stall.face; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = stall.boss ? "#ffd60a" : "#fff3d6"; ctx.stroke();
  ctx.fillStyle = "#2b1a08";
  ctx.beginPath(); ctx.arc(x - r * 0.32, y - r * 0.1, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.32, y - r * 0.1, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#2b1a08"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y + r * 0.18, r * 0.38, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = stall.boss ? "#ffd60a" : "#3a1450";
  if (stall.hat === "mahkota") {
    ctx.beginPath();
    ctx.moveTo(x - r * 0.7, y - r * 0.55); ctx.lineTo(x - r * 0.7, y - r * 1.05);
    ctx.lineTo(x - r * 0.25, y - r * 0.7); ctx.lineTo(x, y - r * 1.1);
    ctx.lineTo(x + r * 0.25, y - r * 0.7); ctx.lineTo(x + r * 0.7, y - r * 1.05);
    ctx.lineTo(x + r * 0.7, y - r * 0.55); ctx.closePath(); ctx.fill();
  } else if (stall.hat === "peci") {
    ctx.fillRect(x - r * 0.62, y - r * 1.0, r * 1.24, r * 0.42);
  } else if (stall.hat === "topi") {
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.62, r * 0.95, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x - r * 0.5, y - r * 1.0, r, r * 0.4);
  } else {
    ctx.beginPath(); ctx.arc(x, y - r * 0.45, r * 0.72, Math.PI, 0); ctx.fill();
  }
}

export function drawDuel(ctx, campaign, ui, t) {
  const duel = campaign.duel;
  drawTableBackground(ctx, t);
  // Opponent row.
  drawPortrait(ctx, duel.stall, 70, 78, 34);
  text(ctx, duel.stall.owner, 116, 48, 17, INK, "left", true);
  text(ctx, `${duel.stall.name} · Lapak ${duel.stallIndex + 1}/12 · ${difficultyForStall(duel.stallIndex)}`, 116, 66, 11.5, DIM);
  drawLifeBar(ctx, 116, 92, 300, duel.oppLife, duel.oppMaxLife, "NYAWA LAWAN", "#e25822");
  drawStatusChips(ctx, 116, 118, duel.oppBlock, duel.oppBurn, duel.oppFrozen);
  const phase = bossPhaseFor(duel.stall, duel.oppLife, duel.oppMaxLife);
  if (phase) text(ctx, phase, 116, 150, 11, "#ffd60a", "left", true);
  // Intent telegraph bubble.
  roundRect(ctx, 470, 42, 250, 74, 12);
  ctx.fillStyle = duel.oppFrozen > 0 ? "#1d4d6b" : "#fff3d6"; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = duel.oppFrozen > 0 ? "#56b8e8" : "#e25822"; ctx.stroke();
  text(ctx, duel.oppFrozen > 0 ? "NIAT LAWAN (MEMBEKU)" : "NIAT LAWAN GILIRAN INI", 595, 60, 11, "#7a3b12", "center", true);
  text(ctx, describeIntent(duel.intent), 595, 86, 24, "#8f1d14", "center", true);
  text(ctx, duel.intent.kind === "attack" ? "Siapkan perisai atau beku!" : "Manfaatkan celahnya!", 595, 106, 11, "#7a3b12", "center");
  // Opponent hand (backs) + counters.
  text(ctx, "TANGAN LAWAN", 770, 44, 11, DIM, "left", true);
  for (let i = 0; i < duel.oppHandCount; i++) drawCardBack(ctx, 770 + i * 52, 54, 44, 62);
  text(ctx, `Deck lawan: ${12 - duel.turn} · Buangan: ${duel.turn + 2}`, 770, 130, 11.5, DIM);
  text(ctx, `GILIRAN ${duel.turn}`, 1180, 52, 20, "#ffd60a", "center", true);
  text(ctx, `Koin: ${campaign.coins}`, 1180, 78, 15, INK, "center", true);
  drawSuitShape(ctx, "kunyit", 1128, 78, 8);
  // Middle: last played card + combo + log.
  if (duel.lastPlayed) {
    const last = CARD_BY_ID[duel.lastPlayed];
    text(ctx, "KARTU TERAKHIR DIMAINKAN", 180, 212, 11, "#ffe9b8", "center", true);
    roundRect(ctx, 60, 224, 240, 66, 10);
    ctx.fillStyle = "#fff6e0"; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = SUITS[last.suit].dark; ctx.stroke();
    drawSuitShape(ctx, last.suit, 88, 257, 14);
    text(ctx, last.name, 110, 244, 14, "#2b1a08", "left", true);
    text(ctx, `${SUITS[last.suit].name} · Biaya ${last.cost} · ATK ${last.attack} · DEF ${last.shield}`, 110, 262, 11, "#4a3418");
    text(ctx, last.text, 110, 278, 11, "#4a3418");
  } else {
    text(ctx, "Mainkan kartu dari tanganmu!", 180, 248, 14, "#ffe9b8", "center", true);
  }
  roundRect(ctx, 520, 214, 240, 72, 12);
  ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fill();
  text(ctx, "COMBO REMPAH", 640, 232, 12, DIM, "center", true);
  text(ctx, `x${duel.combo}`, 640, 260, 34, duel.combo >= 2 ? "#ffd60a" : INK, "center", true);
  text(ctx, duel.combo >= 2 ? "Suit sama beruntun: damage bonus!" : "2+ kartu suit sama = bonus damage", 640, 280, 10.5, DIM, "center");
  text(ctx, "CATATAN DUEL", 1030, 212, 11, "#ffe9b8", "center", true);
  duel.log.slice(-4).forEach((line, i) => {
    text(ctx, line.length > 52 ? line.slice(0, 52) + "…" : line, 1030, 232 + i * 15, 10.5, INK, "center");
  });
  // Player row.
  drawLifeBar(ctx, 30, 322, 240, duel.playerLife, duel.playerMaxLife, "NYAWAMU", "#3d9b4f");
  drawStatusChips(ctx, 30, 348, duel.playerBlock, duel.playerBurn);
  text(ctx, `Deck: ${duel.deck.length} · Buangan: ${duel.discard.length}`, 30, 384, 12, DIM);
  text(ctx, "ENERGI", 30, 408, 11, DIM, "left", true);
  for (let i = 0; i < Math.max(3, duel.energy); i++) {
    ctx.beginPath(); ctx.arc(96 + i * 26, 408, 10, 0, Math.PI * 2);
    ctx.fillStyle = i < duel.energy ? "#ffd60a" : "rgba(255,255,255,0.15)"; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = "#8a5f04"; ctx.stroke();
  }
  text(ctx, `${duel.energy}`, 96 + Math.max(3, duel.energy) * 26 + 4, 408, 15, "#ffd60a", "left", true);
  text(ctx, "Klik kartu / tombol 1-7 · Enter main · E akhiri giliran", 30, 436, 10.5, DIM);
  // Player hand.
  const hand = duel.hand;
  const cw = hand.length > 5 ? 118 : 132, ch = 168;
  const totalW = hand.length * (cw + 8) - 8;
  const startX = Math.max(300, 720 - totalW / 2);
  hand.forEach((id, i) => {
    const card = CARD_BY_ID[id];
    const x = startX + i * (cw + 8);
    const selected = ui.selected === i;
    const y = 302 - (selected ? 16 : 0);
    drawCardFace(ctx, card, x, y, cw, ch, {
      selected, lift: selected, dimmed: card.cost > duel.energy, keyHint: `[${i + 1}]`,
    });
    ui.cardRects[i] = { x, y, w: cw, h: ch };
  });
  // End turn button.
  roundRect(ctx, 1120, 330, 140, 56, 12);
  ctx.fillStyle = "#e25822"; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = "#ffd60a"; ctx.stroke();
  text(ctx, "AKHIRI", 1190, 350, 15, "#fff", "center", true);
  text(ctx, "GILIRAN (E)", 1190, 370, 13, "#fff", "center", true);
  ui.endTurnRect = { x: 1120, y: 330, w: 140, h: 56 };
  drawFloaters(ctx, duel, t);
}

function drawFloaters(ctx, duel, t) {
  duel.floaters = duel.floaters.filter((f) => t - f.born < 1600);
  for (const f of duel.floaters) {
    const age = (t - f.born) / 1600;
    ctx.globalAlpha = 1 - age * age;
    text(ctx, f.text, f.x, f.y - age * 34, 24, f.color, "center", true);
    ctx.globalAlpha = 1;
  }
}

export function drawCampaignMap(ctx, campaign, ui, t) {
  drawTableBackground(ctx, t);
  text(ctx, "WARUNG KARTU: DUEL REMPAH", 640, 52, 36, "#ffd60a", "center", true);
  text(ctx, "Duel kartu deck-building melawan 12 pemilik warung pasar malam. Menang = koin + pilih 1 dari 3 kartu baru!", 640, 80, 14, INK, "center");
  text(ctx, `Koin: ${campaign.coins} · Deck: ${campaign.deckIds.length} kartu · Lapak selesai: ${campaign.cleared.length}/12 · Menang: ${campaign.stats.wins} duel`, 640, 100, 13, "#ffe9b8", "center", true);
  const next = nextStallIndex(campaign);
  STALLS.forEach((stall, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 70 + col * 198, y = 120 + row * 128;
    const done = campaign.cleared.includes(i);
    const isNext = i === next && !done;
    roundRect(ctx, x, y, 184, 114, 12);
    ctx.fillStyle = done ? "#1e5c2c" : isNext ? "#6b3410" : "rgba(255,255,255,0.08)";
    ctx.fill();
    ctx.lineWidth = isNext ? 4 : 2;
    ctx.strokeStyle = isNext ? "#ffd60a" : stall.boss ? "#e23b2e" : "rgba(255,255,255,0.3)";
    ctx.stroke();
    drawPortrait(ctx, stall, x + 30, y + 36, 20);
    text(ctx, `${i + 1}. ${stall.owner}`, x + 58, y + 28, 12.5, INK, "left", true);
    text(ctx, stall.boss ? "BOSS" : difficultyForStall(i), x + 58, y + 46, 11, stall.boss ? "#ff8a75" : DIM, "left", true);
    text(ctx, `Nyawa ${stall.life} · Serang ${stall.attack}`, x + 12, y + 74, 11.5, INK);
    text(ctx, done ? "SELESAI ✓" : isNext ? "▶ DUEL SEKARANG (Enter)" : `Hadiah ${stall.reward} koin`, x + 12, y + 94, 11.5, done ? "#7ee08a" : isNext ? "#ffd60a" : DIM, "left", true);
    ui.stallRects[i] = { x, y, w: 184, h: 114 };
  });
  // Deck strip: the player's current spice deck by suit.
  const counts = {};
  for (const id of campaign.deckIds) counts[CARD_BY_ID[id].suit] = (counts[CARD_BY_ID[id].suit] || 0) + 1;
  text(ctx, "DECKMU:", 70, 392, 13, INK, "left", true);
  let dx = 150;
  for (const suit of Object.keys(SUITS)) {
    drawSuitShape(ctx, suit, dx + 10, 392, 9);
    text(ctx, `${SUITS[suit].name} x${counts[suit] || 0} (${SUITS[suit].role})`, dx + 24, 392, 12, INK);
    dx += 250;
  }
  text(ctx, "Klik lapak berikutnya atau tekan Enter untuk duel. Kartu: Cabai bakar · Kunyit koin · Daun perisai/sembuh · Asam tarik/beku.", 640, 424, 12.5, DIM, "center");
  text(ctx, "Combo: mainkan 2+ kartu suit sama dalam satu giliran untuk bonus damage. Perhatikan NIAT LAWAN sebelum menyerang!", 640, 446, 12.5, DIM, "center");
}

function drawEndPanel(ctx, title, titleColor, lines) {
  roundRect(ctx, 290, 40, 700, 400, 18);
  ctx.fillStyle = "rgba(20,8,36,0.92)"; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = titleColor; ctx.stroke();
  text(ctx, title, 640, 82, 34, titleColor, "center", true);
  lines.forEach((line, i) => text(ctx, line, 640, 122 + i * 22, 15, INK, "center"));
}

export function drawWinScreen(ctx, campaign, ui, t) {
  drawTableBackground(ctx, t);
  const duel = campaign.duel;
  drawEndPanel(ctx, "MENANG!", "#7ee08a", [
    `${duel.stall.owner} menyerah di giliran ${duel.turn}!`,
    `Damage kamu: ${duel.damageThisDuel} · Kartu dimainkan: ${duel.cardsThisDuel} · Combo terbaik: x${duel.bestComboThisDuel}`,
    `Nyawa tersisa: ${duel.playerLife}/${duel.playerMaxLife}`,
    `Hadiah: +${campaign.lastRewardCoins} koin (total ${campaign.coins} koin)`,
    "Pilih 1 dari 3 kartu rempah baru untuk deckmu:",
  ]);
  drawPortrait(ctx, duel.stall, 360, 84, 24);
  drawPortrait(ctx, duel.stall, 920, 84, 24);
  campaign.rewardChoices.forEach((id, i) => {
    const x = 330 + i * 215, y = 238;
    drawCardFace(ctx, CARD_BY_ID[id], x, y, 170, 196, { selected: ui.selected === i, lift: ui.selected === i, keyHint: `[${i + 1}] PILIH` });
    ui.cardRects[i] = { x, y, w: 170, h: 196 };
  });
}

export function drawLoseScreen(ctx, campaign, ui, t) {
  drawTableBackground(ctx, t);
  const duel = campaign.duel;
  drawEndPanel(ctx, "KALAH...", "#ff8a75", [
    campaign.loseCause,
    `Kamu bertahan ${duel.turn} giliran melawan ${duel.stall.owner}.`,
    `Damage kamu: ${duel.damageThisDuel} · Kartu dimainkan: ${duel.cardsThisDuel} · Combo terbaik: x${duel.bestComboThisDuel}`,
    `Nyawa lawan tersisa: ${duel.oppLife}/${duel.oppMaxLife}`,
    `Run: ${campaign.cleared.length}/12 lapak selesai · ${campaign.coins} koin · deck ${campaign.deckIds.length} kartu`,
  ]);
  drawPortrait(ctx, duel.stall, 360, 84, 24);
  drawPortrait(ctx, duel.stall, 920, 84, 24);
  roundRect(ctx, 470, 300, 340, 60, 12);
  ctx.fillStyle = "#e25822"; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = "#ffd60a"; ctx.stroke();
  text(ctx, "REMATCH (R) — coba lagi lapak ini", 640, 330, 16, "#fff", "center", true);
  ui.rematchRect = { x: 470, y: 300, w: 340, h: 60 };
  text(ctx, "Tips: bekukan niat SERANG besar, tumpuk BAKAR Cabai, dan jaga combo suit yang sama.", 640, 396, 13, DIM, "center");
}

export function drawChampionScreen(ctx, campaign, ui, t) {
  drawTableBackground(ctx, t);
  drawEndPanel(ctx, "JUARA PASAR MALAM!", "#ffd60a", [
    "Kamu menaklukkan ke-12 lapak dan menjadi Raja Rempah yang baru!",
    `Total kemenangan: ${campaign.stats.wins} duel · Kartu dimainkan: ${campaign.stats.cardsPlayed}`,
    `Combo terbaik: x${campaign.stats.bestCombo} · Koin akhir: ${campaign.coins}`,
    `Deck akhir: ${campaign.deckIds.length} kartu rempah`,
    "Tekan R untuk run baru dari lapak 1.",
  ]);
  roundRect(ctx, 470, 300, 340, 60, 12);
  ctx.fillStyle = "#3d9b4f"; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = "#ffd60a"; ctx.stroke();
  text(ctx, "RUN BARU (R)", 640, 330, 16, "#fff", "center", true);
  ui.rematchRect = { x: 470, y: 300, w: 340, h: 60 };
}
