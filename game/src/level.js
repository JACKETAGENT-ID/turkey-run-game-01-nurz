// The two stages of the escape, built from a seed so the same seed always
// lays out the same farmyard and the same kitchen. Stage 1 is the farmyard
// at dusk: fences to jump, hay bales to hide behind, corn to grab, and the
// farmhouse door at the far end. Stage 2 is the kitchen: the oven's hot
// door, the swinging carving knife, crates to hide behind, and the back
// door to freedom.

import { FIELD, STAGE, OVEN, KNIFE } from './config.js';
import { makeRandom, randomFloat, randomInt } from './random.js';

const FENCE_WIDTH = 16;
const FENCE_HEIGHT = 46;

/**
 * Build one stage's layout. `stage` is 1 (farmyard) or 2 (kitchen).
 * Returns plain data only; the world owns the moving parts.
 */
export function buildStage(stage, seed) {
  const random = makeRandom(seed * 7919 + stage * 104729);
  const fences = [];
  const hideouts = [];
  const corns = [];
  const decorations = [];

  if (stage === 1) {
    for (const x of [500, 950, 1450, 1900, 2250]) {
      fences.push({ kind: 'fence', x, width: FENCE_WIDTH, height: FENCE_HEIGHT });
    }
    for (const [x, width] of [[700, 110], [1250, 110], [1750, 130], [2100, 110]]) {
      hideouts.push({ kind: 'hideout', x, width, height: 84, style: 'bale' });
    }
    for (let index = 0; index < 9; index += 1) {
      corns.push({
        kind: 'corn',
        x: 320 + index * 240 + randomFloat(random, -60, 60),
        y: FIELD.groundY - 14,
        taken: false,
        phase: random() * Math.PI * 2,
      });
    }
    for (let index = 0; index < 26; index += 1) {
      decorations.push({
        kind: randomPickKind(random, ['grass', 'stalk', 'flower']),
        x: randomFloat(random, 60, STAGE.length - 60),
        size: randomFloat(random, 0.7, 1.3),
      });
    }
    for (let index = 0; index < 14; index += 1) {
      decorations.push({ kind: 'firefly', x: randomFloat(random, 100, STAGE.length - 100), y: randomFloat(random, 180, 480), phase: random() * Math.PI * 2 });
    }
    return {
      stage,
      fences,
      hideouts,
      corns,
      decorations,
      oven: null,
      knife: null,
      doorX: STAGE.doorX,
      doorLabel: 'FARMHOUSE',
      checkpointX: STAGE.checkpointX,
      farmerStart: { x: 1200, facing: -1 },
      farmerWaypoints: [350, 1650],
      turkeyStart: { x: 80, y: FIELD.groundY },
    };
  }

  // Stage 2: the kitchen.
  hideouts.push({ kind: 'hideout', x: 1080, width: 120, height: 78, style: 'crate' });
  hideouts.push({ kind: 'hideout', x: 2200, width: 120, height: 78, style: 'crate' });
  for (let index = 0; index < 8; index += 1) {
    corns.push({
      kind: 'corn',
      x: 300 + index * 260 + randomFloat(random, -70, 70),
      y: FIELD.groundY - 14,
      taken: false,
      phase: random() * Math.PI * 2,
    });
  }
  for (let index = 0; index < 10; index += 1) {
    decorations.push({
      kind: randomPickKind(random, ['plate', 'jar', 'pan']),
      x: randomFloat(random, 120, STAGE.length - 120),
      size: randomFloat(random, 0.8, 1.2),
    });
  }
  return {
    stage,
    fences,
    hideouts,
    corns,
    decorations,
    oven: { kind: 'oven', x: OVEN.x, width: OVEN.width, height: OVEN.height },
    knife: { kind: 'knife', pivotX: KNIFE.pivotX, pivotY: KNIFE.pivotY, length: KNIFE.length },
    doorX: STAGE.doorX,
    doorLabel: 'BACK DOOR',
    checkpointX: STAGE.checkpointX,
    farmerStart: { x: 2100, facing: -1 },
    farmerWaypoints: [1350, 2400],
    turkeyStart: { x: 80, y: FIELD.groundY },
  };
}

function randomPickKind(random, kinds) {
  return kinds[Math.floor(random() * kinds.length)];
}

/** How many corn cobs a stage holds (for the HUD's snack count). */
export function cornTotal(layout) {
  return layout.corns.length;
}

/** A corn cob's screen bob, so the pickups shimmer instead of sitting flat. */
export function cornBobY(corn, time) {
  return corn.y - 6 + Math.sin(time * 2.4 + corn.phase) * 4;
}

export { randomInt };
