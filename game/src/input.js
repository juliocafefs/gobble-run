// Keyboard, mouse and touch, gathered into one small state the engine polls.
// Jump and confirm are edge-triggered actions (consumed once by takeActions);
// ducking is a held state. A canvas press means jump in play and confirm on the
// menu screens, which the main loop sorts out.

export const ACTION_JUMP = 1;
export const ACTION_CONFIRM = 2;
export const ACTION_PAUSE = 4;
export const ACTION_MUTE = 8;

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);
const GAME_KEYS = new Set([...JUMP_KEYS, ...DUCK_KEYS, 'KeyP', 'KeyM', 'Enter']);

export function createInput(canvas) {
  let pending = 0;
  let duckHeld = false;
  const held = new Set();

  function pressJump() {
    pending |= ACTION_JUMP | ACTION_CONFIRM;
  }

  window.addEventListener('keydown', (event) => {
    if (!GAME_KEYS.has(event.code)) return;
    event.preventDefault();
    if (event.repeat) return;
    held.add(event.code);
    if (JUMP_KEYS.has(event.code) || event.code === 'Enter') pressJump();
    if (DUCK_KEYS.has(event.code)) duckHeld = true;
    if (event.code === 'KeyP') pending |= ACTION_PAUSE;
    if (event.code === 'KeyM') pending |= ACTION_MUTE;
  });

  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
    if (DUCK_KEYS.has(event.code)) {
      duckHeld = [...held].some((code) => DUCK_KEYS.has(code));
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    pressJump();
  });

  window.addEventListener('blur', () => {
    held.clear();
    duckHeld = false;
  });

  return {
    /** Held-state duck (also true while a pointer is held low is not tracked: taps jump). */
    duck() {
      return duckHeld;
    },
    /** Consume the edge-triggered actions pressed since the last call. */
    takeActions() {
      const actions = pending;
      pending = 0;
      return actions;
    },
  };
}
