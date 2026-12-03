/**
 * Deterministic ?shot=start|play|end staging for reproducible screenshots.
 * Freezes the live countdown timer while preserving seeded round generation.
 */

import {
  getCurrentRound,
  handleRoundTimeout,
  startGame,
  submitFusion,
  toggleTileSelection,
} from './game.js';

export function readShotMode(searchString) {
  const params = new URLSearchParams(searchString);
  const shot = params.get('shot');
  if (shot === 'start' || shot === 'play' || shot === 'end') {
    return shot;
  }
  return null;
}

function solveCurrentRound(state) {
  const round = getCurrentRound(state);
  if (!round) return;
  const idxA = round.tiles.indexOf(round.first);
  const idxB = round.tiles.indexOf(round.second);
  toggleTileSelection(state, idxA);
  toggleTileSelection(state, idxB);
  submitFusion(state);
}

function makeWrongGuess(state) {
  const round = getCurrentRound(state);
  if (!round) return;
  const badIndices = [];
  for (let i = 0; i < round.tiles.length; i += 1) {
    const word = round.tiles[i];
    if (word !== round.first && word !== round.second) {
      badIndices.push(i);
      if (badIndices.length === 2) break;
    }
  }
  if (badIndices.length === 2) {
    toggleTileSelection(state, badIndices[0]);
    toggleTileSelection(state, badIndices[1]);
    submitFusion(state);
  }
}

export function applyShotStaging(state, shotMode, seed) {
  state.frozen = true;

  if (shotMode === 'start') {
    state.screen = 'start';
    return state;
  }

  if (shotMode === 'play') {
    startGame(state, seed);
    solveCurrentRound(state);
    makeWrongGuess(state);
    solveCurrentRound(state);
    solveCurrentRound(state);

    // Round 4 is now active: score > 0, streak === 2, 2/3 hearts,
    // green feedback banner from round 3's fusion visible, 1 tile selected.
    const activeRound = getCurrentRound(state);
    if (activeRound) {
      const firstIdx = activeRound.tiles.indexOf(activeRound.first);
      if (firstIdx !== -1) {
        toggleTileSelection(state, firstIdx);
      }
    }
    state.timeLeft = 14;
    return state;
  }

  if (shotMode === 'end') {
    startGame(state, seed);
    for (let i = 0; i < state.deck.length; i += 1) {
      if (i === 5) {
        handleRoundTimeout(state);
      } else {
        solveCurrentRound(state);
      }
    }
    return state;
  }

  return state;
}
