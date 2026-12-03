/**
 * Mouse click delegation and keyboard shortcuts for Word Fusion.
 * Keys 1-8 pick tiles, Enter confirms fusion / starts / replays,
 * Backspace or Escape clears selection.
 */

export function bindInputHandlers(rootElement, actions) {
  rootElement.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;

    const action = button.dataset.action;
    if (action === 'start') {
      actions.onStart();
    } else if (action === 'restart') {
      actions.onRestart();
    } else if (action === 'home') {
      actions.onHome();
    } else if (action === 'tile') {
      const idx = Number.parseInt(button.dataset.tileIndex, 10);
      if (Number.isInteger(idx)) {
        actions.onPickTile(idx);
      }
    } else if (action === 'fuse') {
      actions.onFuse();
    } else if (action === 'clear') {
      actions.onClear();
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const screen = actions.getScreen();
    if (screen === 'start') {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        actions.onStart();
      }
      return;
    }

    if (screen === 'end') {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        actions.onRestart();
      }
      return;
    }

    if (screen === 'play') {
      if (event.key >= '1' && event.key <= '8') {
        event.preventDefault();
        actions.onPickTile(Number.parseInt(event.key, 10) - 1);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        actions.onFuse();
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        actions.onUndo();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        actions.onClear();
      }
    }
  });
}
