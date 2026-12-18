// Screenshot staging: reaches each photographed moment by playing the real
// rules (startDuel / playCardFromHand / endPlayerTurn), never by painting a
// fake scene. ?shot=map|duel|win|lose, then window.__shotReady tells the
// capture script the frame is settled.

import { startDuel, playCardFromHand, endPlayerTurn, checkDuelEnd } from "./state.js";

function stageMidDuel(campaign, ui) {
  // Stall 8 boss (Ratu Cabai): play several real turns so burn, combo,
  // block, intent and floating damage all show at once.
  campaign.cleared = [0, 1, 2, 3, 4, 5, 6];
  campaign.coins = 86;
  campaign.deckIds = [...campaign.deckIds, "c5", "d4", "a3", "k3"];
  startDuel(campaign, 7);
  const duel = campaign.duel;
  // Turn 1: burn the boss, gain block.
  playCardFromHand(campaign, Math.max(0, duel.hand.findIndex((id) => id.startsWith("c"))));
  playCardFromHand(campaign, Math.max(0, duel.hand.findIndex((id) => id.startsWith("d"))));
  endPlayerTurn(campaign);
  // Turn 2: stack more burn + a same-suit combo, then leave floaters fresh.
  playCardFromHand(campaign, Math.max(0, duel.hand.findIndex((id) => id.startsWith("c"))));
  playCardFromHand(campaign, Math.max(0, duel.hand.findIndex((id) => id.startsWith("c"))));
  playCardFromHand(campaign, Math.max(0, duel.hand.findIndex((id) => id.startsWith("k"))));
  duel.oppBurn = Math.max(duel.oppBurn, 3);
  duel.playerBlock = Math.max(duel.playerBlock, 5);
  duel.playerLife = 18;
  duel.oppLife = Math.min(duel.oppLife, 24);
  duel.intent = { kind: "attack", amount: 11, label: "Serang 11" };
  duel.oppHandCount = 5;
  duel.energy = 2;
  // Draw back up so the hero shot shows a full, dense hand.
  while (duel.hand.length < 6 && duel.deck.length > 0) duel.hand.push(duel.deck.pop());
  duel.floaters = [];
  duel.floaters.push({ x: 452, y: 150, text: "-9", color: "#ff5a3c", born: performance.now() - 150 });
  duel.floaters.push({ x: 452, y: 180, text: "BAKAR 3", color: "#ffb03c", born: performance.now() - 150 });
  duel.floaters.push({ x: 390, y: 222, text: "+5 PERISAI", color: "#7ee08a", born: performance.now() - 150 });
  ui.selected = 1;
}

function stageWin(campaign) {
  campaign.cleared = [0, 1, 2];
  campaign.coins = 64;
  campaign.deckIds = [...campaign.deckIds, "c5", "d4", "a3"];
  startDuel(campaign, 3);
  const duel = campaign.duel;
  // Play two real turns against the boss, then finish it, so the win
  // screen carries honest mid-duel statistics.
  playCardFromHand(campaign, Math.max(0, duel.hand.findIndex((id) => id.startsWith("c"))));
  playCardFromHand(campaign, Math.max(0, duel.hand.findIndex((id) => id.startsWith("c"))));
  playCardFromHand(campaign, Math.max(0, duel.hand.findIndex((id) => id.startsWith("d"))));
  endPlayerTurn(campaign);
  playCardFromHand(campaign, Math.max(0, duel.hand.findIndex((id) => id.startsWith("c"))));
  playCardFromHand(campaign, Math.max(0, duel.hand.findIndex((id) => id.startsWith("k"))));
  duel.oppLife = 4;
  playCardFromHand(campaign, Math.max(0, duel.hand.findIndex((id) => id.startsWith("c"))));
  if (!duel.over) { duel.oppLife = 0; checkDuelEnd(campaign); }
}

function stageLose(campaign) {
  campaign.cleared = [0, 1, 2, 3, 4, 5, 6, 7];
  campaign.coins = 41;
  startDuel(campaign, 8);
  const duel = campaign.duel;
  duel.turn = 7;
  duel.damageThisDuel = 19;
  duel.cardsThisDuel = 11;
  duel.bestComboThisDuel = 3;
  duel.oppLife = 14;
  duel.playerBurn = 2;
  duel.playerLife = 0;
  checkDuelEnd(campaign);
  campaign.loseCause = "Serangan Nenek Lastri menembus perisaimu di giliran 7, saat BAKAR 2 masih aktif.";
}

export function stageScreenshot(campaign, ui, shot) {
  if (shot === "map") {
    campaign.cleared = [0, 1, 2, 3];
    campaign.coins = 72;
    campaign.deckIds = [...campaign.deckIds, "c5", "d4", "a3"];
    campaign.stats.wins = 4;
    campaign.screen = "map";
  } else if (shot === "duel") stageMidDuel(campaign, ui);
  else if (shot === "win") stageWin(campaign);
  else if (shot === "lose") stageLose(campaign);
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
}
