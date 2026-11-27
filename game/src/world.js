// The world: one run of FARMYARD BREAKOUT. It owns the turkey, the farmer,
// the stage layout, the oven and the knife, the score and the lives, and
// turns a fixed step of input into events the main loop can answer with
// sound and screens.

import { FIELD, STEP, STAGE, OVEN, KNIFE, CORN, LIVES, ESCAPE_BONUS, LIFE_BONUS } from './config.js';
import { buildStage, cornBobY } from './level.js';
import { makeTurkey, stepTurkey, turkeyCentre, turkeyDrawHeight } from './turkey.js';
import { makeFarmer, stepFarmer, farmerCanSee, resetFarmer, FARMER_CHASE } from './farmer.js';

export const EVENT_PICKUP = 'pickup';
export const EVENT_STUMBLE = 'stumble';
export const EVENT_SPOTTED = 'spotted';
export const EVENT_LOST = 'lost';
export const EVENT_HURT = 'hurt';
export const EVENT_STAGE_CLEAR = 'stage-clear';
export const EVENT_ESCAPED = 'escaped';
export const EVENT_CAUGHT = 'caught';

export function createWorld(seed) {
  const world = {
    seed,
    stage: 1,
    layout: null,
    turkey: null,
    farmer: null,
    cameraX: 0,
    score: 0,
    distancePoints: 0,
    cornCollected: 0,
    cornTotal: 0,
    lives: LIVES,
    maxX: 0,
    time: 0,
    knifeAngle: 0,
    knifeTip: { x: 0, y: 0 },
    ovenTime: 0,
    over: null,
    message: '',
    messageTimer: 0,
    particles: [],
    shake: 0,
  };
  startStage(world, 1);
  return world;
}

/** Begin (or restart) a stage, keeping score and lives. */
export function startStage(world, stage) {
  world.stage = stage;
  world.layout = buildStage(stage, world.seed);
  world.turkey = makeTurkey(world.layout.turkeyStart.x, world.layout.turkeyStart.y);
  world.farmer = makeFarmer(world.layout.farmerStart, world.layout.farmerWaypoints);
  world.cornTotal = world.layout.corns.length;
  world.maxX = 0;
  world.knifeAngle = 0;
  world.ovenTime = 0;
  world.cameraX = 0;
  world.particles = [];
}

/** A full reset: a new run from the farmyard with fresh lives and score. */
export function resetWorld(world) {
  world.score = 0;
  world.distancePoints = 0;
  world.cornCollected = 0;
  world.lives = LIVES;
  world.time = 0;
  world.over = null;
  world.message = '';
  world.messageTimer = 0;
  world.shake = 0;
  startStage(world, 1);
}

/** Is the turkey hidden behind a hay bale or a crate right now? */
export function isHidden(world) {
  const turkey = world.turkey;
  if (!turkey.crouching) return false;
  for (const hideout of world.layout.hideouts) {
    if (turkey.x + turkey.width > hideout.x - 8 && turkey.x < hideout.x + hideout.width + 8) return true;
  }
  return false;
}

/** Is the oven's door hot right now? */
export function ovenIsHot(world) {
  if (!world.layout.oven) return false;
  return (world.ovenTime % OVEN.cycleSeconds) < OVEN.hotSeconds;
}

/** The swinging knife's blade-tip position in world coordinates. */
export function knifeTipPosition(world) {
  if (!world.layout.knife) return null;
  const knife = world.layout.knife;
  return {
    x: knife.pivotX + Math.sin(world.knifeAngle) * knife.length,
    y: knife.pivotY + Math.cos(world.knifeAngle) * knife.length,
  };
}

function addParticles(world, x, y, count, colour, spread, up) {
  for (let index = 0; index < count; index += 1) {
    world.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * spread,
      vy: -Math.random() * up,
      life: 0.5 + Math.random() * 0.4,
      age: 0,
      colour,
      size: 3 + Math.random() * 5,
    });
  }
}

function hurtTurkey(world, events, cause) {
  const turkey = world.turkey;
  if (turkey.invulnerable > 0 || world.over !== null) return;
  world.message = cause === 'oven' ? 'BURNED ON THE OVEN!' : cause === 'knife' ? 'THE KNIFE GOT YOU!' : 'CAUGHT BY THE FARMER!';
  world.messageTimer = 1.6;
  world.lives -= 1;
  world.shake = 0.35;
  addParticles(world, turkey.x + turkey.width / 2, turkey.y + 20, 14, '#e8a33c', 260, 220);
  events.push(EVENT_HURT);
  if (world.lives <= 0) {
    world.over = 'caught';
    events.push(EVENT_CAUGHT);
    return;
  }
  // Back to the last checkpoint; the farmer goes back to his patrol.
  const respawnX = turkey.x > world.layout.checkpointX ? world.layout.checkpointX : world.layout.turkeyStart.x;
  turkey.x = respawnX;
  turkey.y = FIELD.groundY - turkey.height;
  turkey.vx = 0;
  turkey.vy = 0;
  turkey.invulnerable = 2;
  turkey.stumble = 0;
  resetFarmer(world.farmer, world.layout.farmerStart);
}

/** Step the world one fixed step. `input` is {move, jump, hide, sprint}. Returns events. */
export function stepWorld(world, input, dt = STEP) {
  const events = [];
  if (world.over !== null) {
    updateParticles(world, dt);
    return events;
  }
  world.time += dt;
  const turkey = world.turkey;
  const layout = world.layout;

  const stumble = stepTurkey(turkey, input.move, input.jump, input.hide, input.sprint, layout.fences, dt);
  if (stumble === 'stumbled') {
    events.push(EVENT_STUMBLE);
    addParticles(world, turkey.x + turkey.width / 2, FIELD.groundY - 6, 8, '#c9b48a', 180, 120);
  }

  // The swinging knife and the oven's heat cycle keep their own time.
  if (layout.knife) {
    world.knifeAngle = KNIFE.swingRadians * Math.sin((Math.PI * 2 * world.time) / KNIFE.periodSeconds);
    world.knifeTip = knifeTipPosition(world);
  }
  if (layout.oven) world.ovenTime += dt;

  // Corn: grab it by running through it.
  const centre = turkeyCentre(turkey);
  for (const corn of layout.corns) {
    if (corn.taken) continue;
    const bobY = cornBobY(corn, world.time);
    if (Math.abs(centre.x - corn.x) < 44 && Math.abs(centre.y - bobY) < 52) {
      corn.taken = true;
      world.cornCollected += 1;
      world.score += CORN.points;
      events.push(EVENT_PICKUP);
      addParticles(world, corn.x, bobY, 8, '#f2c94c', 120, 160);
    }
  }

  // Distance score: every 10 px of new ground is a point.
  if (turkey.x > world.maxX) {
    const gained = Math.floor(turkey.x / 10) - Math.floor(world.maxX / 10);
    if (gained > 0) {
      world.distancePoints += gained;
      world.score += gained;
    }
    world.maxX = turkey.x;
  }

  // The farmer watches, suspects, chases.
  const hidden = isHidden(world);
  const canSee = farmerCanSee(world.farmer, centre, hidden);
  const farmerEvent = stepFarmer(world.farmer, canSee, centre.x, dt);
  if (farmerEvent === 'spotted') {
    events.push(EVENT_SPOTTED);
    world.message = 'SPOTTED! RUN!';
    world.messageTimer = 1.4;
  } else if (farmerEvent === 'lost') {
    events.push(EVENT_LOST);
    world.message = 'LOST HIM... FOR NOW';
    world.messageTimer = 1.4;
  }

  // Caught by the farmer's hands.
  const farmer = world.farmer;
  const overlapX = turkey.x + turkey.width > farmer.x + 8 && turkey.x < farmer.x + farmer.width - 8;
  const overlapY = turkey.y + turkeyDrawHeight(turkey) > farmer.y + 30 && turkey.y < farmer.y + farmer.height;
  if (farmer.state === FARMER_CHASE && overlapX && overlapY) {
    hurtTurkey(world, events, 'farmer');
  }

  // The oven's hot door burns a turkey that crosses it while it glows.
  if (layout.oven && ovenIsHot(world)) {
    const oven = layout.oven;
    const inZone = turkey.x + turkey.width > oven.x + 18 && turkey.x < oven.x + oven.width - 18;
    const lowEnough = turkey.y + turkey.height > FIELD.groundY - 70;
    if (inZone && lowEnough) hurtTurkey(world, events, 'oven');
  }

  // The swinging knife's blade tip.
  if (layout.knife && world.knifeTip) {
    const tip = world.knifeTip;
    const dx = tip.x - centre.x;
    const dy = tip.y - (turkey.y + turkeyDrawHeight(turkey) / 2);
    if (Math.hypot(dx, dy) < 46) hurtTurkey(world, events, 'knife');
  }

  // Sprinting kicks up dust.
  if (turkey.sprinting && turkey.onGround && Math.random() < 0.35) {
    addParticles(world, turkey.x + (turkey.facing === 1 ? 4 : turkey.width - 4), FIELD.groundY - 4, 1, '#8a6a4a', 60, 60);
  }

  // The door at the far end: farmhouse door leads to the kitchen, the back
  // door leads out of the house entirely.
  if (turkey.x + turkey.width >= layout.doorX) {
    if (world.stage === 1) {
      world.score += 500;
      events.push(EVENT_STAGE_CLEAR);
      world.message = 'INTO THE KITCHEN!';
      world.messageTimer = 1.8;
      startStage(world, 2);
    } else {
      world.score += ESCAPE_BONUS + world.lives * LIFE_BONUS;
      world.over = 'escaped';
      events.push(EVENT_ESCAPED);
    }
  }

  if (world.messageTimer > 0) world.messageTimer -= dt;
  if (world.shake > 0) world.shake -= dt;
  updateParticles(world, dt);

  // The camera follows the turkey, clamped to the stage.
  const target = Math.max(0, Math.min(STAGE.length - FIELD.width, centre.x - FIELD.width / 2));
  world.cameraX += (target - world.cameraX) * Math.min(1, dt * 6);
  return events;
}

function updateParticles(world, dt) {
  for (let index = world.particles.length - 1; index >= 0; index -= 1) {
    const particle = world.particles[index];
    particle.age += dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 300 * dt;
    if (particle.age >= particle.life) world.particles.splice(index, 1);
  }
}

/** Distance in feet for the HUD: 10 px is a foot. */
export function distanceFeet(world) {
  return Math.floor(((world.stage - 1) * STAGE.length + world.maxX) / 10);
}
