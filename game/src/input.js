// input.js — keyboard and mouse abstracted into named actions, so the
// game logic reads intentions ("north", "sprint") and never raw key codes.
// One job: own the listeners and hand main.js a clean per-frame snapshot.

const keys = new Set();
const pressed = new Set();
export const mouse = { x: 0, y: 0, clicked: false, wheel: 0 };

const ACTION_KEYS = {
  north: ['KeyW', 'ArrowUp'],
  south: ['KeyS', 'ArrowDown'],
  west: ['KeyA', 'ArrowLeft'],
  east: ['KeyD', 'ArrowRight'],
  sprint: ['ShiftLeft', 'ShiftRight'],
};
export const held = (action) =>
  (ACTION_KEYS[action] || []).some((code) => keys.has(code));
export const tapped = (code) => pressed.has(code);

export function bindInput(canvas, onFirstGesture) {
  let woken = false;
  const wake = () => { if (!woken) { woken = true; onFirstGesture(); } };
  addEventListener('keydown', (e) => {
    wake();
    if (!e.repeat) pressed.add(e.code);
    keys.add(e.code);
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  canvas.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  canvas.addEventListener('mousedown', (e) => {
    wake();
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.clicked = true;
  });
  canvas.addEventListener('wheel', (e) => {
    mouse.wheel = Math.sign(e.deltaY);
    e.preventDefault();
  }, { passive: false });
}

// Called at the end of every update tick: one-shot taps and clicks are
// consumed exactly once, held keys persist until keyup.
export function clearOneShots() {
  pressed.clear();
  mouse.clicked = false;
  mouse.wheel = 0;
}
