/**
 * Entry point for Word Fusion: boots state, stages ?shot= views when requested,
 * wires DOM events, and runs the per-round countdown timer.
 */

import { GAME_CONFIG } from './config.js';
import {
  advanceTimer,
  clearSelection,
  createInitialState,
  returnToStart,
  startGame,
  submitFusion,
  toggleTileSelection,
  undoSelection,
} from './game.js';
import { bindInputHandlers } from './input.js';
import { parseSeed } from './random.js';
import { renderApp, updateTimerDom } from './render.js';
import { applyShotStaging, readShotMode } from './shots.js';

function boot() {
  const rootElement = document.getElementById('app');
  if (!rootElement) return;

  const search = window.location.search;
  const params = new URLSearchParams(search);
  const hasExplicitSeed = params.has('seed');
  const initialSeed = parseSeed(search);
  const shotMode = readShotMode(search);

  const state = createInitialState(initialSeed);
  let usedInitialSeed = false;

  if (shotMode) {
    applyShotStaging(state, shotMode, initialSeed);
  }

  function render() {
    renderApp(rootElement, state);
  }

  function nextSeedForNewGame() {
    if (hasExplicitSeed && !usedInitialSeed) {
      usedInitialSeed = true;
      return initialSeed;
    }
    return undefined;
  }

  bindInputHandlers(rootElement, {
    getScreen: () => state.screen,
    onStart: () => {
      state.frozen = false;
      startGame(state, nextSeedForNewGame());
      render();
    },
    onRestart: () => {
      state.frozen = false;
      startGame(state, undefined);
      render();
    },
    onHome: () => {
      returnToStart(state);
      render();
    },
    onPickTile: (index) => {
      if (toggleTileSelection(state, index)) {
        render();
      }
    },
    onFuse: () => {
      const result = submitFusion(state);
      if (result.outcome !== 'ignored' && result.outcome !== 'incomplete') {
        render();
      }
    },
    onUndo: () => {
      if (undoSelection(state)) {
        render();
      }
    },
    onClear: () => {
      if (clearSelection(state)) {
        render();
      }
    },
  });

  render();

  if (!shotMode) {
    let lastTick = performance.now();
    window.setInterval(() => {
      const now = performance.now();
      const deltaSeconds = Math.min(0.5, (now - lastTick) / 1000);
      lastTick = now;

      if (state.screen !== 'play' || state.frozen) return;
      const prevRound = state.roundIndex;
      const prevScreen = state.screen;
      advanceTimer(state, deltaSeconds);
      if (state.screen !== prevScreen || state.roundIndex !== prevRound) {
        render();
      } else {
        updateTimerDom(rootElement, state);
      }
    }, GAME_CONFIG.timerTickMs);
  }
}

boot();
