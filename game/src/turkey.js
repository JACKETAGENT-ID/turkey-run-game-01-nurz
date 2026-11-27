// The turkey: a bird that runs, jumps, crouches to hide, and sprints when it
// must. All of its motion lives here — the world only asks it to step and
// reads back where it ended up.

import { FIELD, STEP, TURKEY } from './config.js';

export function makeTurkey(startX, startY) {
  return {
    x: startX,
    y: startY - TURKEY.height,
    width: TURKEY.width,
    height: TURKEY.height,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: true,
    crouching: false,
    sprinting: false,
    stumble: 0,
    invulnerable: 0,
    runCycle: 0,
    moving: false,
  };
}

/**
 * Step the turkey one fixed step. `move` is -1, 0 or 1; `jump` and `hide`
 * are held-or-pressed flags; `fences` are the stage's fences, which block
 * the turkey on the ground unless it clears their tops.
 * Returns 'stumbled' when the turkey ran into a fence, else null.
 */
export function stepTurkey(turkey, move, jump, hide, sprint, fences, dt) {
  turkey.crouching = hide && turkey.onGround;
  turkey.sprinting = sprint && !turkey.crouching && move !== 0;
  const targetSpeed = turkey.crouching ? 0 : move * (turkey.sprinting ? TURKEY.sprintSpeed : TURKEY.runSpeed);
  if (turkey.stumble > 0) {
    turkey.stumble -= dt;
    turkey.vx = 0;
  } else {
    const diff = targetSpeed - turkey.vx;
    const step = Math.max(-TURKEY.accel * dt, Math.min(TURKEY.accel * dt, diff));
    turkey.vx += step;
  }
  if (move !== 0 && !turkey.crouching) turkey.facing = move;
  turkey.moving = Math.abs(turkey.vx) > 20;

  if (jump && turkey.onGround && turkey.stumble <= 0) {
    turkey.vy = -TURKEY.jumpVelocity;
    turkey.onGround = false;
    turkey.crouching = false;
  }

  turkey.vy += TURKEY.gravity * dt;
  let nextX = turkey.x + turkey.vx * dt;
  let nextY = turkey.y + turkey.vy * dt;

  // Fences block a grounded turkey that has not cleared their top.
  let stumbled = null;
  for (const fence of fences) {
    const fenceTop = FIELD.groundY - fence.height;
    const overlapsX = nextX + turkey.width > fence.x && nextX < fence.x + fence.width;
    const feetBelowTop = nextY + turkey.height > fenceTop + 4;
    if (overlapsX && feetBelowTop && turkey.y + turkey.height > fenceTop + 4) {
      if (turkey.vx > 0) nextX = fence.x - turkey.width;
      else if (turkey.vx < 0) nextX = fence.x + fence.width;
      else nextX = turkey.x;
      if (Math.abs(turkey.vx) > 120 && turkey.stumble <= 0) {
        turkey.stumble = TURKEY.stumbleSeconds;
        stumbled = 'stumbled';
      }
      turkey.vx = 0;
    }
  }

  nextX = Math.max(0, Math.min(2600 - turkey.width, nextX));
  turkey.x = nextX;
  turkey.y = nextY;

  if (turkey.y + turkey.height >= FIELD.groundY) {
    turkey.y = FIELD.groundY - turkey.height;
    turkey.vy = 0;
    turkey.onGround = true;
  } else {
    turkey.onGround = false;
  }

  if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
  if (turkey.moving && turkey.onGround) turkey.runCycle += dt * (turkey.sprinting ? 16 : 11);
  return stumbled;
}

/** The turkey's centre, used by the farmer's lantern test and the camera. */
export function turkeyCentre(turkey) {
  return { x: turkey.x + turkey.width / 2, y: turkey.y + turkey.height / 2 };
}

/** The turkey's drawn height right now (shorter while crouched). */
export function turkeyDrawHeight(turkey) {
  return turkey.crouching ? TURKEY.crouchHeight : TURKEY.height;
}

export { STEP };
