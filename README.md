# Word Fusion

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/9395362-gif/word-game/rank.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/9395362-gif/word-game/reward.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Word Fusion** is an original offline browser compound-word puzzle game built for the make.fun competition *Build a Word Game People Want to Play*.

## How to Play

Fuse two words into one! Each round presents a clue describing a compound word (for example, *"A tall golden flower that turns toward the sun"* → `SUN` + `FLOWER` = `SUNFLOWER`) along with a bank of 8 word tiles (2 matching components and 6 distractors).

- **10 rounds** per run drawn from a 56-word original compound deck.
- **20 seconds** per round with a live countdown bar.
- **Scoring:** 100 points per correct fusion plus a +20 streak bonus for every consecutive match.
- **3 hearts:** A wrong pair or an expired timer costs 1 heart and resets your streak. Lose all 3 hearts and the run ends early.

## Controls

- **Mouse:** Click 2 tiles to load the Fusion Chamber, then click **FUSE** (click a selected tile again or click **Clear** to adjust).
- **Keyboard:** Press `1`–`8` to select tiles, `Enter` to confirm a fusion (or start/replay), `Backspace` to undo the last tile, and `Escape` to clear both slots.

## Run Locally

Requires Node 22+ (no install, no build step, no external network requests):

```bash
node serve.ts
```

Then open `http://localhost:8080` in a desktop browser.

To generate the competition hand-in dossier locally:

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
