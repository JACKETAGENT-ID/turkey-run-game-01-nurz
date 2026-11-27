// Keyboard and mouse input, held in one place. Keys are tracked by their
// physical code so WASD and the arrows both work; a click on the canvas
// counts as a jump during play and as a button press on the menus.

export const KEY_LEFT = ['ArrowLeft', 'KeyA'];
export const KEY_RIGHT = ['ArrowRight', 'KeyD'];
export const KEY_JUMP = ['ArrowUp', 'KeyW', 'Space'];
export const KEY_HIDE = ['ArrowDown', 'KeyS'];
export const KEY_SPRINT = ['ShiftLeft', 'ShiftRight'];
export const KEY_START = ['Enter', 'Space'];
export const KEY_RESTART = ['KeyR', 'Enter', 'Space'];

const held = new Set();
const pressed = new Set();
let clickX = null;
let clickY = null;
let clickFresh = false;

function codeOf(event) {
  return event.code;
}

export function attachInput(canvas) {
  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
    if (!event.repeat) pressed.add(codeOf(event));
    held.add(codeOf(event));
  });
  window.addEventListener('keyup', (event) => {
    held.delete(codeOf(event));
  });
  window.addEventListener('blur', () => {
    held.clear();
  });
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    clickX = event.clientX - rect.left;
    clickY = event.clientY - rect.top;
    clickFresh = true;
  });
}

/** True while any of `codes` is held down. */
export function isHeld(codes) {
  return codes.some((code) => held.has(code));
}

/** True only on the frame the key went down; consumed by endOfFrame. */
export function wasPressed(codes) {
  return codes.some((code) => pressed.has(code));
}

/** The latest click's canvas coordinates, or null when there was none. */
export function takeClick() {
  if (!clickFresh) return null;
  clickFresh = false;
  return { x: clickX, y: clickY };
}

/** Clear the per-frame pressed set; called once per frame by the loop. */
export function endOfFrame() {
  pressed.clear();
}
