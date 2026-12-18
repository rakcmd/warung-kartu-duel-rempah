# Warung Kartu: Duel Rempah — Card Game

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/rakcmd/warung-kartu-duel-rempah/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/rakcmd/warung-kartu-duel-rempah/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A deck-building card duel set in an Indonesian night market (*pasar malam*):
challenge 12 warung owners stall by stall, read each opponent's telegraphed
intent, and build your spice deck as you win — every victory pays coins and
offers 1 of 3 new cards. Every fourth stall is a boss whose pattern flips
below half life.

Built for the make.fun bounty "Make the best card game"
(`best-card-game-20261218-0000`). Pure static files: no network requests, no
external assets, works fully offline in desktop Chrome.

## The four spice suits

- **Cabai** (red flame) — direct attack plus BAKAR (burn) that ticks every turn.
- **Kunyit** (gold coin) — coins, bonus energy, combo fuel.
- **Daun** (green leaf) — PERISAI (block) and healing.
- **Asam** (blue drop) — draw cards and BEKU (freeze) the opponent's intent.

44 cards total; every card prints its energy cost, ATK, DEF and effect text.

## How to play

1. On the campaign map, pick the next stall (click, or `Enter`).
2. Each turn you have **3 energy**. Click a card (or press `1`-`7`, arrows +
   `Enter`) to play it. Playing 2+ cards of the same suit in one turn builds
   a **combo** for bonus damage.
3. The bubble above the opponent shows its exact next move — block a big
   SERANG, freeze it, or race it down before it lands.
4. End your turn with the AKHIRI GILIRAN button (or `E`). Burn ticks, block
   resets, you draw back up to 5.
5. Win: collect coins and draft 1 of 3 new spice cards. Lose: rematch with
   `R`. Clear all 12 stalls to become Juara Pasar Malam.

The opponent AI is fully deterministic (seeded): the same stall always
telegraphs the same sequence, so every loss teaches you the counter.
WebAudio sound effects are synthesized in code — no audio files.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Hand the entry in (copies `game/` + `screenshots/` to `/output` and writes
the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game, staged by playing its own rules
(`game/src/shots.js`) and captured headlessly at 1280×480:

```sh
node shots.mjs
```

## Layout

- `game/index.html` — the page a browser opens
- `game/src/cards.js` — the 44-card spice catalogue (suits, costs, effects)
- `game/src/ai.js` — seeded opponent brain and intent telegraphs
- `game/src/campaign.js` — the 12 stalls, bosses and difficulty bands
- `game/src/state.js` — duel rules: turns, burn/block, combos, rewards
- `game/src/render.js` — canvas table, cards, map and end screens
- `game/src/audio.js` — synthesized WebAudio sound effects
- `game/src/main.js` — mouse + keyboard input and the frame loop
- `game/src/shots.js` — screenshot staging through the real rules
- `main.ts` — the hand-in program (Node 22, standard library only)
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged
