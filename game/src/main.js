// Entry point: wires canvas input (mouse + keyboard) to the duel rules in
// state.js and paints every screen with render.js. Screenshot staging lives
// in shots.js and is only active when the URL carries ?shot=...

import { createCampaign, startDuel, playCardFromHand, endPlayerTurn, chooseRewardCard, nextStallIndex } from "./state.js";
import { drawCampaignMap, drawChampionScreen, drawDuel, drawLoseScreen, drawWinScreen, VIEW_W, VIEW_H } from "./render.js";
import { sound } from "./audio.js";
import { stageScreenshot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const campaign = createCampaign();
const ui = { selected: 0, cardRects: [], stallRects: [], endTurnRect: null, rematchRect: null };

const shotParam = new URLSearchParams(location.search).get("shot");
if (shotParam) stageScreenshot(campaign, ui, shotParam);

function announce(message) {
  const el = document.getElementById("status");
  if (el) el.textContent = message;
}

function playSelected() {
  if (campaign.screen === "duel" && playCardFromHand(campaign, ui.selected)) {
    sound.cardPlay();
    const duel = campaign.duel;
    if (duel.lastPlayed) sound.attack();
    ui.selected = Math.max(0, Math.min(ui.selected, duel.hand.length - 1));
    announce(`Kartu dimainkan. Nyawa lawan ${duel.oppLife}, nyawamu ${duel.playerLife}.`);
    if (campaign.screen === "win" || campaign.screen === "champion") sound.win();
  } else if (campaign.screen === "win") {
    chooseRewardCard(campaign, ui.selected);
    sound.coin();
    ui.selected = 0;
  }
}

function activateStall(index) {
  if (campaign.cleared.includes(index) && index !== nextStallIndex(campaign)) return;
  startDuel(campaign, index);
  ui.selected = 0;
  sound.click();
  announce(`Duel melawan ${campaign.duel.stall.owner} dimulai.`);
}

function hit(rect, x, y) {
  return rect && x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

canvas.addEventListener("pointerdown", (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (VIEW_W / rect.width);
  const y = (event.clientY - rect.top) * (VIEW_H / rect.height);
  if (campaign.screen === "map") {
    const i = ui.stallRects.findIndex((r) => hit(r, x, y));
    if (i >= 0) activateStall(i);
  } else if (campaign.screen === "duel") {
    const i = ui.cardRects.findIndex((r) => hit(r, x, y));
    if (i >= 0) { ui.selected = i; playSelected(); }
    else if (hit(ui.endTurnRect, x, y)) { endPlayerTurn(campaign); sound.hurt(); ui.selected = 0; }
  } else if (campaign.screen === "win") {
    const i = ui.cardRects.findIndex((r) => hit(r, x, y));
    if (i >= 0) { ui.selected = i; playSelected(); }
  } else if (hit(ui.rematchRect, x, y)) {
    if (campaign.screen === "champion") Object.assign(campaign, createCampaign(campaign.seed + 1));
    else startDuel(campaign, campaign.stallIndex);
    ui.selected = 0;
    sound.click();
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (campaign.screen === "map") {
    if (key === "enter" || key === " ") activateStall(nextStallIndex(campaign));
    return;
  }
  if (campaign.screen === "duel" || campaign.screen === "win") {
    const count = campaign.screen === "duel" ? campaign.duel.hand.length : campaign.rewardChoices.length;
    if (key === "arrowleft") ui.selected = Math.max(0, ui.selected - 1);
    else if (key === "arrowright") ui.selected = Math.min(count - 1, ui.selected + 1);
    else if (/^[1-9]$/.test(key) && Number(key) <= count) { ui.selected = Number(key) - 1; playSelected(); }
    else if (key === "enter" || key === " ") playSelected();
    else if (key === "e" && campaign.screen === "duel") { endPlayerTurn(campaign); sound.hurt(); ui.selected = 0; }
    event.preventDefault();
    return;
  }
  if (key === "r") {
    if (campaign.screen === "champion") Object.assign(campaign, createCampaign(campaign.seed + 1));
    else if (campaign.screen === "lose") startDuel(campaign, campaign.stallIndex);
    ui.selected = 0;
  }
});

function frame(t) {
  ui.cardRects = [];
  ui.stallRects = [];
  if (campaign.screen === "map") drawCampaignMap(ctx, campaign, ui, t);
  else if (campaign.screen === "duel") drawDuel(ctx, campaign, ui, t);
  else if (campaign.screen === "win") drawWinScreen(ctx, campaign, ui, t);
  else if (campaign.screen === "lose") drawLoseScreen(ctx, campaign, ui, t);
  else drawChampionScreen(ctx, campaign, ui, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
