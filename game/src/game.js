/**
 * Core Word Fusion state machine: screens, rounds, tile selection,
 * fusion scoring, streak tracking, hearts, and countdown timer.
 */

import { GAME_CONFIG } from './config.js';
import { createRng } from './random.js';
import { buildGameDeck } from './words.js';

export function createInitialState(seed) {
  return {
    screen: 'start',
    seed,
    frozen: false,
    deck: [],
    roundIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    hearts: GAME_CONFIG.startingHearts,
    timeLeft: GAME_CONFIG.roundSeconds,
    selectedIndices: [],
    foundWords: [],
    missedWords: [],
    endReason: null,
    feedback: {
      kind: 'idle',
      text: 'Pick 2 word tiles that fuse to match the clue.',
      nonce: 0,
    },
  };
}

export function startGame(state, seed) {
  const activeSeed = seed ?? (((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1);
  const rng = createRng(activeSeed);
  state.screen = 'play';
  state.seed = activeSeed;
  state.deck = buildGameDeck(GAME_CONFIG.totalRounds, GAME_CONFIG.tileCount, rng);
  state.roundIndex = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.hearts = GAME_CONFIG.startingHearts;
  state.timeLeft = GAME_CONFIG.roundSeconds;
  state.selectedIndices = [];
  state.foundWords = [];
  state.missedWords = [];
  state.endReason = null;
  state.feedback = {
    kind: 'idle',
    text: 'Pick 2 word tiles that fuse to match the clue.',
    nonce: state.feedback.nonce + 1,
  };
  return state;
}

export function returnToStart(state) {
  state.screen = 'start';
  state.selectedIndices = [];
  return state;
}

export function getCurrentRound(state) {
  if (state.roundIndex < 0 || state.roundIndex >= state.deck.length) {
    return null;
  }
  return state.deck[state.roundIndex];
}

export function toggleTileSelection(state, tileIndex) {
  if (state.screen !== 'play') return false;
  const round = getCurrentRound(state);
  if (!round || tileIndex < 0 || tileIndex >= round.tiles.length) return false;

  const existingPos = state.selectedIndices.indexOf(tileIndex);
  if (existingPos !== -1) {
    state.selectedIndices.splice(existingPos, 1);
    return true;
  }
  if (state.selectedIndices.length >= 2) {
    state.selectedIndices[1] = tileIndex;
    return true;
  }
  state.selectedIndices.push(tileIndex);
  return true;
}

export function undoSelection(state) {
  if (state.screen !== 'play' || state.selectedIndices.length === 0) return false;
  state.selectedIndices.pop();
  return true;
}

export function clearSelection(state) {
  if (state.screen !== 'play' || state.selectedIndices.length === 0) return false;
  state.selectedIndices = [];
  return true;
}

export function computeFusionPoints(nextStreak) {
  return GAME_CONFIG.basePoints + Math.max(0, nextStreak - 1) * GAME_CONFIG.streakStepPoints;
}

export function submitFusion(state) {
  if (state.screen !== 'play') return { outcome: 'ignored' };
  const round = getCurrentRound(state);
  if (!round || state.selectedIndices.length !== 2) {
    return { outcome: 'incomplete' };
  }

  const wordA = round.tiles[state.selectedIndices[0]];
  const wordB = round.tiles[state.selectedIndices[1]];
  const isMatch =
    (wordA === round.first && wordB === round.second) ||
    (wordA === round.second && wordB === round.first);

  if (isMatch) {
    state.streak += 1;
    if (state.streak > state.bestStreak) {
      state.bestStreak = state.streak;
    }
    const earned = computeFusionPoints(state.streak);
    state.score += earned;
    state.foundWords.push({
      first: round.first,
      second: round.second,
      compound: round.compound,
      points: earned,
    });
    state.feedback = {
      kind: 'success',
      text: `${round.first} + ${round.second} = ${round.compound}! +${earned}`,
      nonce: state.feedback.nonce + 1,
    };
    advanceRoundOrFinish(state);
    return { outcome: 'correct', earned, compound: round.compound };
  }

  state.streak = 0;
  state.hearts = Math.max(0, state.hearts - 1);
  state.selectedIndices = [];
  state.feedback = {
    kind: 'error',
    text: `${wordA} + ${wordB} is not a match — try again! (-1 heart)`,
    nonce: state.feedback.nonce + 1,
  };

  if (state.hearts <= 0) {
    state.missedWords.push({
      first: round.first,
      second: round.second,
      compound: round.compound,
    });
    state.screen = 'end';
    state.endReason = 'hearts';
    return { outcome: 'gameover' };
  }

  return { outcome: 'wrong' };
}

export function handleRoundTimeout(state) {
  if (state.screen !== 'play') return { outcome: 'ignored' };
  const round = getCurrentRound(state);
  if (!round) return { outcome: 'ignored' };

  state.streak = 0;
  state.hearts = Math.max(0, state.hearts - 1);
  state.selectedIndices = [];
  state.missedWords.push({
    first: round.first,
    second: round.second,
    compound: round.compound,
  });
  state.feedback = {
    kind: 'timeout',
    text: `Time's up! Answer: ${round.first} + ${round.second} = ${round.compound}`,
    nonce: state.feedback.nonce + 1,
  };

  if (state.hearts <= 0) {
    state.screen = 'end';
    state.endReason = 'hearts';
    return { outcome: 'gameover' };
  }

  advanceRoundOrFinish(state);
  return { outcome: 'timeout' };
}

export function advanceTimer(state, deltaSeconds) {
  if (state.screen !== 'play' || state.frozen) return false;
  state.timeLeft = Math.max(0, Number((state.timeLeft - deltaSeconds).toFixed(2)));
  if (state.timeLeft <= 0) {
    handleRoundTimeout(state);
  }
  return true;
}

function advanceRoundOrFinish(state) {
  state.selectedIndices = [];
  if (state.roundIndex + 1 >= state.deck.length) {
    state.screen = 'end';
    state.endReason = 'completed';
    return;
  }
  state.roundIndex += 1;
  state.timeLeft = GAME_CONFIG.roundSeconds;
}
