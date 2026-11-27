// The screenshot scenes behind ?shot=cover|title|hide|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, so the
// frame is what a short game really looks like and the same seed always
// gives the same frame. The cover stages the kitchen mid-chase: the turkey
// fleeing right, the farmer chasing behind it, the oven glowing at the
// left and the carving knife swinging at the right, the HUD on top.

import { STEP } from './config.js';
import { resetWorld, startStage, stepWorld } from './world.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_ESCAPED, SCREEN_CAUGHT } from './render.js';
import { FARMER_SUSPICIOUS, FARMER_CHASE } from './farmer.js';

const IDLE_INPUT = { move: 0, jump: false, hide: false, sprint: false };
const RUN_INPUT = { move: 1, jump: false, hide: false, sprint: false };
const SPRINT_INPUT = { move: 1, jump: false, hide: false, sprint: true };
const HIDE_INPUT = { move: 0, jump: false, hide: true, sprint: false };

function runSteps(world, input, seconds) {
  for (let index = 0; index < Math.round(seconds / STEP); index += 1) {
    stepWorld(world, input);
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it and
 * the best score to show. Unknown names fall back to the title scene.
 */
export function stageShot(name, world) {
  if (name === 'cover') {
    resetWorld(world);
    startStage(world, 2);
    // The farmer chases from the left of the oven, the turkey flees right
    // past it: oven, knife, turkey, farmer and HUD all in one frame.
    world.turkey.x = 1750;
    world.farmer.x = 1200;
    world.farmer.facing = 1;
    world.farmer.state = FARMER_CHASE;
    world.farmer.suspicion = 100;
    world.farmer.unseenSeconds = 0;
    runSteps(world, RUN_INPUT, 0.35);
    return { screen: SCREEN_PLAY, best: 1250 };
  }
  if (name === 'hide') {
    resetWorld(world);
    world.turkey.x = 1230;
    world.farmer.x = 1000;
    world.farmer.facing = 1;
    world.farmer.suspicion = 80;
    world.farmer.state = FARMER_SUSPICIOUS;
    runSteps(world, HIDE_INPUT, 1.5);
    return { screen: SCREEN_PLAY, best: 1250 };
  }
  if (name === 'end') {
    resetWorld(world);
    startStage(world, 2);
    world.turkey.x = 2380;
    world.farmer.x = 1500;
    world.farmer.facing = 1;
    for (let index = 0; index < Math.round(3 / STEP); index += 1) {
      stepWorld(world, SPRINT_INPUT);
      if (world.over !== null) break;
    }
    return { screen: world.over === 'escaped' ? SCREEN_ESCAPED : SCREEN_CAUGHT, best: 2480 };
  }
  // The title scene: the farmyard at dusk, the turkey waiting, the farmer
  // on his patrol, five quiet seconds in.
  resetWorld(world);
  runSteps(world, IDLE_INPUT, 5);
  return { screen: SCREEN_TITLE, best: 1250 };
}
