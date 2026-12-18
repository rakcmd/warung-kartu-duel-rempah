// Duel rules and campaign state. Pure logic, no drawing: render.js reads
// this state, main.js feeds it input, shots.js stages it for screenshots.
//
// Turn shape: the player has 3 energy (Kunyit cards can add more), plays any
// cards they can afford, then ends the turn. Burn ticks at the start of the
// victim's turn and drops by 1. Playing 2+ cards of one suit in a turn builds
// a combo: the 2nd same-suit card deals +2, the 3rd +4 (combo multiplier).
// Block absorbs attack damage before life does, then resets each turn.

import { CARD_BY_ID, parseCardEffects, rewardPoolIds, starterDeckIds } from "./cards.js";
import { STALLS } from "./campaign.js";
import { chooseOpponentIntent, makeSeededRng, shuffleWithRng } from "./ai.js";

export const ENERGY_PER_TURN = 3;
export const HAND_SIZE = 5;
export const PLAYER_MAX_LIFE = 32;

export function createCampaign(seed = 20261218) {
  return {
    seed,
    screen: "map", // map | duel | win | lose | champion
    stallIndex: 0,
    cleared: [],
    coins: 20,
    deckIds: starterDeckIds(),
    duel: null,
    rewardChoices: [],
    lastRewardCoins: 0,
    stats: { duels: 0, wins: 0, cardsPlayed: 0, damageDealt: 0, bestCombo: 1 },
    loseCause: "",
  };
}

function freshDuel(campaign, stallIndex) {
  const stall = STALLS[stallIndex];
  const rng = makeSeededRng(campaign.seed + stallIndex * 7919);
  const deck = shuffleWithRng(campaign.deckIds, rng);
  const duel = {
    stall, stallIndex, rng,
    turn: 1,
    playerLife: PLAYER_MAX_LIFE, playerMaxLife: PLAYER_MAX_LIFE,
    playerBlock: 0, playerBurn: 0,
    oppLife: stall.life, oppMaxLife: stall.life,
    oppBlock: 0, oppBurn: 0, oppFrozen: 0, oppCharged: false,
    oppHandCount: 5,
    energy: ENERGY_PER_TURN,
    deck, hand: [], discard: [],
    playedThisTurn: [],
    suitCountThisTurn: {},
    combo: 1,
    intent: null,
    floaters: [],
    lastPlayed: null,
    log: [`Duel melawan ${stall.owner} dimulai!`],
    damageThisDuel: 0, cardsThisDuel: 0, bestComboThisDuel: 1,
    over: false,
  };
  drawCards(duel, HAND_SIZE);
  duel.intent = chooseOpponentIntent(duel, rng);
  return duel;
}

export function startDuel(campaign, stallIndex) {
  campaign.stallIndex = stallIndex;
  campaign.duel = freshDuel(campaign, stallIndex);
  campaign.screen = "duel";
  campaign.stats.duels += 1;
  return campaign.duel;
}

export function drawCards(duel, count) {
  for (let i = 0; i < count; i++) {
    if (duel.deck.length === 0) {
      if (duel.discard.length === 0) return;
      duel.deck = shuffleWithRng(duel.discard, duel.rng);
      duel.discard = [];
    }
    duel.hand.push(duel.deck.pop());
  }
}

function addFloater(duel, x, y, text, color) {
  duel.floaters.push({ x, y, text, color, born: performance.now() });
}

function dealDamageToOpponent(duel, raw, source) {
  const blocked = Math.min(duel.oppBlock, raw);
  duel.oppBlock -= blocked;
  const dealt = raw - blocked;
  duel.oppLife = Math.max(0, duel.oppLife - dealt);
  duel.damageThisDuel += dealt;
  addFloater(duel, 452, 140, dealt > 0 ? `-${dealt}` : "DITAHAN", dealt > 0 ? "#ff5a3c" : "#9fd8ff");
  duel.log.push(`${source}: ${dealt} damage${blocked ? ` (${blocked} ditahan perisai)` : ""}.`);
  return dealt;
}

function dealDamageToPlayer(duel, raw, source) {
  const blocked = Math.min(duel.playerBlock, raw);
  duel.playerBlock -= blocked;
  const dealt = raw - blocked;
  duel.playerLife = Math.max(0, duel.playerLife - dealt);
  addFloater(duel, 390, 248, dealt > 0 ? `-${dealt}` : "DITAHAN", dealt > 0 ? "#ff5a3c" : "#9fd8ff");
  duel.log.push(`${source}: kamu kena ${dealt}${blocked ? ` (${blocked} ditahan)` : ""}.`);
  return dealt;
}

export function canPlayCard(duel, handIndex) {
  const card = CARD_BY_ID[duel.hand[handIndex]];
  return card && !duel.over && card.cost <= duel.energy;
}

export function playCardFromHand(campaign, handIndex) {
  const duel = campaign.duel;
  if (!canPlayCard(duel, handIndex)) return false;
  const card = CARD_BY_ID[duel.hand[handIndex]];
  duel.hand.splice(handIndex, 1);
  duel.energy -= card.cost;
  duel.discard.push(card.id);
  duel.lastPlayed = card.id;
  duel.playedThisTurn.push(card.id);
  duel.cardsThisDuel += 1;
  campaign.stats.cardsPlayed += 1;

  const sameSuit = (duel.suitCountThisTurn[card.suit] || 0) + 1;
  duel.suitCountThisTurn[card.suit] = sameSuit;
  duel.combo = Math.max(1, sameSuit);
  duel.bestComboThisDuel = Math.max(duel.bestComboThisDuel, duel.combo);
  campaign.stats.bestCombo = Math.max(campaign.stats.bestCombo, duel.combo);
  const comboBonus = sameSuit >= 2 ? (sameSuit - 1) * 2 : 0;

  if (card.attack > 0) dealDamageToOpponent(duel, card.attack + comboBonus, card.name);
  if (card.shield > 0) {
    duel.playerBlock += card.shield;
    addFloater(duel, 390, 222, `+${card.shield} PERISAI`, "#7ee08a");
  }
  for (const fx of parseCardEffects(card)) {
    if (fx.kind === "burn" || fx.kind === "burnall") {
      duel.oppBurn += fx.amount;
      addFloater(duel, 452, 168, `BAKAR ${duel.oppBurn}`, "#ffb03c");
    } else if (fx.kind === "coins") {
      campaign.coins += fx.amount;
      addFloater(duel, 640, 90, `+${fx.amount} KOIN`, "#ffd60a");
    } else if (fx.kind === "energy") {
      duel.energy += fx.amount;
      addFloater(duel, 640, 120, `+${fx.amount} ENERGI`, "#ffe98a");
    } else if (fx.kind === "heal") {
      duel.playerLife = Math.min(duel.playerMaxLife, duel.playerLife + fx.amount);
      addFloater(duel, 390, 196, `+${fx.amount} NYAWA`, "#7ee08a");
    } else if (fx.kind === "draw") {
      drawCards(duel, fx.amount);
    } else if (fx.kind === "freeze") {
      duel.oppFrozen += fx.amount;
      addFloater(duel, 452, 140, `BEKU ${duel.oppFrozen}`, "#9fd8ff");
    }
  }
  duel.log.push(`Kamu memainkan ${card.name}${comboBonus ? ` (COMBO x${duel.combo} +${comboBonus})` : ""}.`);
  checkDuelEnd(campaign);
  return true;
}

function applyBurnTick(duel, who) {
  if (who === "opp" && duel.oppBurn > 0) {
    dealDamageToOpponent(duel, duel.oppBurn, "Bakar");
    duel.oppBurn = Math.max(0, duel.oppBurn - 1);
  }
  if (who === "player" && duel.playerBurn > 0) {
    dealDamageToPlayer(duel, duel.playerBurn, "Bakar");
    duel.playerBurn = Math.max(0, duel.playerBurn - 1);
  }
}

export function endPlayerTurn(campaign) {
  const duel = campaign.duel;
  if (!duel || duel.over) return;
  // Opponent acts on its telegraphed intent, unless frozen solid.
  applyBurnTick(duel, "opp");
  if (!checkDuelEnd(campaign)) {
    const intent = duel.intent;
    const frozen = duel.oppFrozen > 0;
    if (frozen) {
      duel.oppFrozen -= 1;
      duel.log.push("Lawan membeku! Niatnya gagal.");
      addFloater(duel, 452, 140, "MEMBEKU!", "#9fd8ff");
    } else if (intent.kind === "attack") {
      dealDamageToPlayer(duel, intent.amount, duel.stall.owner);
      duel.oppCharged = false;
    } else if (intent.kind === "shield") {
      duel.oppBlock += intent.amount;
      duel.log.push(`${duel.stall.owner} memasang perisai ${intent.amount}.`);
    } else if (intent.kind === "burn") {
      duel.playerBurn += intent.amount;
      duel.log.push(`${duel.stall.owner} membakarmu ${intent.amount}.`);
    } else if (intent.kind === "heal") {
      duel.oppLife = Math.min(duel.oppMaxLife, duel.oppLife + intent.amount);
      duel.log.push(`${duel.stall.owner} menyembuhkan ${intent.amount}.`);
    } else if (intent.kind === "charge") {
      duel.oppCharged = true;
      duel.log.push(`${duel.stall.owner} mengisi tenaga...`);
    }
    if (duel.stall.boss && duel.oppLife * 2 <= duel.oppMaxLife) duel.oppBlock += 2;
  }
  if (checkDuelEnd(campaign)) return;
  // New player turn: burn ticks, block resets, energy refills, draw back up.
  applyBurnTick(duel, "player");
  if (checkDuelEnd(campaign)) return;
  duel.turn += 1;
  duel.playerBlock = 0;
  duel.energy = ENERGY_PER_TURN;
  duel.playedThisTurn = [];
  duel.suitCountThisTurn = {};
  duel.combo = 1;
  duel.oppHandCount = 3 + Math.floor(duel.rng() * 3);
  drawCards(duel, Math.max(0, HAND_SIZE - duel.hand.length));
  duel.intent = chooseOpponentIntent(duel, duel.rng);
}

export function checkDuelEnd(campaign) {
  const duel = campaign.duel;
  if (!duel || duel.over) return duel?.over;
  if (duel.oppLife <= 0) {
    duel.over = true;
    campaign.stats.wins += 1;
    campaign.stats.damageDealt += duel.damageThisDuel;
    if (!campaign.cleared.includes(duel.stallIndex)) campaign.cleared.push(duel.stallIndex);
    campaign.lastRewardCoins = duel.stall.reward;
    campaign.coins += duel.stall.reward;
    const pool = shuffleWithRng(rewardPoolIds().filter((id) => campaign.deckIds.filter((d) => d === id).length < 2), duel.rng);
    campaign.rewardChoices = pool.slice(0, 3);
    campaign.screen = duel.stallIndex === STALLS.length - 1 ? "champion" : "win";
    return true;
  }
  if (duel.playerLife <= 0) {
    duel.over = true;
    campaign.loseCause = duel.playerBurn > 0 && duel.log.at(-1)?.startsWith("Bakar")
      ? "Nyawamu habis terbakar rempah lawan."
      : `Serangan ${duel.stall.owner} menembus perisaimu di giliran ${duel.turn}.`;
    campaign.screen = "lose";
    return true;
  }
  return false;
}

export function chooseRewardCard(campaign, choiceIndex) {
  const id = campaign.rewardChoices[choiceIndex];
  if (id) campaign.deckIds.push(id);
  campaign.rewardChoices = [];
  campaign.screen = "map";
}

export function nextStallIndex(campaign) {
  for (let i = 0; i < STALLS.length; i++) if (!campaign.cleared.includes(i)) return i;
  return STALLS.length - 1;
}
