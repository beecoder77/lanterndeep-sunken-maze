// Keyboard and mouse: WASD / arrows to walk, Shift to sprint, click a
// corridor to chart a route there. One-shot keys (start, pause, restart,
// mute) are reported to the main loop through a small queue.

const held = new Set();
const pressed = [];

const WALK_KEYS = {
  KeyW: 'up', ArrowUp: 'up',
  KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
};

export function installInput(canvas, onPointer) {
  window.addEventListener('keydown', (event) => {
    if (WALK_KEYS[event.code] || event.code === 'Space') event.preventDefault();
    if (!event.repeat) pressed.push(event.code);
    held.add(event.code);
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    onPointer(
      ((event.clientX - rect.left) / rect.width) * 1280,
      ((event.clientY - rect.top) / rect.height) * 800,
    );
  });
}

/** Current walking wish: { dx, dy, sprint } with dx/dy in -1..1. */
export function walkWish() {
  let dx = 0;
  let dy = 0;
  for (const code of held) {
    const dir = WALK_KEYS[code];
    if (dir === 'left') dx -= 1;
    if (dir === 'right') dx += 1;
    if (dir === 'up') dy -= 1;
    if (dir === 'down') dy += 1;
  }
  return {
    dx: Math.sign(dx),
    dy: Math.sign(dy),
    sprint: held.has('ShiftLeft') || held.has('ShiftRight'),
  };
}

/** Drain the one-shot key queue: codes pressed since the last frame. */
export function takePressed() {
  return pressed.splice(0, pressed.length);
}
