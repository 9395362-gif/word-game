/**
 * Pure DOM rendering for Word Fusion across Start, Play, and End screens.
 */

import { GAME_CONFIG } from './config.js';
import { getCurrentRound } from './game.js';

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderHearts(hearts) {
  let html = '';
  for (let i = 0; i < GAME_CONFIG.startingHearts; i += 1) {
    const cls = i < hearts ? 'heart-full' : 'heart-lost';
    const symbol = i < hearts ? '&#9829;' : '&#9825;';
    html += `<span class="${cls}" aria-hidden="true">${symbol}</span>`;
  }
  return html;
}

function renderStartScreen() {
  return `
    <section class="start-screen" data-screen="start">
      <div class="eyebrow">Original Compound Wordplay</div>
      <h1 class="hero-title">WORD <span class="accent">FUSION</span></h1>
      <p class="hero-tagline">${escapeHtml(GAME_CONFIG.tagline)}</p>

      <div class="example-strip" aria-label="Example fusion">
        <span class="demo-tile">SUN</span>
        <span class="demo-op">+</span>
        <span class="demo-tile">FLOWER</span>
        <span class="demo-op">=</span>
        <span class="demo-result">SUNFLOWER</span>
      </div>

      <div class="info-grid">
        <div class="info-card">
          <h2>How to Play</h2>
          <ol class="rules-list">
            <li><span class="step-num">1</span><span>Read the clue describing a hidden compound word.</span></li>
            <li><span class="step-num">2</span><span>Pick <strong>2 tiles</strong> from the 8-word bank to fuse together.</span></li>
            <li><span class="step-num">3</span><span>Confirm before the <strong>${GAME_CONFIG.roundSeconds}s timer</strong> runs out. Wrong pairs cost a heart!</span></li>
          </ol>
        </div>

        <div class="info-card">
          <h2>Controls &amp; Scoring</h2>
          <ul class="meta-list">
            <li><strong>Mouse:</strong> Click 2 tiles, then click <strong>FUSE</strong>.</li>
            <li><strong>Keyboard:</strong> Keys <span class="kbd">1</span>–<span class="kbd">8</span> pick tiles, <span class="kbd">Enter</span> fuses, <span class="kbd">Backspace</span> undoes.</li>
            <li><strong>Scoring:</strong> <strong>${GAME_CONFIG.basePoints} pts</strong> per fusion + <strong>+${GAME_CONFIG.streakStepPoints}</strong> streak bonus per chain.</li>
            <li><strong>Run:</strong> <strong>${GAME_CONFIG.totalRounds} rounds</strong> &bull; <strong>${GAME_CONFIG.startingHearts} hearts</strong> &bull; <strong>${GAME_CONFIG.roundSeconds}s</strong> per round.</li>
          </ul>
        </div>
      </div>

      <button type="button" class="primary-btn" data-action="start">
        START GAME <span class="btn-hint">[Enter]</span>
      </button>
    </section>
  `;
}

function renderPlayScreen(state) {
  const round = getCurrentRound(state);
  if (!round) return '';

  const pct = Math.max(0, Math.min(100, (state.timeLeft / GAME_CONFIG.roundSeconds) * 100));
  const secondsDisplay = Math.ceil(state.timeLeft);
  const timerState =
    state.timeLeft <= GAME_CONFIG.urgentSeconds
      ? 'urgent'
      : state.timeLeft <= GAME_CONFIG.warnSeconds
        ? 'warn'
        : 'ok';

  const firstWord = state.selectedIndices.length >= 1 ? round.tiles[state.selectedIndices[0]] : null;
  const secondWord = state.selectedIndices.length >= 2 ? round.tiles[state.selectedIndices[1]] : null;

  let previewText = 'PICK 2 TILES';
  let previewClass = 'preview-box';
  if (firstWord && secondWord) {
    previewText = `${firstWord}${secondWord}`;
    previewClass = 'preview-box ready';
  } else if (firstWord) {
    previewText = `${firstWord} + ?`;
  }

  const feedbackPrefix =
    state.feedback.kind === 'success'
      ? '&#10003; '
      : state.feedback.kind === 'error'
        ? '&#10005; '
        : state.feedback.kind === 'timeout'
          ? '&#9201; '
          : '';

  const tilesHtml = round.tiles
    .map((word, index) => {
      const selPos = state.selectedIndices.indexOf(index);
      const isSelected = selPos !== -1;
      const orderBadge = isSelected ? `<span class="tile-order">${selPos === 0 ? '1ST' : '2ND'}</span>` : '';
      return `
        <button
          type="button"
          class="word-tile${isSelected ? ' selected' : ''}"
          data-action="tile"
          data-tile-index="${index}"
          aria-pressed="${isSelected ? 'true' : 'false'}"
        >
          <span class="tile-key">${index + 1}</span>
          <span>${escapeHtml(word)}</span>
          ${orderBadge}
        </button>
      `;
    })
    .join('');

  return `
    <section class="play-screen" data-screen="play" data-round="${round.roundNumber}">
      <header class="hud">
        <div class="hud-brand">
          <div class="brand-mark">WORD <span class="accent">FUSION</span></div>
          <div class="pill pill-round" data-testid="round">
            <span class="pill-label">Round</span>
            <span>${round.roundNumber} / ${state.deck.length}</span>
          </div>
        </div>

        <div class="hud-center">
          <div class="pill pill-score" data-testid="score">
            <span class="pill-label">Score</span>
            <span>${state.score.toLocaleString('en-US')}</span>
          </div>
          <div class="pill pill-streak" data-testid="streak">
            <span class="pill-label">Streak</span>
            <span>${state.streak}</span>
          </div>
        </div>

        <div class="hud-right">
          <div class="hearts-display" data-testid="hearts" aria-label="${state.hearts} of ${GAME_CONFIG.startingHearts} hearts">
            ${renderHearts(state.hearts)}
          </div>
          <div class="pill timer-pill${timerState === 'urgent' ? ' urgent' : ''}" data-testid="timer">
            ${secondsDisplay}s
          </div>
        </div>
      </header>

      <div class="timer-track" role="progressbar" aria-valuenow="${secondsDisplay}" aria-valuemin="0" aria-valuemax="${GAME_CONFIG.roundSeconds}">
        <div class="timer-fill ${timerState}" style="width: ${pct.toFixed(1)}%"></div>
      </div>

      <div class="feedback-banner ${state.feedback.kind}" data-testid="feedback" data-nonce="${state.feedback.nonce}">
        <span>${feedbackPrefix}${escapeHtml(state.feedback.text)}</span>
      </div>

      <div class="clue-card">
        <div class="clue-label">Clue &mdash; Fuse Two Words</div>
        <div class="clue-text" data-testid="clue">&ldquo;${escapeHtml(round.clue)}&rdquo;</div>
      </div>

      <div class="fusion-chamber">
        <div class="slot${firstWord ? ' filled' : ''}" data-testid="slot-1">${firstWord ? escapeHtml(firstWord) : 'WORD 1'}</div>
        <span class="chamber-op">+</span>
        <div class="slot${secondWord ? ' filled' : ''}" data-testid="slot-2">${secondWord ? escapeHtml(secondWord) : 'WORD 2'}</div>
        <span class="chamber-op">=</span>
        <div class="${previewClass}" data-testid="preview">${escapeHtml(previewText)}</div>
        <button type="button" class="fuse-btn" data-action="fuse" ${state.selectedIndices.length === 2 ? '' : 'disabled'}>
          FUSE &#8629;
        </button>
        <button type="button" class="clear-btn" data-action="clear" ${state.selectedIndices.length > 0 ? '' : 'disabled'}>
          Clear
        </button>
      </div>

      <div class="tile-grid" data-testid="tiles">
        ${tilesHtml}
      </div>

      <div class="controls-footer">
        Click 2 tiles or press <span class="kbd">1</span>–<span class="kbd">8</span> &bull; <span class="kbd">Enter</span> to fuse &bull; <span class="kbd">Backspace</span> to undo
      </div>
    </section>
  `;
}

function renderEndScreen(state) {
  const isVictory = state.endReason === 'completed';
  const badgeText = isVictory ? '10 Rounds Complete' : 'Out of Hearts';
  const badgeClass = isVictory ? 'victory' : 'gameover';
  const titleText = isVictory ? 'FUSION MASTER!' : 'GAME OVER';

  const foundChips = state.foundWords.map(
    (item) => `
      <div class="found-chip">
        <span class="found-parts">&#10003; ${escapeHtml(item.first)} + ${escapeHtml(item.second)}</span>
        <span class="found-compound">${escapeHtml(item.compound)}</span>
      </div>
    `,
  );

  const missedChips = state.missedWords.map(
    (item) => `
      <div class="found-chip missed-chip">
        <span class="found-parts">&#10005; ${escapeHtml(item.first)} + ${escapeHtml(item.second)}</span>
        <span class="missed-compound">${escapeHtml(item.compound)}</span>
      </div>
    `,
  );

  const wordChipsHtml =
    foundChips.length + missedChips.length > 0
      ? [...foundChips, ...missedChips].join('')
      : '<div class="found-empty">No compound words fused this run — try again!</div>';

  return `
    <section class="end-screen" data-screen="end">
      <div class="end-badge ${badgeClass}">${badgeText}</div>
      <h1 class="end-title">${titleText}</h1>

      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-label">Final Score</div>
          <div class="stat-value score" data-testid="final-score">${state.score.toLocaleString('en-US')}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Best Streak</div>
          <div class="stat-value streak" data-testid="best-streak">${state.bestStreak}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Words Fused</div>
          <div class="stat-value words" data-testid="words-count">${state.foundWords.length} / ${state.deck.length}</div>
        </div>
      </div>

      <div class="words-panel">
        <h2>Words Found (${state.foundWords.length})${state.missedWords.length > 0 ? ` &bull; Missed (${state.missedWords.length})` : ''}</h2>
        <div class="found-grid" data-testid="found-words">
          ${wordChipsHtml}
        </div>
      </div>

      <div class="end-actions">
        <button type="button" class="primary-btn" data-action="restart">
          PLAY AGAIN <span class="btn-hint">[Enter]</span>
        </button>
        <button type="button" class="secondary-btn" data-action="home">
          How to Play
        </button>
      </div>
    </section>
  `;
}

export function renderApp(rootElement, state) {
  if (state.screen === 'start') {
    rootElement.innerHTML = renderStartScreen();
  } else if (state.screen === 'play') {
    rootElement.innerHTML = renderPlayScreen(state);
  } else {
    rootElement.innerHTML = renderEndScreen(state);
  }
}

export function updateTimerDom(rootElement, state) {
  const timerEl = rootElement.querySelector('[data-testid="timer"]');
  const fillEl = rootElement.querySelector('.timer-fill');
  if (!timerEl || !fillEl) return;

  const secondsDisplay = Math.ceil(state.timeLeft);
  const pct = Math.max(0, Math.min(100, (state.timeLeft / GAME_CONFIG.roundSeconds) * 100));
  const urgent = state.timeLeft <= GAME_CONFIG.urgentSeconds;
  const warn = !urgent && state.timeLeft <= GAME_CONFIG.warnSeconds;

  timerEl.textContent = `${secondsDisplay}s`;
  timerEl.classList.toggle('urgent', urgent);
  fillEl.style.width = `${pct.toFixed(1)}%`;
  fillEl.classList.toggle('urgent', urgent);
  fillEl.classList.toggle('warn', warn);
}
