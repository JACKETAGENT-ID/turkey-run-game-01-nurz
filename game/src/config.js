// FARMYARD BREAKOUT — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 648 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const TURKEY = {
  width: 58,
  height: 62,
  crouchHeight: 34,
  runSpeed: 305,
  sprintSpeed: 470,
  accel: 2600,
  jumpVelocity: 860,
  gravity: 2500,
  stumbleSeconds: 0.6,
  invulnerableSeconds: 2,
};

export const FARMER = {
  width: 62,
  height: 108,
  patrolSpeed: 95,
  chaseSpeed: 385,
  searchSpeed: 150,
  lanternRange: 320,
  lanternHalfAngle: 0.5,
  suspicionRise: 58,
  suspicionFall: 26,
  loseSightSeconds: 2.5,
  searchSeconds: 2.2,
};

export const STAGE = {
  length: 2600,
  doorX: 2500,
  checkpointX: 1300,
};

/** The oven's heat cycle: hot for part of each cycle, cool for the rest. */
export const OVEN = { x: 1400, width: 190, height: 210, cycleSeconds: 4, hotSeconds: 2 };

/** The carving knife swings from a ceiling hook like a pendulum. Its tip
 * dips low enough to catch a standing turkey right under the pivot, but a
 * crouching one slips under it — timing the swing (or ducking) is the dodge. */
export const KNIFE = { pivotX: 1930, pivotY: 96, length: 500, swingRadians: 0.85, periodSeconds: 4.0 };

export const CORN = { size: 26, points: 10 };

export const LIVES = 3;
export const ESCAPE_BONUS = 1000;
export const LIFE_BONUS = 250;

export const PALETTE = {
  skyTop: '#2b1d4e',
  skyMid: '#7a3b5e',
  skyLow: '#e2703a',
  sun: '#ffb347',
  sunCore: '#ffe6a3',
  hillFar: '#4a2b52',
  hillNear: '#33203f',
  ground: '#5a3a22',
  dirt: '#7a4f2a',
  grass: '#3f5a26',
  grassTip: '#6d8a3a',
  barn: '#6e2f24',
  barnRoof: '#4a1f18',
  barnTrim: '#e8d9b0',
  fence: '#8a5a30',
  fenceDark: '#6b4423',
  bale: '#d9a441',
  baleDark: '#b57f2a',
  baleBand: '#8a5f1c',
  cornStalk: '#4a6b2a',
  cornCob: '#f2c94c',
  cornHusk: '#7ba23f',
  kitchenWall: '#8a5a3c',
  kitchenFloor: '#6b4a2f',
  kitchenTile: '#7d5a38',
  ovenBody: '#3a3f4a',
  ovenDoor: '#22252d',
  ovenGlow: '#ff7a1a',
  ovenHot: '#ffb347',
  table: '#5a3a22',
  tablecloth: '#c94f43',
  knifeBlade: '#d7dde6',
  knifeEdge: '#f4f7fa',
  knifeHandle: '#4a2f1d',
  doorGlow: '#ffe6a3',
  turkeyBody: '#7a4a26',
  turkeyDark: '#5a3418',
  turkeyTail: ['#a0522d', '#c96a2e', '#e08a2e', '#8a3a20'],
  turkeyHead: '#d9c9a8',
  turkeyWattle: '#e5534b',
  turkeyBeak: '#e8a33c',
  farmerShirt: '#4a6b8a',
  farmerOveralls: '#2f4a6b',
  farmerHat: '#d9b45a',
  farmerSkin: '#e8b88a',
  farmerBeard: '#8a6a4a',
  lantern: '#ffcf5e',
  lanternGlow: 'rgba(255, 190, 80, 0.28)',
  suspicion: '#ffcf5e',
  danger: '#ff4a3a',
  panel: 'rgba(24, 16, 32, 0.78)',
  panelEdge: '#e8d9b0',
  text: '#fff3d9',
  muted: '#c9b48a',
  heart: '#ff5a6e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'farmyard-breakout.best';
